# AI Decision Arena — Rule-Based Expert System
**Tagline:** *Think Smart. Decide Better. Explain Everything.*

An interactive, transparent **Rule-Based Expert System** platform built with React, TypeScript, Tailwind CSS, Recharts, jsPDF, and an optional Python Flask REST backend. Designed for university AI practical demonstrations, every decision is produced deterministically through a real **Forward-Chaining Inference Engine** with **Working Memory**, **Conflict Resolution**, **Refraction**, and **MYCIN Certainty Factors**.

---

## 1. Project Folder Structure

```text
ai-decision-arena/
├── backend/
│   ├── app.py                   # Optional Python Flask REST API + JSON storage
│   └── requirements.txt         # Flask & Flask-CORS dependencies
├── src/
│   ├── components/
│   │   ├── Common/
│   │   │   ├── CircularGauge.tsx
│   │   │   └── RuleTraceCard.tsx
│   │   └── Layout/
│   │       ├── Sidebar.tsx
│   │       └── TopBar.tsx
│   ├── engine/
│   │   ├── defaultRules.ts      # Production IF-THEN rules for all 3 domains
│   │   ├── domainEvaluators.ts  # Input validation, fact extraction, synthesis
│   │   └── inferenceEngine.ts   # Forward-chaining engine + conflict resolution
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   ├── DecisionHistoryPage.tsx
│   │   ├── InferenceEnginePage.tsx
│   │   ├── LoanAdvisorPage.tsx
│   │   ├── MachineMaintenancePage.tsx
│   │   ├── ReportsPage.tsx
│   │   ├── RuleBasePage.tsx
│   │   └── TrafficSignalPage.tsx
│   ├── services/
│   │   ├── apiService.ts        # Optional Flask API client with local fallback
│   │   └── storageService.ts    # Persistent local JSON storage
│   ├── types/
│   │   └── expertSystem.ts
│   ├── utils/
│   │   └── exportUtils.ts       # PDF (jsPDF) and JSON export utilities
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── metadata.json
├── package.json
└── vite.config.ts
```

---

## 2. Dependencies

### Frontend
- `react`, `react-dom`
- `typescript`
- `tailwindcss`, `@tailwindcss/vite`
- `lucide-react`
- `recharts`
- `jspdf`

### Backend (Optional Python Flask API)
- `Flask==3.1.0`
- `flask-cors==5.0.0`

---

## 3. Installation & Run Commands

### Frontend (React + Vite)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### Optional Python Flask Backend
```bash
cd backend
pip install -r requirements.txt
python app.py
```
To route frontend evaluations through the Flask API on port `5000`, set `VITE_FLASK_API_URL=http://localhost:5000` in `.env`.

---

## 4. How the Rule-Based Inference Engine Works

1. **Working Memory Initialization:** Validated user inputs and derived metrics (e.g., `projected_dti`, `ns_ew_delta`) are loaded as facts with `CF = 1.0`.
2. **Rule Matching (Agenda Generation):** Active domain rules are scanned. A rule enters the agenda if **every** `IF` condition matches Working Memory and the rule is not in the **Fired Rules Registry** (refraction prevents infinite loops and redundant firing).
3. **Conflict Resolution:** When multiple rules match simultaneously, the engine resolves conflicts deterministically using:
   - **Priority** (descending)
   - **Specificity** (number of conditions, descending)
   - **Certainty Factor** (descending)
   - **Rule ID** (alphabetical tie-breaker)
4. **Rule Firing & Certainty Propagation:** The winning rule fires and computes combined certainty using MYCIN propagation (`min(condition_CFs) * rule_CF`).
5. **Knowledge Update:** `THEN` actions assert or reinforce facts in Working Memory (`CF_new = CF1 + CF2 * (1 - CF1)`), which can trigger subsequent rules in the next cycle until fixpoint.
6. **Final Conclusion:** Synthesizes the domain outcome, deterministic confidence percentage, recommendations, and an inspectable 6-stage execution trace.
