# KnowVa Backend — Module Integration Summary

All 6 core modules are integrated with Express, PostgreSQL (Neon), and cookie-based session authentication.

---

## Module 1: Authentication & Session
* **Router:** `backend/routes/auth.js` (`/api/auth`)
* **Middleware:** `backend/middleware/auth.js` (`requireAuth`, `signSessionToken`, `verifySessionToken`, `getCookieOptions`)
* **Endpoints:**
  * `POST /api/auth/login` — verifies email/password with `bcrypt`, validates `requestedRole`, sets `knowva_session` HttpOnly cookie, returns `{ user }`.
  * `GET /api/auth/me` — verifies `knowva_session` cookie and returns `{ user }` (or `401`).
  * `POST /api/auth/logout` — clears `knowva_session` cookie (`204`).
  * `POST /api/auth/register` — validates `@iskolarngbayan.pup.edu.ph` email, password, and `student`/`faculty` role; inserts into `users` (`202`).

---

## Module 2: Account (Profile & Notifications)
* **Routers:** `backend/routes/usersRouter.js` (`/api/users`), `backend/routes/notificationsRouter.js` (`/api/notifications`)
* **Controllers:** `backend/controllers/usersController.js`, `backend/controllers/notificationsController.js`
* **Endpoints:**
  * `PATCH /api/users/me` — updates `first_name`, `last_name`, `email`, and `department` for the signed-in user.
  * `GET /api/notifications` — fetches latest 50 notifications (`LIMIT 50`; returns `[]` if `notifications` table is not yet created).
  * `PATCH /api/notifications/:id` — marks a notification read/unread.
  * `POST /api/notifications/read-all` — marks all unread notifications read (`204`).
* **Pending:** `PUT /api/users/me/avatar` and `DELETE /api/users/me/avatar` (awaiting file/image storage).

---

## Module 3: Research & Submissions
* **Router:** `backend/routes/projectsRouter.js` (`/api/projects`)
* **Controller:** `backend/controllers/projectsController.js`
* **Endpoints:**
  * `GET /api/projects` — lists projects (students see their own; faculty/admin see all, `LIMIT 100`) and batch-loads `project_authors` in a single query.
  * `POST /api/projects` — creates a `DRAFT` or `SUBMITTED` project in `research_projects`.
  * `PATCH /api/projects/:id` — updates `title`, `abstract`, `keywords`, `concept_paper_url`, and `status` (enforcing ownership for students).

---

## Module 4: Authors, Directory & Invitations
* **Routers:** `backend/routes/directoryRouter.js` (`/api/directory`), `backend/routes/invitationsRouter.js` (`/api/invitations`), `backend/routes/projectsRouter.js`
* **Controllers:** `backend/controllers/directoryController.js`, `backend/controllers/invitationsController.js`
* **Endpoints:**
  * `GET /api/directory` — returns active users (`id`, `name`, `email`, `department`, `role`, `active`) for co-author lookup (`LIMIT 200`).
  * `GET /api/invitations` — lists invitations scoped to the user's projects (returns `[]` if `invitations` table is not yet created).
  * `POST /api/projects/:id/invitations` — creates a co-author invitation (`202`).
  * `GET /api/invitations/validate?token=...` — validates an invitation token.
  * `POST /api/invitations/accept` — marks an invitation accepted.

---

## Module 5: Faculty (Reviews, Evaluation & Mentorship)
* **Routers:** `backend/routes/reviewsRouter.js` (`/api/reviews`), `backend/routes/mentorshipRouter.js` (`/api/mentorship`), `backend/server.js` (`/api/reviewers`)
* **Controllers:** `backend/controllers/reviewsController.js`, `backend/controllers/mentorshipController.js`
* **Endpoints:**
  * `GET /api/reviews` — lists `peer_reviews` scoped by role (`LIMIT 100`).
  * `POST /api/reviews/:projectId/evaluation` — updates `peer_reviews` and, when `final: true`, updates `research_projects.status`.
  * `GET /api/reviewers` — lists active `FACULTY` and `REVIEWER` accounts.
  * `POST /api/mentorship/meetings` — schedules a mentorship meeting (gracefully handles missing `mentorship_meetings` table).

---

## Module 6: Admin & System
* **Routers:** `backend/routes/usersRouter.js` (`/api/users`), `backend/routes/settingsRouter.js` (`/api/settings`)
* **Controllers:** `backend/controllers/usersController.js`, `backend/controllers/settingsController.js`
* **Endpoints:**
  * `GET /api/users` — Admin-only (`403` otherwise); lists all users (`LIMIT 200`).
  * `POST /api/users` — Admin-only; creates a new user account.
  * `PATCH /api/users/:id` — Admin-only; updates `role`, `department`, or `is_active`.
  * `GET /api/settings` — returns system settings (falls back to defaults if `system_settings` table is not yet created).
  * `PATCH /api/settings` — Admin-only; upserts settings into `system_settings`.

---

## Additional Completed Feature Integrations

1. **Profile Avatar Upload & Delete (`PUT /api/users/me/avatar`, `DELETE /api/users/me/avatar`)** — `multer` image upload (JPG/PNG/WebP ≤ 2 MB) stored in `backend/uploaded/avatars/`, served statically under `/uploaded`, and persisted in `users.avatar_url`.
2. **Manuscript & Supporting File Storage (`GET/POST /api/projects/:id/manuscripts`)** — `multer` PDF/DOC/DOCX upload (≤ 15 MB) stored in `backend/uploaded/manuscripts/` with automatic `version_number` tracking in `manuscripts`.
3. **Transactional Email for Invitations (`POST /api/projects/:id/invitations`, `POST /api/invitations/:id/resend`, `DELETE /api/invitations/:id`)** — `nodemailer` SMTP integration (`backend/utils/mailer.js`) with console fallback when SMTP is not configured.
4. **Admin Audit Logs (`GET /api/audit`)** — Admin-only endpoint querying `workflow_history` joined with `users` and `research_projects`, wired to `admin/Audit.jsx` with severity filtering (`CRITICAL`, `WARNING`, `INFO`) and CSV/JSON export.
5. **System Health Monitoring (`GET /api/health`)** — Returns live NeonDB query latency (`latencyMs`), API uptime (`uptimeSeconds`), storage status, and server time, wired to `admin/Health.jsx`.
6. **Mentorship Meetings CRUD (`GET/POST/PATCH/DELETE /api/mentorship/meetings`)** — Persists scheduled faculty mentorship meetings in `mentorship_meetings`, wired to `faculty/Mentorship.jsx`.
7. **AI & Similarity Readiness Checks (`POST /api/projects/:id/validate`)** — Server-side Jaccard word-overlap similarity check against `research_projects`, updating `manuscripts.ai_validation_status` and `similarity_score`, wired to `faculty/Validation.jsx`.

