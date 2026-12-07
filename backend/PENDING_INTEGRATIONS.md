# KnowVa — Pending Integrations Tracker

Track remaining unintegrated modules/features as we wire them end-to-end between the frontend (`frontend/KnowVa_v1.3`) and backend (`backend/`).

| # | Status | Unintegrated Module / Feature | What Is Missing or Still Local | Affected Files |
| --- | --- | --- | --- | --- |
| **1** | [x] | **Profile Avatar Upload & Delete** | `App.jsx` calls `PUT /api/users/me/avatar` and `DELETE /api/users/me/avatar`, which are not yet implemented (`multer` + `/uploaded/` or cloud storage). | `backend/controllers/usersController.js`, `backend/routes/usersRouter.js`, `pages/account/Profile.jsx` |
| **2** | [x] | **Manuscript & Supporting File Storage** | `NewSubmission.jsx`, `Detail.jsx`, and `Editor.jsx` only track file metadata locally; PDF/DOCX upload, storage, and download/versioning endpoints are not implemented. | `backend/controllers/projectsController.js`, `backend/routes/projectsRouter.js`, `pages/research/NewSubmission.jsx`, `Detail.jsx`, `Editor.jsx` |
| **3** | [x] | **Real Transactional Email for Invitations** | `POST /api/projects/:id/invitations` records a `Queued` invitation, but no SMTP/email provider (e.g., Nodemailer/Resend) sends the signed acceptance link, nor are resend/revoke endpoints wired. | `backend/controllers/invitationsController.js`, `backend/routes/invitationsRouter.js`, `pages/research/Authors.jsx` |
| **4** | [x] | **Audit Logs (`admin/Audit.jsx`)** | `App.jsx` never fetches `/api/audit`—`history` events are only appended to local state in demo mode. No backend audit endpoint or server-side event logging on state transitions. | `backend/controllers/`, `pages/admin/Audit.jsx`, `components/research/AuditTable.jsx` |
| **5** | [ ] | **System Health Monitoring (`admin/Health.jsx`)** | `Health.jsx` is not yet wired to `GET /api/health` for real NeonDB latency, API uptime, or storage status. | `backend/server.js`, `pages/admin/Health.jsx` |
| **6** | [ ] | **Mentorship Meetings Read & Management (`faculty/Mentorship.jsx`)** | Only `POST /api/mentorship/meetings` exists—no `GET /api/mentorship/meetings` or `PATCH/DELETE` endpoint loaded in `App.jsx` to persist and display scheduled meetings across reloads. | `backend/controllers/mentorshipController.js`, `backend/routes/mentorshipRouter.js`, `pages/faculty/Mentorship.jsx` |
| **7** | [ ] | **AI & Similarity Readiness Checks** | `ValidationReadiness.jsx` and `Validation.jsx` simulate readiness metrics/thresholds locally rather than running server-side document text extraction/similarity scoring and storing validation status in Postgres. | `backend/controllers/reviewsController.js`, `pages/faculty/Validation.jsx`, `components/research/ValidationReadiness.jsx` |

## Additional Notes
* **Change Password (`pages/account/Profile.jsx`):** Currently displays `"Password changes require a connected backend"`—needs `PATCH /api/users/me/password`.
* **`GET /api/reviewers` (`backend/server.js`):** Currently allows any authenticated user; consider restricting to `ADMIN` / `FACULTY` if required.
