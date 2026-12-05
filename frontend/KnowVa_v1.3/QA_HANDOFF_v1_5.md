# KnowVa v1.5 - QA Retest Handoff

**Source:** `TC_KnowVa.pdf` (one page; TC1, TC2, TC3). This release updates the v1.4 frontend while preserving the previous QA fixes and faculty/student/admin workflows.

**Status:** Source code checks and JSX/CSS syntax can be validated with the included scripts. **Browser behavior is pending manual retest.** Do not mark these issues `Resolved` until the QA team verifies each one on the running website.

## New QA Cases

| ID | Location / steps | Acceptance criteria | Status |
|---|---|---|---|
| TC1-A | Sign in; open `/login` at browser zoom 100%, viewport 1366x768 | Login block (logo + form + demo panel collapsed) is horizontally and vertically centered; no extra browser scrollbar. | Needs browser retest |
| TC1-B | Sign up; open `/signup`, test Student and Faculty | Smaller logo, centered card and form, no unnecessary desktop scroll bar when the content fits. | Needs browser retest |
| TC1-C | Sign in; expand **Explore KnowVa Demo** | All three role buttons remain reachable. Scrolling is allowed only if required by screen height; no content is clipped. | Needs browser retest |
| TC1-D | Sign in/up on mobile 375x667, and on 100% / 125% zoom | Responsive form remains readable; scrolling is allowed when required to reach controls. | Needs browser retest |
| TC2 | Login; focus email, focus password, reveal password | Only one rounded field border surrounds each credential input. Focus ring appears around the outer field, not a second inner rectangle. Password eye works. | Needs browser retest |
| TC3-A | On the landing page scroll to the bottom; select Get Started -> Student Demo | Student dashboard opens at the **top**, not at the previous route's scroll position. | Needs browser retest |
| TC3-B | Student dashboard | The four oversized stat cards are replaced by **one compact research-at-a-glance row**; primary content is **Recent Research** and **Recent Progress**. | Needs browser retest |
| TC3-C | Click each summary item (Active Research, Drafts, Under Review, Published) | Opens My Research with the corresponding filter selected. | Needs browser retest |
| TC3-D | Student Dashboard -> Pick up where you left off; try with a fresh draft | Takes user to the relevant project detail page. Empty-state displays appropriately when no projects exist. | Needs browser retest |
| TC3-E | Student Dashboard at 1440x900, 1366x768, 768x1024, and 390x844 | No awkward blank initial scroll, table overflow contained, usable layout with stacked cards on narrow devices. | Needs browser retest |

### Regression Suite

Re-run the original 14 bugs (`QA_RETEST_CHECKLIST.md`) and the v1.4 professor changes (`QA_HANDOFF_v1_4.md`): research-type filter, internal author account linking/invitation states, the distinct Faculty workspaces, and profile-photo upload.

### Limitations

- **Demo:** Browser-local fake data; simulated author invitations, no email actually sent; uploaded files store metadata only; AI & Similarity Validator remains readiness-only.
- **Final frontend:** Uses normal backend authentication; API integration is required for shared records, real uploads, email sending, roles/permissions, and validation services.
- QA source checks inspect the implementation but are **not** evidence of production readiness or visual test completion.

### Test commands

```powershell
npm install
npm run qa:smoke
npm run qa:v14
npm run qa:v15
npm run build
npm run dev
```

Report each TC as Pass/Fail, include browser/viewport, screenshots of before/after, and steps for any failure. For the final frontend, rerun tests with a connected backend; do not expect demo accounts to work there.
