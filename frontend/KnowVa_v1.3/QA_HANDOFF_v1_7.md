# KnowVa v1.7 — QA Handoff / Retest Instructions

**Environment:** Use `KnowVa_v1.7_DEMO.zip` for visual and interaction testing. Use the separate FINAL frontend package for backend-integrated tests only.

**Start:** Extract the archive, open the folder with `package.json` and run:

```powershell
npm install
npm run qa:smoke
npm run qa:v14
npm run qa:v15
npm run qa:v16
npm run qa:v17
npm run build
npm run dev
```

## Acceptance test cases

| ID | Role / Page | Steps | Expected |
|---|---|---|---|
| NAV-01 | Browser `/` | Load `http://localhost:5173/` | Portal Selection, not Sign In, appears first. |
| NAV-02 | Portal Selection | Inspect header; click KnowVa logo | No Main Website/Sign In buttons. Clicking logo opens the retained public website. |
| NAV-03 | Sign In | Open one portal; inspect above Sign In card | No Main Website text link. Demo offers a separate 3-role preview only. Normal login has no role selector. |
| ST-01 | Student Dashboard | Explore Student Demo, inspect Recent Progress | No `All Projects` action; Recent Research link and project rows remain clickable. |
| ST-02 | Student / sidebar | Inspect Profile nav and top-right avatar; click bottom account name | No redundant Profile nav or top-right avatar. Sidebar account block opens editable Profile. Test photo input using a non-sensitive image. |
| ST-03 | Co-Authors | Open author search | Generic wording such as `Search by name, email, or ID...`; no brand-specific directory prompt. |
| ST-04 | Co-Authors invitation | Click Invite by email, open Contribution role | Choices expand inside dialog, do not cover the send button; selecting a role updates the value and closes the list. Check at 100% and narrow screen width. |
| ST-05 | Student Co-Authors | View one-project author page | Project card occupies available width, with comfortable gaps around filters, author list and Add Author actions. |
| ST-06 | Student Co-Authors | Scroll beneath last project card | No standalone Invitation Status panel; invitation actions still work. |
| ST-07 | Student Manuscripts | Open Manuscripts | No `+ New Manuscript` button; own manuscripts can be opened. |
| ST-08 | Student Publications | Open Publications | No Export Publications button or 3 summary metric cards; searchable records table remains. |
| ST-09 | Student Reviews | Open Reviews | No 4 metric cards; searchable review table remains. |
| ST-10 | Research detail / Validation | Open a research record, select Validation tab | Small gap between `Manuscript Validation` and the readiness indicator; no duplicated `AI and similarity scanning are not connected.` block or Open AI button under it. |
| FA-01 | Faculty Hub | Explore Faculty Demo, open Faculty Hub | No 3 redundant navigation shortcut cards. |
| FA-02 | Faculty Hub | Inspect Research Activity | No large status counters or Manage All; research title and its status badge occupy the same row; clicking row opens record. |
| FA-03 | Faculty Hub | Inspect Review Assignments | No Go To Portal button; assigned-review titles and status badges appear as rows. |
| FA-04 | Faculty / My Research | Open My Research | Duplicate top header is hidden; page heading, search/filter controls, and table remain usable. |
| FA-05 | Faculty / Manuscript editor | Open an editable manuscript | Spacing exists between AI & Similarity Validator and Submit Manuscript for Validation buttons; no NAVIGATION label in left editor sidebar. |
| FA-06 | Faculty / shared pages | Open Authors, Manuscripts, Publications, Profile | Same UI fixes as Student, including clickable bottom account block and no extra export/create controls. |
| REG-01 | Published/Completed record | Open a published record from Publications; enter Manuscript | No edit/save/resubmit control; read-only section remains visible. |
| REG-02 | Research submission | Start a project, fill key fields, add author, select manuscript PDF/DOCX | Existing submission and validation guards still function. Demo never claims to send email or run a real AI scan. |
| REG-03 | Browser route | Navigate to nested project, return using back navigation, switch roles | Sidebar/detail navigation works without unexpected scroll-position retention. |

## Test notes
- Test portal, sign-in, and author invitation modal at normal zoom, and at narrow/mobile widths.
- Retest on fresh browser storage as well as a browser that has existing v1.6 demo records.
- v1.6 QA source-check expectations for compact metrics/Faculty shortcuts were intentionally superseded. The updated `qa:v16` preserves v1.6 safeguards but checks the new v1.7 layout in those locations.
- Developer source checks **are not proof** of runtime usability. QA must click through each acceptance case.
- For the Final frontend, the real backend must return the role, enforce API authorization and read-only Published/Completed records, store profile images/documents, and deliver invitation emails. See `BACKEND_INTEGRATION.md` and `BACKEND_REQUIREMENTS_v1_6.md`.

## QA report fields
For each case, record: **Pass / Fail**, browser/version, screenshot (before/after), steps to reproduce, priority, and assigned team member.
