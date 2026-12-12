# CareerPath — One-Stop Personalized Career & Education Advisor

**RVITM ISE Department — BIS586 Project Work (Group G29)**

A stage-aware, research-backed career and education advisory platform built on **Social Cognitive Career Theory (SCCT)**, **Cognitive Information Processing (CASVE)**, **Explainable AI (XAI)**, and **Scaffolded Learning DAGs**.

## Monorepo Structure

```text
miniproj_sem5_careerpath/
├── .github/CODEOWNERS       # Protected core files & PR review ownership
├── backend/                 # FastAPI (Python 3.11+) + SQLAlchemy + SQLite/PostgreSQL
└── frontend/                # Next.js (App Router, TypeScript) + Tailwind CSS + React Flow
```

## Quick Start (Local Dev)

### 1. Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs (Swagger): `http://localhost:8000/docs`  
Uses local SQLite (`careerpath.db`) automatically when `DATABASE_URL` is not set.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
App runs at `http://localhost:3000`.

## Team Ownership & Git Workflow

- `main` is protected. **Never push directly to `main`.**
- Create your feature branch from `main`: `git checkout -b feat/<your-slice>`
- **You (Tech Lead):** `backend/app/core/`, `models/`, `schemas/`, `routers/auth.py`, `routers/recommendations.py`, `frontend/src/components/ui/`, `frontend/src/lib/`, `frontend/src/app/dashboard/`
- **Teammate 1 (`feat/assessment-profile`):** `backend/app/routers/assessment.py`, `frontend/src/app/assess/`, `frontend/src/app/profile/`, `frontend/src/components/assess/`
- **Teammate 2 (`feat/explore-compare`):** `backend/app/routers/options.py`, `frontend/src/app/explore/`, `frontend/src/app/compare/`, `frontend/src/components/explore/`
- **Teammate 3 (`feat/roadmap-dag`):** `backend/app/routers/roadmap.py`, `frontend/src/app/roadmap/`, `frontend/src/components/roadmap/`
