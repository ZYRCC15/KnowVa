# KnowVa Frontend v1.6 • QA Retest Handoff

**Builds:** `KnowVa_v1.6_DEMO.zip` (browser-only QA) and `KnowVa_v1.6_FINAL_Frontend.zip` (API integration candidate).

## Required browser retests

| Case | Where to check | Steps | Expected result |
| --- | --- | --- | --- |
| TC1 | `/`, `/login`, `/website` | Open root URL, click Main Website | Root opens Sign In; Main Website opens retained landing page. |
| TC2 | Sign In/Sign Up | Use desktop 1366×768 and mobile viewport, focus credentials, inspect button | Centered compact layout at desktop size; no nested input border; reduced logo; Forgot password below password; Sign In button has no arrow. On narrow/short screens controls remain accessible. |
| TC3 | Student Dashboard | Scroll down on public website, then sign in; inspect header and metrics | Dashboard begins at top; no global search or New Submission CTA in Dashboard header; Recent Research/Recent Progress remain; compact summary links work. |
| TC4 | Co-Authors | Open My Research → Authors / Co-Authors | Back to My Research works. |
| TC5 | Assigned Reviews | Open Faculty → Assigned Reviews | Statistics have a compact layout and table remains accessible. |
| TC6 | Publications | Open Publications | Compact summary and publication list remain usable. |
| TC7 | Faculty Dashboard | Switch to Faculty | Role-specific workspace shortcuts remain interactive; redundant topbar search absent from dashboard. |
| TC8 | My Research | Open research list | Page-level search and filters work without a duplicated global search field. |
| QA15 | `/portal` | Click the KnowVa logo, then return and inspect header | One logo navigation action to Main Website. The redundant Main Website header text link is absent; Sign In works. |
| QA16 critical | Published project (e.g. `RES-2026-0025`) | Open Publications → Published → details; manuscript tab; open view; try to edit URL directly; Authors; Reviews | Read-only notice. No Edit Research or editable manuscript controls; title and sections can be viewed, not saved; direct editor URL is read-only; authors/evaluation/validation are non-editable. Export remains available. |
| Footer | Main Website | Scroll footer; inspect logo/title and open every link | Brand is not squashed; Platform/Resource links display real content pages. |
| Header | Main Website | Open Home, About, Features, Research Process, Contact, Log In, Sign Up | All items perform meaningful navigation or jump to existing sections. |

## How to retest the finalized record

1. Open the **Demo** build, choose **Student**, then **My Research** or **Publications**.
2. Open `RES-2026-0025`, the seeded **Published** sample.
3. Confirm the Read Only badge and no Edit Research button.
4. Select **Manuscript** and **View Final Manuscript**.
5. Confirm that the manuscript text cannot be changed and that **Save Draft**, **Save & Continue**, and **Submit Manuscript for Validation** are unavailable.
6. Directly visit `/app/editor/RES-2026-0025` and verify the same read-only restrictions.
7. Open Co-Authors and verify that published records have no edit/delete/invite actions.
8. Open an unpublished Draft/Under Review project and confirm the normal editing features are still available.

**Important:** Final production safety still requires the API to respond with a forbidden/conflict error when a user attempts to modify a published project by bypassing the frontend. This cannot be verified until the backend is connected.

## Release test commands

```powershell
npm install
npm run qa:smoke
npm run qa:v14
npm run qa:v15
npm run qa:v16
npm run build
npm run dev
```

## Suggested QA evidence screenshots

1. Sign In page at 100% browser zoom.
2. Main Website route and header navigation.
3. Footer brand and footer navigation.
4. Compact Student Dashboard.
5. Co-Authors back navigation.
6. Published manuscript in read-only view.
7. A non-final manuscript demonstrating ordinary editing.
8. Final frontend connecting to a backend, once available.

**Current QA status:** Ready for browser retest, **not** marked fully resolved by QA.
