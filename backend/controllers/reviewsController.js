import { query } from '../db/pool.js';

// Fetches peer reviews scoped by the signed-in user's role
export async function getReviews(req, res) {
    try {
        const userResult = await query(
            `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
            [req.userId]
        );
        const role = userResult.rows[0]?.role;
        if (!role) {
            return res.status(401).json({ message: 'User session is invalid.' });
        }

        const isStudent = role === 'STUDENT';
        const isReviewer = role === 'FACULTY' || role === 'REVIEWER';

        const { rows } = await query(
            `SELECT rp.project_id AS id,
                    pr.review_id AS "reviewId",
                    rp.project_id AS "projectId",
                    rp.title AS "projectTitle",
                    pr.manuscript_id AS "manuscriptId",
                    pr.reviewer_id AS "reviewerId",
                    u.email AS "reviewerEmail",
                    (u.first_name || ' ' || u.last_name) AS "reviewerName",
                    pr.review_status AS status,
                    pr.comments,
                    pr.scores,
                    pr.revisions,
                    pr.reviewed_at AS "reviewedAt",
                    (lead_u.first_name || ' ' || lead_u.last_name) AS lead,
                    to_char(m.uploaded_at, 'YYYY-MM-DD') AS assigned
             FROM peer_reviews pr
             JOIN manuscripts m ON m.manuscript_id = pr.manuscript_id
             JOIN research_projects rp ON rp.project_id = m.project_id
             JOIN users u ON u.user_id = pr.reviewer_id
             JOIN users lead_u ON lead_u.user_id = rp.lead_researcher_id
             ${isStudent ? 'WHERE (rp.lead_researcher_id = $1 OR EXISTS (SELECT 1 FROM project_authors pa WHERE pa.project_id = rp.project_id AND pa.user_id = $1))' : isReviewer ? 'WHERE pr.reviewer_id = $1' : ''}
             ORDER BY pr.review_id DESC
             LIMIT 100`,
            isStudent || isReviewer ? [req.userId] : []
        );

        res.json({ reviews: rows });
    } catch (err) {
        console.error('Fetch reviews error:', err.message);
        res.status(500).json({ message: 'Unable to load reviews.' });
    }
}

// Submits a faculty/reviewer evaluation for a project's latest manuscript
export async function submitEvaluation(req, res) {
    try {
        const { recommendation, scores, revisions, comments, final } = req.body || {};
        const projectId = req.params.projectId;

        // Map frontend recommendation labels ('Accept', 'Minor Revision', 'Major Revision', 'Reject') to review_status enum
        const statusMap = {
            ACCEPT: 'APPROVED',
            APPROVED: 'APPROVED',
            REJECT: 'REJECTED',
            REJECTED: 'REJECTED',
            'MINOR REVISION': 'REVISION_REQUIRED',
            'MAJOR REVISION': 'REVISION_REQUIRED',
            REVISION_REQUIRED: 'REVISION_REQUIRED',
            IN_PROGRESS: 'IN_PROGRESS',
        };
        const reviewStatus = statusMap[String(recommendation || '').trim().toUpperCase()] || 'IN_PROGRESS';

        const { rows } = await query(
            `UPDATE peer_reviews pr
             SET review_status = $1::review_status,
                 comments      = COALESCE($2, pr.comments),
                 scores        = COALESCE($6::jsonb, pr.scores),
                 revisions     = COALESCE($7, pr.revisions),
                 reviewed_at   = CASE WHEN $3 THEN CURRENT_TIMESTAMP ELSE pr.reviewed_at END
             FROM manuscripts m
             WHERE pr.manuscript_id = m.manuscript_id
               AND m.project_id = $4
               AND pr.reviewer_id = $5
             RETURNING pr.review_id AS id, pr.review_id AS "reviewId", m.project_id AS "projectId", pr.review_status AS status, pr.comments, pr.scores, pr.revisions, pr.reviewed_at AS "reviewedAt"`,
            [reviewStatus, comments ?? null, Boolean(final), projectId, req.userId, scores ? JSON.stringify(scores) : null, revisions ?? null]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Assigned review not found for this project.' });
        }

        // If marked final, also update the project's workflow status
        if (final) {
            const projectStatusMap = {
                APPROVED: 'APPROVED',
                REJECTED: 'REJECTED',
                REVISION_REQUIRED: 'REVISION_REQUESTED',
            };
            const nextProjectStatus = projectStatusMap[reviewStatus];
            if (nextProjectStatus) {
                await query(
                    `UPDATE research_projects SET status = $1::project_status WHERE project_id = $2`,
                    [nextProjectStatus, projectId]
                );
            }

            // Notify the lead researcher and linked co-authors that a peer review decision was submitted
            const projRes = await query(
                `SELECT title, lead_researcher_id FROM research_projects WHERE project_id = $1`,
                [projectId]
            );
            const proj = projRes.rows[0];
            if (proj) {
                const authorRows = await query(
                    `SELECT DISTINCT user_id FROM project_authors WHERE project_id = $1 AND user_id IS NOT NULL`,
                    [projectId]
                );
                const recipientIds = new Set([proj.lead_researcher_id, ...authorRows.rows.map(a => a.user_id)].filter(Boolean));
                const feedbackSnippet = (revisions || comments || '').trim().slice(0, 140);
                const noticeTitle = `Peer Review: ${recommendation || reviewStatus}`;
                const noticeMsg = feedbackSnippet
                    ? `"${proj.title}" was reviewed: ${feedbackSnippet}`
                    : `"${proj.title}" has a new peer review decision (${recommendation || reviewStatus}).`;
                for (const uid of recipientIds) {
                    await query(
                        `INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, 'review')`,
                        [uid, noticeTitle, noticeMsg]
                    ).catch(() => {});
                }
            }
        }

        res.json({ review: rows[0] });
    } catch (err) {
        console.error('Submit evaluation error:', err.message);
        res.status(500).json({ message: 'Unable to submit evaluation.' });
    }
}

// Lists active faculty/reviewer accounts for reviewer pool assignment
export async function getReviewers(_req, res) {
    try {
        const { rows } = await query(
            `SELECT user_id AS id,
                    (first_name || ' ' || last_name) AS name,
                    email,
                    department,
                    role
             FROM users
             WHERE is_active = TRUE AND role IN ('FACULTY', 'REVIEWER')
             ORDER BY last_name ASC, first_name ASC
             LIMIT 100`
        );

        res.json({ reviewers: rows });
    } catch (err) {
        console.error('Fetch reviewers error:', err.message);
        res.status(500).json({ message: 'Unable to load reviewers.' });
    }
}
