# KnowVa v1.12 | Compact workspace toolbar

- Search controls for Manuscripts, Research, Reviews, Authors, Publications, Reviewer Pool, Accounts, Student Research, Mentorship, Notifications, and Audit are now placed in the same top toolbar as the notification bell.
- Page-specific actions (Export, Create User, Certify Reviewer, New Research, Save, Approve/readiness controls, etc.) are mounted into the shared top toolbar through React portals, preserving their original click handlers and live state.
- Student role badges were removed from workspace titles.
- The space between page titles and content cards was reduced; redundant page-intro space was eliminated.
- Removed the Authors screen Back to My Research link and its description.
- Wider filter groups remain in the page so they are readable and usable.
- Existing read-only published manuscript and three-role behavior retained.
- Demo uses local data. Final frontend requires server APIs and RBAC.
