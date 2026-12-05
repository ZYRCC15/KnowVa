# KnowVa Frontend v1.8 | Navigation & Header Cleanup

## Both packages
- Removed the repeated per-page titles and global search input from the top workspace utility bar. Kept the notification dropdown, mobile menu, and context-specific back navigation.
- Added a working, page-level manuscript search (title, project ID, abstract, or keywords) with result count and clear-search empty state.
- Changed portal greeting to **Choose Your KnowVa Workspace**; the KnowVa logo in its header still opens the Main Website.
- Consolidated the public site header to one Sign In action and the hero to a separate Explore Workspaces action.
- Removed redundant back/sign-in actions on public information pages. Account forms retain one submit action and one cross-link between Sign In and Create Account.
- Kept the other v1.7 layout adjustments, including the Authors page, Faculty dashboard, no redundant metric cards, and published-manuscript read-only behavior.

## Demo vs Final frontend
- **DEMO:** role preview is available and demo records are stored in localStorage. Actions and invitations are simulated; no real email is sent.
- **FINAL:** production mode uses `/api/auth/*` and related endpoints. No simulated role switcher. Actual sign-in, author emails, file storage, and validation still require the backend.

- On the **Final** portal, role cards are informational and one Sign In action is shown. In **Demo**, each role card still opens that role’s preview.
