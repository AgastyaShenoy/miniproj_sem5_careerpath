# CareerPath — How to Use & 5-Minute Teacher Demo Guide

**Project:** One-Stop Personalized Career & Education Advisor (`BIS586` · Group G29 · RVITM ISE)  
**URLs:** Frontend `http://localhost:3000` · Backend API Docs `http://127.0.0.1:8000/docs`

---

## 1. Quick Start Before Your Demo

1. **Backend terminal:**
   ```powershell
   cd "C:\Users\Administrator\Documents\antigravity projects\miniproj_sem5_careerpath\backend"
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
2. **Frontend terminal:**
   ```powershell
   cd "C:\Users\Administrator\Documents\antigravity projects\miniproj_sem5_careerpath\frontend"
   npm run dev -- -p 3000
   ```
3. Open `http://localhost:3000` in your browser (supports both **Dark Mode** and **Light Mode** via the Sun/Moon toggle in the top bar).

---

## 2. 5-Minute Live Demo Script (Step-by-Step)

### Minute 1 — Landing Page (`/`): The Problem & Stage-Awareness
- **What to show:** The 3 stage cards (`01 Class 10 · Stream`, `02 Class 11–12 · Entrances`, `03 College · Skill DAG`).
- **What to say to your guide:**
  > *"Most tools give the exact same quiz to a 10th grader and a college graduate, or decide solely by marks. CareerPath is stage-aware and built around peer-reviewed counseling research: **Social Cognitive Career Theory (SCCT)**, the **CASVE decision cycle**, and **Explainable AI (XAI)**."*

### Minute 2 — 3-Signal Assessment & Profile (`/assess` & `/profile`)
- **What to show:** Click **Take Assessment** $\rightarrow$ register/sign in (or demo guest mode) $\rightarrow$ pick a stage (e.g., `Class 10` or `College / UG`).
- Walk through the steps:
  1. **Interest** (*What you enjoy*)
  2. **Self-Efficacy / Confidence** (*How ready you feel — separate from interest!*)
  3. **Core Values** (*Stability, income, autonomy, impact*)
  4. **Written Reflections & Real Constraints** (*Weekly hours & budget tier — Brown & Ryan Krane's critical ingredients*)
- Submit and view `/profile` to highlight **Confidence Gap detection** (high interest + lower confidence).

### Minute 3 — Interactive XAI Advisor (`/dashboard`)
- **What to show:**
  1. Switch stages live (`Class 10` $\leftrightarrow$ `College / UG`) with the top stage tabs.
  2. Drag the **What-If Priority Sliders** (*Interest*, *Confidence*, *Values*) and watch the ranked cards smoothly reorder and update their percentages in real time.
  3. Point out a **Confidence Gap alert** and expand **Try for 30 mins** (a low-risk micro-experiment from Planned Happenstance theory).
  4. Click **Ask Advisor** on any option and use a starter question in **Talk Through Your Doubts** to show the Socratic **Guided Reflection Advisor**.
- **What to say to your guide:**
  > *"Instead of a black-box score, every recommendation exposes its Interest, Confidence, and Values breakdown, lets students simulate 'What-If' trade-offs live, and offers Socratic reflection questions rather than pushing one rigid path."*

### Minute 4 — World-of-Work Explorer & CASVE Decision Matrix (`/explore` & `/compare`)
- **What to show:**
  1. Open `/explore`: filter by stage/category, show **Day in the Life**, **Reality Check**, **Backup Paths**, and expand a **30-min Micro-Experiment** card.
  2. Save 2 options to Compare, then open `/compare` to show the **CASVE Decision Matrix** side-by-side table (Fit Score, Difficulty, Cost Barrier, Backup Flexibility, and editable personal notes).

### Minute 5 — Adaptive Skill-Gap & Scaffolded DAG Roadmap (`/roadmap`) + API Docs (`/docs`)
- **What to show:**
  1. Open `/roadmap`: pick `Full-Stack Software Engineer` (or `AI / Machine Learning Engineer`).
  2. Show the **Readiness % bar**, **Matched Skills vs. Skill Gaps**, and the interactive **React Flow DAG** (Foundational $\rightarrow$ Core $\rightarrow$ Advanced).
  3. Click a milestone node, set **Confidence = 1 or 2 (`Lost` / `Shaky`)**, and save check-in $\rightarrow$ show how the **Soft-DAG Bridge / Remediation Resource card** automatically appears!
  4. *(Optional technical bonus)* Open `http://127.0.0.1:8000/docs` to show your clean FastAPI REST + Swagger documentation.

---

## 3. Quick Viva Q&A Cheat Sheet

* **Q: How is this different from Roadmap.sh or ChatGPT?**  
  **A:** Roadmap.sh is a static one-size-fits-all tree; ChatGPT gives unstructured ephemeral text. We compute a 3-signal SCCT fit score, expose interactive XAI breakdowns, enforce prerequisite order in a stateful DAG, and trigger bridge remediation when confidence drops $\le 2/5$.
* **Q: Why separate Interest from Self-Efficacy (Confidence)?**  
  **A:** Per Lent, Brown & Hackett's SCCT, students often abandon fields they *like* because they doubt their readiness. Detecting that gap lets us prescribe a 30-min starter task or gentler bridge resource instead of rejecting the path.
* **Q: What happens if a teammate or examiner runs this offline / without Postgres or Gemini keys?**  
  **A:** It automatically runs on a local seeded SQLite database (`careerpath.db`) and uses a deterministic SCCT-grounded fallback for the Socratic Advisor, while seamlessly supporting PostgreSQL (`pgvector`) and `GEMINI_API_KEY` via `.env`.
