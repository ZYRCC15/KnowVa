-- Seeds 3 projects for Juan M. Dela Cruz (user_id = 19) across DRAFT, SUBMITTED, and UNDER_REVIEW,
-- plus manuscript and peer_review records so every tab renders data for Juan.
WITH p_draft AS (
    INSERT INTO public.research_projects (lead_researcher_id, title, abstract, keywords, status)
    VALUES (19, 'KnowVa Draft Study: Smart Campus IoT', 'Draft abstract for testing the Drafts tab.', 'iot, smart campus', 'DRAFT'::public.project_status)
    RETURNING project_id
),
p_sub AS (
    INSERT INTO public.research_projects (lead_researcher_id, title, abstract, keywords, status)
    VALUES (19, 'KnowVa Submitted Study: Edge AI Monitoring', 'Submitted abstract for testing the Submitted tab.', 'edge ai, monitoring', 'SUBMITTED'::public.project_status)
    RETURNING project_id
),
p_rev AS (
    INSERT INTO public.research_projects (lead_researcher_id, title, abstract, keywords, status)
    VALUES (19, 'KnowVa Reviewed Study: Automated Thesis Screening', 'Reviewed abstract for testing Under Review and Reviews tabs.', 'nlp, screening', 'UNDER_REVIEW'::public.project_status)
    RETURNING project_id
),
ms_rev AS (
    INSERT INTO public.manuscripts (project_id, version_number, file_url, ai_validation_status, similarity_score)
    SELECT project_id, 1, 'JUAN-REVIEW-V1.pdf', 'PASSED'::public.ai_validation_status, 9.50 FROM p_rev
    RETURNING manuscript_id
),
pr_rev AS (
    INSERT INTO public.peer_reviews (manuscript_id, reviewer_id, review_status, comments, reviewed_at)
    SELECT manuscript_id, 13, 'APPROVED'::public.review_status, 'Well-structured methodology and clear results.', CURRENT_TIMESTAMP FROM ms_rev
)
INSERT INTO public.project_authors (project_id, user_id, author_name, author_order, is_corresponding, affiliation)
SELECT project_id, 19, 'Juan M. Dela Cruz', 1, TRUE, 'Computer Engineering' FROM p_draft
UNION ALL
SELECT project_id, 19, 'Juan M. Dela Cruz', 1, TRUE, 'Computer Engineering' FROM p_sub
UNION ALL
SELECT project_id, 19, 'Juan M. Dela Cruz', 1, TRUE, 'Computer Engineering' FROM p_rev
UNION ALL
SELECT project_id, 6, 'Zyrus C. Clavo', 2, FALSE, 'Computer Engineering' FROM p_rev;
