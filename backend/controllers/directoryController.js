import { query } from '../db/pool.js';

// Returns a safe, non-sensitive user directory for co-author search and lookup
export async function getDirectory(_req, res) {
    try {
        const { rows } = await query(
            `SELECT user_id, first_name, last_name, email, department, role, is_active
             FROM users
             WHERE is_active = TRUE
             ORDER BY last_name ASC, first_name ASC
             LIMIT 200`
        );

        const items = rows.map(row => ({
            id: row.user_id,
            name: `${row.first_name} ${row.last_name}`.trim(),
            email: row.email,
            department: row.department || '',
            role: row.role === 'REVIEWER' ? 'faculty' : row.role.toLowerCase(),
            active: row.is_active,
        }));

        res.json({ items });
    } catch (err) {
        console.error('Fetch directory error:', err.message);
        res.status(500).json({ message: 'Unable to load directory.' });
    }
}
