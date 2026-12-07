1-- =====================================================================
-- publication_system : PostgreSQL version
-- =====================================================================
-- PostgreSQL has no "CREATE DATABASE IF NOT EXISTS" and no "USE".
-- Run these two lines once in psql (or create the DB in pgAdmin),
-- then run the rest of this script while connected to it:
--
--     CREATE DATABASE publication_system;
--     \c publication_system
-- =====================================================================

-- ---------------------------------------------------------------------
-- ENUM types (safe to re-run)
-- ---------------------------------------------------------------------
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('STUDENT', 'FACULTY', 'ADMIN', 'REVIEWER');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE project_status AS ENUM (
        'DRAFT', 'SUBMITTED', 'UNDER_REVIEW',
        'REVISION_REQUESTED', 'APPROVED', 'REJECTED'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE ai_validation_status AS ENUM ('PENDING', 'PASSED', 'FLAGGED_FOR_REVISION');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE review_status AS ENUM (
        'ASSIGNED', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED'
    );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE publication_type AS ENUM ('JOURNAL', 'CONFERENCE');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
    CREATE TYPE publication_status AS ENUM ('PREPARING', 'SUBMITTED', 'ACCEPTED', 'PUBLISHED');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ---------------------------------------------------------------------
-- 1. Users
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    user_id       INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          user_role    NOT NULL,
    department    VARCHAR(100),
    is_active     BOOLEAN      DEFAULT TRUE,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
-- 2. Research Projects
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS research_projects (
    project_id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_researcher_id INT          NOT NULL,
    title              VARCHAR(255) NOT NULL,
    abstract           TEXT,
    keywords           VARCHAR(255),
    concept_paper_url  VARCHAR(500),
    status             project_status DEFAULT 'DRAFT',
    created_at         TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lead_researcher_id) REFERENCES users(user_id)
);

-- PostgreSQL has no "ON UPDATE CURRENT_TIMESTAMP", so use a trigger.
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_research_projects_updated_at ON research_projects;
CREATE TRIGGER trg_research_projects_updated_at
    BEFORE UPDATE ON research_projects
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---------------------------------------------------------------------
-- 3. Project Authors
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS project_authors (
    author_id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id       INT          NOT NULL,
    user_id          INT          NULL,
    author_name      VARCHAR(255) NOT NULL,
    author_order     INT          NOT NULL,
    is_corresponding BOOLEAN      DEFAULT FALSE,
    affiliation      VARCHAR(255),
    FOREIGN KEY (project_id) REFERENCES research_projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)    REFERENCES users(user_id)
);

-- ---------------------------------------------------------------------
-- 4. Manuscripts
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS manuscripts (
    manuscript_id         INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id            INT          NOT NULL,
    version_number        INT          DEFAULT 1,
    file_url              VARCHAR(500) NOT NULL,
    ai_validation_status  ai_validation_status DEFAULT 'PENDING',
    similarity_score      DECIMAL(5,2),
    validation_report_url VARCHAR(500),
    uploaded_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES research_projects(project_id) ON DELETE CASCADE,
    CONSTRAINT chk_similarity CHECK (similarity_score BETWEEN 0 AND 100)
);

-- ---------------------------------------------------------------------
-- 5. Peer Reviews
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS peer_reviews (
    review_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    manuscript_id INT NOT NULL,
    reviewer_id   INT NOT NULL,
    review_status review_status DEFAULT 'ASSIGNED',
    comments      TEXT,
    reviewed_at   TIMESTAMP NULL,
    FOREIGN KEY (manuscript_id) REFERENCES manuscripts(manuscript_id),
    FOREIGN KEY (reviewer_id)   REFERENCES users(user_id)
);

-- ---------------------------------------------------------------------
-- 6. Publication Records (manuscript_id folded in from the ALTER)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS publication_records (
    publication_id     INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id         INT          NOT NULL,
    manuscript_id      INT          NULL,
    publication_type   publication_type NOT NULL,
    venue_name         VARCHAR(255) NOT NULL,
    submission_date    DATE,
    publication_date   DATE,
    publication_status publication_status DEFAULT 'PREPARING',
    doi_or_link        VARCHAR(500),
    FOREIGN KEY (project_id) REFERENCES research_projects(project_id),
    CONSTRAINT fk_pub_manuscript
        FOREIGN KEY (manuscript_id) REFERENCES manuscripts(manuscript_id)
);

-- ---------------------------------------------------------------------
-- 7. Workflow History (BIGINT id and created_at folded in from the ALTERs)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS workflow_history (
    history_id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id        INT          NOT NULL,
    action_by_user_id INT          NOT NULL,
    stage_name        VARCHAR(100) NOT NULL,
    action_taken      VARCHAR(100) NOT NULL,
    remarks           TEXT,
    created_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id)        REFERENCES research_projects(project_id),
    FOREIGN KEY (action_by_user_id) REFERENCES users(user_id)
);

-- ---------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_projects_status          ON research_projects (status);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_status  ON peer_reviews (reviewer_id, review_status);
CREATE INDEX IF NOT EXISTS idx_pub_status               ON publication_records (publication_status);
CREATE INDEX IF NOT EXISTS idx_history_project_time     ON workflow_history (project_id, created_at);
