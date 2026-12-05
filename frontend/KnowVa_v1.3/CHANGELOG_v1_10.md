# KnowVa v1.10: shared title alignment and hidden scrollbars

## Scope
- Student, Faculty, and Admin pages now render their current page title in the same top toolbar row as the notification bell.
- The role badge remains alongside the Student Dashboard title.
- Duplicate `page-intro` headings are hidden; page descriptions and action buttons remain.
- The five-step submission page uses the shared toolbar title while preserving the wizard controls.
- Scrollbar tracks/thumbs are hidden across all pages, sidebar navigation, tables, and editor panes; **scrolling remains functional**.
- The sidebar navigation stays independently scrollable for long menus, particularly Admin, without covering the account controls.
- Responsive title text is truncated at narrow screen widths instead of colliding with the bell.

## Intentionally unchanged
- Three account roles and role access controls.
- Research records, manuscript editing, read-only restrictions for published records.
- Notifications, sidebar navigation, search, filters, forms, uploads and API wiring.
- Demo versus backend-ready mode.

## Test evidence
- `npm run qa:v110` performs source assertions, not actual browser/layout tests.
- A real browser retest at typical desktop and mobile viewport widths is required before QA sign-off.
