# KnowVa Frontend v1.12 (Final Frontend)

Open this project directory in VS Code. Run `npm install`, `npm run qa:v112`, `npm run build`, and `npm run dev`.

See `CHANGELOG_v1_12.md` and `QA_HANDOFF_v1_12.md` for latest changes, and earlier release notes for history.

Production frontend mode: backend APIs, secure sessions, server-side role enforcement, and file storage must be provided.


## v1.13 refinement
Header search fields have more room; manuscript count removed from header; My Research type/status filters share a single row; author tabs align right; page title/content spacing tightened. Run `npm run qa:v113` to check the source changes.


## v1.14 Update
Compact single-control Audit Trail and Publications filters. Slightly more vertical space below headers in all three roles. See `CHANGELOG_v1_14.md` and `QA_HANDOFF_v1_14.md`.

## v1.15 update
Corrected the portal footer branding and added Student/Faculty account-type selection to sign-in. The backend must verify requestedRole against the stored account role. See `CHANGELOG_v1_15.md` and `QA_HANDOFF_v1_15.md`. Run `npm run qa:v115`.


### v1.16 layout changes
The Portal Selection page is compact enough for a standard desktop viewport. Workspace headings have additional top spacing, the Admin Validation Desk no longer shows its page heading, and filter controls have no enclosing white cards. Filters still work normally. On narrow or short screens, the portal remains scrollable for accessibility.
