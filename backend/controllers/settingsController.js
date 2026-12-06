import { query } from '../db/pool.js';

const DEFAULT_SETTINGS = {
    institutionName: 'Polytechnic University of the Philippines',
    allowSelfRegistration: true,
    requireInstitutionalEmail: true,
};

// Reads system settings (returns defaults if system_settings table is not yet created)
export async function getSettings(_req, res) {
    try {
        const { rows } = await query(`SELECT key, value FROM system_settings LIMIT 50`);
        const settings = { ...DEFAULT_SETTINGS };
        for (const row of rows) {
            settings[row.key] = row.value;
        }
        res.json({ settings });
    } catch (err) {
        if (err.code === '42P01') {
            return res.json({ settings: DEFAULT_SETTINGS });
        }
        console.error('Fetch settings error:', err.message);
        res.status(500).json({ message: 'Unable to load settings.' });
    }
}

// Admin-only: updates system settings
export async function updateSettings(req, res) {
    try {
        const userResult = await query(
            `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
            [req.userId]
        );
        if (userResult.rows[0]?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Admin access required.' });
        }

        const updates = req.body || {};
        try {
            for (const [key, value] of Object.entries(updates)) {
                await query(
                    `INSERT INTO system_settings (key, value)
                     VALUES ($1, $2)
                     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
                    [key, String(value)]
                );
            }
        } catch (err) {
            if (err.code !== '42P01') throw err;
        }

        res.json({ settings: { ...DEFAULT_SETTINGS, ...updates } });
    } catch (err) {
        console.error('Update settings error:', err.message);
        res.status(500).json({ message: 'Unable to update settings.' });
    }
}
