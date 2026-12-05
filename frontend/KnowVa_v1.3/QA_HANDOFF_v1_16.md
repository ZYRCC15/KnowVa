# KnowVa v1.16 QA retest

1. **All roles:** Visit several Student/Faculty/Admin pages. Confirm page titles sit slightly lower than v1.15 but remain in line with the notification bell and page actions.
2. **Admin Validation Desk:** Confirm there is no `Validation Desk` page heading or subtitle in the toolbar. Verify Run Readiness Check, manuscript selection, and validation results still work.
3. **Filter layouts:** In Admin Research Records, User Accounts, Audit Trail, Student/Faculty My Research, Co-Authors, Student Research, Publications, and Notifications, confirm each filter operates without a full-width white wrapper card. Individual select inputs and status pills still have visible borders/active states.
4. **Portal Selection:** Check at typical desktop viewport sizes, including 1366×768 and 1440×900, with browser zoom at 100%. All three portal cards, footer, and controls should fit without vertical page scrolling.
5. **Responsive:** On narrow/mobile viewports, all portal cards must remain reachable and filters may wrap as needed.
6. **Regression:** Confirm Option 1 footer wording remains intact in Demo and Final, Student/Faculty account selection remains intact, and read-only published manuscripts stay locked.

Source assertions and archive checks do not replace visual checks in the browser.
