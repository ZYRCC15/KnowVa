import express from 'express';
import bcrypt from 'bcrypt';
import { query } from '../db/pool.js';
import {
    SESSION_COOKIE_NAME,
    getCookieOptions,
    signSessionToken,
    verifySessionToken,
} from '../middleware/auth.js';

const router = express.Router();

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

router.post('/login', async (req, res) => {
    try {
        const { email, password, requestedRole } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required.' });
        }

        const { rows } = await query(
            `SELECT user_id, first_name, last_name, email, password_hash, role, department, avatar_url
             FROM users
             WHERE lower(email) = lower($1) AND is_active = TRUE`,
            [email.trim()]
        );

        const user = rows[0];
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: 'Invalid email or password.' });
        }

        const formatted = formatUser(user);
        if (formatted.role !== 'admin' && requestedRole && formatted.role !== requestedRole) {
            return res.status(403).json({
                message: `This account is registered as ${formatted.role}.`,
            });
        }

        const token = signSessionToken(user.user_id);
        res.cookie(SESSION_COOKIE_NAME, token, getCookieOptions());
        res.json({ user: formatted });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ message: 'Unable to sign in right now.' });
    }
});

router.get('/me', async (req, res) => {
    try {
        const token = req.cookies?.[SESSION_COOKIE_NAME];
        const session = verifySessionToken(token);
        if (!session) {
            return res.status(401).json({ message: 'Not authenticated.' });
        }

        const { rows } = await query(
            `SELECT user_id, first_name, last_name, email, role, department, avatar_url
             FROM users
             WHERE user_id = $1 AND is_active = TRUE`,
            [session.uid]
        );

        if (!rows[0]) {
            res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions());
            return res.status(401).json({ message: 'Session is no longer valid.' });
        }

        res.json({ user: formatUser(rows[0]) });
    } catch (err) {
        console.error('Session check error:', err.message);
        res.status(500).json({ message: 'Unable to verify session.' });
    }
});

router.post('/logout', (_req, res) => {
    res.clearCookie(SESSION_COOKIE_NAME, getCookieOptions());
    res.status(204).end();
});

router.post('/register', async (req, res) => {
    try {
        const { name, email, universityId, role, password } = req.body || {};
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Name, email, and password are required.' });
        }
        if (!/^[^\s@]+@iskolarngbayan\.pup\.edu\.ph$/i.test(email.trim())) {
            return res.status(400).json({
                message: 'Only @iskolarngbayan.pup.edu.ph email addresses are accepted.',
            });
        }
        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must contain at least 8 characters.',
            });
        }
        if (!['student', 'faculty'].includes(role)) {
            return res.status(400).json({ message: 'Role must be student or faculty.' });
        }

        const parts = name.trim().split(/\s+/);
        const firstName = parts[0];
        const lastName = parts.slice(1).join(' ') || parts[0];
        const dbRole = role === 'faculty' ? 'FACULTY' : 'STUDENT';
        const passwordHash = await bcrypt.hash(password, 10);

        await query(
            `INSERT INTO users (first_name, last_name, email, password_hash, role, student_number, is_active)
             VALUES ($1, $2, $3, $4, $5::user_role, $6, TRUE)`,
            [
                firstName,
                lastName,
                email.trim().toLowerCase(),
                passwordHash,
                dbRole,
                role === 'student' && universityId ? universityId.trim() : null,
            ]
        );

        res.status(202).json({
            message: 'Registration submitted. You can now sign in with your account.',
        });
    } catch (err) {
        if (err.code === '23505') {
            return res.status(409).json({
                message: 'An account with that email or student number already exists.',
            });
        }
        console.error('Register error:', err.message);
        res.status(500).json({ message: 'Unable to complete registration.' });
    }
});

export default router;
