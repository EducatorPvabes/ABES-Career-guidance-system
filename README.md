# Pathfinder — AI Career Guidance & Placement Recommendation System

Full-stack MVP covering the core demo flow: login → resume upload & ATS scoring →
career prediction (ML model) → skill-gap analysis → 6-month roadmap → placement
readiness score → AI chat mentor.

This is a working, scoped-down build of the bigger spec (student/faculty/admin
portals, voice counselling, GitHub/LinkedIn import, etc). It's structured so you
can extend it — new routes, models, and pages follow the same pattern already
used throughout.

## Architecture

```
career-guidance-system/
├── client/       React + Vite + Tailwind frontend        (port 5173)
├── server/       Node.js + Express + MongoDB backend     (port 5000)
└── ai-service/   Python + FastAPI AI microservice         (port 8000)
```

The Node server is the only thing the frontend talks to. It forwards
AI-related requests (resume parsing, career prediction, skill gap, roadmap,
chat) to the Python service, and stores the results in MongoDB.

## 1. Prerequisites — install these first

| Tool | Version | Check with | Download |
|---|---|---|---|
| Node.js | 18+ | `node -v` | https://nodejs.org |
| Python | 3.10+ | `python --version` | https://python.org |
| MongoDB Community Server | 6+ | `mongod --version` | https://www.mongodb.com/try/download/community |
| Git (optional) | any | `git --version` | https://git-scm.com |

You do **not** need a Gemini API key. The AI Chat Mentor works fully offline
with rule-based logic. If you later add `GEMINI_API_KEY` to
`ai-service` environment variables, it will automatically switch to using
the real Gemini model instead.

## 2. Unzip and open in VS Code

Unzip the folder, then open it in VS Code:

```bash
code career-guidance-system
```

Open **3 separate terminals** in VS Code (Terminal → Split Terminal) — one
each for `ai-service`, `server`, and `client`. All three must run at the
same time.

## 3. Start MongoDB

Make sure MongoDB is running locally before starting the backend.

- **Windows**: MongoDB usually installs as a service and starts automatically.
  If not, run `net start MongoDB` (as admin) or start "MongoDB Server" from
  the Services app.
- **Mac (brew)**: `brew services start mongodb-community`
- **Linux**: `sudo systemctl start mongod`

