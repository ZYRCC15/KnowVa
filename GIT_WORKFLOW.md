# KnowVa — Git & GitHub Pull Request Guide

Always run Git commands from the **root `KnowVa/` directory** so both `backend/` and `frontend/` changes are tracked in one commit.

## 1. Create a Feature Branch
Never commit directly to `main`. Pull the latest `main` first, then branch off:
```powershell
git checkout main
git pull origin main
git checkout -b feat/your-feature-name
```

## 2. Stage and Commit Your Changes
Use short, descriptive commit messages with a prefix (`feat:`, `fix:`, `hotfix:`, `docs:`, `chore:`):
```powershell
git add .
git commit -m "feat: add similarity check endpoint"
```

Examples:
* `feat: add mentorship meetings CRUD`
* `fix: resolve evaluation id type mismatch`
* `hotfix: rendered text next to the sidebar`
* `docs: add local setup and git workflow guide`

## 3. Push and Open a Pull Request
```powershell
git push -u origin feat/your-feature-name
```
Then go to GitHub, click **Compare & pull request**, summarize what you changed and how you tested it, and request a review before merging into `main`.

> **Important:** Never commit `.env`, `.env.local`, or `node_modules/`—they are ignored for security and repo cleanliness.
