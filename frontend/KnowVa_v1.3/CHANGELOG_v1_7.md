# KnowVa Frontend v1.7 — QA/UI revisions

## Entry and navigation
- `/` now opens **Portal Selection**. Student, Faculty, and Admin are the only portal roles.
- The portal's header contains only the clickable KnowVa logo, which opens `/website` (the retained public informational website).
- Removed **Main Website** above the Sign In card. The portal screen remains the primary entry point.
- The normal Sign In form has **no role selector**. Production roles are returned by the authenticated backend. Demo portal cards open the separate role-preview panel.
- Removed redundant Profile links from the left navigation and the header avatar button. The sidebar account name, role, and photo now form a button opening `/app/profile` for viewing/editing.
- Sign Out now returns to Portal Selection.

## Student experience
- Removed **All Projects** in the Student Dashboard's Recent Progress card. Existing project rows and View All Research in the Recent Research card remain functional.
- Simplified author-directory copy to generic search instructions.
- Replaced the invitation role's native select with a modal-contained, expanding picker. It does not overlap the modal's submit button.
- Increased spacing around author search/actions, cards, tabs, and forms.
- If only one research project is shown in Co-Authors Management, its card uses the full available content width.
- Removed the separate Invitation Status panel; invitation requests and pending author labels still work, and real emails still need backend delivery.
- Removed **+ New Manuscript** from the Manuscripts list; the research creation workflow remains under My Research.
- Manuscripts are scoped to the logged-in user's projects (admins can see all), not a combined cross-user list.
- Removed **Export Publications** and the three Publications metric cards.
- Removed the four Assigned Reviews metric cards, preserving the searchable assignments table.
- Tightened the space between Manuscript Validation and readiness summary; removed the duplicate readiness warning and extra validator jump button from Research Details.

## Faculty experience
- Removed redundant **My Research**, **Assigned Reviews**, and **Student Research** shortcut cards from Faculty Hub, because these remain accessible from the sidebar.
- Research Activity now lists the actual project title and a current status badge **on the same line**, with clickable rows. Its large counters and **Manage All** button are removed.
- Review Assignments now lists assigned manuscript rows and status badges without a redundant **Go To Portal** button.
- Removed Faculty My Research's duplicate top header; its page heading, search, filters, and New Research action remain.
- Shared author spacing, profile navigation, Manuscript/Publication action removal, and validation spacing changes apply to Faculty as well.
- The manuscript sidebar no longer shows the redundant **NAVIGATION** label.
- Added clear spacing between **AI & Similarity Validator** and **Submit Manuscript for Validation** controls.

## Retained safeguards
- Published/Completed research and manuscripts are view-only; backend must enforce immutability too.
- Existing student ID format, PDF/DOCX selection, author edit/delete, role-specific screens, notification toggles, and validation readiness behavior are preserved.
- Demo data uses local browser storage; Final frontend connects to API endpoints and does not fabricate server data or send real emails.

## Verification status
- Source-level smoke tests for v1.3–v1.7 passed (14 + 10 + 11 + 21 + 30 checks).
- JSX syntax/transpilation check passed using TypeScript and CSS parsed successfully with PostCSS.
- Interactive browser QA and complete Vite production build are **pending**. They must be run with `npm install`, `npm run build`, and browser retesting in an internet-enabled development environment.
