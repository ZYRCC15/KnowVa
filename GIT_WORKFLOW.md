# KnowVa — Git & GitHub Pull Request Guide

Always run Git commands from the **root `KnowVa/` directory** so both `backend/` and `frontend/` changes are tracked in one commit.

In the terminal make sure to be in the root directory, you can check by typing `ls` and seeing `backend/` and `frontend/` folders. if not type `cd ..` to go up a directory (from `backend/` or `frontend/` to `KnowVa`) 

or 

`cd <directory-name>` (ex. `cd backend` or `cd frontend`) to go down a directory (from `KnowVa/` to `backend/` or `frontend/`).

## 1. Create a Feature Branch
Never commit directly to `main`. Pull the latest `main` first, then branch off:
```powershell
git checkout main
git pull origin main
git checkout -b feat/your-feature-name  # creates a new branch where you can safely work
```

## 2. Stage and Commit Your Changes
Use short, descriptive commit messages with a prefix (`feat:`, `fix:`, `hotfix:`, `docs:`, `chore:`):
```powershell
git status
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
git push -u origin feat/your-feature-name  # uploads your branch to GitHub so you can open a PR (Pull Request)
```
Then go to GitHub, click **Compare & pull request**, summarize what you changed and how you tested it, and request a review before merging into `main`.
