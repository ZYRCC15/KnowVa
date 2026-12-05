# KnowVa Frontend v1.9: Admin summary-card cleanup

## Requested revision

- Removed the four large statistics cards from **Admin Dashboard**: Total Active Users, Total Publications, Stored Research, and Active Reviewers.
- Removed the four large summary cards from **User Management**: Total Users, Students, Faculty, and Admins.
- Removed the three statistics cards from **Database Health** (demo mode): Local Records, Active Users, and API Connectivity.
- **Preserved all statistics and charts in Reports & Analytics**, as explicitly requested.
- Preserved functional tables, search, forms, screening controls, reviewer assignments, system settings, and admin audit content. The removal applies to large KPI summary cards, not essential functional containers.
- No changes to Student or Faculty dashboards, business logic, manuscript read-only rules, or authentication mode.

## Retest

1. Sign in as Admin in the Demo build.
2. Open Admin Dashboard and confirm the four KPI boxes are gone; the activity chart and audit trail remain.
3. Open User Management and confirm the four KPI boxes are gone; search, filters, user list, and Create User remain.
4. Open Database Health and confirm the demo KPI boxes are gone; the connectivity message remains.
5. Open Research Records, Reviewer Access, Audit Trail, System Settings, and Initial Screening. Confirm the table/forms/actions are available and there are no oversized summary cards.
6. Open Reports & Analytics. Confirm the three KPI cards and charts are still displayed.
7. Switch to Student/Faculty and confirm their pages are unchanged.

**Note:** This release is a UI/source change; browser verification and backend integration are separate steps.
