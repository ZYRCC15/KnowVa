-- =====================================================================
-- KnowVa: Full Neon SQL Editor-Compatible Script
-- Converted from knowvva_updated_studies.sql (no \restrict or COPY blocks)
-- Safe to run in Neon Console -> SQL Editor
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Enums (safe to re-run)
DO $$ BEGIN CREATE TYPE public.ai_validation_status AS ENUM ('PENDING', 'PASSED', 'FLAGGED_FOR_REVISION'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.project_status AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'REVISION_REQUESTED', 'APPROVED', 'REJECTED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.publication_status AS ENUM ('PREPARING', 'SUBMITTED', 'ACCEPTED', 'PUBLISHED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.publication_type AS ENUM ('JOURNAL', 'CONFERENCE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.review_status AS ENUM ('ASSIGNED', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'REVISION_REQUIRED'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.user_role AS ENUM ('STUDENT', 'FACULTY', 'ADMIN', 'REVIEWER'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 2. Trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- 3. Tables
CREATE TABLE IF NOT EXISTS public.users (
    user_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL UNIQUE,
    password_hash character varying(255) NOT NULL,
    role public.user_role NOT NULL,
    department character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    student_number character varying(20) UNIQUE
);
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS avatar_url character varying(500);

CREATE TABLE IF NOT EXISTS public.research_projects (
    project_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    lead_researcher_id integer NOT NULL REFERENCES public.users(user_id),
    title character varying(255) NOT NULL,
    abstract text,
    keywords character varying(255),
    concept_paper_url character varying(500),
    status public.project_status DEFAULT 'DRAFT'::public.project_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

DROP TRIGGER IF EXISTS trg_research_projects_updated_at ON public.research_projects;
CREATE TRIGGER trg_research_projects_updated_at BEFORE UPDATE ON public.research_projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.project_authors (
    author_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id integer NOT NULL REFERENCES public.research_projects(project_id) ON DELETE CASCADE,
    user_id integer REFERENCES public.users(user_id),
    author_name character varying(255) NOT NULL,
    author_order integer NOT NULL,
    is_corresponding boolean DEFAULT false,
    affiliation character varying(255)
);

CREATE TABLE IF NOT EXISTS public.manuscripts (
    manuscript_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id integer NOT NULL REFERENCES public.research_projects(project_id) ON DELETE CASCADE,
    version_number integer DEFAULT 1,
    file_url character varying(500) NOT NULL,
    ai_validation_status public.ai_validation_status DEFAULT 'PENDING'::public.ai_validation_status,
    similarity_score numeric(5,2),
    validation_report_url character varying(500),
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_similarity CHECK (((similarity_score >= (0)::numeric) AND (similarity_score <= (100)::numeric)))
);

CREATE TABLE IF NOT EXISTS public.peer_reviews (
    review_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    manuscript_id integer NOT NULL REFERENCES public.manuscripts(manuscript_id),
    reviewer_id integer NOT NULL REFERENCES public.users(user_id),
    review_status public.review_status DEFAULT 'ASSIGNED'::public.review_status,
    comments text,
    reviewed_at timestamp without time zone
);

CREATE TABLE IF NOT EXISTS public.publication_records (
    publication_id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id integer NOT NULL REFERENCES public.research_projects(project_id),
    manuscript_id integer REFERENCES public.manuscripts(manuscript_id),
    publication_type public.publication_type NOT NULL,
    venue_name character varying(255) NOT NULL,
    submission_date date,
    publication_date date,
    publication_status public.publication_status DEFAULT 'PREPARING'::public.publication_status,
    doi_or_link character varying(500)
);

CREATE TABLE IF NOT EXISTS public.workflow_history (
    history_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    project_id integer NOT NULL REFERENCES public.research_projects(project_id),
    action_by_user_id integer NOT NULL REFERENCES public.users(user_id),
    stage_name character varying(100) NOT NULL,
    action_taken character varying(100) NOT NULL,
    remarks text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

-- 4. Indexes
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.research_projects USING btree (status);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewer_status ON public.peer_reviews USING btree (reviewer_id, review_status);
CREATE INDEX IF NOT EXISTS idx_pub_status ON public.publication_records USING btree (publication_status);
CREATE INDEX IF NOT EXISTS idx_history_project_time ON public.workflow_history USING btree (project_id, created_at);

-- 5. Data Inserts (in foreign-key order, safe to re-run)
INSERT INTO public.users (user_id, first_name, last_name, email, password_hash, role, department, is_active, created_at, student_number) OVERRIDING SYSTEM VALUE VALUES
('1', 'Kharl Emmanuel', 'Lajom', '2023-05338-mn-0@placeholder.invalid', '$2a$10$/yAQDPPf7/wM4lXLMKKNreX5BcSdDZ3jRPLh2sSagFqMyNRkZpdLm', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-05338-MN-0'),
('2', 'Kyla', 'Endrinal', '2023-04156-mn-0@placeholder.invalid', '$2a$10$LX8RU4izwla8zVubmV4la.9sxDU2QDHcsWP9Q9Jbsb06UHndn34lK', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-04156-MN-0'),
('3', 'Carlo Roberto', 'Paule', '2023-04729-mn-0@placeholder.invalid', '$2a$10$zLosUrU0jH0jigx3R17DYO/2oZSPmWOYB6.kwVK01GQaDBrd/6IFO', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-04729-MN-0'),
('4', 'April Cathlie', 'Varron', '2023-03022-mn-0@placeholder.invalid', '$2a$10$I4XgrzRfiKNFn7q7zd41W.2d6.tQvFB.U..xPXTgEBcr8sE7BkLRe', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-03022-MN-0'),
('5', 'Lance Philip M.', 'Escario', '2023-13789-mn-0@placeholder.invalid', '$2a$10$jUNq.bLS5d3/pKeVSwUbFulRrJcMm4WhgnJxqy4zvPdAgW1T.CHoO', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-13789-MN-0'),
('6', 'Zyrus C.', 'Clavo', '2023-06550-mn-0@placeholder.invalid', '$2a$10$UwnnXq8TYCybZmpTPLlvc.h.2xBcdZdLG7xb39kOYGS52nLginQ2y', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-06550-MN-0'),
('7', 'Nicole Decemae M.', 'Sta. Ana', '2023-05357-mn-0@placeholder.invalid', '$2a$10$ulCt.CkExqI5m1NywL9gluGgWsHTRz7juUexhbJI9mc2VlC409/Bu', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-05357-MN-0'),
('8', 'Uella Blainne F.', 'Fabregas', '2023-00176-mn-0@placeholder.invalid', '$2a$10$LuSQBArYhwlqtrO13Y1m3OFZVrlU1c.rF5AmVPfTxiviARvuKtxa2', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-00176-MN-0'),
('9', 'Hanylyn D.', 'Rivera', '2023-01755-mn-0@placeholder.invalid', '$2a$10$ZzV5/Fpla3fzr74rRosQ3.yFcRhbTMqiFkPLn7wv5fZGK.eOpAcS.', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-01755-MN-0'),
('10', 'Franchesca', 'Cervana', '2023-06885-mn-0@placeholder.invalid', '$2a$10$Zakb.41u6FHvjb9PD760Mu.AxAQWN4.rgE0i655xq6b6G/nO3RJ.u', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-06885-MN-0'),
('11', 'Charlene', 'Aldaya', '2023-00188-mn-0@placeholder.invalid', '$2a$10$8.oi2QoIYEqUZuayLolfMukLpK36VMjaaqJjiW7cHn9K.mxnuKCfK', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-00188-MN-0'),
('12', 'Shadwil F.', 'Joaquin', '2023-02285-mn-0@placeholder.invalid', '$2a$10$9egujJeGbN7MI7zzMekdhObYg6eJwMqvgRiS.S7SwJHVNq/MyR3u6', 'STUDENT'::public.user_role, 'Computer Engineering', 't', '2026-12-05 01:41:57.551349', '2023-02285-MN-0'),
('13', 'Demo', 'Reviewer 1', 'demo.reviewer1@placeholder.invalid', '$2a$10$b0vPVKBMnJ6QP5eDz.g2iOBPq1Aq1VEVShXKv12TBU0hNen8mD.na', 'REVIEWER'::public.user_role, 'Sample Department', 't', '2026-12-05 01:41:57.551349', NULL),
('14', 'Demo', 'Reviewer 2', 'demo.reviewer2@placeholder.invalid', '$2a$10$.lUPUqmtJLWpDe/U/r61ceYlxzZduJ4tQPZNYtlYuz01BeroFBg4C', 'REVIEWER'::public.user_role, 'Sample Department', 't', '2026-12-05 01:41:57.551349', NULL),
('15', 'Cherry D.', 'Casuat', 'cherry.casuat@gmail.test', '$2a$10$7DjMY0buXyAvbcQ034oxfODmIG2TSrYZT4Bvw5XL/pIfSQD3fDrF.', 'FACULTY'::public.user_role, 'Computer Engineering', 't', '2026-12-05 02:20:57.834094', NULL),
('16', 'Arvin R.', 'De La Cruz', 'arvin.delacruz@gmail.test', '$2a$10$HK8KsehxFaHhvKW6X3nD/edi5PhLszp3vHVGm8y9gYEkaIHfES4aq', 'FACULTY'::public.user_role, 'Computer Engineering', 't', '2026-12-05 02:40:17.829016', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO public.research_projects (project_id, lead_researcher_id, title, abstract, keywords, concept_paper_url, status, created_at, updated_at) OVERRIDING SYSTEM VALUE VALUES
('1', '8', 'Pride and Prejudice', 'A sample record based on the public domain work "Pride and Prejudice" by Jane Austen (1813). Placeholder content until real student outputs are available.', 'romance, social class, marriage, sample-data', NULL, 'APPROVED'::public.project_status, '2026-09-29 01:41:57.551349', '2026-10-09 01:41:57.551349'),
('2', '11', 'Frankenstein; or, The Modern Prometheus', 'A sample record based on the public domain work "Frankenstein; or, The Modern Prometheus" by Mary Shelley (1818). Placeholder content until real student outputs are available.', 'science fiction, ethics, gothic, sample-data', NULL, 'APPROVED'::public.project_status, '2026-10-02 01:41:57.551349', '2026-10-12 01:41:57.551349'),
('3', '9', 'Alice''s Adventures in Wonderland', 'A sample record based on the public domain work "Alice''s Adventures in Wonderland" by Lewis Carroll (1865). Placeholder content until real student outputs are available.', 'fantasy, nonsense, childhood, sample-data', NULL, 'UNDER_REVIEW'::public.project_status, '2026-10-05 01:41:57.551349', '2026-10-15 01:41:57.551349'),
('4', '12', 'Dracula', 'A sample record based on the public domain work "Dracula" by Bram Stoker (1897). Placeholder content until real student outputs are available.', 'gothic, horror, epistolary, sample-data', NULL, 'UNDER_REVIEW'::public.project_status, '2026-10-08 01:41:57.551349', '2026-10-18 01:41:57.551349'),
('5', '4', 'Moby-Dick; or, The Whale', 'A sample record based on the public domain work "Moby-Dick; or, The Whale" by Herman Melville (1851). Placeholder content until real student outputs are available.', 'adventure, symbolism, obsession, sample-data', NULL, 'SUBMITTED'::public.project_status, '2026-10-11 01:41:57.551349', '2026-10-21 01:41:57.551349'),
('6', '2', 'The Adventures of Sherlock Holmes', 'A sample record based on the public domain work "The Adventures of Sherlock Holmes" by Arthur Conan Doyle (1892). Placeholder content until real student outputs are available.', 'detective fiction, short stories, sample-data', NULL, 'REVISION_REQUESTED'::public.project_status, '2026-10-14 01:41:57.551349', '2026-10-24 01:41:57.551349'),
('7', '3', 'A Tale of Two Cities', 'A sample record based on the public domain work "A Tale of Two Cities" by Charles Dickens (1859). Placeholder content until real student outputs are available.', 'historical fiction, revolution, sample-data', NULL, 'SUBMITTED'::public.project_status, '2026-10-17 01:41:57.551349', '2026-10-27 01:41:57.551349'),
('8', '1', 'The Picture of Dorian Gray', 'A sample record based on the public domain work "The Picture of Dorian Gray" by Oscar Wilde (1890). Placeholder content until real student outputs are available.', 'aestheticism, morality, gothic, sample-data', NULL, 'APPROVED'::public.project_status, '2026-10-20 01:41:57.551349', '2026-10-30 01:41:57.551349'),
('9', '7', 'Jane Eyre', 'A sample record based on the public domain work "Jane Eyre" by Charlotte Bronte (1847). Placeholder content until real student outputs are available.', 'bildungsroman, gender, independence, sample-data', NULL, 'DRAFT'::public.project_status, '2026-10-23 01:41:57.551349', '2026-10-23 01:41:57.551349'),
('10', '6', 'Wuthering Heights', 'A sample record based on the public domain work "Wuthering Heights" by Emily Bronte (1847). Placeholder content until real student outputs are available.', 'gothic, love, revenge, sample-data', NULL, 'REJECTED'::public.project_status, '2026-10-26 01:41:57.551349', '2026-11-05 01:41:57.551349'),
('11', '10', 'Treasure Island', 'A sample record based on the public domain work "Treasure Island" by Robert Louis Stevenson (1883). Placeholder content until real student outputs are available.', 'adventure, pirates, coming of age, sample-data', NULL, 'APPROVED'::public.project_status, '2026-10-29 01:41:57.551349', '2026-11-08 01:41:57.551349'),
('12', '5', 'Noli Me Tangere', 'A sample record based on the public domain work "Noli Me Tangere" by Jose Rizal (1887). Placeholder content until real student outputs are available.', 'Philippine literature, colonialism, sample-data', NULL, 'APPROVED'::public.project_status, '2026-11-01 01:41:57.551349', '2026-11-11 01:41:57.551349'),
('13', '8', 'El Filibusterismo', 'A sample record based on the public domain work "El Filibusterismo" by Jose Rizal (1891). Placeholder content until real student outputs are available.', 'Philippine literature, revolution, sample-data', NULL, 'UNDER_REVIEW'::public.project_status, '2026-11-04 01:41:57.551349', '2026-11-14 01:41:57.551349'),
('14', '11', 'The Odyssey (Samuel Butler translation)', 'A sample record based on the public domain work "The Odyssey (Samuel Butler translation)" by Homer (c. 8th century BC). Placeholder content until real student outputs are available.', 'epic poetry, myth, journey, sample-data', NULL, 'SUBMITTED'::public.project_status, '2026-11-07 01:41:57.551349', '2026-11-17 01:41:57.551349'),
('15', '9', 'Great Expectations', 'A sample record based on the public domain work "Great Expectations" by Charles Dickens (1861). Placeholder content until real student outputs are available.', 'bildungsroman, social class, ambition, sample-data', NULL, 'DRAFT'::public.project_status, '2026-11-10 01:41:57.551349', '2026-11-10 01:41:57.551349'),
('16', '12', 'The Time Machine', 'A sample record based on the public domain work "The Time Machine" by H. G. Wells (1895). Placeholder content until real student outputs are available.', 'science fiction, time, social commentary, sample-data', NULL, 'APPROVED'::public.project_status, '2026-11-13 01:41:57.551349', '2026-11-23 01:41:57.551349'),
('17', '15', 'Integrating Deep Learning Efficientnet-B0 With U-Net Model in the Design and Prototyping of a Low-Cost Bridge Crack Detection Device', 'This study introduces a deep learning approach for detecting cracks on bridge surfaces by combining the strengths of EfficientNet-B0 and U-Net. The goal is to provide a more accurate and efficient way of identifying cracks in high-resolution images, which is essential for maintaining infrastructure safety. The model was trained using a dataset with manually labeled crack regions and was evaluated based on metrics such as accuracy, precision, recall, F1-score, and Intersection over Union (IoU). Results showed that the model performed exceptionally well, achieving 96.9% accuracy, a 95% F1-score, and a 91.4 % IoUindicating its ability to precisely detect and segment even thin or irregular cracks. Visual outputs confirmed the model''s effectiveness, clearly highlighting crack areas in various conditions. Compared to other commonly used models like U-Net with ResNet-34, FCN, and SegNet, the proposed EfficientNet-B0 + UNet model consistently produced better and more detailed results. The confusion matrix analysis further demonstrated the model''s reliability, showing high true positive and true negative rates with minimal errors. In summary, this model offers a practical and dependable tool for automating bridge inspections and can greatly assist in early crack detection and maintenance planning. 1', NULL, NULL, 'DRAFT'::public.project_status, '2026-12-05 02:20:57.834094', '2026-12-05 02:51:33.07222'),
('18', '15', 'Predicting Students'' Employability using Machine Learning Approach', 'This study aims to apply an approach using machine learning for predicting students'' employability. The researchers conducted a case study that involved 27,000 information (3000 observations and 9 features) of students'' Mock Job Interview Evaluation Results, On-the Job Training (OJT) Student Performance Rating and General Point Average (GPA) of students enrolled in OJT course of School Year 2015 to School Year 2018. Three learning algorithms were used such as Decision Trees (DT), Random Forest (RF), and Support vector machine (SVM) in order to understand how students get employed. The three algorithms were evaluated through the performance matrix as accuracy measures, precision and recall measures, f1-score and support measures. During the experiments Support Vector machine (SVM) obtained 91.22% in accuracy measures which was significantly better than all of the learning algorithms, DT 85%, RF 84%. The learning curve produced during the experiment displays the training error results which were above the one for validation error while the validation curve displays the testing output where gamma was best at 10 to 100 in gamma 5. This concludes that the model produced with SVM was not underfit and over-fit. This study is very promising that lead to the researchers to be motivated to enhanced the process and to validate the produced predictive model for further study. 2', NULL, NULL, 'DRAFT'::public.project_status, '2026-12-05 02:20:57.834094', '2026-12-05 02:51:33.07222'),
('19', '15', 'Identifying the Most Predictive Attributes Among Employability Signals of Undergraduate Students', 'Identifying an effective and scalable approach for student career management is one of the top priorities of Higher Education Institutions (HEI) through their career centers. Machine learning in the form of predictive analytics helps in achieving this goal. The ability to predict which students will most likely to be employed and why is imperative. This paper is focused on identifying why a student is most likely to be employed based on the career center data. In other words, the paper aims to determine in a scientific way which among the input attributes of are most predictive. The datasets used are from the career center of the Technological Institute of the Philippines and its school registrar. Datasets involved 27,000 information consists of (3,000 observations and 9 attributes) of students'' mock job interview evaluation results, students'' performance rating from the internship and general percentage average (GP A) of students enrolled from 2015 to 2018. To determine the most predictive attributes, three methods are used and compared. These are univariate selection (US), recursive feature elimination (RFE) and principal component analysis (PCA). Results show that mental alertness and manner of speaking are the two most predictive attributes. This study will help enhance the quality of career coaching by identifying students in need of improvement and tailoring guidance to help them. 3', NULL, NULL, 'DRAFT'::public.project_status, '2026-12-05 02:20:57.834094', '2026-12-05 02:51:33.07222'),
('20', '16', 'Narrowband-IoT (NB-IoT) and IoT Use Cases in Universities, Campuses, and Educational Institutions: A Research Analysis', 'The main objective of this research paper is to analyze the available use cases of Narrowband-IoT and IoT in universities, campuses, and educational institutions. A literature review was conducted using multiple databases such as IEEE Xplore, ACM Digital Library, and Scopus. The study explores the benefits of IoT adoption in higher education. Various use cases of NB-IoT in educational institutions were analyzed, including smart campus management, asset tracking, monitoring, and safety and security systems. Of the six use cases assessed, three focused on the deployment of IoT Things, while three focused on NB-IoT Connectivity. The research paper concludes that NB-IoT technology has significant potential to enhance various aspects of educational institutions, from smart campus management to improving safety and security systems. The study recommends further exploration and implementation of NB-IoT technology in educational settings to improve efficiency, security, and overall campus management. The research highlights the potential applications of NB-IoT in universities and educational institutions, paving the way for future studies in this area. The social implications of this research could involve enhancing the overall learning experience for students, improving campus safety, and promoting technological advancements in educational settings. 4', 'narrowband-IoT, Internet-of-Things, smart campus, smart institutions', NULL, 'DRAFT'::public.project_status, '2026-12-05 02:40:17.829016', '2026-12-05 02:51:33.07222'),
('21', '16', 'Soil-structure interaction in seismic response and structural performance: A systematic review', 'This review explores the influence of soil-structure interaction (SSI) on the seismic response of structures, employing Latent Dirichlet Allocation (LDA) to identify research trends and thematic clusters. Key topics include the dynamic response of buildings, nonlinear modeling approaches, soil-foundation interaction, and performance-based seismic evaluation. SSI significantly modifies structural behavior, influencing vibration characteristics, wave propagation, and energy dissipation. Building parameters, soil stiffness, and foundation type were identified as critical factors impacting seismic performance. Advanced nonlinear modeling techniques, such as finite element analysis and optimization algorithms, have enhanced the accuracy of SSI simulations, enabling detailed assessments of soil-structure dynamics and damage probabilities. Innovations like gravel-rubber mixtures for seismic isolation and tuned mass dampers integrated with SSI were highlighted for their effectiveness in mitigating seismic impacts. The review highlights the necessity of incorporating SSI into design frameworks to address dynamic amplification, site-specific conditions, and fragility variations. However, critical gaps remain, particularly in large-scale fragility modeling, multi-hazard assessments, and experimental validations. These gaps highlight the need for further integration of SSI effects into seismic risk analyses and design codes. Future research should prioritize multi-disciplinary approaches that bridge theoretical advancements and practical applications to enhance structural resilience in seismically active regions. This study provides a comprehensive foundation for advancing SSI-informed seismic design practices and improving the safety and sustainability of infrastructure. 5', NULL, NULL, 'DRAFT'::public.project_status, '2026-12-05 02:40:17.829016', '2026-12-05 02:51:33.07222'),
('22', '16', 'Virtual Project Management (VPM) in Project Execution', 'This research study will focus mainly on the LNG sector. The objective is to determine, investigate, and seek the operability opportunity in a virtual environment’s project management, engineering, and construction. The researcher will tackle the importance and issues it addresses the virtual project management (VPM) platform demands without compromising the quality and safety of services during the execution of the project. This virtual platform simulated the model using conventional project management stated in PMBOKS. The researcher will randomly pick the possible solution and improve the existing project management consultancy (PMC) operation and processes, initially to virtualize the system to meet the technical personnel demand, lapses, and labor vacuum within the available time. The goal is to achieve this conversion, minimize face-to-face interaction, promote work at home, reduce operational costs, minimize technical human resource risk, and facilitate working space area capacity. This study divides virtual project management (VPM) into operational possibility, effectivity, and capability (OPEC). Operational Possibility and Effectivity are the primary concern in this research, and it discusses the elemental process attributes such as [1] Leadership Style, [2] Design Planning, [3] Functional Management, and [4] Performance Evaluation. However, conventional project management is the basis of this study’s viewpoint and is translated into virtual. Moreover, this study still shows the operational capability and discusses it in the logical analysis as part of the OPEC overall model. The gathered data, discussion, and analysis in two (2) groups, the possibility and effectivity of this virtual platform, and the respondent’s opinion, the virtual team from domestically is preferred by the experts in the field over offshoring or overseas. Moreover, the operational effectiveness with the two (2) highest attributes, as per the expert’s opinion, the VPM should focus on the virtual team’s Performance Evaluation [1st] and the Project manager’s (PM) Leadership Style [2nd]. The virtual team’s Performance Evaluation concentrates mainly on efficiency and completion of assigned product deliverables. PM’s Leadership Style focuses primarily on communication and personality. However, the other attributes of Functional Management [3rd] and Design Planning [4th] can be applied to the overall project execution concept. In this research, the highest recommended source of a virtual team (vT) and VPM operation effectiveness are preferred accordingly. However, the PM has fully responsible for this VPM operational effectiveness and outsourcing virtual teams in particular projects. In this regard, further verification is required for this research focuses on the implementation and application with collaborative software is needed. 6', 'LNG, VPM, PM, PMC, Virtual Teams', NULL, 'DRAFT'::public.project_status, '2026-12-05 02:40:17.829016', '2026-12-05 02:51:33.07222')
ON CONFLICT DO NOTHING;

INSERT INTO public.project_authors (author_id, project_id, user_id, author_name, author_order, is_corresponding, affiliation) OVERRIDING SYSTEM VALUE VALUES
('1', '1', '8', 'Uella Blainne F. Fabregas', '1', 't', 'Computer Engineering'),
('2', '1', NULL, 'Jane Austen', '2', 'f', 'Original author (public domain work)'),
('3', '2', '11', 'Charlene Aldaya', '1', 't', 'Computer Engineering'),
('4', '2', NULL, 'Mary Shelley', '2', 'f', 'Original author (public domain work)'),
('5', '3', '9', 'Hanylyn D. Rivera', '1', 't', 'Computer Engineering'),
('6', '3', NULL, 'Lewis Carroll', '2', 'f', 'Original author (public domain work)'),
('7', '4', '12', 'Shadwil F. Joaquin', '1', 't', 'Computer Engineering'),
('8', '4', NULL, 'Bram Stoker', '2', 'f', 'Original author (public domain work)'),
('9', '5', '4', 'April Cathlie Varron', '1', 't', 'Computer Engineering'),
('10', '5', NULL, 'Herman Melville', '2', 'f', 'Original author (public domain work)'),
('11', '6', '2', 'Kyla Endrinal', '1', 't', 'Computer Engineering'),
('12', '6', NULL, 'Arthur Conan Doyle', '2', 'f', 'Original author (public domain work)'),
('13', '7', '3', 'Carlo Roberto Paule', '1', 't', 'Computer Engineering'),
('14', '7', NULL, 'Charles Dickens', '2', 'f', 'Original author (public domain work)'),
('15', '8', '1', 'Kharl Emmanuel Lajom', '1', 't', 'Computer Engineering'),
('16', '8', NULL, 'Oscar Wilde', '2', 'f', 'Original author (public domain work)'),
('17', '9', '7', 'Nicole Decemae M. Sta. Ana', '1', 't', 'Computer Engineering'),
('18', '9', NULL, 'Charlotte Bronte', '2', 'f', 'Original author (public domain work)'),
('19', '10', '6', 'Zyrus C. Clavo', '1', 't', 'Computer Engineering'),
('20', '10', NULL, 'Emily Bronte', '2', 'f', 'Original author (public domain work)'),
('21', '11', '10', 'Franchesca Cervana', '1', 't', 'Computer Engineering'),
('22', '11', NULL, 'Robert Louis Stevenson', '2', 'f', 'Original author (public domain work)'),
('23', '12', '5', 'Lance Philip M. Escario', '1', 't', 'Computer Engineering'),
('24', '12', NULL, 'Jose Rizal', '2', 'f', 'Original author (public domain work)'),
('25', '13', '8', 'Uella Blainne F. Fabregas', '1', 't', 'Computer Engineering'),
('26', '13', NULL, 'Jose Rizal', '2', 'f', 'Original author (public domain work)'),
('27', '14', '11', 'Charlene Aldaya', '1', 't', 'Computer Engineering'),
('28', '14', NULL, 'Homer', '2', 'f', 'Original author (public domain work)'),
('29', '15', '9', 'Hanylyn D. Rivera', '1', 't', 'Computer Engineering'),
('30', '15', NULL, 'Charles Dickens', '2', 'f', 'Original author (public domain work)'),
('31', '16', '12', 'Shadwil F. Joaquin', '1', 't', 'Computer Engineering'),
('32', '16', NULL, 'H. G. Wells', '2', 'f', 'Original author (public domain work)'),
('33', '17', '15', 'Cherry D. Casuat', '1', 't', 'Computer Engineering Department, Polytechnic University of the Philippines, Manila, Philippines'),
('34', '18', '15', 'Cherry D. Casuat', '1', 't', 'Graduate School Technological Institute of the Philippines, Quezon City, Philippines'),
('35', '18', NULL, 'Enrique D. Festijo', '2', 'f', 'Graduate School Technological Institute of the Philippines, Manila, Philippines'),
('36', '19', '15', 'Cherry D. Casuat', '1', 't', 'Graduate School, Technological Institute of the Philippines, Quezon City, Philippines'),
('37', '19', NULL, 'Enrique D. Festijo', '2', 'f', 'Graduate School, Technological Institute of the Philippines, Manila, Philippines'),
('38', '20', NULL, 'Lyberius Ennio F. Taruc', '1', 'f', NULL),
('39', '20', '16', 'Arvin R. De La Cruz', '2', 'f', NULL),
('40', '21', NULL, 'Jhon Philip P. Camayang', '1', 'f', NULL),
('41', '21', NULL, 'Juland A. Padilla', '2', 'f', NULL),
('42', '21', '16', 'Arvin R. De La Cruz', '3', 'f', 'Graduate School, Polytechnic University of the Philippines, Manila, Philippines'),
('43', '21', NULL, 'Juan Paulo L. Bersamina', '4', 'f', NULL),
('44', '22', NULL, 'Roberto S. Ybañez', '1', 'f', 'PUPOUS-DENG, Polytechnic University of the Philippines, Manila, Philippines'),
('45', '22', NULL, 'Lincoln A. Bautista', '2', 'f', 'Faculty, Graduate School, Polytechnic University of the Philippines, Manila, Philippines'),
('46', '22', '16', 'Arvin R. De La Cruz', '3', 'f', 'Faculty, Graduate School, Polytechnic University of the Philippines, Manila, Philippines')
ON CONFLICT DO NOTHING;

INSERT INTO public.manuscripts (manuscript_id, project_id, version_number, file_url, ai_validation_status, similarity_score, validation_report_url, uploaded_at) OVERRIDING SYSTEM VALUE VALUES
('1', '1', '1', 'SAMPLE-1.pdf', 'PASSED'::public.ai_validation_status, '8.40', NULL, '2026-10-01 01:41:57.551349'),
('2', '2', '1', 'SAMPLE-2.pdf', 'PASSED'::public.ai_validation_status, '11.20', NULL, '2026-10-04 01:41:57.551349'),
('3', '3', '1', 'SAMPLE-3.pdf', 'PASSED'::public.ai_validation_status, '14.75', NULL, '2026-10-07 01:41:57.551349'),
('4', '4', '1', 'SAMPLE-4.pdf', 'PASSED'::public.ai_validation_status, '9.60', NULL, '2026-10-10 01:41:57.551349'),
('5', '5', '1', 'SAMPLE-5.pdf', 'PENDING'::public.ai_validation_status, NULL, NULL, '2026-10-13 01:41:57.551349'),
('6', '6', '1', 'SAMPLE-6.pdf', 'FLAGGED_FOR_REVISION'::public.ai_validation_status, '38.40', NULL, '2026-10-16 01:41:57.551349'),
('7', '7', '1', 'SAMPLE-7.pdf', 'PASSED'::public.ai_validation_status, '12.10', NULL, '2026-10-19 01:41:57.551349'),
('8', '8', '1', 'SAMPLE-8.pdf', 'PASSED'::public.ai_validation_status, '6.90', NULL, '2026-10-22 01:41:57.551349'),
('9', '10', '1', 'SAMPLE-10.pdf', 'PASSED'::public.ai_validation_status, '17.30', NULL, '2026-10-28 01:41:57.551349'),
('10', '11', '1', 'SAMPLE-11.pdf', 'PASSED'::public.ai_validation_status, '10.05', NULL, '2026-10-31 01:41:57.551349'),
('11', '12', '1', 'SAMPLE-12.pdf', 'PASSED'::public.ai_validation_status, '7.25', NULL, '2026-11-03 01:41:57.551349'),
('12', '13', '1', 'SAMPLE-13.pdf', 'PASSED'::public.ai_validation_status, '13.40', NULL, '2026-11-06 01:41:57.551349'),
('13', '14', '1', 'SAMPLE-14.pdf', 'PASSED'::public.ai_validation_status, '5.60', NULL, '2026-11-09 01:41:57.551349'),
('14', '16', '1', 'SAMPLE-16.pdf', 'PASSED'::public.ai_validation_status, '9.15', NULL, '2026-11-15 01:41:57.551349')
ON CONFLICT DO NOTHING;

INSERT INTO public.peer_reviews (review_id, manuscript_id, reviewer_id, review_status, comments, reviewed_at) OVERRIDING SYSTEM VALUE VALUES
('1', '1', '14', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-10-07 01:41:57.551349'),
('2', '2', '13', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-10-10 01:41:57.551349'),
('3', '3', '14', 'ASSIGNED'::public.review_status, NULL, NULL),
('4', '4', '13', 'IN_PROGRESS'::public.review_status, NULL, NULL),
('5', '6', '13', 'REVISION_REQUIRED'::public.review_status, 'Please address the similarity flags and strengthen the methodology section.', '2026-10-22 01:41:57.551349'),
('6', '8', '13', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-10-28 01:41:57.551349'),
('7', '9', '13', 'REJECTED'::public.review_status, 'Scope does not fit the review criteria. Please reframe the research question.', '2026-11-03 01:41:57.551349'),
('8', '10', '14', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-11-06 01:41:57.551349'),
('9', '11', '13', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-11-09 01:41:57.551349'),
('10', '12', '14', 'ASSIGNED'::public.review_status, NULL, NULL),
('11', '14', '13', 'APPROVED'::public.review_status, 'Clear structure and well supported. Recommended for publication.', '2026-11-21 01:41:57.551349')
ON CONFLICT DO NOTHING;

INSERT INTO public.publication_records (publication_id, project_id, manuscript_id, publication_type, venue_name, submission_date, publication_date, publication_status, doi_or_link) OVERRIDING SYSTEM VALUE VALUES
('1', '1', '1', 'JOURNAL'::public.publication_type, 'Sample Journal of Literary Studies', '2026-10-11', '2026-10-29', 'PUBLISHED'::public.publication_status, NULL),
('2', '2', '2', 'CONFERENCE'::public.publication_type, 'Sample Conference on Humanities Research', '2026-10-14', '2026-11-01', 'PUBLISHED'::public.publication_status, NULL),
('3', '8', '8', 'CONFERENCE'::public.publication_type, 'Sample Conference on Humanities Research', '2026-11-01', NULL, 'ACCEPTED'::public.publication_status, NULL),
('4', '11', '10', 'JOURNAL'::public.publication_type, 'Sample Journal of Literary Studies', '2026-11-10', '2026-11-28', 'PUBLISHED'::public.publication_status, NULL),
('5', '12', '11', 'CONFERENCE'::public.publication_type, 'Sample Conference on Humanities Research', '2026-11-13', '2026-12-01', 'PUBLISHED'::public.publication_status, NULL),
('6', '16', '14', 'CONFERENCE'::public.publication_type, 'Sample Conference on Humanities Research', '2026-11-25', NULL, 'PREPARING'::public.publication_status, NULL)
ON CONFLICT DO NOTHING;

INSERT INTO public.workflow_history (history_id, project_id, action_by_user_id, stage_name, action_taken, remarks, created_at) OVERRIDING SYSTEM VALUE VALUES
('1', '1', '8', 'Project Creation', 'Created draft', NULL, '2026-09-29 01:41:57.551349'),
('2', '1', '8', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-01 01:41:57.551349'),
('3', '1', '8', 'Submission', 'Submitted for review', NULL, '2026-10-02 01:41:57.551349'),
('4', '1', '14', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-04 01:41:57.551349'),
('5', '1', '14', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-10-07 01:41:57.551349'),
('6', '2', '11', 'Project Creation', 'Created draft', NULL, '2026-10-02 01:41:57.551349'),
('7', '2', '11', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-04 01:41:57.551349'),
('8', '2', '11', 'Submission', 'Submitted for review', NULL, '2026-10-05 01:41:57.551349'),
('9', '2', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-07 01:41:57.551349'),
('10', '2', '13', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-10-10 01:41:57.551349'),
('11', '3', '9', 'Project Creation', 'Created draft', NULL, '2026-10-05 01:41:57.551349'),
('12', '3', '9', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-07 01:41:57.551349'),
('13', '3', '9', 'Submission', 'Submitted for review', NULL, '2026-10-08 01:41:57.551349'),
('14', '3', '14', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-10 01:41:57.551349'),
('15', '4', '12', 'Project Creation', 'Created draft', NULL, '2026-10-08 01:41:57.551349'),
('16', '4', '12', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-10 01:41:57.551349'),
('17', '4', '12', 'Submission', 'Submitted for review', NULL, '2026-10-11 01:41:57.551349'),
('18', '4', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-13 01:41:57.551349'),
('19', '5', '4', 'Project Creation', 'Created draft', NULL, '2026-10-11 01:41:57.551349'),
('20', '5', '4', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-13 01:41:57.551349'),
('21', '5', '4', 'Submission', 'Submitted for review', NULL, '2026-10-14 01:41:57.551349'),
('22', '6', '2', 'Project Creation', 'Created draft', NULL, '2026-10-14 01:41:57.551349'),
('23', '6', '2', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-16 01:41:57.551349'),
('24', '6', '2', 'Submission', 'Submitted for review', NULL, '2026-10-17 01:41:57.551349'),
('25', '6', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-19 01:41:57.551349'),
('26', '6', '13', 'Peer Review', 'Review submitted: REVISION_REQUIRED', 'Please address the similarity flags and strengthen the methodology section.', '2026-10-22 01:41:57.551349'),
('27', '7', '3', 'Project Creation', 'Created draft', NULL, '2026-10-17 01:41:57.551349'),
('28', '7', '3', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-19 01:41:57.551349'),
('29', '7', '3', 'Submission', 'Submitted for review', NULL, '2026-10-20 01:41:57.551349'),
('30', '8', '1', 'Project Creation', 'Created draft', NULL, '2026-10-20 01:41:57.551349'),
('31', '8', '1', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-22 01:41:57.551349'),
('32', '8', '1', 'Submission', 'Submitted for review', NULL, '2026-10-23 01:41:57.551349'),
('33', '8', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-25 01:41:57.551349'),
('34', '8', '13', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-10-28 01:41:57.551349'),
('35', '9', '7', 'Project Creation', 'Created draft', NULL, '2026-10-23 01:41:57.551349'),
('36', '10', '6', 'Project Creation', 'Created draft', NULL, '2026-10-26 01:41:57.551349'),
('37', '10', '6', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-28 01:41:57.551349'),
('38', '10', '6', 'Submission', 'Submitted for review', NULL, '2026-10-29 01:41:57.551349'),
('39', '10', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-10-31 01:41:57.551349'),
('40', '10', '13', 'Peer Review', 'Review submitted: REJECTED', 'Scope does not fit the review criteria. Please reframe the research question.', '2026-11-03 01:41:57.551349'),
('41', '11', '10', 'Project Creation', 'Created draft', NULL, '2026-10-29 01:41:57.551349'),
('42', '11', '10', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-10-31 01:41:57.551349'),
('43', '11', '10', 'Submission', 'Submitted for review', NULL, '2026-11-01 01:41:57.551349'),
('44', '11', '14', 'Peer Review', 'Reviewer assigned', NULL, '2026-11-03 01:41:57.551349'),
('45', '11', '14', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-11-06 01:41:57.551349'),
('46', '12', '5', 'Project Creation', 'Created draft', NULL, '2026-11-01 01:41:57.551349'),
('47', '12', '5', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-11-03 01:41:57.551349'),
('48', '12', '5', 'Submission', 'Submitted for review', NULL, '2026-11-04 01:41:57.551349'),
('49', '12', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-11-06 01:41:57.551349'),
('50', '12', '13', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-11-09 01:41:57.551349'),
('51', '13', '8', 'Project Creation', 'Created draft', NULL, '2026-11-04 01:41:57.551349'),
('52', '13', '8', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-11-06 01:41:57.551349'),
('53', '13', '8', 'Submission', 'Submitted for review', NULL, '2026-11-07 01:41:57.551349'),
('54', '13', '14', 'Peer Review', 'Reviewer assigned', NULL, '2026-11-09 01:41:57.551349'),
('55', '14', '11', 'Project Creation', 'Created draft', NULL, '2026-11-07 01:41:57.551349'),
('56', '14', '11', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-11-09 01:41:57.551349'),
('57', '14', '11', 'Submission', 'Submitted for review', NULL, '2026-11-10 01:41:57.551349'),
('58', '15', '9', 'Project Creation', 'Created draft', NULL, '2026-11-10 01:41:57.551349'),
('59', '16', '12', 'Project Creation', 'Created draft', NULL, '2026-11-13 01:41:57.551349'),
('60', '16', '12', 'Manuscript Upload', 'Uploaded version 1', NULL, '2026-11-15 01:41:57.551349'),
('61', '16', '12', 'Submission', 'Submitted for review', NULL, '2026-11-16 01:41:57.551349'),
('62', '16', '13', 'Peer Review', 'Reviewer assigned', NULL, '2026-11-18 01:41:57.551349'),
('63', '16', '13', 'Peer Review', 'Review submitted: APPROVED', 'Clear structure and well supported. Recommended for publication.', '2026-11-21 01:41:57.551349')
ON CONFLICT DO NOTHING;

-- 6. Sync identity sequences
SELECT setval(pg_get_serial_sequence('public.users', 'user_id'), COALESCE((SELECT MAX(user_id) FROM public.users), 1));
SELECT setval(pg_get_serial_sequence('public.research_projects', 'project_id'), COALESCE((SELECT MAX(project_id) FROM public.research_projects), 1));
SELECT setval(pg_get_serial_sequence('public.project_authors', 'author_id'), COALESCE((SELECT MAX(author_id) FROM public.project_authors), 1));
SELECT setval(pg_get_serial_sequence('public.manuscripts', 'manuscript_id'), COALESCE((SELECT MAX(manuscript_id) FROM public.manuscripts), 1));
SELECT setval(pg_get_serial_sequence('public.peer_reviews', 'review_id'), COALESCE((SELECT MAX(review_id) FROM public.peer_reviews), 1));
SELECT setval(pg_get_serial_sequence('public.publication_records', 'publication_id'), COALESCE((SELECT MAX(publication_id) FROM public.publication_records), 1));
SELECT setval(pg_get_serial_sequence('public.workflow_history', 'history_id'), COALESCE((SELECT MAX(history_id) FROM public.workflow_history), 1));