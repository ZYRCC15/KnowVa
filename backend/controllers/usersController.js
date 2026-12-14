import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcrypt';
import { query } from '../db/pool.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

// Checks whether the signed-in user has ADMIN role
async function isAdmin(userId) {
    const { rows } = await query(
        `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
        [userId]
    );
    return rows[0]?.role === 'ADMIN';
}

// Formats a database user row into the shape expected by the KnowVa frontend
function formatUser(row) {
    const normalizedRole = row.role === 'REVIEWER' ? 'faculty' : row.role.toLowerCase();
    return {
        id: row.user_id,
        name: `${row.first_name} ${row.last_name}`.trim(),
        email: row.email,
        role: normalizedRole,
        department: row.department,
        avatarUrl: row.avatar_url || null,
    };
}

// Updates the currently authenticated user's profile fields (name, email, department)
export async function updateMyProfile(req, res) {
    try {
        const { name, email, department } = req.body || {};

        // Split full name into first_name and last_name if provided
        let firstName = null;
        let lastName = null;
        if (typeof name === 'string' && name.trim()) {
            const parts = name.trim().split(/\s+/);
            firstName = parts[0];
            lastName = parts.slice(1).join(' ') || parts[0];
        }

        const normalizedEmail = typeof email === 'string' && email.trim()
            ? email.trim().toLowerCase()
            : null;

        // COALESCE keeps existing values for any field not included in the request
        const { rows } = await query(
            `UPDATE users
             SET first_name = COALESCE($1, first_name),
                 last_name  = COALESCE($2, last_name),
                 email      = COALESCE($3, email),
                 department = COALESCE($4, department)
             WHERE user_id = $5 AND is_active = TRUE
             RETURNING user_id, first_name, last_name, email, role, department`,
            [firstName, lastName, normalizedEmail, department ?? null, req.userId]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'User account not found.' });
        }

        res.json({ user: formatUser(rows[0]) });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ message: 'That email address is already in use.' });
        }
        console.error('Update profile error:', err.message);
        res.status(500).json({ message: 'Unable to update profile.' });
    }
}

// Admin-only: lists all users in the system
export async function listUsers(req, res) {
    try {
        if (!(await isAdmin(req.userId))) {
            return res.status(403).json({ message: 'Admin access required.' });
        }

        const { rows } = await query(
            `SELECT user_id, first_name, last_name, email, role, department, is_active, created_at
             FROM users
             ORDER BY user_id DESC
             LIMIT 200`
        );

        res.json({
            users: rows.map(row => ({
                ...formatUser(row),
                active: row.is_active,
                createdAt: row.created_at,
            })),
        });
    } catch (err) {
        console.error('List users error:', err.message);
        res.status(500).json({ message: 'Unable to load users.' });
    }
}

// Admin-only: creates a new user account
export async function createUser(req, res) {
    try {
        if (!(await isAdmin(req.userId))) {
            return res.status(403).json({ message: 'Admin access required.' });
        }

        const { name, email, role, department, password } = req.body || {};
        if (!name || !email) {
            return res.status(400).json({ message: 'Name and email are required.' });
        }

        const parts = name.trim().split(/\s+/);
        const firstName = parts[0];
        const lastName = parts.slice(1).join(' ') || parts[0];
        const dbRole = String(role || 'STUDENT').toUpperCase();
        const passwordHash = await bcrypt.hash(password || 'ChangeMe#2026', 10);

        const { rows } = await query(
            `INSERT INTO users (first_name, last_name, email, password_hash, role, department, is_active)
             VALUES ($1, $2, $3, $4, $5::user_role, $6, TRUE)
             RETURNING user_id, first_name, last_name, email, role, department, is_active`,
            [firstName, lastName, email.trim().toLowerCase(), passwordHash, dbRole, department || null]
        );

        res.status(201).json({ user: { ...formatUser(rows[0]), active: rows[0].is_active } });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({ message: 'Email is already registered.' });
        }
        console.error('Create user error:', err.message);
        res.status(500).json({ message: 'Unable to create user.' });
    }
}

// Admin-only: updates a user's role, department, or active status
export async function updateUserById(req, res) {
    try {
        if (!(await isAdmin(req.userId))) {
            return res.status(403).json({ message: 'Admin access required.' });
        }

        const { role, department, active } = req.body || {};
        const dbRole = role ? String(role).toUpperCase() : null;

        const { rows } = await query(
            `UPDATE users
             SET role       = COALESCE($1::user_role, role),
                 department = COALESCE($2, department),
                 is_active  = COALESCE($3, is_active)
             WHERE user_id = $4
             RETURNING user_id, first_name, last_name, email, role, department, is_active`,
            [dbRole, department ?? null, typeof active === 'boolean' ? active : null, req.params.id]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'User not found.' });
        }

        res.json({ user: { ...formatUser(rows[0]), active: rows[0].is_active } });
    } catch (err) {
        console.error('Update user error:', err.message);
        res.status(500).json({ message: 'Unable to update user.' });
    }
}

// Saves the uploaded avatar image to /uploaded/avatars and returns { avatarUrl }
export async function uploadMyAvatar(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please choose a JPG, PNG, or WebP image.' });
        }

        const extMap = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/webp': '.webp',
        };
        const ext = extMap[req.file.mimetype] || '.jpg';
        const filename = `user-${req.userId}-${Date.now()}${ext}`;

        // Upload to Cloudinary when configured; otherwise save locally under /uploaded/avatars
        const cloud = await uploadToCloudinary({
            buffer: req.file.buffer,
            filename,
            mimetype: req.file.mimetype,
            folder: 'knowva/avatars',
            resourceType: 'image',
        });

        let avatarUrl;
        if (cloud) {
            avatarUrl = cloud.url;
        } else {
            const avatarsDir = path.resolve('uploaded', 'avatars');
            await fs.mkdir(avatarsDir, { recursive: true });
            const existing = await fs.readdir(avatarsDir);
            await Promise.all(
                existing
                    .filter(f => f.startsWith(`user-${req.userId}-`))
                    .map(f => fs.unlink(path.join(avatarsDir, f)).catch(() => {}))
            );
            await fs.writeFile(path.join(avatarsDir, filename), req.file.buffer);
            avatarUrl = `${req.protocol}://${req.get('host')}/uploaded/avatars/${filename}`;
        }

        await query(`UPDATE users SET avatar_url = $1 WHERE user_id = $2`, [avatarUrl, req.userId]);
        res.json({ avatarUrl });
    } catch (err) {
        console.error('Upload avatar error:', err.message);
        res.status(500).json({ message: 'Unable to upload profile photo.' });
    }
}

// Deletes the current user's uploaded avatar files and returns 204
export async function deleteMyAvatar(req, res) {
    try {
        const avatarsDir = path.resolve('uploaded', 'avatars');
        try {
            const existing = await fs.readdir(avatarsDir);
            await Promise.all(
                existing
                    .filter(f => f.startsWith(`user-${req.userId}-`))
                    .map(f => fs.unlink(path.join(avatarsDir, f)).catch(() => {}))
            );
        } catch (err) {
            if (err.code !== 'ENOENT') throw err;
        }
        await query(`UPDATE users SET avatar_url = NULL WHERE user_id = $1`, [req.userId]);
        res.status(204).end();
    } catch (err) {
        console.error('Delete avatar error:', err.message);
        res.status(500).json({ message: 'Unable to remove profile photo.' });
    }
}
