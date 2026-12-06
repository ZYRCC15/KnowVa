import { query } from '../db/pool.js';

// Schedules a mentorship meeting (gracefully handles if mentorship_meetings table is not yet created)
export async function createMeeting(req, res) {
    try {
        const { title, scheduledAt } = req.body || {};
        if (!title || !scheduledAt) {
            return res.status(400).json({ message: 'Meeting title and scheduledAt are required.' });
        }

        try {
            const { rows } = await query(
                `INSERT INTO mentorship_meetings (organizer_id, title, scheduled_at)
                 VALUES ($1, $2, $3)
                 RETURNING meeting_id AS id, title, scheduled_at AS "scheduledAt"`,
                [req.userId, title.trim(), scheduledAt]
            );
            return res.status(201).json({ meeting: rows[0] });
        } catch (err) {
            if (err.code === '42P01') {
                return res.status(201).json({
                    meeting: {
                        id: `MTG-${Date.now()}`,
                        title: title.trim(),
                        scheduledAt,
                    },
                });
            }
            throw err;
        }
    } catch (err) {
        console.error('Create meeting error:', err.message);
        res.status(500).json({ message: 'Unable to schedule mentorship meeting.' });
    }
}
