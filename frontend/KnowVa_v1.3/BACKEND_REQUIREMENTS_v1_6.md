# KnowVa v1.6 • Backend Integration Requirements

The final frontend is intentionally an API client, not a complete production backend. These checks are mandatory before claiming secure authentication or immutable published research.

## Authentication

- The normal sign-in sends `{email,password}` to `POST /api/auth/login` or to `VITE_API_BASE_URL + /auth/login`.
- The backend verifies the password and returns the account's Student, Faculty, or Admin role. Never accept an arbitrary role sent by a client.
- Use secure HttpOnly session cookies and server-side permissions. `GET /auth/me` must return the current authorized user.

## Finalized publication records (critical)

Treat `Published` and `Completed` publication statuses, or equivalent finalized database states, as **immutable for normal editing**. Enforce on the server independently of the frontend:

- Reject `PATCH/PUT/DELETE /projects/:id` when the project is finalized.
- Reject additions/deletions of authors, files, manuscript sections, journal details, and publication status through any auxiliary endpoints on finalized research.
- Reject reviewer decisions, automatic validation status changes, or invitation actions that would modify the finalized record.
- Use an atomic conditional update in the database to protect against races: check the finalization state in the same transaction as the requested write.
- Log attempted unauthorized mutations; allow controlled formal corrections only through a separately authorized, audited correction process if the institution approves such a process.
- Return an appropriate HTTP `403`, `409`, or `423` response with a clear JSON error message.

Example pseudocode:

```text
BEGIN TRANSACTION
SELECT status, stage FROM research_projects WHERE project_id = ? FOR UPDATE
IF finalized THEN REJECT UPDATE
ELSE APPLY AUTHORIZED CHANGES
COMMIT
```

## Frontend content and links

The new information routes are informational content. Legal Privacy Policy and User Agreement text require institutional review and approval before formal deployment. The Contact page intentionally does not invent a support address.

## Other previously documented integrations

- Real file storage, signed file access, and upload validation (beyond browser-side UI).
- Email invitations for external collaborators and verified invite acceptance.
- AI/similarity detection via approved service with source-match evidence and human oversight.
- Faculty review assignments, data permissions, and secure university-account provisioning.

The `BACKEND_INTEGRATION.md` from the previous version remains included for additional endpoint context.
