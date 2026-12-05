# KnowVa v1.8 | Retest Checklist

Check both Student and Faculty roles; also repeat the page header checks on Admin.

1. Open `/portal`: heading reads **Choose Your KnowVa Workspace**. The logo opens `/website`. The portal header has no duplicate Main Website or Sign In buttons.
2. Open `/website`: header has one Sign In button. The hero has one **Explore Workspaces** button linking to `/portal`.
3. Open `/login` and `/signup`: the only form submission buttons are Sign In and Create Demo Account/Request Registration. Use the single cross-link to switch between forms. Demo preview remains separate on the Demo version.
4. Open `/info/about`: no duplicate Sign In / Back to Main Website action row at the bottom; the header logo navigates to `/website`.
5. In **Student**, open Dashboard, My Research, Manuscripts, Authors, Reviews, and Publications: verify the large duplicate page title/search has been removed from the global top utility bar. Notification bell still opens the dropdown.
6. In **Faculty**, repeat for Faculty Hub, My Research, Assigned Reviews, Student Research, Manuscripts, and Publications.
7. In **Admin**, repeat for Dashboard, Central Database, User Accounts, Initial Screening, and Analytics.
8. In **Manuscripts**, search a known project title, a partial ID, and a nonexistent phrase. Results should filter immediately and show a functional empty state with Clear Search.
9. On small viewport/mobile, open the hamburger menu and the notifications popover; no controls should be trapped behind the layout.
10. Regression: open a Published project and verify its manuscript editor is read-only; do not permit edits to finalized records.

**QA status:** Source-level checks are included; QA must still perform browser/device verification before marking issues resolved.

11. **FINAL only:** portal role cards should not have three identical Sign In buttons; one Sign In button is shown below the role descriptions. **DEMO only:** the three role buttons remain for role preview.

**Verification note:** The source passes automated guard checks and JSX transpilation. Full Vite build and live browser interaction were not run in this environment because npm dependencies are not installed. QA must install dependencies and run `npm run build` and browser tests locally.
