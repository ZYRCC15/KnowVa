# KnowVa v1.6 • Frontend QA Update

**Release basis:** the new `TC.pdf` (TC1–TC8), QA items 15–16 from the provided tracker screenshot, and the request to fix the public footer and navigation.

## Updates

- **TC1:** Sign In is the default application entry point. Public landing preserved at `/website`, reachable via a **Main Website** text link.
- **TC2:** Sign-in/signup layout tightened and centered, logo reduced, single input focus border, forgot password control moved under the password field, Sign In arrow removed.
- **TC3:** Dashboard scroll reset retained. Removed New Submission and the redundant global search from dashboard header. Student overview continues to use compact clickable stats, Recent Research, and Recent Progress.
- **TC4:** Added explicit back navigation in Co-Authors Management.
- **TC5–TC6:** Reviewer/Publication metrics condensed to avoid large non-actionable cards.
- **TC7:** Faculty workspace shortcuts condensed while retaining separate My Research, Assigned Reviews, and Student Research.
- **TC8:** Main Research list retains its local search and filters; redundant global search is hidden there.
- **QA15:** Removed redundant “Main Website” text navigation beside the clickable logo on the Portal Selection page.
- **QA16 (Critical):** Published/Completed projects now have frontend read-only restrictions in Detail, Manuscripts, manuscript Editor, author management, review evaluation, validation, and the centralized project-update helper.
- **Footer:** Redesigned KnowVa logo/title spacing. Every footer menu item now opens an informational page rather than an empty/placeholder destination. Public header items also navigate to usable content.
- **Final integration:** Normal sign-in uses the configured API client (`VITE_API_BASE_URL`) instead of hardcoding `/api` in its request.

## Verification performed

- JSX syntax and transpilation: PASS.
- CSS parse: PASS.
- Previous QA smoke checks: 14/14 PASS.
- v1.4 checks: 10/10 PASS.
- v1.5 checks: 11/11 PASS.
- v1.6 checks: 21/21 PASS.
- Complete npm/Vite production build: **not run here**, because npm registry resolution failed (`EAI_AGAIN`).
- Browser interaction at desktop/mobile sizes: **pending QA retest**.

For TC5–TC8, the PDF supplied annotated screenshots rather than detailed written test instructions. The changes above interpret those highlighted regions conservatively and should be confirmed with the QA team during retesting.
