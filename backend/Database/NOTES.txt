


--Display all team accounts
SELECT
    first_name,
    last_name,
    student_number,
    email,
    role
FROM users
WHERE student_number IS NOT NULL
ORDER BY student_number;


--Display all 16 research projects
SELECT
    project_id,
    title,
    status,
    created_at
FROM research_projects
WHERE keywords LIKE '%sample-data%'
ORDER BY project_id;


--Display research projects with their assigned students
SELECT
    rp.title,
    u.first_name || ' ' || u.last_name AS researcher,
    rp.status
FROM research_projects rp
JOIN users u
    ON rp.lead_researcher_id = u.user_id
WHERE rp.keywords LIKE '%sample-data%'
ORDER BY rp.title;

--Display peer review results
SELECT
    rp.title,
    pr.review_status,
    pr.comments
FROM peer_reviews pr
JOIN manuscripts m
    ON pr.manuscript_id = m.manuscript_id
JOIN research_projects rp
    ON m.project_id = rp.project_id
WHERE rp.keywords LIKE '%sample-data%'
ORDER BY rp.title;

--Display publication records
SELECT
    rp.title,
    pub.publication_type,
    pub.venue_name,
    pub.publication_status
FROM publication_records pub
JOIN research_projects rp
    ON pub.project_id = rp.project_id
WHERE rp.keywords LIKE '%sample-data%'
ORDER BY rp.title;



SELECT
    current_database() AS database_name,
    current_user AS username,
    inet_server_addr() AS server_host,
    inet_server_port() AS server_port,
    version() AS postgresql_version;

	
ALTER ROLE postgres WITH PASSWORD 'admin123';



SELECT
    user_id,
    first_name,
    last_name,
    student_number,
    email,
    role,
    department
FROM users
WHERE student_number = '2023-02285-MN-0';

--to test if it reflected
SELECT
    rp.project_id,
    rp.title,
    u.first_name || ' ' || u.last_name AS lead_researcher,
    rp.status,
    rp.created_at,
    rp.updated_at
FROM research_projects rp
JOIN users u
    ON rp.lead_researcher_id = u.user_id
WHERE rp.project_id = 33;


-- another test

UPDATE research_projects
SET
    title = 'KNOWVA DATABASE INTEGRATION TEST',
    updated_at = CURRENT_TIMESTAMP
WHERE project_id = 32
RETURNING project_id, title, status, updated_at;

