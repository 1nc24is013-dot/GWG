# Grow With Gyan: Platform Architecture & Technical Blueprint

## 1. System Overview

**Grow With Gyan** is an engineering admission guidance platform for Karnataka PUC Science students, designed to democratize transparent college information using deterministic mathematical rules, verified Karnataka Examinations Authority (KEA) historical cutoffs, and government-approved fee matrices.

---

## 2. Architectural Principles

1. **Deterministic Prediction (Zero AI Models for Placement):**
   - No Large Language Model (LLM) or machine learning scoring is used to calculate, select, rank, or predict college-and-branch recommendations.
   - Predictions use structured SQL queries, rank threshold comparisons (`student_rank <= closing_rank`), and deterministic tie-breaking.
   - Identical inputs with the same dataset version always yield identical results.

2. **Database-Grounded Student Assistant:**
   - The chatbot acts as an informational interface answering questions solely from verified database records.
   - Query categories: recommendation rationales, fee breakdowns, KCET category definitions, historical cutoff lookups, and branch curricula.
   - Falls back safely to official KEA portals if records are unavailable, preventing hallucinations.

3. **Strict Financial Budget Enforcement:**
   - Colleges whose mandatory fees exceed the student's selected budget are strictly excluded.
   - Distinguishes clearly between government quota tuition, mandatory university fees, and estimated residential/hostel expenses.

---

## 3. Technology Stack

### Frontend
- **Framework:** React 19 with Vite 8 & TypeScript.
- **Styling:** Tailwind CSS v4 with accessible glassmorphism, responsive cards, and contrast compliance.
- **Routing:** React Router v7.
- **Charts:** Recharts for side-by-side fee and cutoff visualizations.
- **Icons:** Lucide React.

### Backend
- **Runtime:** Python 3.13.
- **Framework:** FastAPI with asynchronous ASGI execution.
- **ORM & Database:** SQLAlchemy 2.0 with SQLite for local development and PostgreSQL compatibility for production deployment.
- **Security & Auth:** Secure password hashing (Argon2 / bcrypt via passlib), stateless JWT bearer token authentication.
- **Validation:** Pydantic v2 schemas.

---

## 4. Component Layout

```mermaid
graph TD
    Client[React + Vite Frontend]
    API[FastAPI Backend /api]
    DB[(SQLite / PostgreSQL)]
    Engine[Deterministic Rule Engine]
    Chatbot[Database-Grounded Assistant]
    Loader[Data Import Service]

    Client -->|REST API & JWT| API
    API --> Engine
    API --> Chatbot
    API --> Loader
    Engine -->|Deterministic SQL| DB
    Chatbot -->|Entity Query| DB
    Loader -->|Ingestion & Audit| DB
```

---

## 5. Security Safeguards

- Password hashing via bcrypt with salts.
- Parameterized SQL queries preventing SQL injection.
- Role-based authorization for administrative ingestion endpoints (`/api/admin/*`).
- CORS restriction and JWT expiration controls.
- Secure fallback handling that never leaks private credentials or internal stack traces.
