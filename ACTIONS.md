# gyoza Build Actions Summary
This document summarizes all actions taken to implement the gyoza TODO MVP per [KILO.md](KILO.md) and the Linux/zsh requirement update from [README.md](README.md).

## 1) Repository-wide changes
- Authored [KILO.md](KILO.md) to specify persona, stack, API, sorting rules, architecture, setup, testing, and acceptance criteria.
- Updated both [README.md](README.md) and [KILO.md](KILO.md) to:
  - Use Linux + zsh for all terminal instructions
  - Replace “PowerShell curl” with zsh-friendly curl commands and examples

## 2) Backend (FastAPI + SQLAlchemy + SQLite)
- Scaffolded backend project structure:
  - [backend/pyproject.toml](backend/pyproject.toml)
  - [backend/app/main.py](backend/app/main.py)
  - [backend/app/api.py](backend/app/api.py)
  - [backend/app/db.py](backend/app/db.py)
  - [backend/app/models.py](backend/app/models.py)
  - [backend/app/schemas.py](backend/app/schemas.py)
  - [backend/app/filters.py](backend/app/filters.py)
- Key implementation details:
  - App + CORS: [backend/app/main.py](backend/app/main.py)
    - FastAPI app setup
    - CORS for http://localhost:5173
    - Auto-create SQLite database on startup (Base.metadata.create_all)
  - ORM/DB configuration: [backend/app/db.py](backend/app/db.py)
    - SQLite engine with check_same_thread=False
    - Scoped SessionLocal and request-scoped dependency get_db() with commit/rollback
  - Models and enum: [backend/app/models.py](backend/app/models.py)
    - Todo entity with fields: id, title, description, priority, due_date, completed, created_at, updated_at
    - PriorityEnum High | Medium | Low
  - Pydantic schemas: [backend/app/schemas.py](backend/app/schemas.py)
    - v2 models for create, update, and read
    - Validation to prevent past due_date and enforce title length
  - Filtering + sorting rules: [backend/app/filters.py](backend/app/filters.py)
    - Text search over title/description
    - Filter by priority, completed, due_before
    - Default sort: incomplete first, then High>Medium>Low, then due date ascending (nulls last), then created_at
  - API routes (CRUD): [backend/app/api.py](backend/app/api.py)
    - GET /api/todos list with filters/sorting
    - POST /api/todos create
    - GET /api/todos/{id} retrieve
    - PATCH /api/todos/{id} partial update (including completed)
    - DELETE /api/todos/{id} delete

- Backend environment and dependencies:
  - Installed via uv: fastapi, uvicorn[standard], sqlalchemy 2.x, pydantic 2.x
  - Local virtual environment created and synced with uv

- Backend verification (zsh):
  - Server started at http://localhost:8000 (Uvicorn)
  - Successful curl roundtrip observed:
    - Health: 200
    - Create: 201 with JSON body
    - List: 200 with one item
    - Patch: 200 reflects change
    - Delete: 204 then List: 200 with empty array
  - Logs from running server confirm endpoints:
    - GET /health 200
    - POST/GET/PATCH/DELETE /api/todos … correct codes

## 3) Frontend (Vite React + Tailwind)
- Vite scaffolding in [frontend/](frontend/), with dev server scripts in [frontend/package.json](frontend/package.json)
- State lifted to App, remote persistence via fetch-based API client

- Implemented UI components:
  - [frontend/src/App.jsx](frontend/src/App.jsx)
  - [frontend/src/components/TodoForm.jsx](frontend/src/components/TodoForm.jsx)
  - [frontend/src/components/TodoItem.jsx](frontend/src/components/TodoItem.jsx)
  - [frontend/src/components/TodoList.jsx](frontend/src/components/TodoList.jsx)
  - [frontend/src/components/Filters.jsx](frontend/src/components/Filters.jsx)

