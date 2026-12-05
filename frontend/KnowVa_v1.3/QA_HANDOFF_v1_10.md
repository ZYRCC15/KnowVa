# KnowVa v1.10 QA retest: Page title / notification alignment and scrollbar visibility

1. Open Student Dashboard, My Research, Manuscripts, Authors, Reviews, Publications. Confirm every page title sits in the top toolbar **horizontally aligned with the bell icon**. No second copy of the title should be visible in the page body.
2. Switch to Faculty and inspect Faculty Hub, My Research, Assigned Reviews, Student Research, Co-Authors, Mentorship, Manuscripts, and Publications.
3. Switch to Admin and inspect Admin Dashboard, Central Database, User Accounts, Initial Screening, Reviewer Management, Validation Desk, Research Records, Audit Trail, Reports & Analytics, Database Health, System Settings.
4. Scroll down the main content via mouse wheel, trackpad, Page Down, touch and keyboard. Pages must still move normally, with no visible right-edge scrollbar track.
5. With Admin navigation, scroll down the sidebar to System Settings. The navigation must remain reachable with no visible sidebar scrollbar. Account actions at the bottom must remain reachable.
6. Open research tables and manuscript editor. Horizontal content and navigation must remain scrollable when needed; no scrollbar track should display.
7. Test a narrow window/mobile viewport, checking that page titles truncate instead of overlapping the bell or mobile menu button.
8. Open a project detail and an editor. Check the back button and page title. Check research title and status still appear inside the detail page.
9. Check read-only Published/Completed records, author invitations, and user profiles remain functional.
10. Repeat with the FINAL FRONTEND build in a backend-enabled environment; final-mode API calls are not simulated.

**QA note:** Source-level tests cannot confirm visual alignment. Treat browser QA as pending until these steps have been completed and screenshots taken.
