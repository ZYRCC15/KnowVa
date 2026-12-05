# KnowVa v1.13 QA retest

Test in Demo at 100% browser zoom, plus 80% and narrower windows. Repeat in Final after API services are configured.

1. Student > Manuscripts: Search box is wider, no `N manuscripts` count by bell, title/keyword search filters the cards.
2. Student > My Research: Research Type appears on SAME line as All Research/Drafts/Submitted/etc. Both filters combine correctly and pagination updates.
3. Faculty > My Research: same single-row filters, with no controls overlapping or disappearing; test horizontal scrolling at narrow widths.
4. Student or Faculty > Co-Authors: All Authors/Internal/External buttons appear right-aligned; filtering changes the author list.
5. Faculty > Student Research and Mentorship: Search placeholders and action buttons fit as space permits.
6. Admin > Central Database / User Accounts / Reviewer Pool: search/action buttons remain usable and notification bell accessible.
7. Across roles: less blank space between page title and first content card.
8. Responsive: test desktop 1920, laptop 1366, tablet 820, phone 390 widths. No clipped critical controls.
9. Regression: published manuscripts remain read-only; demo and final login paths behave correctly.

`npm run qa:v113` checks source structure. It does NOT replace visual browser QA or backend authorization tests.
