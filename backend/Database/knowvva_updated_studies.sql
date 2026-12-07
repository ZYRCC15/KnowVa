--
-- PostgreSQL database dump
--

\restrict UyDhowEhctwXzhGnbhWtWpp3WeSq7ZbGhB5eUMp4tXGfuE16r46HNwGShb1FBpf

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-12-05 03:07:28

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 2 (class 3079 OID 41830)
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- TOC entry 5155 (class 0 OID 0)
-- Dependencies: 2
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- TOC entry 910 (class 1247 OID 41638)
-- Name: ai_validation_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.ai_validation_status AS ENUM (
    'PENDING',
    'PASSED',
    'FLAGGED_FOR_REVISION'
);


--
-- TOC entry 907 (class 1247 OID 41624)
-- Name: project_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.project_status AS ENUM (
    'DRAFT',
    'SUBMITTED',
    'UNDER_REVIEW',
    'REVISION_REQUESTED',
    'APPROVED',
    'REJECTED'
);


--
-- TOC entry 919 (class 1247 OID 41664)
-- Name: publication_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.publication_status AS ENUM (
    'PREPARING',
    'SUBMITTED',
    'ACCEPTED',
    'PUBLISHED'
);


--
-- TOC entry 916 (class 1247 OID 41658)
-- Name: publication_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.publication_type AS ENUM (
    'JOURNAL',
    'CONFERENCE'
);


--
-- TOC entry 913 (class 1247 OID 41646)
-- Name: review_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.review_status AS ENUM (
    'ASSIGNED',
    'IN_PROGRESS',
    'APPROVED',
    'REJECTED',
    'REVISION_REQUIRED'
);


--
-- TOC entry 904 (class 1247 OID 41615)
-- Name: user_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.user_role AS ENUM (
    'STUDENT',
    'FACULTY',
    'ADMIN',
    'REVIEWER'
);


--
-- TOC entry 234 (class 1255 OID 41710)
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 227 (class 1259 OID 41736)
-- Name: manuscripts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.manuscripts (
    manuscript_id integer NOT NULL,
    project_id integer NOT NULL,
    version_number integer DEFAULT 1,
    file_url character varying(500) NOT NULL,
    ai_validation_status public.ai_validation_status DEFAULT 'PENDING'::public.ai_validation_status,
    similarity_score numeric(5,2),
    validation_report_url character varying(500),
    uploaded_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_similarity CHECK (((similarity_score >= (0)::numeric) AND (similarity_score <= (100)::numeric)))
);


--
-- TOC entry 226 (class 1259 OID 41735)
-- Name: manuscripts_manuscript_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.manuscripts ALTER COLUMN manuscript_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.manuscripts_manuscript_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 229 (class 1259 OID 41756)
-- Name: peer_reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.peer_reviews (
    review_id integer NOT NULL,
    manuscript_id integer NOT NULL,
    reviewer_id integer NOT NULL,
    review_status public.review_status DEFAULT 'ASSIGNED'::public.review_status,
    comments text,
    reviewed_at timestamp without time zone
);


--
-- TOC entry 228 (class 1259 OID 41755)
-- Name: peer_reviews_review_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.peer_reviews ALTER COLUMN review_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.peer_reviews_review_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 225 (class 1259 OID 41713)
-- Name: project_authors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.project_authors (
    author_id integer NOT NULL,
    project_id integer NOT NULL,
    user_id integer,
    author_name character varying(255) NOT NULL,
    author_order integer NOT NULL,
    is_corresponding boolean DEFAULT false,
    affiliation character varying(255)
);


--
-- TOC entry 224 (class 1259 OID 41712)
-- Name: project_authors_author_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.project_authors ALTER COLUMN author_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.project_authors_author_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 231 (class 1259 OID 41778)
-- Name: publication_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.publication_records (
    publication_id integer NOT NULL,
    project_id integer NOT NULL,
    manuscript_id integer,
    publication_type public.publication_type NOT NULL,
    venue_name character varying(255) NOT NULL,
    submission_date date,
    publication_date date,
    publication_status public.publication_status DEFAULT 'PREPARING'::public.publication_status,
    doi_or_link character varying(500)
);


--
-- TOC entry 230 (class 1259 OID 41777)
-- Name: publication_records_publication_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.publication_records ALTER COLUMN publication_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.publication_records_publication_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 223 (class 1259 OID 41692)
-- Name: research_projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.research_projects (
    project_id integer NOT NULL,
    lead_researcher_id integer NOT NULL,
    title character varying(255) NOT NULL,
    abstract text,
    keywords character varying(255),
    concept_paper_url character varying(500),
    status public.project_status DEFAULT 'DRAFT'::public.project_status,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 222 (class 1259 OID 41691)
-- Name: research_projects_project_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.research_projects ALTER COLUMN project_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.research_projects_project_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 221 (class 1259 OID 41674)
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role public.user_role NOT NULL,
    department character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    student_number character varying(20)
);


