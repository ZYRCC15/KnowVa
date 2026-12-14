import fs from 'fs/promises';
import path from 'path';
import { query } from '../db/pool.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';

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
        reviewer: row.reviewer_name || undefined,
        reviewerEmail: row.reviewer_email || undefined,
        advisorEmail: row.reviewer_email || undefined,
        title: row.title,
        abstract: row.abstract || '',
        keywords: row.keywords || '',
        conceptPaperUrl: row.concept_paper_url || null,
        status: label,
        stage: label,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        authors: [],
        sections: {
            Title: row.title || '',
            Abstract: row.abstract || '',
            Keywords: row.keywords || '',
        },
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
                    ) AS is_published,
                    (
                        SELECT u_rev.email
                        FROM manuscripts m_rev
                        JOIN peer_reviews pr_rev ON pr_rev.manuscript_id = m_rev.manuscript_id
                        JOIN users u_rev ON u_rev.user_id = pr_rev.reviewer_id
                        WHERE m_rev.project_id = rp.project_id
                        ORDER BY pr_rev.review_id DESC
                        LIMIT 1
                    ) AS reviewer_email,
                    (
                        SELECT (u_rev.first_name || ' ' || u_rev.last_name)
                        FROM manuscripts m_rev
                        JOIN peer_reviews pr_rev ON pr_rev.manuscript_id = m_rev.manuscript_id
                        JOIN users u_rev ON u_rev.user_id = pr_rev.reviewer_id
                        WHERE m_rev.project_id = rp.project_id
                        ORDER BY pr_rev.review_id DESC
                        LIMIT 1
                    ) AS reviewer_name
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

            // Batch-fetch uploaded manuscripts/documents so Research Details -> Documents renders real links
            const msResult = await query(
                `SELECT manuscript_id, project_id, version_number, file_url, uploaded_at
                 FROM manuscripts
                 WHERE project_id = ANY($1::int[])
                 ORDER BY version_number DESC, manuscript_id DESC`,
                [projectIds]
            );
            const filesByProject = new Map();
            for (const m of msResult.rows) {
                if (/^PROJECT-\d+-V1\.pdf$/.test(m.file_url || '')) continue;
                if (!filesByProject.has(m.project_id)) filesByProject.set(m.project_id, []);
                const rawName = decodeURIComponent(String(m.file_url || '').split('/').pop() || `Document v${m.version_number}`);
                const cleanName = rawName.replace(/-\d{13}(\.[^.]+)$/, '$1');
                filesByProject.get(m.project_id).push({
                    id: m.manuscript_id,
                    name: cleanName,
                    url: m.file_url,
                    version: m.version_number,
                    uploadedAt: m.uploaded_at,
                });
            }
            for (const p of projects) {
                p.files = filesByProject.get(p.id) || [];
            }
        }

        res.json({ projects });
    } catch (err) {
        console.error('Fetch projects error:', err.message);
        res.status(500).json({ message: 'Unable to load research projects.' });
    }
}

// Assigns a faculty reviewer/adviser to a project by creating an initial manuscript + peer_reviews row if needed
async function assignReviewerIfPresent(projectId, targetEmail, fallbackFileUrl = null) {
    const normalized = String(targetEmail || '').trim().toLowerCase();
    if (!normalized) return null;

    const reviewerRes = await query(
        `SELECT user_id, email FROM users WHERE lower(email) = $1 AND is_active = TRUE`,
        [normalized]
    );
    const reviewer = reviewerRes.rows[0];
    if (!reviewer) return null;

    const existingMs = await query(
        `SELECT manuscript_id FROM manuscripts WHERE project_id = $1 ORDER BY version_number DESC LIMIT 1`,
        [projectId]
    );
    const manuscriptId = existingMs.rows[0]?.manuscript_id || (await query(
        `INSERT INTO manuscripts (project_id, version_number, file_url)
         VALUES ($1, 1, $2) RETURNING manuscript_id`,
        [projectId, fallbackFileUrl || `PROJECT-${projectId}-V1.pdf`]
    )).rows[0].manuscript_id;

    const existingReview = await query(
        `SELECT review_id FROM peer_reviews WHERE manuscript_id = $1 AND reviewer_id = $2`,
        [manuscriptId, reviewer.user_id]
    );
    if (!existingReview.rows[0]) {
        await query(
            `INSERT INTO peer_reviews (manuscript_id, reviewer_id, review_status)
             VALUES ($1, $2, 'ASSIGNED'::review_status)`,
            [manuscriptId, reviewer.user_id]
        );
    }
    return reviewer.email;
}

