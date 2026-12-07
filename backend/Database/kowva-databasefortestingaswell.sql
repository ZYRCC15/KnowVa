-- =====================================================================
-- publication_system : DEMO SCRIPT
-- =====================================================================


-- =====================================================================
-- SECTION 1: Show that the tables exist
-- =====================================================================
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Show the columns of one table
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'research_projects'
ORDER BY ordinal_position;


-- =====================================================================
-- SECTION 2: Load sample data (run this section ONCE only)
-- =====================================================================

-- 2a. Users (Ana is skipped automatically if she already exists)
INSERT INTO users (first_name, last_name, email, password_hash, role, department)
VALUES
    ('Ana',   'Cruz',   'ana@example.com',          'hashed_pw_here', 'STUDENT',  'Computer Science'),
    ('Ben',   'Reyes',  'ben.reyes@example.com',    'hashed_pw_2',    'FACULTY',  'Computer Science'),
    ('Carla', 'Santos', 'carla.santos@example.com', 'hashed_pw_3',    'REVIEWER', 'Engineering'),
    ('Admin', 'User',   'admin@example.com',        'hashed_pw_4',    'ADMIN',    'Research Office')
ON CONFLICT (email) DO NOTHING;

-- 2b. A research project led by Ana
INSERT INTO research_projects (lead_researcher_id, title, abstract, keywords, status)
SELECT user_id,
       'AI-Based Plagiarism Detection for Student Theses',
       'This study proposes a system that detects similarity between student theses and published work.',
       'AI, plagiarism, NLP',
       'SUBMITTED'::project_status
FROM users
WHERE email = 'ana@example.com';

-- 2c. Authors (Ana is the corresponding author, Ben is second author)
INSERT INTO project_authors (project_id, user_id, author_name, author_order, is_corresponding, affiliation)
SELECT p.project_id, u.user_id, u.first_name || ' ' || u.last_name, 1, TRUE, 'Computer Science'
FROM research_projects p, users u
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
  AND u.email = 'ana@example.com';

INSERT INTO project_authors (project_id, user_id, author_name, author_order, is_corresponding, affiliation)
SELECT p.project_id, u.user_id, u.first_name || ' ' || u.last_name, 2, FALSE, 'Computer Science'
FROM research_projects p, users u
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
  AND u.email = 'ben.reyes@example.com';

-- 2d. A manuscript that passed the AI validation
INSERT INTO manuscripts (project_id, version_number, file_url, ai_validation_status, similarity_score)
SELECT project_id, 1,
       'https://files.example.com/manuscripts/plagiarism_detection_v1.pdf',
       'PASSED'::ai_validation_status,
       12.50
FROM research_projects
WHERE title = 'AI-Based Plagiarism Detection for Student Theses';

-- 2e. A peer review by Carla
INSERT INTO peer_reviews (manuscript_id, reviewer_id, review_status, comments, reviewed_at)
SELECT m.manuscript_id, u.user_id,
       'APPROVED'::review_status,
       'Well written and methodologically sound.',
       CURRENT_TIMESTAMP
FROM manuscripts m
JOIN research_projects p ON p.project_id = m.project_id
CROSS JOIN users u
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
  AND u.email = 'carla.santos@example.com'
LIMIT 1;

-- 2f. A publication record
INSERT INTO publication_records
    (project_id, manuscript_id, publication_type, venue_name, submission_date, publication_status)
SELECT p.project_id, m.manuscript_id,
       'JOURNAL'::publication_type,
       'International Journal of Computer Science',
       CURRENT_DATE,
       'SUBMITTED'::publication_status
FROM research_projects p
JOIN manuscripts m ON m.project_id = p.project_id
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
LIMIT 1;

-- 2g. Workflow history (audit trail)
INSERT INTO workflow_history (project_id, action_by_user_id, stage_name, action_taken, remarks)
SELECT p.project_id, u.user_id, 'Submission', 'Submitted manuscript', 'Initial submission by student'
FROM research_projects p, users u
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
  AND u.email = 'ana@example.com';

INSERT INTO workflow_history (project_id, action_by_user_id, stage_name, action_taken, remarks)
SELECT p.project_id, u.user_id, 'Peer Review', 'Approved', 'Reviewer approved the manuscript'
FROM research_projects p, users u
WHERE p.title = 'AI-Based Plagiarism Detection for Student Theses'
  AND u.email = 'carla.santos@example.com';


-- =====================================================================
-- SECTION 3: Show the data
-- =====================================================================
SELECT * FROM users;
SELECT * FROM research_projects;
SELECT * FROM manuscripts;


-- =====================================================================
-- SECTION 4: Show the tables working together (JOIN)
-- =====================================================================

-- Full picture of a project: lead researcher, manuscript, review, reviewer
SELECT p.title,
       p.status                         AS project_status,
       u.first_name || ' ' || u.last_name  AS lead_researcher,
       m.version_number,
       m.similarity_score,
       m.ai_validation_status,
       r.review_status,
       rv.first_name || ' ' || rv.last_name AS reviewer
FROM research_projects p
JOIN users u            ON u.user_id = p.lead_researcher_id
LEFT JOIN manuscripts m ON m.project_id = p.project_id
LEFT JOIN peer_reviews r ON r.manuscript_id = m.manuscript_id
LEFT JOIN users rv      ON rv.user_id = r.reviewer_id;

-- Authors of each project, in order
SELECT p.title, a.author_order, a.author_name, a.is_corresponding
FROM project_authors a
JOIN research_projects p ON p.project_id = a.project_id
ORDER BY p.title, a.author_order;

-- Audit trail: who did what, and when
SELECT p.title, h.stage_name, h.action_taken,
       u.first_name || ' ' || u.last_name AS done_by,
       h.created_at
FROM workflow_history h
JOIN research_projects p ON p.project_id = h.project_id
JOIN users u             ON u.user_id = h.action_by_user_id
ORDER BY h.created_at;

-- Summary: number of projects per status
SELECT status, COUNT(*) AS total
FROM research_projects
GROUP BY status;


-- =====================================================================
-- SECTION 5: Show the automatic updated_at trigger
-- Note the updated_at value, run the UPDATE, then run the SELECT again.
-- =====================================================================
SELECT title, status, created_at, updated_at FROM research_projects;

UPDATE research_projects
SET status = 'UNDER_REVIEW'
WHERE title = 'AI-Based Plagiarism Detection for Student Theses';

SELECT title, status, created_at, updated_at FROM research_projects;


-- =====================================================================
-- SECTION 6: Show that bad data is rejected
-- Run each statement ON ITS OWN. Each one is EXPECTED to fail.
-- =====================================================================

-- (a) Invalid role -> error: invalid input value for enum user_role
INSERT INTO users (first_name, last_name, email, password_hash, role)
VALUES ('Test', 'User', 'test@example.com', 'pw', 'HACKER');

-- (b) Duplicate email -> error: duplicate key violates unique constraint
INSERT INTO users (first_name, last_name, email, password_hash, role)
VALUES ('Ana', 'Again', 'ana@example.com', 'pw', 'STUDENT');

-- (c) Similarity score above 100 -> error: violates check constraint chk_similarity
INSERT INTO manuscripts (project_id, file_url, similarity_score)
VALUES ((SELECT MIN(project_id) FROM research_projects), 'test.pdf', 150);

-- (d) Project with a user that does not exist -> error: violates foreign key constraint
INSERT INTO research_projects (lead_researcher_id, title)
VALUES (999999, 'Project with no valid researcher');