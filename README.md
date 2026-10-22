# Grow With Gyan — KCET Engineering College Predictor for Karnataka

**Grow With Gyan** is a transparent, data-driven engineering admission guidance platform built specifically for PUC Science students and KCET aspirants across Karnataka. It accepts a student's KCET rank, reservation category, preferred engineering branches, and annual financial budget to recommend the **top five most suitable college-and-branch combinations using 100% deterministic, rule-based logic**.

---

## 🌟 Core Architectural Principles

- **No AI Models for Prediction:** College recommendations are computed using pure relational database queries, closing-rank comparisons (`student_rank <= historical_closing_rank`), budget filtering, and deterministic mathematical scoring.
- **Database-Grounded Student Assistant:** The chatbot answers questions strictly from verified database records (cutoff ranks, government tuition fees, category quotas, branch syllabi) and safely falls back if data is unavailable without hallucinations.
- **Category Integrity:** Never substitutes General Merit (GM) cutoffs for reserved categories (2A, 2B, 3A, 3B, SC Sub-categories S1-S4, ST, Kannada Medium, and Rural quotas).
- **Strict Financial Safeguards:** Colleges whose mandatory fees exceed the student's budget are strictly excluded.
- **Real Statewide Data:** Pre-populated with **242 engineering colleges** across all 31 Karnataka districts, **20,664 official KEA cutoffs**, and verified fee matrices.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Recharts, Lucide React |
| **Backend** | Python 3.13, FastAPI, SQLAlchemy 2.0 ORM, Pydantic v2 |
| **Database** | SQLite (local dev), PostgreSQL compatible |
| **Authentication** | Password hashing (bcrypt/argon2 via passlib), JWT Bearer tokens |
| **Testing** | Pytest (backend automated test suite), Vite production build validation |

---

## 🚀 Quick Start & Local Run Instructions

### 1. Prerequisites
- **Python:** 3.10+ (tested on Python 3.13)
- **Node.js:** v18+ (tested on Node v24)
- **npm:** v9+

---

### 2. Backend Setup & Run

1. Open a terminal in the project root:
   ```bash
   cd c:\Users\PC\OneDrive\Desktop\mini_proj1
   ```

2. Install Python dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```

3. Initialize the database and load official KEA UGCET data:
   ```bash
   python -m backend.app.services.data_loader
   ```
   *This automatically creates `grow_with_gyan.db` and ingests 242 colleges, 1,537 branch seat matrices, 20,664 cutoff ranks, and 2,560 fee records.*

4. Run the automated test suite:
   ```bash
   python -m pytest backend/tests
   ```

5. Start the FastAPI backend server:
   ```bash
   python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
   ```
   API Docs will be available at: **http://127.0.0.1:8000/docs**

---

### 3. Frontend Setup & Run

1. Open a second terminal:
   ```bash
   cd c:\Users\PC\OneDrive\Desktop\mini_proj1\frontend
   ```

2. Install node dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   **http://localhost:5173**

---

## 🔑 Default Credentials

| Role | Email | Password | Access |
|---|---|---|---|
| **Student (Demo)** | `student@example.com` | `Student@123` | Dashboard, Profile, Predictions, Saved Colleges, Chatbot |
| **Administrator** | `admin@growwithgyan.in` | `Admin@12345` | Data Quality Hub, Ingestion Pipeline, Import Audit Logs |

---

## 📂 Project Structure

```text
mini_proj1/
├── backend/
│   ├── app/
│   │   ├── api/             # REST endpoints (auth, profile, predict, colleges, chat, admin)
│   │   ├── core/            # Config, database connection, security (bcrypt, JWT)
│   │   ├── models/          # SQLAlchemy relational models
│   │   ├── schemas/         # Pydantic validation schemas
│   │   ├── services/
│   │   │   ├── recommendation_engine.py  # 100% Deterministic Rule-Based Predictor
│   │   │   ├── chatbot_service.py        # Database-grounded assistant
│   │   │   ├── data_import_service.py    # CSV/Excel ingestion pipeline
│   │   │   └── data_loader.py            # Official dataset ingestion runner
│   │   └── main.py          # FastAPI application entrypoint
│   ├── tests/               # Pytest suite (auth, recommendation rules, chatbot)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, CollegeCard, ChatWidget
│   │   ├── context/         # AuthContext with language toggle (en/kn)
│   │   ├── pages/           # Landing, Login, Register, Dashboard, Profile, Predict, Results, Explorer, Compare, Admin
│   │   ├── services/        # Frontend API client
│   │   └── types/           # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
├── docs/
│   ├── architecture.md
│   ├── data_dictionary.md
│   └── recommendation_methodology.md
├── docker-compose.yml
└── README.md
```

---

## 📊 Pages & Capabilities

1. **Landing Page (`/`):** Hero presentation introducing Grow With Gyan, 3-step workflow, trust metrics, and statutory notice.
2. **Prediction Form (`/predict`):** Submit KCET rank, category, budget scope, engineering disciplines, and district preferences.
3. **Recommendation Results (`/results`):** Displays Top 5 options with confidence labels (*Historically within cutoff*, *Competitive option*), closing cutoffs, fees in INR, and natural language explanations.
4. **College Explorer (`/colleges`):** Statewide searchable directory with filters for 31 Karnataka districts, branches, and fees.
5. **Side-by-Side Comparison (`/compare`):** Multi-attribute table and visual bar charts comparing fees and cutoffs for up to 5 colleges.
6. **Student Dashboard (`/dashboard`):** Profile overview, saved colleges, prediction run history, and quick navigation.
7. **Student Profile (`/profile`):** Configure rank, category, budget with tuition vs living cost breakdown.
8. **Admin Portal (`/admin/import`):** Quality statistics, data source provenance (KEA, VTU, AICTE, NIRF), and CSV/Excel file uploader with live preview.
9. **Gyan Chat Assistant (Floating Widget):** Real-time queries answered strictly from verified database records.

---

## 🐳 Docker Deployment

To spin up both frontend and backend using Docker Compose:

```bash
docker-compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000/api`
