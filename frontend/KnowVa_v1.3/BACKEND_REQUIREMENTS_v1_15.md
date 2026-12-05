# Authentication requirement: role selection in production

The credential sign-in form now sends `{ email, password, requestedRole }` to `POST /api/auth/login`, where `requestedRole` is `student` or `faculty`.

- Validate email/password server-side, then load the actual role from the database.
- For Student/Faculty accounts, reject any mismatch between `requestedRole` and the database role (403, no session issued).
- Administrator accounts are provisioned only by authorized staff and may use the same login endpoint. Do not expose admin self-registration or accept `admin` from client role selection. Treat staff-managed admin login as a verified server-side exception.
- On successful login issue a secure HttpOnly cookie and return the verified `{ user: { id, name, email, role } }`.
- Never use `requestedRole` as a permission grant. Enforce the stored database role on every protected endpoint.
- In Demo, role selection is for interface preview; simulated access does not imply secure authentication.
