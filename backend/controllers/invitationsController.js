import crypto from 'crypto';
import { query } from '../db/pool.js';
import { sendInvitationEmail } from '../utils/mailer.js';

// Fetches invitations scoped to the signed-in user's projects
export async function getInvitations(req, res) {
    try {
        const { rows } = await query(
            `SELECT i.invitation_id AS id, i.project_id AS "projectId", i.name, i.email,
                    i.role, i.type, i.status, i.created_at AS "createdAt"
             FROM invitations i
             JOIN research_projects rp ON rp.project_id = i.project_id
             WHERE rp.lead_researcher_id = $1
             ORDER BY i.created_at DESC
             LIMIT 100`,
            [req.userId]
        );

        res.json({ invitations: rows });
    } catch (err) {
        // Gracefully return an empty list if the invitations table hasn't been created yet
        if (err.code === '42P01') {
            return res.json({ invitations: [] });
        }
        console.error('Fetch invitations error:', err.message);
        res.status(500).json({ message: 'Unable to load invitations.' });
    }
}

// Creates a co-author invitation for a research project
export async function createProjectInvitation(req, res) {
    try {
        const { name, email, role, type } = req.body || {};
        if (!name || !email) {
            return res.status(400).json({ message: 'Invitee name and email are required.' });
        }

        const token = crypto.randomBytes(24).toString('hex');
        const normalizedEmail = email.trim().toLowerCase();

        try {
            const { rows } = await query(
                `INSERT INTO invitations (project_id, invited_by, name, email, role, type, token, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, 'Queued')
                 RETURNING invitation_id AS id, project_id AS "projectId", name, email, role, type, status, created_at AS "createdAt"`,
                [req.params.id, req.userId, name.trim(), normalizedEmail, role || 'Co-Author', type || 'Contributor', token]
            );
            const invitation = rows[0];
            try {
                const mailResult = await sendInvitationEmail({
                    to: normalizedEmail,
                    name: name.trim(),
                    projectId: req.params.id,
                    token,
                });
                if (mailResult.delivered) {
                    await query(`UPDATE invitations SET status = 'Sent' WHERE invitation_id = $1`, [invitation.id]);
                    invitation.status = 'Sent';
                }
            } catch (mailErr) {
                console.error('Invitation email delivery failed:', mailErr.message);
                await query(`UPDATE invitations SET status = 'Failed' WHERE invitation_id = $1`, [invitation.id]).catch(() => {});
                invitation.status = 'Failed';
            }
            return res.status(202).json({ invitation });
        } catch (err) {
            if (err.code === '42P01') {
                await sendInvitationEmail({
                    to: normalizedEmail,
                    name: name.trim(),
                    projectId: req.params.id,
                    token,
                });
                return res.status(202).json({
                    invitation: {
                        id: `INV-${Date.now()}`,
                        projectId: req.params.id,
                        name: name.trim(),
                        email: normalizedEmail,
                        role: role || 'Co-Author',
                        type: type || 'Contributor',
                        status: 'Queued',
                        createdAt: new Date().toISOString(),
                    },
                });
            }
            throw err;
        }
    } catch (err) {
        console.error('Create invitation error:', err.message);
        res.status(500).json({ message: 'Unable to create invitation.' });
    }
}

// Validates an invitation token before acceptance
export async function validateInvitation(req, res) {
    try {
        const token = req.query?.token;
        if (!token) {
            return res.status(400).json({ message: 'Invitation token is required.' });
        }

        const { rows } = await query(
            `SELECT i.project_id AS "projectId", rp.title AS "projectTitle", i.role, i.email, i.expires_at AS "expiresAt"
             FROM invitations i
             JOIN research_projects rp ON rp.project_id = i.project_id
             WHERE i.token = $1 AND i.status != 'Accepted'`,
            [token]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Invitation not found or already used.' });
        }

        const row = rows[0];
        const [local, domain] = row.email.split('@');
        const emailMasked = `${local.slice(0, 2)}***@${domain}`;

        res.json({
            invitation: {
                projectId: row.projectId,
                projectTitle: row.projectTitle,
                role: row.role,
                emailMasked,
                expiresAt: row.expiresAt,
            },
        });
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(404).json({ message: 'Invitation not found.' });
        }
        console.error('Validate invitation error:', err.message);
        res.status(500).json({ message: 'Unable to validate invitation.' });
    }
}

// Accepts an invitation for the currently signed-in user
export async function acceptInvitation(req, res) {
    try {
        const { token } = req.body || {};
        if (!token) {
            return res.status(400).json({ message: 'Invitation token is required.' });
        }

        const { rows } = await query(
            `UPDATE invitations
             SET status = 'Accepted'
             WHERE token = $1 AND status != 'Accepted'
             RETURNING project_id AS "projectId", name, role`,
            [token]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Invitation not found or already accepted.' });
        }

        res.json({ ok: true, invitation: rows[0] });
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(404).json({ message: 'Invitation not found.' });
        }
        console.error('Accept invitation error:', err.message);
        res.status(500).json({ message: 'Unable to accept invitation.' });
    }
}

// Resends an existing pending invitation email
export async function resendInvitation(req, res) {
    try {
        const { rows } = await query(
            `SELECT invitation_id AS id, project_id AS "projectId", name, email, token
             FROM invitations
             WHERE invitation_id = $1 AND status != 'Accepted'`,
            [req.params.id]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Pending invitation not found.' });
        }

        const inv = rows[0];
        const mailResult = await sendInvitationEmail({
            to: inv.email,
            name: inv.name,
            projectId: inv.projectId,
            token: inv.token,
        });

        res.json({ ok: true, mode: mailResult.mode });
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(404).json({ message: 'Invitation not found.' });
        }
        console.error('Resend invitation error:', err.message);
        res.status(500).json({ message: 'Unable to resend invitation.' });
    }
}

// Revokes (deletes) a pending invitation
export async function revokeInvitation(req, res) {
    try {
        const { rowCount } = await query(
            `DELETE FROM invitations WHERE invitation_id = $1 AND status != 'Accepted'`,
            [req.params.id]
        );

        if (!rowCount) {
            return res.status(404).json({ message: 'Pending invitation not found.' });
        }

        res.status(204).end();
    } catch (err) {
        if (err.code === '42P01') {
            return res.status(204).end();
        }
        console.error('Revoke invitation error:', err.message);
        res.status(500).json({ message: 'Unable to revoke invitation.' });
    }
}
