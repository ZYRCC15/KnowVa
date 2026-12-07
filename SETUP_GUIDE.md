# KnowVa — Local Setup Guide

## 1. Prerequisites
* **Node.js** v22.9+ (for `--env-file-if-exists` support)
* **Git**
* Access to the team's **Neon PostgreSQL** `DATABASE_URL` (or a local PostgreSQL instance)

---

## 2. Clone the Repository
```powershell
git clone <your-repo-url>
cd KnowVa
```

---

## 3. Backend Setup (`backend/`)
1. Install dependencies:
   ```powershell
   cd backend
   npm install
   ```
2. Create `backend/.env` (or `backend/.env.local` to override local settings):
   ```dotenv
   PORT=3000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   SESSION_SECRET=<generate-with-crypto-command-below>
   DATABASE_URL=<your-neon-postgresql-connection-string>
   ```
   Generate a `SESSION_SECRET`:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   *(Optional)* For real invitation emails, add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` to `backend/.env.local`.
3. Start the backend server:
   ```powershell
   node --env-file-if-exists=.env --env-file-if-exists=.env.local server.js
   ```
   Verify it's running by opening `http://localhost:3000/api/health`.

---

## 4. Frontend Setup (`frontend/KnowVa_v1.3/`)
1. Open a new terminal and install dependencies:
   ```powershell
   cd frontend/KnowVa_v1.3
   npm install
   ```
2. Create `frontend/KnowVa_v1.3/.env`:
   ```dotenv
   VITE_KNOWVA_MODE=production
   VITE_API_BASE_URL=http://localhost:3000/api
   ```
3. Start the frontend dev server:
   ```powershell
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.
