# KnowVa v1.15: Portal and account-type copy

- Replaced the unsupported **SECURED BY KNOWVA UNIVERSITY SYSTEMS** footer with **RESEARCH · COLLABORATION · PUBLICATION**.
- Updated the Portal note: Student and Faculty are the account types users can select during sign-in and registration. Administrators are managed by authorized staff.
- Added a two-option **Student / Faculty** account-type selector to the credential sign-in form (Demo and Final). The three-role Demo Preview is unchanged.
- Included the selected account type as `requestedRole` in `/api/auth/login`. The backend must validate this against the database; it must never trust the user-selected value as a permission grant.
- Updated signup text and Help Center wording accordingly.
- Other pages, roles, and QA layout changes from v1.14 are retained.

**Production note:** Admin is a database-assigned role, not a self-registration choice. The server must verify and enforce it independently of this form.
