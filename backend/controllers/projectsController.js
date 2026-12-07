import fs from 'fs/promises';
import path from 'path';
import { query } from '../db/pool.js';

// Maps database project_status enum values to human-readable frontend stages
const STATUS_TO_STAGE = {
    DRAFT: 'Draft',
    SUBMITTED: 'Submitted',
    UNDER_REVIEW: 'Under Review',
    REVISION_REQUESTED: 'Revision Required',
    APPROVED: 'Approved',
    REJECTED: 'Rejected',
};

// Formats a database research_projects row into the shape expected by the KnowVa frontend
function formatProject(row) {
    const label = row.is_published
        ? 'Published'
        : (STATUS_TO_STAGE[row.status] || row.status);
    return {
        id: row.project_id,
        leadResearcherId: row.lead_researcher_id,
        leadResearcherName: row.lead_researcher_name || undefined,
        lead: row.lead_researcher_name || undefined,
        email: row.lead_email || undefined,
        department: row.department || '',
        title: row.title,
        abstract: row.abstract || '',
        keywords: row.keywords || '',
        conceptPaperUrl: row.concept_paper_url || null,
        status: label,
        stage: label,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        authors: [],
    };
}

// Fetches research projects permitted for the current user (students see their own; faculty/admin see all)
export async function getProjects(req, res) {
    try {
        // Look up the signed-in user's role to scope the query
        const userResult = await query(
            `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
            [req.userId]
        );
        const role = userResult.rows[0]?.role;
        if (!role) {
            return res.status(401).json({ message: 'User session is invalid.' });
        }

        const isStudent = role === 'STUDENT';
        const { rows } = await query(
            `SELECT rp.project_id, rp.lead_researcher_id, rp.title, rp.abstract,
                    rp.keywords, rp.concept_paper_url, rp.status, rp.created_at, rp.updated_at,
                    (u.first_name || ' ' || u.last_name) AS lead_researcher_name,
                    u.email AS lead_email,
                    u.department,
                    EXISTS (
                        SELECT 1 FROM publication_records pub
                        WHERE pub.project_id = rp.project_id AND pub.publication_status = 'PUBLISHED'
                    ) AS is_published
             FROM research_projects rp
             JOIN users u ON u.user_id = rp.lead_researcher_id
             ${isStudent ? `WHERE rp.lead_researcher_id = $1 OR rp.status = 'APPROVED' OR EXISTS (
                 SELECT 1 FROM publication_records pub
                 WHERE pub.project_id = rp.project_id AND pub.publication_status = 'PUBLISHED'
             )` : ''}
             ORDER BY rp.updated_at DESC
             LIMIT 100`,
            isStudent ? [req.userId] : []
        );

        const projects = rows.map(formatProject);
        if (projects.length > 0) {
            const projectIds = projects.map(p => p.id);
            const authorsResult = await query(
                `SELECT pa.project_id, pa.user_id, pa.author_name, pa.author_order,
                        pa.is_corresponding, pa.affiliation, u.email
                 FROM project_authors pa
                 LEFT JOIN users u ON u.user_id = pa.user_id
                 WHERE pa.project_id = ANY($1::int[])
                 ORDER BY pa.author_order ASC`,
                [projectIds]
            );

            const byProject = new Map();
            for (const a of authorsResult.rows) {
                if (!byProject.has(a.project_id)) byProject.set(a.project_id, []);
                byProject.get(a.project_id).push({
                    id: a.user_id,
                    name: a.author_name,
                    email: a.email || '',
                    role: a.is_corresponding ? 'Lead Author' : 'Co-Author',
                    type: a.user_id ? 'Internal' : 'External',
                    affiliation: a.affiliation || '',
                    linkStatus: a.user_id ? 'Linked' : 'External',
                });
            }

            for (const p of projects) {
                const list = byProject.get(p.id) || [];
                if (list.length === 0 && p.email) {
                    list.push({
                        id: p.leadResearcherId,
                        name: p.leadResearcherName || p.email,
                        email: p.email,
                        role: 'Lead Author',
                        type: 'Internal',
                        linkStatus: 'Linked',
                    });
                }
                p.authors = list;
            }
        }

        res.json({ projects });
    } catch (err) {
        console.error('Fetch projects error:', err.message);
        res.status(500).json({ message: 'Unable to load research projects.' });
    }
}

// Creates a new research project (as DRAFT or SUBMITTED) for the signed-in user
export async function createProject(req, res) {
    try {
        const { title, abstract, keywords, conceptPaperUrl, submit } = req.body || {};
        if (!title || !title.trim()) {
            return res.status(400).json({ message: 'Project title is required.' });
        }

        const status = submit ? 'SUBMITTED' : 'DRAFT';
        const keywordsText = Array.isArray(keywords) ? keywords.join(', ') : (keywords || null);

        const { rows } = await query(
            `INSERT INTO research_projects (lead_researcher_id, title, abstract, keywords, concept_paper_url, status)
             VALUES ($1, $2, $3, $4, $5, $6::project_status)
             RETURNING project_id, lead_researcher_id, title, abstract, keywords, concept_paper_url, status, created_at, updated_at`,
            [req.userId, title.trim(), abstract || null, keywordsText, conceptPaperUrl || null, status]
        );

        res.status(201).json({ project: formatProject(rows[0]) });
    } catch (err) {
        console.error('Create project error:', err.message);
        res.status(500).json({ message: 'Unable to create research project.' });
    }
}

// Updates an existing research project (title, abstract, keywords, status) if the user is authorized
export async function updateProject(req, res) {
    try {
        const { title, abstract, keywords, conceptPaperUrl, status } = req.body || {};
        const keywordsText = Array.isArray(keywords) ? keywords.join(', ') : (keywords ?? null);

        // Verify ownership for students; faculty/admin can update any project
        const userResult = await query(
            `SELECT role FROM users WHERE user_id = $1 AND is_active = TRUE`,
            [req.userId]
        );
        const role = userResult.rows[0]?.role;
        const isStudent = role === 'STUDENT';

        const { rows } = await query(
            `UPDATE research_projects
             SET title             = COALESCE($1, title),
                 abstract          = COALESCE($2, abstract),
                 keywords          = COALESCE($3, keywords),
                 concept_paper_url = COALESCE($4, concept_paper_url),
                 status            = COALESCE($5::project_status, status)
             WHERE project_id = $6
               ${isStudent ? 'AND lead_researcher_id = $7' : ''}
             RETURNING project_id, lead_researcher_id, title, abstract, keywords, concept_paper_url, status, created_at, updated_at`,
            isStudent
                ? [title ?? null, abstract ?? null, keywordsText, conceptPaperUrl ?? null, status ?? null, req.params.id, req.userId]
                : [title ?? null, abstract ?? null, keywordsText, conceptPaperUrl ?? null, status ?? null, req.params.id]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Research project not found or not permitted.' });
        }

        res.json({ project: formatProject(rows[0]) });
    } catch (err) {
        console.error('Update project error:', err.message);
        res.status(500).json({ message: 'Unable to update research project.' });
    }
}

// Lists all uploaded manuscript versions for a given research project
export async function getProjectManuscripts(req, res) {
    try {
        const { rows } = await query(
            `SELECT manuscript_id AS id, project_id AS "projectId", version_number AS version,
                    file_url AS "fileUrl", ai_validation_status AS "aiValidationStatus",
                    similarity_score AS "similarityScore", uploaded_at AS "uploadedAt"
             FROM manuscripts
             WHERE project_id = $1
             ORDER BY version_number DESC`,
            [req.params.id]
        );

        res.json({ manuscripts: rows });
    } catch (err) {
        console.error('Fetch manuscripts error:', err.message);
        res.status(500).json({ message: 'Unable to load manuscripts.' });
    }
}

// Saves an uploaded PDF/DOC/DOCX manuscript to /uploaded/manuscripts and records a new version in Neon
export async function uploadManuscript(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Please attach a PDF, DOC, or DOCX manuscript.' });
        }

        const projectId = req.params.id;
        const ext = path.extname(req.file.originalname || '').toLowerCase() || '.pdf';
        const manuscriptsDir = path.resolve('uploaded', 'manuscripts');
        await fs.mkdir(manuscriptsDir, { recursive: true });

        const filename = `project-${projectId}-${Date.now()}${ext}`;
        await fs.writeFile(path.join(manuscriptsDir, filename), req.file.buffer);
        const fileUrl = `${req.protocol}://${req.get('host')}/uploaded/manuscripts/${filename}`;

        // Increment version_number automatically for each new upload on this project
        const { rows } = await query(
            `INSERT INTO manuscripts (project_id, version_number, file_url)
             VALUES (
                 $1,
                 (SELECT COALESCE(MAX(version_number), 0) + 1 FROM manuscripts WHERE project_id = $1),
                 $2
             )
             RETURNING manuscript_id AS id, project_id AS "projectId", version_number AS version,
                       file_url AS "fileUrl", ai_validation_status AS "aiValidationStatus",
                       uploaded_at AS "uploadedAt"`,
            [projectId, fileUrl]
        );

        res.status(201).json({ manuscript: rows[0] });
    } catch (err) {
        console.error('Upload manuscript error:', err.message);
        res.status(500).json({ message: 'Unable to upload manuscript.' });
    }
}