--
-- TOC entry 220 (class 1259 OID 41673)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 233 (class 1259 OID 41801)
-- Name: workflow_history; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.workflow_history (
    history_id bigint NOT NULL,
    project_id integer NOT NULL,
    action_by_user_id integer NOT NULL,
    stage_name character varying(100) NOT NULL,
    action_taken character varying(100) NOT NULL,
    remarks text,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- TOC entry 232 (class 1259 OID 41800)
-- Name: workflow_history_history_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public.workflow_history ALTER COLUMN history_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.workflow_history_history_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 5143 (class 0 OID 41736)
-- Dependencies: 227
-- Data for Name: manuscripts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.manuscripts (manuscript_id, project_id, version_number, file_url, ai_validation_status, similarity_score, validation_report_url, uploaded_at) FROM stdin;
1	1	1	SAMPLE-1.pdf	PASSED	8.40	\N	2026-10-01 01:41:57.551349
2	2	1	SAMPLE-2.pdf	PASSED	11.20	\N	2026-10-04 01:41:57.551349
3	3	1	SAMPLE-3.pdf	PASSED	14.75	\N	2026-10-07 01:41:57.551349
4	4	1	SAMPLE-4.pdf	PASSED	9.60	\N	2026-10-10 01:41:57.551349
5	5	1	SAMPLE-5.pdf	PENDING	\N	\N	2026-10-13 01:41:57.551349
6	6	1	SAMPLE-6.pdf	FLAGGED_FOR_REVISION	38.40	\N	2026-10-16 01:41:57.551349
7	7	1	SAMPLE-7.pdf	PASSED	12.10	\N	2026-10-19 01:41:57.551349
8	8	1	SAMPLE-8.pdf	PASSED	6.90	\N	2026-10-22 01:41:57.551349
9	10	1	SAMPLE-10.pdf	PASSED	17.30	\N	2026-10-28 01:41:57.551349
10	11	1	SAMPLE-11.pdf	PASSED	10.05	\N	2026-10-31 01:41:57.551349
11	12	1	SAMPLE-12.pdf	PASSED	7.25	\N	2026-11-03 01:41:57.551349
12	13	1	SAMPLE-13.pdf	PASSED	13.40	\N	2026-11-06 01:41:57.551349
13	14	1	SAMPLE-14.pdf	PASSED	5.60	\N	2026-11-09 01:41:57.551349
14	16	1	SAMPLE-16.pdf	PASSED	9.15	\N	2026-11-15 01:41:57.551349
\.


--
-- TOC entry 5145 (class 0 OID 41756)
-- Dependencies: 229
-- Data for Name: peer_reviews; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.peer_reviews (review_id, manuscript_id, reviewer_id, review_status, comments, reviewed_at) FROM stdin;
1	1	14	APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-07 01:41:57.551349
2	2	13	APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-10 01:41:57.551349
3	3	14	ASSIGNED	\N	\N
4	4	13	IN_PROGRESS	\N	\N
5	6	13	REVISION_REQUIRED	Please address the similarity flags and strengthen the methodology section.	2026-10-22 01:41:57.551349
6	8	13	APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-28 01:41:57.551349
7	9	13	REJECTED	Scope does not fit the review criteria. Please reframe the research question.	2026-11-03 01:41:57.551349
8	10	14	APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-06 01:41:57.551349
9	11	13	APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-09 01:41:57.551349
10	12	14	ASSIGNED	\N	\N
11	14	13	APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-21 01:41:57.551349
\.


--
-- TOC entry 5141 (class 0 OID 41713)
-- Dependencies: 225
-- Data for Name: project_authors; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.project_authors (author_id, project_id, user_id, author_name, author_order, is_corresponding, affiliation) FROM stdin;
1	1	8	Uella Blainne F. Fabregas	1	t	Computer Engineering
2	1	\N	Jane Austen	2	f	Original author (public domain work)
3	2	11	Charlene Aldaya	1	t	Computer Engineering
4	2	\N	Mary Shelley	2	f	Original author (public domain work)
5	3	9	Hanylyn D. Rivera	1	t	Computer Engineering
6	3	\N	Lewis Carroll	2	f	Original author (public domain work)
7	4	12	Shadwil F. Joaquin	1	t	Computer Engineering
8	4	\N	Bram Stoker	2	f	Original author (public domain work)
9	5	4	April Cathlie Varron	1	t	Computer Engineering
10	5	\N	Herman Melville	2	f	Original author (public domain work)
11	6	2	Kyla Endrinal	1	t	Computer Engineering
12	6	\N	Arthur Conan Doyle	2	f	Original author (public domain work)
13	7	3	Carlo Roberto Paule	1	t	Computer Engineering
14	7	\N	Charles Dickens	2	f	Original author (public domain work)
15	8	1	Kharl Emmanuel Lajom	1	t	Computer Engineering
16	8	\N	Oscar Wilde	2	f	Original author (public domain work)
17	9	7	Nicole Decemae M. Sta. Ana	1	t	Computer Engineering
18	9	\N	Charlotte Bronte	2	f	Original author (public domain work)
19	10	6	Zyrus C. Clavo	1	t	Computer Engineering
20	10	\N	Emily Bronte	2	f	Original author (public domain work)
21	11	10	Franchesca Cervana	1	t	Computer Engineering
22	11	\N	Robert Louis Stevenson	2	f	Original author (public domain work)
23	12	5	Lance Philip M. Escario	1	t	Computer Engineering
24	12	\N	Jose Rizal	2	f	Original author (public domain work)
25	13	8	Uella Blainne F. Fabregas	1	t	Computer Engineering
26	13	\N	Jose Rizal	2	f	Original author (public domain work)
27	14	11	Charlene Aldaya	1	t	Computer Engineering
28	14	\N	Homer	2	f	Original author (public domain work)
29	15	9	Hanylyn D. Rivera	1	t	Computer Engineering
30	15	\N	Charles Dickens	2	f	Original author (public domain work)
31	16	12	Shadwil F. Joaquin	1	t	Computer Engineering
32	16	\N	H. G. Wells	2	f	Original author (public domain work)
33	17	15	Cherry D. Casuat	1	t	Computer Engineering Department, Polytechnic University of the Philippines, Manila, Philippines
34	18	15	Cherry D. Casuat	1	t	Graduate School Technological Institute of the Philippines, Quezon City, Philippines
35	18	\N	Enrique D. Festijo	2	f	Graduate School Technological Institute of the Philippines, Manila, Philippines
36	19	15	Cherry D. Casuat	1	t	Graduate School, Technological Institute of the Philippines, Quezon City, Philippines
37	19	\N	Enrique D. Festijo	2	f	Graduate School, Technological Institute of the Philippines, Manila, Philippines
38	20	\N	Lyberius Ennio F. Taruc	1	f	\N
39	20	16	Arvin R. De La Cruz	2	f	\N
40	21	\N	Jhon Philip P. Camayang	1	f	\N
41	21	\N	Juland A. Padilla	2	f	\N
42	21	16	Arvin R. De La Cruz	3	f	Graduate School, Polytechnic University of the Philippines, Manila, Philippines
43	21	\N	Juan Paulo L. Bersamina	4	f	\N
44	22	\N	Roberto S. Ybañez	1	f	PUPOUS-DENG, Polytechnic University of the Philippines, Manila, Philippines
45	22	\N	Lincoln A. Bautista	2	f	Faculty, Graduate School, Polytechnic University of the Philippines, Manila, Philippines
46	22	16	Arvin R. De La Cruz	3	f	Faculty, Graduate School, Polytechnic University of the Philippines, Manila, Philippines
\.


--
-- TOC entry 5147 (class 0 OID 41778)
-- Dependencies: 231
-- Data for Name: publication_records; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.publication_records (publication_id, project_id, manuscript_id, publication_type, venue_name, submission_date, publication_date, publication_status, doi_or_link) FROM stdin;
1	1	1	JOURNAL	Sample Journal of Literary Studies	2026-10-11	2026-10-29	PUBLISHED	\N
2	2	2	CONFERENCE	Sample Conference on Humanities Research	2026-10-14	2026-11-01	PUBLISHED	\N
3	8	8	CONFERENCE	Sample Conference on Humanities Research	2026-11-01	\N	ACCEPTED	\N
4	11	10	JOURNAL	Sample Journal of Literary Studies	2026-11-10	2026-11-28	PUBLISHED	\N
5	12	11	CONFERENCE	Sample Conference on Humanities Research	2026-11-13	2026-12-01	PUBLISHED	\N
6	16	14	CONFERENCE	Sample Conference on Humanities Research	2026-11-25	\N	PREPARING	\N
\.


--
-- TOC entry 5139 (class 0 OID 41692)
-- Dependencies: 223
-- Data for Name: research_projects; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.research_projects (project_id, lead_researcher_id, title, abstract, keywords, concept_paper_url, status, created_at, updated_at) FROM stdin;
1	8	Pride and Prejudice	A sample record based on the public domain work "Pride and Prejudice" by Jane Austen (1813). Placeholder content until real student outputs are available.	romance, social class, marriage, sample-data	\N	APPROVED	2026-09-29 01:41:57.551349	2026-10-09 01:41:57.551349
2	11	Frankenstein; or, The Modern Prometheus	A sample record based on the public domain work "Frankenstein; or, The Modern Prometheus" by Mary Shelley (1818). Placeholder content until real student outputs are available.	science fiction, ethics, gothic, sample-data	\N	APPROVED	2026-10-02 01:41:57.551349	2026-10-12 01:41:57.551349
3	9	Alice's Adventures in Wonderland	A sample record based on the public domain work "Alice's Adventures in Wonderland" by Lewis Carroll (1865). Placeholder content until real student outputs are available.	fantasy, nonsense, childhood, sample-data	\N	UNDER_REVIEW	2026-10-05 01:41:57.551349	2026-10-15 01:41:57.551349
4	12	Dracula	A sample record based on the public domain work "Dracula" by Bram Stoker (1897). Placeholder content until real student outputs are available.	gothic, horror, epistolary, sample-data	\N	UNDER_REVIEW	2026-10-08 01:41:57.551349	2026-10-18 01:41:57.551349
5	4	Moby-Dick; or, The Whale	A sample record based on the public domain work "Moby-Dick; or, The Whale" by Herman Melville (1851). Placeholder content until real student outputs are available.	adventure, symbolism, obsession, sample-data	\N	SUBMITTED	2026-10-11 01:41:57.551349	2026-10-21 01:41:57.551349
6	2	The Adventures of Sherlock Holmes	A sample record based on the public domain work "The Adventures of Sherlock Holmes" by Arthur Conan Doyle (1892). Placeholder content until real student outputs are available.	detective fiction, short stories, sample-data	\N	REVISION_REQUESTED	2026-10-14 01:41:57.551349	2026-10-24 01:41:57.551349
7	3	A Tale of Two Cities	A sample record based on the public domain work "A Tale of Two Cities" by Charles Dickens (1859). Placeholder content until real student outputs are available.	historical fiction, revolution, sample-data	\N	SUBMITTED	2026-10-17 01:41:57.551349	2026-10-27 01:41:57.551349
8	1	The Picture of Dorian Gray	A sample record based on the public domain work "The Picture of Dorian Gray" by Oscar Wilde (1890). Placeholder content until real student outputs are available.	aestheticism, morality, gothic, sample-data	\N	APPROVED	2026-10-20 01:41:57.551349	2026-10-30 01:41:57.551349
9	7	Jane Eyre	A sample record based on the public domain work "Jane Eyre" by Charlotte Bronte (1847). Placeholder content until real student outputs are available.	bildungsroman, gender, independence, sample-data	\N	DRAFT	2026-10-23 01:41:57.551349	2026-10-23 01:41:57.551349
10	6	Wuthering Heights	A sample record based on the public domain work "Wuthering Heights" by Emily Bronte (1847). Placeholder content until real student outputs are available.	gothic, love, revenge, sample-data	\N	REJECTED	2026-10-26 01:41:57.551349	2026-11-05 01:41:57.551349
11	10	Treasure Island	A sample record based on the public domain work "Treasure Island" by Robert Louis Stevenson (1883). Placeholder content until real student outputs are available.	adventure, pirates, coming of age, sample-data	\N	APPROVED	2026-10-29 01:41:57.551349	2026-11-08 01:41:57.551349
12	5	Noli Me Tangere	A sample record based on the public domain work "Noli Me Tangere" by Jose Rizal (1887). Placeholder content until real student outputs are available.	Philippine literature, colonialism, sample-data	\N	APPROVED	2026-11-01 01:41:57.551349	2026-11-11 01:41:57.551349
13	8	El Filibusterismo	A sample record based on the public domain work "El Filibusterismo" by Jose Rizal (1891). Placeholder content until real student outputs are available.	Philippine literature, revolution, sample-data	\N	UNDER_REVIEW	2026-11-04 01:41:57.551349	2026-11-14 01:41:57.551349
14	11	The Odyssey (Samuel Butler translation)	A sample record based on the public domain work "The Odyssey (Samuel Butler translation)" by Homer (c. 8th century BC). Placeholder content until real student outputs are available.	epic poetry, myth, journey, sample-data	\N	SUBMITTED	2026-11-07 01:41:57.551349	2026-11-17 01:41:57.551349
15	9	Great Expectations	A sample record based on the public domain work "Great Expectations" by Charles Dickens (1861). Placeholder content until real student outputs are available.	bildungsroman, social class, ambition, sample-data	\N	DRAFT	2026-11-10 01:41:57.551349	2026-11-10 01:41:57.551349
16	12	The Time Machine	A sample record based on the public domain work "The Time Machine" by H. G. Wells (1895). Placeholder content until real student outputs are available.	science fiction, time, social commentary, sample-data	\N	APPROVED	2026-11-13 01:41:57.551349	2026-11-23 01:41:57.551349
17	15	Integrating Deep Learning Efficientnet-B0 With U-Net Model in the Design and Prototyping of a Low-Cost Bridge Crack Detection Device	This study introduces a deep learning approach for detecting cracks on bridge surfaces by combining the strengths of EfficientNet-B0 and U-Net. The goal is to provide a more accurate and efficient way of identifying cracks in high-resolution images, which is essential for maintaining infrastructure safety. The model was trained using a dataset with manually labeled crack regions and was evaluated based on metrics such as accuracy, precision, recall, F1-score, and Intersection over Union (IoU). Results showed that the model performed exceptionally well, achieving 96.9% accuracy, a 95% F1-score, and a 91.4 % IoUindicating its ability to precisely detect and segment even thin or irregular cracks. Visual outputs confirmed the model's effectiveness, clearly highlighting crack areas in various conditions. Compared to other commonly used models like U-Net with ResNet-34, FCN, and SegNet, the proposed EfficientNet-B0 + UNet model consistently produced better and more detailed results. The confusion matrix analysis further demonstrated the model's reliability, showing high true positive and true negative rates with minimal errors. In summary, this model offers a practical and dependable tool for automating bridge inspections and can greatly assist in early crack detection and maintenance planning. 1	\N	\N	DRAFT	2026-12-05 02:20:57.834094	2026-12-05 02:51:33.07222
18	15	Predicting Students' Employability using Machine Learning Approach	This study aims to apply an approach using machine learning for predicting students' employability. The researchers conducted a case study that involved 27,000 information (3000 observations and 9 features) of students' Mock Job Interview Evaluation Results, On-the Job Training (OJT) Student Performance Rating and General Point Average (GPA) of students enrolled in OJT course of School Year 2015 to School Year 2018. Three learning algorithms were used such as Decision Trees (DT), Random Forest (RF), and Support vector machine (SVM) in order to understand how students get employed. The three algorithms were evaluated through the performance matrix as accuracy measures, precision and recall measures, f1-score and support measures. During the experiments Support Vector machine (SVM) obtained 91.22% in accuracy measures which was significantly better than all of the learning algorithms, DT 85%, RF 84%. The learning curve produced during the experiment displays the training error results which were above the one for validation error while the validation curve displays the testing output where gamma was best at 10 to 100 in gamma 5. This concludes that the model produced with SVM was not underfit and over-fit. This study is very promising that lead to the researchers to be motivated to enhanced the process and to validate the produced predictive model for further study. 2	\N	\N	DRAFT	2026-12-05 02:20:57.834094	2026-12-05 02:51:33.07222
19	15	Identifying the Most Predictive Attributes Among Employability Signals of Undergraduate Students	Identifying an effective and scalable approach for student career management is one of the top priorities of Higher Education Institutions (HEI) through their career centers. Machine learning in the form of predictive analytics helps in achieving this goal. The ability to predict which students will most likely to be employed and why is imperative. This paper is focused on identifying why a student is most likely to be employed based on the career center data. In other words, the paper aims to determine in a scientific way which among the input attributes of are most predictive. The datasets used are from the career center of the Technological Institute of the Philippines and its school registrar. Datasets involved 27,000 information consists of (3,000 observations and 9 attributes) of students' mock job interview evaluation results, students' performance rating from the internship and general percentage average (GP A) of students enrolled from 2015 to 2018. To determine the most predictive attributes, three methods are used and compared. These are univariate selection (US), recursive feature elimination (RFE) and principal component analysis (PCA). Results show that mental alertness and manner of speaking are the two most predictive attributes. This study will help enhance the quality of career coaching by identifying students in need of improvement and tailoring guidance to help them. 3	\N	\N	DRAFT	2026-12-05 02:20:57.834094	2026-12-05 02:51:33.07222
20	16	Narrowband-IoT (NB-IoT) and IoT Use Cases in Universities, Campuses, and Educational Institutions: A Research Analysis	The main objective of this research paper is to analyze the available use cases of Narrowband-IoT and IoT in universities, campuses, and educational institutions. A literature review was conducted using multiple databases such as IEEE Xplore, ACM Digital Library, and Scopus. The study explores the benefits of IoT adoption in higher education. Various use cases of NB-IoT in educational institutions were analyzed, including smart campus management, asset tracking, monitoring, and safety and security systems. Of the six use cases assessed, three focused on the deployment of IoT Things, while three focused on NB-IoT Connectivity. The research paper concludes that NB-IoT technology has significant potential to enhance various aspects of educational institutions, from smart campus management to improving safety and security systems. The study recommends further exploration and implementation of NB-IoT technology in educational settings to improve efficiency, security, and overall campus management. The research highlights the potential applications of NB-IoT in universities and educational institutions, paving the way for future studies in this area. The social implications of this research could involve enhancing the overall learning experience for students, improving campus safety, and promoting technological advancements in educational settings. 4	narrowband-IoT, Internet-of-Things, smart campus, smart institutions	\N	DRAFT	2026-12-05 02:40:17.829016	2026-12-05 02:51:33.07222
21	16	Soil-structure interaction in seismic response and structural performance: A systematic review	This review explores the influence of soil-structure interaction (SSI) on the seismic response of structures, employing Latent Dirichlet Allocation (LDA) to identify research trends and thematic clusters. Key topics include the dynamic response of buildings, nonlinear modeling approaches, soil-foundation interaction, and performance-based seismic evaluation. SSI significantly modifies structural behavior, influencing vibration characteristics, wave propagation, and energy dissipation. Building parameters, soil stiffness, and foundation type were identified as critical factors impacting seismic performance. Advanced nonlinear modeling techniques, such as finite element analysis and optimization algorithms, have enhanced the accuracy of SSI simulations, enabling detailed assessments of soil-structure dynamics and damage probabilities. Innovations like gravel-rubber mixtures for seismic isolation and tuned mass dampers integrated with SSI were highlighted for their effectiveness in mitigating seismic impacts. The review highlights the necessity of incorporating SSI into design frameworks to address dynamic amplification, site-specific conditions, and fragility variations. However, critical gaps remain, particularly in large-scale fragility modeling, multi-hazard assessments, and experimental validations. These gaps highlight the need for further integration of SSI effects into seismic risk analyses and design codes. Future research should prioritize multi-disciplinary approaches that bridge theoretical advancements and practical applications to enhance structural resilience in seismically active regions. This study provides a comprehensive foundation for advancing SSI-informed seismic design practices and improving the safety and sustainability of infrastructure. 5	\N	\N	DRAFT	2026-12-05 02:40:17.829016	2026-12-05 02:51:33.07222
22	16	Virtual Project Management (VPM) in Project Execution	This research study will focus mainly on the LNG sector. The objective is to determine, investigate, and seek the operability opportunity in a virtual environment’s project management, engineering, and construction. The researcher will tackle the importance and issues it addresses the virtual project management (VPM) platform demands without compromising the quality and safety of services during the execution of the project. This virtual platform simulated the model using conventional project management stated in PMBOKS. The researcher will randomly pick the possible solution and improve the existing project management consultancy (PMC) operation and processes, initially to virtualize the system to meet the technical personnel demand, lapses, and labor vacuum within the available time. The goal is to achieve this conversion, minimize face-to-face interaction, promote work at home, reduce operational costs, minimize technical human resource risk, and facilitate working space area capacity. This study divides virtual project management (VPM) into operational possibility, effectivity, and capability (OPEC). Operational Possibility and Effectivity are the primary concern in this research, and it discusses the elemental process attributes such as [1] Leadership Style, [2] Design Planning, [3] Functional Management, and [4] Performance Evaluation. However, conventional project management is the basis of this study’s viewpoint and is translated into virtual. Moreover, this study still shows the operational capability and discusses it in the logical analysis as part of the OPEC overall model. The gathered data, discussion, and analysis in two (2) groups, the possibility and effectivity of this virtual platform, and the respondent’s opinion, the virtual team from domestically is preferred by the experts in the field over offshoring or overseas. Moreover, the operational effectiveness with the two (2) highest attributes, as per the expert’s opinion, the VPM should focus on the virtual team’s Performance Evaluation [1st] and the Project manager’s (PM) Leadership Style [2nd]. The virtual team’s Performance Evaluation concentrates mainly on efficiency and completion of assigned product deliverables. PM’s Leadership Style focuses primarily on communication and personality. However, the other attributes of Functional Management [3rd] and Design Planning [4th] can be applied to the overall project execution concept. In this research, the highest recommended source of a virtual team (vT) and VPM operation effectiveness are preferred accordingly. However, the PM has fully responsible for this VPM operational effectiveness and outsourcing virtual teams in particular projects. In this regard, further verification is required for this research focuses on the implementation and application with collaborative software is needed. 6	LNG, VPM, PM, PMC, Virtual Teams	\N	DRAFT	2026-12-05 02:40:17.829016	2026-12-05 02:51:33.07222
\.


--
-- TOC entry 5137 (class 0 OID 41674)
-- Dependencies: 221
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (user_id, first_name, last_name, email, password_hash, role, department, is_active, created_at, student_number) FROM stdin;
1	Kharl Emmanuel	Lajom	2023-05338-mn-0@placeholder.invalid	$2a$10$/yAQDPPf7/wM4lXLMKKNreX5BcSdDZ3jRPLh2sSagFqMyNRkZpdLm	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-05338-MN-0
2	Kyla	Endrinal	2023-04156-mn-0@placeholder.invalid	$2a$10$LX8RU4izwla8zVubmV4la.9sxDU2QDHcsWP9Q9Jbsb06UHndn34lK	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-04156-MN-0
3	Carlo Roberto	Paule	2023-04729-mn-0@placeholder.invalid	$2a$10$zLosUrU0jH0jigx3R17DYO/2oZSPmWOYB6.kwVK01GQaDBrd/6IFO	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-04729-MN-0
4	April Cathlie	Varron	2023-03022-mn-0@placeholder.invalid	$2a$10$I4XgrzRfiKNFn7q7zd41W.2d6.tQvFB.U..xPXTgEBcr8sE7BkLRe	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-03022-MN-0
5	Lance Philip M.	Escario	2023-13789-mn-0@placeholder.invalid	$2a$10$jUNq.bLS5d3/pKeVSwUbFulRrJcMm4WhgnJxqy4zvPdAgW1T.CHoO	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-13789-MN-0
6	Zyrus C.	Clavo	2023-06550-mn-0@placeholder.invalid	$2a$10$UwnnXq8TYCybZmpTPLlvc.h.2xBcdZdLG7xb39kOYGS52nLginQ2y	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-06550-MN-0
7	Nicole Decemae M.	Sta. Ana	2023-05357-mn-0@placeholder.invalid	$2a$10$ulCt.CkExqI5m1NywL9gluGgWsHTRz7juUexhbJI9mc2VlC409/Bu	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-05357-MN-0
8	Uella Blainne F.	Fabregas	2023-00176-mn-0@placeholder.invalid	$2a$10$LuSQBArYhwlqtrO13Y1m3OFZVrlU1c.rF5AmVPfTxiviARvuKtxa2	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-00176-MN-0
9	Hanylyn D.	Rivera	2023-01755-mn-0@placeholder.invalid	$2a$10$ZzV5/Fpla3fzr74rRosQ3.yFcRhbTMqiFkPLn7wv5fZGK.eOpAcS.	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-01755-MN-0
10	Franchesca	Cervana	2023-06885-mn-0@placeholder.invalid	$2a$10$Zakb.41u6FHvjb9PD760Mu.AxAQWN4.rgE0i655xq6b6G/nO3RJ.u	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-06885-MN-0
11	Charlene	Aldaya	2023-00188-mn-0@placeholder.invalid	$2a$10$8.oi2QoIYEqUZuayLolfMukLpK36VMjaaqJjiW7cHn9K.mxnuKCfK	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-00188-MN-0
12	Shadwil F.	Joaquin	2023-02285-mn-0@placeholder.invalid	$2a$10$9egujJeGbN7MI7zzMekdhObYg6eJwMqvgRiS.S7SwJHVNq/MyR3u6	STUDENT	Computer Engineering	t	2026-12-05 01:41:57.551349	2023-02285-MN-0
13	Demo	Reviewer 1	demo.reviewer1@placeholder.invalid	$2a$10$b0vPVKBMnJ6QP5eDz.g2iOBPq1Aq1VEVShXKv12TBU0hNen8mD.na	REVIEWER	Sample Department	t	2026-12-05 01:41:57.551349	\N
14	Demo	Reviewer 2	demo.reviewer2@placeholder.invalid	$2a$10$.lUPUqmtJLWpDe/U/r61ceYlxzZduJ4tQPZNYtlYuz01BeroFBg4C	REVIEWER	Sample Department	t	2026-12-05 01:41:57.551349	\N
15	Cherry D.	Casuat	cherry.casuat@gmail.test	$2a$10$7DjMY0buXyAvbcQ034oxfODmIG2TSrYZT4Bvw5XL/pIfSQD3fDrF.	FACULTY	Computer Engineering	t	2026-12-05 02:20:57.834094	\N
16	Arvin R.	De La Cruz	arvin.delacruz@gmail.test	$2a$10$HK8KsehxFaHhvKW6X3nD/edi5PhLszp3vHVGm8y9gYEkaIHfES4aq	FACULTY	Computer Engineering	t	2026-12-05 02:40:17.829016	\N
\.


--
-- TOC entry 5149 (class 0 OID 41801)
-- Dependencies: 233
-- Data for Name: workflow_history; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.workflow_history (history_id, project_id, action_by_user_id, stage_name, action_taken, remarks, created_at) FROM stdin;
1	1	8	Project Creation	Created draft	\N	2026-09-29 01:41:57.551349
2	1	8	Manuscript Upload	Uploaded version 1	\N	2026-10-01 01:41:57.551349
3	1	8	Submission	Submitted for review	\N	2026-10-02 01:41:57.551349
4	1	14	Peer Review	Reviewer assigned	\N	2026-10-04 01:41:57.551349
5	1	14	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-07 01:41:57.551349
6	2	11	Project Creation	Created draft	\N	2026-10-02 01:41:57.551349
7	2	11	Manuscript Upload	Uploaded version 1	\N	2026-10-04 01:41:57.551349
8	2	11	Submission	Submitted for review	\N	2026-10-05 01:41:57.551349
9	2	13	Peer Review	Reviewer assigned	\N	2026-10-07 01:41:57.551349
10	2	13	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-10 01:41:57.551349
11	3	9	Project Creation	Created draft	\N	2026-10-05 01:41:57.551349
12	3	9	Manuscript Upload	Uploaded version 1	\N	2026-10-07 01:41:57.551349
13	3	9	Submission	Submitted for review	\N	2026-10-08 01:41:57.551349
14	3	14	Peer Review	Reviewer assigned	\N	2026-10-10 01:41:57.551349
15	4	12	Project Creation	Created draft	\N	2026-10-08 01:41:57.551349
16	4	12	Manuscript Upload	Uploaded version 1	\N	2026-10-10 01:41:57.551349
17	4	12	Submission	Submitted for review	\N	2026-10-11 01:41:57.551349
18	4	13	Peer Review	Reviewer assigned	\N	2026-10-13 01:41:57.551349
19	5	4	Project Creation	Created draft	\N	2026-10-11 01:41:57.551349
20	5	4	Manuscript Upload	Uploaded version 1	\N	2026-10-13 01:41:57.551349
21	5	4	Submission	Submitted for review	\N	2026-10-14 01:41:57.551349
22	6	2	Project Creation	Created draft	\N	2026-10-14 01:41:57.551349
23	6	2	Manuscript Upload	Uploaded version 1	\N	2026-10-16 01:41:57.551349
24	6	2	Submission	Submitted for review	\N	2026-10-17 01:41:57.551349
25	6	13	Peer Review	Reviewer assigned	\N	2026-10-19 01:41:57.551349
26	6	13	Peer Review	Review submitted: REVISION_REQUIRED	Please address the similarity flags and strengthen the methodology section.	2026-10-22 01:41:57.551349
27	7	3	Project Creation	Created draft	\N	2026-10-17 01:41:57.551349
28	7	3	Manuscript Upload	Uploaded version 1	\N	2026-10-19 01:41:57.551349
29	7	3	Submission	Submitted for review	\N	2026-10-20 01:41:57.551349
30	8	1	Project Creation	Created draft	\N	2026-10-20 01:41:57.551349
31	8	1	Manuscript Upload	Uploaded version 1	\N	2026-10-22 01:41:57.551349
32	8	1	Submission	Submitted for review	\N	2026-10-23 01:41:57.551349
33	8	13	Peer Review	Reviewer assigned	\N	2026-10-25 01:41:57.551349
34	8	13	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-10-28 01:41:57.551349
35	9	7	Project Creation	Created draft	\N	2026-10-23 01:41:57.551349
36	10	6	Project Creation	Created draft	\N	2026-10-26 01:41:57.551349
37	10	6	Manuscript Upload	Uploaded version 1	\N	2026-10-28 01:41:57.551349
38	10	6	Submission	Submitted for review	\N	2026-10-29 01:41:57.551349
39	10	13	Peer Review	Reviewer assigned	\N	2026-10-31 01:41:57.551349
40	10	13	Peer Review	Review submitted: REJECTED	Scope does not fit the review criteria. Please reframe the research question.	2026-11-03 01:41:57.551349
41	11	10	Project Creation	Created draft	\N	2026-10-29 01:41:57.551349
42	11	10	Manuscript Upload	Uploaded version 1	\N	2026-10-31 01:41:57.551349
43	11	10	Submission	Submitted for review	\N	2026-11-01 01:41:57.551349
44	11	14	Peer Review	Reviewer assigned	\N	2026-11-03 01:41:57.551349
45	11	14	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-06 01:41:57.551349
46	12	5	Project Creation	Created draft	\N	2026-11-01 01:41:57.551349
47	12	5	Manuscript Upload	Uploaded version 1	\N	2026-11-03 01:41:57.551349
48	12	5	Submission	Submitted for review	\N	2026-11-04 01:41:57.551349
49	12	13	Peer Review	Reviewer assigned	\N	2026-11-06 01:41:57.551349
50	12	13	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-09 01:41:57.551349
51	13	8	Project Creation	Created draft	\N	2026-11-04 01:41:57.551349
52	13	8	Manuscript Upload	Uploaded version 1	\N	2026-11-06 01:41:57.551349
53	13	8	Submission	Submitted for review	\N	2026-11-07 01:41:57.551349
54	13	14	Peer Review	Reviewer assigned	\N	2026-11-09 01:41:57.551349
55	14	11	Project Creation	Created draft	\N	2026-11-07 01:41:57.551349
56	14	11	Manuscript Upload	Uploaded version 1	\N	2026-11-09 01:41:57.551349
57	14	11	Submission	Submitted for review	\N	2026-11-10 01:41:57.551349
58	15	9	Project Creation	Created draft	\N	2026-11-10 01:41:57.551349
59	16	12	Project Creation	Created draft	\N	2026-11-13 01:41:57.551349
60	16	12	Manuscript Upload	Uploaded version 1	\N	2026-11-15 01:41:57.551349
61	16	12	Submission	Submitted for review	\N	2026-11-16 01:41:57.551349
62	16	13	Peer Review	Reviewer assigned	\N	2026-11-18 01:41:57.551349
63	16	13	Peer Review	Review submitted: APPROVED	Clear structure and well supported. Recommended for publication.	2026-11-21 01:41:57.551349
\.


--
-- TOC entry 5156 (class 0 OID 0)
-- Dependencies: 226
-- Name: manuscripts_manuscript_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.manuscripts_manuscript_id_seq', 14, true);


--
-- TOC entry 5157 (class 0 OID 0)
-- Dependencies: 228
-- Name: peer_reviews_review_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.peer_reviews_review_id_seq', 11, true);


--
-- TOC entry 5158 (class 0 OID 0)
-- Dependencies: 224
-- Name: project_authors_author_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.project_authors_author_id_seq', 46, true);


--
-- TOC entry 5159 (class 0 OID 0)
-- Dependencies: 230
-- Name: publication_records_publication_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.publication_records_publication_id_seq', 6, true);


--
-- TOC entry 5160 (class 0 OID 0)
-- Dependencies: 222
-- Name: research_projects_project_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.research_projects_project_id_seq', 22, true);


--
-- TOC entry 5161 (class 0 OID 0)
-- Dependencies: 220
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_user_id_seq', 16, true);


--
-- TOC entry 5162 (class 0 OID 0)
-- Dependencies: 232
-- Name: workflow_history_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.workflow_history_history_id_seq', 63, true);


--
-- TOC entry 4968 (class 2606 OID 41749)
-- Name: manuscripts manuscripts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.manuscripts
    ADD CONSTRAINT manuscripts_pkey PRIMARY KEY (manuscript_id);


--
-- TOC entry 4971 (class 2606 OID 41766)
-- Name: peer_reviews peer_reviews_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.peer_reviews
    ADD CONSTRAINT peer_reviews_pkey PRIMARY KEY (review_id);


--
-- TOC entry 4966 (class 2606 OID 41724)
-- Name: project_authors project_authors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_authors
    ADD CONSTRAINT project_authors_pkey PRIMARY KEY (author_id);


--
-- TOC entry 4974 (class 2606 OID 41789)
-- Name: publication_records publication_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publication_records
    ADD CONSTRAINT publication_records_pkey PRIMARY KEY (publication_id);


--
-- TOC entry 4964 (class 2606 OID 41704)
-- Name: research_projects research_projects_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.research_projects
    ADD CONSTRAINT research_projects_pkey PRIMARY KEY (project_id);


--
-- TOC entry 4957 (class 2606 OID 41690)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4959 (class 2606 OID 41688)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4961 (class 2606 OID 41829)
-- Name: users users_student_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_student_number_key UNIQUE (student_number);


--
-- TOC entry 4977 (class 2606 OID 41813)
-- Name: workflow_history workflow_history_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_history
    ADD CONSTRAINT workflow_history_pkey PRIMARY KEY (history_id);


--
-- TOC entry 4975 (class 1259 OID 41827)
-- Name: idx_history_project_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_history_project_time ON public.workflow_history USING btree (project_id, created_at);


--
-- TOC entry 4962 (class 1259 OID 41824)
-- Name: idx_projects_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_projects_status ON public.research_projects USING btree (status);


--
-- TOC entry 4972 (class 1259 OID 41826)
-- Name: idx_pub_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_pub_status ON public.publication_records USING btree (publication_status);


--
-- TOC entry 4969 (class 1259 OID 41825)
-- Name: idx_reviews_reviewer_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reviews_reviewer_status ON public.peer_reviews USING btree (reviewer_id, review_status);


--
-- TOC entry 4988 (class 2620 OID 41711)
-- Name: research_projects trg_research_projects_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trg_research_projects_updated_at BEFORE UPDATE ON public.research_projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- TOC entry 4984 (class 2606 OID 41795)
-- Name: publication_records fk_pub_manuscript; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publication_records
    ADD CONSTRAINT fk_pub_manuscript FOREIGN KEY (manuscript_id) REFERENCES public.manuscripts(manuscript_id);


--
-- TOC entry 4981 (class 2606 OID 41750)
-- Name: manuscripts manuscripts_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.manuscripts
    ADD CONSTRAINT manuscripts_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.research_projects(project_id) ON DELETE CASCADE;


--
-- TOC entry 4982 (class 2606 OID 41767)
-- Name: peer_reviews peer_reviews_manuscript_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.peer_reviews
    ADD CONSTRAINT peer_reviews_manuscript_id_fkey FOREIGN KEY (manuscript_id) REFERENCES public.manuscripts(manuscript_id);


--
-- TOC entry 4983 (class 2606 OID 41772)
-- Name: peer_reviews peer_reviews_reviewer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.peer_reviews
    ADD CONSTRAINT peer_reviews_reviewer_id_fkey FOREIGN KEY (reviewer_id) REFERENCES public.users(user_id);


--
-- TOC entry 4979 (class 2606 OID 41725)
-- Name: project_authors project_authors_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_authors
    ADD CONSTRAINT project_authors_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.research_projects(project_id) ON DELETE CASCADE;


--
-- TOC entry 4980 (class 2606 OID 41730)
-- Name: project_authors project_authors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.project_authors
    ADD CONSTRAINT project_authors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 4985 (class 2606 OID 41790)
-- Name: publication_records publication_records_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publication_records
    ADD CONSTRAINT publication_records_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.research_projects(project_id);


--
-- TOC entry 4978 (class 2606 OID 41705)
-- Name: research_projects research_projects_lead_researcher_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.research_projects
    ADD CONSTRAINT research_projects_lead_researcher_id_fkey FOREIGN KEY (lead_researcher_id) REFERENCES public.users(user_id);


--
-- TOC entry 4986 (class 2606 OID 41819)
-- Name: workflow_history workflow_history_action_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_history
    ADD CONSTRAINT workflow_history_action_by_user_id_fkey FOREIGN KEY (action_by_user_id) REFERENCES public.users(user_id);


--
-- TOC entry 4987 (class 2606 OID 41814)
-- Name: workflow_history workflow_history_project_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.workflow_history
    ADD CONSTRAINT workflow_history_project_id_fkey FOREIGN KEY (project_id) REFERENCES public.research_projects(project_id);


-- Completed on 2026-12-05 03:07:28

--
-- PostgreSQL database dump complete
--

\unrestrict UyDhowEhctwXzhGnbhWtWpp3WeSq7ZbGhB5eUMp4tXGfuE16r46HNwGShb1FBpf