- API client and environment:
  - [frontend/src/lib/api.js](frontend/src/lib/api.js)
    - BASE from VITE_API_BASE_URL (defaults to http://localhost:8000)
    - listTodos, createTodo, updateTodo, deleteTodo wrappers
    - Fixed esbuild parsing error by simplifying to string concatenation (BASE + path)
  - [frontend/.env](frontend/.env) with VITE_API_BASE_URL=http://localhost:8000

- Tailwind CSS v4 adjustments and fixes:
  - PostCSS plugin moved; installed and configured [@tailwindcss/postcss](frontend/postcss.config.js) and replaced legacy config:
    - Updated [frontend/postcss.config.js](frontend/postcss.config.js) to use '@tailwindcss/postcss'
  - Adjusted the main stylesheet for v4 compatibility:
    - Replaced legacy @tailwind base/components/utilities and heavy @apply usage with v4-friendly import and plain CSS
    - Final stylesheet: [frontend/src/index.css](frontend/src/index.css) uses `@import "tailwindcss";` plus hand-authored CSS for buttons, inputs, cards, etc.
  - Tailwind content scan configured in [frontend/tailwind.config.js](frontend/tailwind.config.js)

- Frontend verification:
  - Dev server at http://localhost:5173
  - UI renders Add TODO form, Filters panel, and list area
  - Network calls visible in backend logs (e.g., GET /api/todos 200)

## 4) Linux/zsh migration details
- Replaced PowerShell-specific instructions and CLI verbs with zsh-friendly commands in:
  - [README.md](README.md)
  - [KILO.md](KILO.md)
- Curl test suite now documented in zsh format (POST/GET/PATCH/DELETE examples)

## 5) How to run (zsh)
- Backend:
  - cd backend
  - uv sync
  - uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
- Frontend:
  - cd frontend
  - npm install
  - npm run dev
- Dev URLs:
  - API: http://localhost:8000
  - UI:  http://localhost:5173

## 6) Acceptance criteria coverage
- Backend endpoints behave per spec; verified via curl and server logs
- SQLite database created automatically and persists data
- Frontend provides add/edit/delete, completed checkbox UI, priorities, due dates, filters, and responsive layout
- No backend stacktrace during standard CRUD; UI loads without unhandled console errors after Tailwind v4 adjustments
- All DB operations are through SQLAlchemy ORM with per-request transaction handling

## 7) Known notes and follow-ups
- UI “Add” interactions were exercised during manual verification; network logs confirm listing. If needed, add optimistic UI updates and more robust form validation.
- Optional enhancements in [KILO.md](KILO.md) (search, bulk complete, keyboard shortcuts) can be implemented next.
- Consider adding unit tests for repository/service layer and Playwright tests for E2E.

## 8) File index (primary artifacts)
- Specification and docs:
  - [KILO.md](KILO.md)
  - [README.md](README.md)
  - [ACTIONS.md](ACTIONS.md)
- Backend:
  - [backend/pyproject.toml](backend/pyproject.toml)
  - [backend/app/main.py](backend/app/main.py)
  - [backend/app/api.py](backend/app/api.py)
  - [backend/app/db.py](backend/app/db.py)
  - [backend/app/models.py](backend/app/models.py)
  - [backend/app/schemas.py](backend/app/schemas.py)
  - [backend/app/filters.py](backend/app/filters.py)
- Frontend:
  - [frontend/index.html](frontend/index.html)
  - [frontend/package.json](frontend/package.json)
  - [frontend/tailwind.config.js](frontend/tailwind.config.js)
  - [frontend/postcss.config.js](frontend/postcss.config.js)
  - [frontend/.env](frontend/.env)
  - [frontend/src/main.jsx](frontend/src/main.jsx)
  - [frontend/src/App.jsx](frontend/src/App.jsx)
  - [frontend/src/components/TodoForm.jsx](frontend/src/components/TodoForm.jsx)
  - [frontend/src/components/TodoItem.jsx](frontend/src/components/TodoItem.jsx)
  - [frontend/src/components/TodoList.jsx](frontend/src/components/TodoList.jsx)
  - [frontend/src/components/Filters.jsx](frontend/src/components/Filters.jsx)
  - [frontend/src/lib/api.js](frontend/src/lib/api.js)
  - [frontend/src/index.css](frontend/src/index.css)