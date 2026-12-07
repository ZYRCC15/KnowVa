import { query } from '../db/pool.js';

// Admin-only: fetches the latest 200 workflow/audit events from workflow_history
export async function getAuditLogs(req, res) {
    try {
        // Verify the signed-in user is an ADMIN
        const userResult = await query(
            `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
            [req.userId]
        );
        if (userResult.rows[0]?.role !== 'ADMIN') {
            return res.status(403).json({ message: 'Admin access required.' });
        }

        const { rows } = await query(
            `SELECT wh.history_id AS id,
                    wh.project_id AS "projectId",
                    rp.title AS "projectTitle",
                    (u.first_name || ' ' || u.last_name) AS actor,
                    u.email AS "actorEmail",
                    wh.stage_name AS stage,
                    wh.action_taken AS event,
                    wh.remarks,
                    wh.created_at AS time
             FROM workflow_history wh
             JOIN users u ON u.user_id = wh.action_by_user_id
             JOIN research_projects rp ON rp.project_id = wh.project_id
             ORDER BY wh.created_at DESC
             LIMIT 200`
        );

        res.json({ logs: rows });
    } catch (err) {
        console.error('Fetch audit logs error:', err.message);
        res.status(500).json({ message: 'Unable to load audit logs.' });
    }
}