// Creates a new research project (as DRAFT or SUBMITTED) for the signed-in user
export async function createProject(req, res) {
    try {
        const { title, abstract, keywords, conceptPaperUrl, submit, advisorEmail, reviewerEmail } = req.body || {};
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

        const project = rows[0];
        const targetReviewerEmail = (reviewerEmail || advisorEmail || '').trim().toLowerCase();

        // If a faculty adviser/reviewer was selected, create an initial manuscript + peer_reviews assignment
        if (targetReviewerEmail) {
            const reviewerRes = await query(
                `SELECT user_id, email FROM users WHERE lower(email) = $1 AND is_active = TRUE`,
                [targetReviewerEmail]
            );
            const reviewer = reviewerRes.rows[0];
            if (reviewer) {
                const msRes = await query(
                    `INSERT INTO manuscripts (project_id, version_number, file_url)
                     VALUES ($1, 1, $2)
                     RETURNING manuscript_id`,
                    [project.project_id, conceptPaperUrl || `PROJECT-${project.project_id}-V1.pdf`]
                );
                await query(
                    `INSERT INTO peer_reviews (manuscript_id, reviewer_id, review_status)
                     VALUES ($1, $2, 'ASSIGNED'::review_status)`,
                    [msRes.rows[0].manuscript_id, reviewer.user_id]
                );
                project.reviewer_email = reviewer.email;
            }
        }

        res.status(201).json({ project: formatProject(project) });
    } catch (err) {
        console.error('Create project error:', err.message);
        res.status(500).json({ message: 'Unable to create research project.' });
    }
}

