# KnowVa Frontend Architecture Guide (Beginner-Friendly)

Welcome! This codebase was refactored from a single 2,500-line `App.jsx` file into a clean, modular React folder structure so the team can find, edit, and debug features without stepping on each other's toes.

---

## 1. Where Everything Lives (`src/`)

| Folder | What Goes Inside | Examples |
| :--- | :--- | :--- |
| **`src/main.jsx`** | Entry point that boots React and wraps the app in `<BrowserRouter>`. | Mounts `<App />` to `#root` |
| **`src/App.jsx`** | Global state (`session`, `projects`, `users`, `notices`) & top-level routes (`/portal`, `/login`, `/app/*`). | ~150 lines instead of 2,500 |
| **`src/config/`** | Environment flags read from `.env`. | `env.js` (`IS_DEMO`, `API_BASE`) |
| **`src/api/`** | HTTP `fetch` helper used to talk to your Express backend. | `client.js` (`apiRequest()`) |
| **`src/constants/`** | Static lookup tables & configuration objects. | `navigation.js`, `workflow.js`, `publicInfo.js` |
| **`src/data/`** | Mock sample data used only when `VITE_KNOWVA_MODE=demo`. | `demoSeed.js` |
| **`src/utils/`** | Pure helper functions with no JSX (permissions, dates, CSV export). | `research.js`, `storage.js`, `export.js` |
| **`src/context/`** | React Context providers shared across pages. | `HeaderActionsContext.jsx` |
| **`src/components/ui/`** | Small, reusable building-block UI pieces. | `Button.jsx`, `Modal.jsx`, `Panel.jsx`, `Avatar.jsx` |
| **`src/components/layout/`** | Main authenticated frame (sidebar, top header bar, notification bell). | `Shell.jsx` |
| **`src/components/charts/`** | Recharts data visualizations. | `TrendChart.jsx`, `StatusDonut.jsx` |
| **`src/components/research/`** | Reusable research tables, author search, and readiness checklists. | `ResearchTable.jsx`, `AuthorLookup.jsx` |
| **`src/pages/public/`** | Pages visitors see before signing in. | `Landing.jsx`, `Portal.jsx`, `Login.jsx`, `Signup.jsx` |
| **`src/pages/dashboard/`** | Main home screen after logging in (`/app/dashboard`). | `Dashboard.jsx`, `StudentOverview.jsx` |
| **`src/pages/research/`** | Student/researcher project pages. | `NewSubmission.jsx`, `Detail.jsx`, `Editor.jsx`, `Authors.jsx` |
| **`src/pages/faculty/`** | Peer-review, screening, mentorship, and validation pages. | `Reviews.jsx`, `Evaluation.jsx`, `Validation.jsx`, `Screening.jsx` |
| **`src/pages/account/`** | Personal profile & notifications. | `Profile.jsx`, `Notifications.jsx` |
| **`src/pages/admin/`** | Admin-only user management, audit logs, and settings. | `UsersPage.jsx`, `Audit.jsx`, `Analytics.jsx`, `SettingsPage.jsx` |
| **`src/styles/`** | Global CSS stylesheet. | `index.css` |

---

## 2. How to Run Locally

1. Open a terminal inside `KnowVa/frontend/KnowVa_v1.3`:
   ```bash
   npm install
   npm run dev
   ```
2. **Testing without a backend yet?** Open `.env` and set:
   ```env
   VITE_KNOWVA_MODE=demo
   VITE_API_BASE_URL=/api
   ```
3. **Connecting to your Express backend later?** Set:
   ```env
   VITE_KNOWVA_MODE=production
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
   (See `BACKEND_INTEGRATION.md` in this same folder for the exact API routes your Express server should expose.)

---

## 3. Quick Tip: "I want to edit X — which file do I open?"

- **Change sidebar links or role permissions:** `src/constants/navigation.js`
- **Fix login or sign-up form:** `src/pages/public/Login.jsx` or `src/pages/public/Signup.jsx`
- **Edit the 5-step research submission wizard:** `src/pages/research/NewSubmission.jsx`
- **Change how a single project page looks:** `src/pages/research/Detail.jsx`
- **Change how API requests/cookies are sent to Express:** `src/api/client.js`
