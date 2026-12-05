# KnowVa v1.5 - Change Log

## UI fixes requested in `TC_KnowVa.pdf`

1. **TC1: Login and registration proportions.** Centered auth content relative to the viewport, reduced the KnowVa logo, tightened vertical spacing, and removed unnecessary desktop scrolling without clipping mobile or expanded demo content.
2. **TC2: Credential field borders.** Removed the inner input's visible border/focus shadow, keeping one accessible outer border with `:focus-within` styling.
3. **TC3: Dashboard navigation and density.** Restored scroll to top on route changes, converted Student dashboard stats to a small **clickable** research status bar, and prioritized **Recent Research**, **Recent Progress**, and a resume-project shortcut.

## Related behavior

- The Student status shortcuts navigate to `/app/research?status=...`; the research list initializes and synchronizes its tab selection from the query parameter.
- Faculty's separate My Research / Assigned Reviews / Student Research pages and Admin's management tools remain unchanged.
- The v1.3 (14 defects) and v1.4 (professor recommendations) source regression checks remain in the package.

## Verification and limits

- JSX syntax and CSS parsing: verified using TypeScript/PostCSS available in packaging environment.
- Source-level QA guards: run `npm run qa:smoke`, `npm run qa:v14`, and `npm run qa:v15` after `npm install`.
- Vite production build and browser interactions: **must be verified in VS Code**; the packaging environment cannot reach npm registry.
- No server-side API, email delivery, or permanent file upload is provided by this frontend release.
