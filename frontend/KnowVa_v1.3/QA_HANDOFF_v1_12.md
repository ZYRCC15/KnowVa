# KnowVa v1.12 QA retest

## All three roles
1. Open each route. Confirm title is at left and notifications bell at far right.
2. Confirm search fields and primary actions are in the same top toolbar next to the bell; no duplicate controls underneath.
3. Type search queries and confirm filtered lists update; click page actions and confirm their existing behavior.
4. Verify mobile/narrow-window layout, keyboard navigation, dropdowns, and no clipped input/button.
5. Confirm no role badge beside the Student Dashboard title.
6. Confirm the content starts close beneath the header, with no large blank title/action region.
7. Open Authors and confirm the old Back to My Research link and its description are absent. Navigate via sidebar and browser back.

## Regression
- Recheck the 14 original QA cases and later upload, invitation, profile picture, read-only publication, and filter features.
- Final frontend uses API-based authentication; demo is local-only.

Source-level checks are not a replacement for browser QA.

### Superseded requirement
The old v1.6 source guard requiring a visible “Back to My Research” link has been updated because v1.12 explicitly removes that redundant link. Sidebar navigation remains available.
