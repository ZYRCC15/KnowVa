# KnowVa v1.15 QA retest

1. Open `/portal` and verify the footer says **POWERED BY KNOWVA** with **Centralized Research Publication Management Platform** below it, with no **KNOWVA UNIVERSITY SYSTEMS** wording.
2. In Demo, verify that the footer text mentions demo access and that previewing Student, Faculty, Admin still works.
3. In Final, verify that the footer explains Student and Faculty account-type selection, and that Admin is staff-assigned.
4. Open `/login`: verify the **Student** and **Faculty** account-type buttons change selected appearance. There must be no Admin selectable account type in the normal login.
5. Register using `/signup`: verify only Student and Faculty are offered.
6. Backend integration: verify `/api/auth/login` receives `requestedRole`; the backend verifies credentials, stored role, and session permission independently. A Student must not gain Faculty/Admin access by selecting a different type.
7. Verify admin credentials still resolve to an admin role only when the backend confirms the staff-managed account.
8. Test desktop and mobile widths, especially the sign-in form height and footer wrapping.

Source checks: `npm run qa:v115`. Browser and backend behavior require human QA and integration testing.
