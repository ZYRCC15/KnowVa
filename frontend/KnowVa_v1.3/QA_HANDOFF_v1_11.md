# KnowVa v1.11 QA Handoff

## Retest steps

1. **Admin Dashboard**: Open the page and verify the title and caption are stacked closely in the upper left, with the notification bell to the right. Verify no duplicate title appears in the content region.
2. **System Settings**: Confirm Discard and Save Changes appear right-aligned below the notification bell, not below the title; check buttons still save/discard correctly.
3. **User Management**: Confirm Create User is right-aligned. Open the modal and test it.
4. **Reviewer Pool Management**: Confirm Certify New Reviewer is right-aligned and its form opens.
5. **Validation Desk (Admin)**: Confirm the back arrow does not appear. Verify manuscript selection and Run Readiness Check remain functional.
6. **Central Database**: Confirm Research Type, Department, Stage, and Status are in ONE row on desktop, and changing any filter updates the list. Test combining two filters. At mobile widths, controls may reflow into two columns.
7. **Student and Faculty**: Visit Dashboard, My Research, Manuscripts, Authors, Reviews, Publications, Profile; confirm title/caption spacing is consistent and role navigation works.
8. **Scrolling**: Check the long Admin sidebar, manuscript editor, modals, and data tables. Scrolling should work while scrollbars remain visually hidden.
9. **Regression**: Open a Published/Completed research item. Editing must remain blocked. The Demo and Final Frontend must still use distinct .env modes.

## Verification

Run `npm run qa:v111` for source guards, `npm run build` for Vite, then `npm run dev` and verify browser behavior manually. Source checks do not substitute for visual/browser QA.