Alternatively, skip installing MongoDB locally and use a free
[MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster —
just paste its connection string into `server/.env` as `MONGO_URI`.

## 4. Set up the AI service (Python / FastAPI)

```bash
cd ai-service
python -m venv venv

# activate the virtual environment
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux

pip install -r requirements.txt

uvicorn main:app --reload --port 8000
```

You should see `Uvicorn running on http://127.0.0.1:8000`.
Visit http://127.0.0.1:8000/health in a browser to confirm — it should
return `{"status":"ok","service":"ai-service"}`. You can also open
http://127.0.0.1:8000/docs for interactive API docs.

## 5. Set up the backend (Node.js / Express)

Open a **new terminal**:

```bash
cd server
npm install
npm run dev
```

The `.env` file is already created with working defaults (local MongoDB,
a dev JWT secret, and the AI service URL). You should see:

```
MongoDB connected: mongodb://127.0.0.1:27017/career-guidance
Server running on http://localhost:5000
```

If MongoDB connection fails, double check MongoDB is running (step 3) or
update `MONGO_URI` in `server/.env` to your Atlas connection string.

## 6. Set up the frontend (React / Vite)

Open a **new terminal**:

```bash
cd client
npm install
npm run dev
```

Visit **http://localhost:5173** — you should see the login page.

## 7. Try the full demo flow

1. Click **Create one** and register a student account.
2. Go to **Profile** — enter a CGPA, coding score, communication score,
   skills, and interests. Save.
3. Go to **Resume Analyzer** — upload any PDF resume. You'll get an ATS
   score, detected skills, and fix suggestions.
4. Go to **Career Match** — click "Predict my best-fit careers." This
   calls the trained RandomForest model in the AI service, blended with
   rule-based skill matching.
5. Click **"See skill gap"** on any recommended career, then
   **"Generate roadmap for this"** — you'll land on a 6-month roadmap you
   can check off month by month.
6. Go to **AI Mentor** and ask something like *"I have 6 CGPA, what should
   I do?"* — you'll get a real-time contextual response.

That flow (login → resume → ATS → career prediction → skill gap → roadmap
→ placement readiness → AI mentor chat) is exactly what to walk through
live in your presentation.

## Troubleshooting

- **"Network Error" / requests failing in the frontend** → make sure all
  three terminals (ai-service, server, client) are running at the same time.
- **Resume analysis fails** → only PDF resumes are supported; make sure the
  file has selectable text (not a scanned image).
- **CORS errors** → confirm `CLIENT_ORIGIN` in `server/.env` matches the URL
  Vite is running on (default `http://localhost:5173`).
- **Mongo connection refused** → MongoDB isn't running; see step 3, or
  switch to Atlas.
- **Port already in use** → change `PORT` in `server/.env` (and update
  `VITE_API_URL` in `client/.env` to match), or free up the port.

## What's implemented vs. the full spec

**Implemented (working end-to-end):** auth (JWT), student profile, resume
upload + ATS scoring + keyword/skill extraction, career prediction (trained
RandomForest + rule-based skill match blend), skill-gap analysis, roadmap
generator with progress tracking, placement readiness score, AI chat mentor
(rule-based, with optional Gemini upgrade).

**Not implemented (left as extension points, following the same file
patterns):** faculty/admin portals, voice counselling, emotion/personality
detection, GitHub/LinkedIn import, notifications, PDF report export. Each
of these can be added as a new route in `server/src/routes`, a matching
Mongoose model, and a new page in `client/src/pages` — the same shape
used throughout this codebase.
HOW TO RUN THIS PROJECT (3 TERMINALS REQUIRED)
================================================

This project has 3 separate services that must all run at the same time:
1. AI service (Python) - port 8000
2. Backend server (Node.js) - port 5000
3. Frontend (React) - port 5173

Open the project folder in VS Code, then open 3 separate terminals
(Terminal menu -> New Terminal, or click the "+" icon in the terminal panel).
Keep all 3 terminals running the whole time you use the app.


TERMINAL 1 - AI SERVICE (Python)
---------------------------------
cd ai-service
venv\Scripts\activate
uvicorn main:app --reload --port 8000

Wait until you see:
  Uvicorn running on http://127.0.0.1:8000

(First time only, before the above works, you need to set up the
virtual environment and install dependencies:
  cd ai-service
  python -m venv venv
  venv\Scripts\activate
  pip install fastapi uvicorn[standard] python-multipart pdfplumber scikit-learn numpy pandas pydantic requests
)


TERMINAL 2 - BACKEND SERVER (Node.js)
---------------------------------------
cd server
npm run dev

Wait until you see:
  MongoDB connected: ...
  Server running on http://localhost:5000

(First time only:
  cd server
  npm install
)

Note: the database connection string (MONGO_URI) is already configured
in server/.env using a free MongoDB Atlas cloud cluster, so no local
MongoDB installation is required.


TERMINAL 3 - FRONTEND (React)
-------------------------------
cd client
npm run dev

Wait until you see:
  Local:   http://localhost:5173/

(First time only:
  cd client
  npm install
)


USING THE APP
--------------
Once all 3 terminals show no errors, open this in your browser:

  http://localhost:5173

Then:
1. Click "Create one" and register a student account.
2. Go to Profile -> enter CGPA, skills, interests -> Save.
3. Go to Resume Analyzer -> upload a PDF resume -> get ATS score.
4. Go to Career Match -> click "Predict my best-fit careers".
5. Click "See skill gap" on a recommended career, then
   "Generate roadmap for this".
6. Go to AI Mentor and ask a career-related question.


TROUBLESHOOTING
-----------------
- If any terminal shows an error, the other 2 terminals will not work
  properly either. Fix errors top to bottom (AI service first, then
  server, then client).
- "Registration failed" on the website almost always means the
  backend terminal (Terminal 2) is not running or not connected to
  the database - check that terminal first.
- If MongoDB shows a "querySrv ECONNREFUSED" error, it is a DNS issue,
  not a code issue - this has already been fixed in this project by
  forcing Node to use Google DNS (see server/src/config/db.js).
- Keep all 3 terminals open and running at all times while using the app.