# KnowVa v1.14 QA Retest

## Changes to verify

1. Admin > Audit Trail: **All Severity** is a standalone compact selector rather than a full-width filter card. Change to CRITICAL / INFO / WARNING and verify the table reacts.
2. Student / Faculty > Publications: **All** is a standalone compact selector, filtering Published and Approved records. Verify search still works.
3. With each role, open Dashboard, My Research, Manuscripts, Publications, Profile, and an Admin page. Verify the page body starts a little lower, while the title and notification bell remain on the same horizontal level.
4. Test at desktop 100% zoom and at a narrow mobile viewport. No overlapping topbar controls, misplaced bell, or clipped fields.
5. Verify published manuscripts remain read-only, sidebars still scroll, and old filters/search/buttons remain functional.

## Verification scope
Source checks cover these changes, not rendered browser geometry or end-to-end API operations.
Run `npm install`, `npm run qa:v114`, `npm run build`, `npm run dev`, and complete the browser steps above.
