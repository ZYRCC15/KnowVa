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
   DATABASE_URL=<ask-the-neon-database-owner>
   ```
   Generate a `SESSION_SECRET`:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   *(Optional)* For real invitation emails, add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` to `backend/.env` or `backend/.env.local`. (refer to [.env.example](backend/.env.example))
   ```dotenv
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=[EMAIL_ADDRESS]
   SMTP_PASS=create-one-at-https://myaccount.google.com/apppasswords
   SMTP_FROM="KnowVa <[EMAIL_ADDRESS]>"
   ```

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

--- 

> ## Suggested Workflow:
For the best experience working on the project, it is recommended to open three separate terminal windows and renaming them to `backend`, `frontend`, and `git commands` by right-clicking on them on the taskbar and selecting "Rename". This is to ensure ease of switching between the three directories when running the project. Here's the breakdown:

1. Open the terminal and cd to your backend directory. Rename the terminal to `backend` by right-clicking on it on the taskbar and selecting "Rename".

```powershell
cd KnowVa\backend
```
> This is where you'll run `node --env-file-if-exists=.env --env-file-if-exists=.env.local server.js` for the backend.

2. Open another terminal, then cd to your frontend directory. Rename the terminal to `frontend` by right-clicking on it on the taskbar and selecting "Rename".

```powershell
cd KnowVa\frontend\KnowVa_v1.3
```
> This is where you'll run `npm run dev` for the frontend.

3. Open another terminal by clicking on the plus sign on the terminal window and cd to your knowva root directory. Rename the terminal to `git commands` by right-clicking on it on the taskbar and selecting "Rename".

```powershell
cd KnowVa
```
> This is where you'll run `git commands`.


# IMPORTANT:
Do ***NOT*** run any commands that does any kind of modifications to the database, ***IT WILL DIRECTLY AFFECT THE PROJECT'S DEPLOYED DATABASE***. For example, running the following command: 

```powershell
node --env-file-if-exists=.env --env-file-if-exists=.env.local -e 
"import('./db/index.js').then(async ({pindex}) => { const fs = await import('fs'); 
await pindex.query(fs.readFileSync('Database/juan_seed.sql', 'utf8')); 
console.log('Juan demo data seeded!'); process.exit(0); })"

```

> will **reset** the database to its initial state, deleting all existing data. Only run this command if you are explicitly asked to do so by the database owner.


Proceed with the [GIT_WORKFLOW.md](GIT_WORKFLOW.md) after understanding the setup guide to learn the best practices of Git and how to create pull requests.