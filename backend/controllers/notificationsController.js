import { query } from '../db/pool.js';

// Fetches the latest 50 notifications for the signed-in user (bounded for fast page loads)
export async function getNotifications(req, res) {
    try {
        const { rows } = await query(
            `SELECT notification_id AS id, title, message AS text, type, is_read AS read, created_at
             FROM notifications
             WHERE user_id = $1
             ORDER BY created_at DESC
             LIMIT 50`,
            [req.userId]
        );

        res.json({ notifications: rows });
    } catch (err) {
        // Gracefully return an empty list if the notifications table hasn't been created yet
        if (err.code === '42P01') {
            return res.json({ notifications: [] });
        }
        console.error('Fetch notifications error:', err.message);
        res.status(500).json({ message: 'Unable to load notifications.' });
    }
}

// Marks a single notification as read or unread for the current user
export async function updateNotificationRead(req, res) {
    try {
        const isRead = Boolean(req.body?.read ?? true);
        const { rows } = await query(
            `UPDATE notifications
             SET is_read = $1
             WHERE notification_id = $2 AND user_id = $3
             RETURNING notification_id AS id, is_read AS read`,
            [isRead, req.params.id, req.userId]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        res.json({ notification: rows[0] });
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(200).json({ notification: { id: req.params.id, read: true } });
        }
        console.error('Update notification error:', err.message);
        res.status(500).json({ message: 'Unable to update notification.' });
    }
}

// Marks all unread notifications as read for the current user in a single query
export async function markAllNotificationsRead(req, res) {
    try {
        await query(
            `UPDATE notifications
             SET is_read = TRUE
             WHERE user_id = $1 AND is_read = FALSE`,
            [req.userId]
        );

        res.status(204).end();
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(204).end();
        }
        console.error('Mark all notifications read error:', err.message);
        res.status(500).json({ message: 'Unable to update notifications.' });
    }
}
