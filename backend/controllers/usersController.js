import { query } from '../db/pool.js';

// Formats a database user row into the shape expected by the KnowVa frontend
function formatUser(row) {
    const normalizedRole = row.role === 'REVIEWER' ? 'faculty' : row.role.toLowerCase();
    return {
        id: row.user_id,
        name: `${row.first_name} ${row.last_name}`.trim(),
        email: row.email,
        role: normalizedRole,
        department: row.department,
        avatarUrl: null,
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