// Updates an existing research project (title, abstract, keywords, status) if the user is authorized
export async function updateProject(req, res) {
    try {
        const { title, abstract, keywords, conceptPaperUrl, status, sections, reviewerEmail, advisorEmail } = req.body || {};
        const nextTitle = title ?? (sections?.Title || null);
        const nextAbstract = abstract ?? (sections?.Abstract || null);
        const rawKeywords = keywords ?? sections?.Keywords;
        const keywordsText = Array.isArray(rawKeywords) ? rawKeywords.join(', ') : (rawKeywords ?? null);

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
                ? [nextTitle ?? null, nextAbstract ?? null, keywordsText, conceptPaperUrl ?? null, status ?? null, req.params.id, req.userId]
                : [nextTitle ?? null, nextAbstract ?? null, keywordsText, conceptPaperUrl ?? null, status ?? null, req.params.id]
        );

        if (!rows[0]) {
            return res.status(404).json({ message: 'Research project not found or not permitted.' });
        }

        const assignedEmail = await assignReviewerIfPresent(req.params.id, reviewerEmail || advisorEmail, conceptPaperUrl);
        if (assignedEmail) rows[0].reviewer_email = assignedEmail;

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
        const baseName = path.basename(req.file.originalname || 'manuscript', ext)
            .replace(/[^a-zA-Z0-9._-]+/g, '_')
            .replace(/^_+|_+$/g, '') || 'manuscript';
        const stampedBase = `${baseName}-${Date.now()}`;
        const filename = `${stampedBase}${ext}`;

        // Upload to Cloudinary with a readable publicId derived from the user's original filename
        const cloud = await uploadToCloudinary({
            buffer: req.file.buffer,
            filename,
            mimetype: req.file.mimetype,
            folder: 'knowva/manuscripts',
            resourceType: 'auto',
            publicId: stampedBase,
        });

        let fileUrl;
        if (cloud) {
            fileUrl = cloud.url;
        } else {
            const manuscriptsDir = path.resolve('uploaded', 'manuscripts');
            await fs.mkdir(manuscriptsDir, { recursive: true });
            await fs.writeFile(path.join(manuscriptsDir, filename), req.file.buffer);
            fileUrl = `${req.protocol}://${req.get('host')}/uploaded/manuscripts/${filename}`;
        }

        // Replace placeholder V1 row if one exists from reviewer assignment; otherwise insert next version
        const placeholder = await query(
            `UPDATE manuscripts
             SET file_url = $1, uploaded_at = CURRENT_TIMESTAMP
             WHERE project_id = $2 AND file_url = $3
             RETURNING manuscript_id AS id, project_id AS "projectId", version_number AS version,
                       file_url AS "fileUrl", ai_validation_status AS "aiValidationStatus",
                       uploaded_at AS "uploadedAt"`,
            [fileUrl, projectId, `PROJECT-${projectId}-V1.pdf`]
        );

        const rows = placeholder.rows.length
            ? placeholder.rows
            : (await query(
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
            )).rows;

        res.status(201).json({ manuscript: rows[0] });
    } catch (err) {
        console.error('Upload manuscript error:', err.message);
        res.status(500).json({ message: 'Unable to upload manuscript.' });
    }
}

// Runs a server-side text similarity check against existing projects and stores the result in manuscripts
export async function validateProjectReadiness(req, res) {
    try {
        const projectId = Number(req.params.id);
        const targetResult = await query(
            `SELECT project_id, title, abstract, keywords FROM research_projects WHERE project_id = $1`,
            [projectId]
        );
        const target = targetResult.rows[0];
        if (!target) {
            return res.status(404).json({ message: 'Research project not found.' });
        }

        // Tokenize target text and compute max Jaccard word-overlap against other projects
        const tokenize = (text) => new Set(
            String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 3)
        );
        const targetWords = tokenize(`${target.title} ${target.abstract} ${target.keywords}`);

        const others = await query(
            `SELECT title, abstract, keywords FROM research_projects WHERE project_id != $1 LIMIT 100`,
            [projectId]
        );

        let maxScore = 0;
        for (const other of others.rows) {
            const otherWords = tokenize(`${other.title} ${other.abstract} ${other.keywords}`);
            if (targetWords.size === 0 || otherWords.size === 0) continue;
            let intersection = 0;
            for (const w of targetWords) {
                if (otherWords.has(w)) intersection++;
            }
            const union = targetWords.size + otherWords.size - intersection;
            const score = union > 0 ? (intersection / union) * 100 : 0;
            if (score > maxScore) maxScore = score;
        }

        const similarityScore = Number(maxScore.toFixed(2));
        const aiStatus = similarityScore >= 25 ? 'FLAGGED_FOR_REVISION' : 'PASSED';

        // Update the latest manuscript record for this project if one exists
        await query(
            `UPDATE manuscripts
             SET ai_validation_status = $1::ai_validation_status,
                 similarity_score     = $2
             WHERE manuscript_id = (
                 SELECT manuscript_id FROM manuscripts WHERE project_id = $3 ORDER BY version_number DESC LIMIT 1
             )`,
            [aiStatus, similarityScore, projectId]
        );

        res.json({
            validation: {
                projectId,
                status: aiStatus,
                similarityScore,
                checkedAt: new Date().toISOString(),
            },
        });
    } catch (err) {
        console.error('Validate readiness error:', err.message);
        res.status(500).json({ message: 'Unable to run similarity validation.' });
    }
}
