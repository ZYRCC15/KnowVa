import express from 'express';
import bcrypt from 'bcrypt';
import { query } from '../db/pool.js';

const router = express.Router();

router.post('/login', async (req, res) => {
    const { email, password, requestedRole } = req.body;

    // Uses parameterized $1 placeholder to prevent SQL injection
    const { rows } = await query(
        `SELECT user_id, first_name, last_name, email, password_hash, role, department
     FROM users
     WHERE lower(email) = lower($1) AND is_active = TRUE`,
        [email]
    );

    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const normalizedRole = user.role === 'REVIEWER' ? 'faculty' : user.role.toLowerCase();
    if (normalizedRole !== 'admin' && requestedRole && normalizedRole !== requestedRole) {
        return res.status(403).json({ error: `This account is registered as ${normalizedRole}.` });
    }

    const isProd = process.env.NODE_ENV === 'production';

    // Issue cookie & return user payload expected by KnowVa frontend
    res.cookie('knowva_session', token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'none' : 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.json({
        user: {
            id: user.user_id,
            name: `${user.first_name} ${user.last_name}`,
            email: user.email,
            role: normalizedRole,
            department: user.department,
        },
    });
});

export default router;