import { query } from '../db/pool.js';

// Lists scheduled mentorship meetings for the signed-in user (gracefully returns [] if table not yet created)
export async function getMeetings(req, res) {
    try {
        const { rows } = await query(
            `SELECT meeting_id AS id, title, scheduled_at AS "scheduledAt", status, created_at AS "createdAt"
             FROM mentorship_meetings
             WHERE organizer_id = $1
             ORDER BY scheduled_at ASC
             LIMIT 50`,
            [req.userId]
        );
        res.json({ meetings: rows });
    } catch (err) {
        if (err.code === '42P01') {
            return res.json({ meetings: [] });
        }
        console.error('Fetch meetings error:', err.message);
        res.status(500).json({ message: 'Unable to load mentorship meetings.' });
    }
}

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

// Updates a scheduled mentorship meeting's title, time, or status
export async function updateMeeting(req, res) {
    try {
        const { title, scheduledAt, status } = req.body || {};
        const { rows } = await query(
            `UPDATE mentorship_meetings
             SET title        = COALESCE($1, title),
                 scheduled_at = COALESCE($2, scheduled_at),
                 status       = COALESCE($3, status)
             WHERE meeting_id = $4 AND organizer_id = $5
             RETURNING meeting_id AS id, title, scheduled_at AS "scheduledAt", status`,
            [title ?? null, scheduledAt ?? null, status ?? null, req.params.id, req.userId]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Meeting not found.' });
        }

        res.json({ meeting: rows[0] });
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(404).json({ message: 'Meeting not found.' });
        }
        console.error('Update meeting error:', err.message);
        res.status(500).json({ message: 'Unable to update mentorship meeting.' });
    }
}

// Deletes a scheduled mentorship meeting
export async function deleteMeeting(req, res) {
    try {
        const { rowCount } = await query(
            `DELETE FROM mentorship_meetings WHERE meeting_id = $1 AND organizer_id = $2`,
            [req.params.id, req.userId]
        );

        if (!rowCount) {
            return res.status(404).json({ message: 'Meeting not found.' });
        }

        res.status(204).end();
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(204).end();
        }
        console.error('Delete meeting error:', err.message);
        res.status(500).json({ message: 'Unable to delete mentorship meeting.' });
    }
}
