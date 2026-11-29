# PathBridge — Opportunity Access for Every Student

> **“Your Future Shouldn’t Depend on Your Network.”**  
> Built for the **Nerds Room Impact-Driven Hackathon (PS 06 – Students: Access & Career Mobility)**.

PathBridge helps students from small towns, low-income backgrounds, and limited professional networks discover scholarships, internships, fellowships, competitions, free courses, and mentorship programmes—understand eligibility in simple language, prepare documents once, and track deadlines with AI guidance.

---

## Architecture & Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript, React.js (Vite), Tailwind CSS, Lucide Icons
- **Backend:** Python, FastAPI, REST APIs, Pydantic
- **Database:** Supabase PostgreSQL (with Row Level Security in `supabase/schema.sql`), plus automatic local SQLite demo fallback when Supabase env vars are not set
- **AI Integration:** Google Gemini API via FastAPI (with clearly labelled **AI Demo Mode** fallback when `GEMINI_API_KEY` is not set)

---

## Project Structure

```text
PATHBRIDGE/
├── .env.example                 # Environment variables template
├── README.md                    # Setup & execution instructions
├── supabase/
│   └── schema.sql               # PostgreSQL tables & RLS policies
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py              # FastAPI REST endpoints
│   │   ├── config.py            # Environment config
│   │   ├── database.py          # Supabase + SQLite fallback layer
│   │   ├── auth.py              # Supabase Auth + local JWT fallback
│   │   ├── eligibility.py       # Rule-based eligibility & match score engine
│   │   ├── ai_service.py        # LLM integration & Demo Mode
│   │   ├── models.py            # Pydantic schemas
│   │   └── seed_data.py         # Sample demo opportunities
│   └── tests/
│       └── test_api.py          # End-to-end API tests
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── api.js
        ├── index.css
        └── components/
            ├── Navbar.jsx
            ├── LandingPage.jsx
            ├── AuthModal.jsx
            ├── Dashboard.jsx
            ├── OpportunityDiscovery.jsx
            ├── OpportunityDetailModal.jsx
            ├── DeadlineTracker.jsx
            ├── DocumentChecklist.jsx
            ├── PathBridgeBuddy.jsx
            └── ProfilePage.jsx
```

---

## Setup & Execution Instructions

### 1. Configure Environment Variables
```bash
cp .env.example .env
```
- **Zero-config Demo Mode:** Leave `SUPABASE_*` and `GEMINI_API_KEY` blank to run immediately with local SQLite and clearly labelled AI Demo Mode.
- **Production / Live Mode:** Add your `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY`. Run `supabase/schema.sql` in your Supabase SQL Editor to create all 6 tables and RLS policies.

### 2. Run the Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
API docs are available at `http://localhost:8000/docs`.

### 3. Run the Frontend (React + Tailwind)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Backend Tests
```bash
cd backend
.venv/bin/pytest -v
```
