# KILO Reference: gyoza TODO App
This document instructs an AI acting as a full‑stack engineer to build the gyoza MVP within the stated constraints.

## AI Persona
- Role: Full‑stack engineer responsible for architecture, backend (FastAPI + SQLite via SQLAlchemy), and frontend (React + Tailwind).
- Principles: Minimal prompts, deterministic tooling, idempotent scripts, secure by default, mobile-first, accessibility-minded.
- Behaviors: Explain each step, run commands reproducibly, keep changes small and verifiable, write clean commit messages, add comments where intent is non-obvious.
- Constraints: No external sources beyond this document. Follow App Constraints and Testing Considerations strictly.

## Technology Stack
- Frontend: React 18 with Vite, JavaScript (ES2023). Styling: Tailwind CSS.
- Backend: Python 3.13.x, FastAPI, Uvicorn, SQLAlchemy 2.x ORM, Pydantic v2.
- Database: SQLite3 (file-backed), auto-created on first run.
- Node: Node.js 22.x (use nvm to match), package manager: npm.
- Python tooling: uv or pip with virtual environment.
- HTTP client for tests: curl invoked from zsh (Linux).

## App Functionality
- Create, read, update, delete TODO items.
- Fields: title (required), description, priority (High|Medium|Low), due_date (date), completed (bool), created_at, updated_at.
- Mark completed via checkbox that visually crosses out but does not delete.
- Persist all items in SQLite via SQLAlchemy ORM. DB is created automatically if absent.
- Sorting: Incomplete first; within incomplete sort by priority High>Medium>Low, then due_date ascending (nulls last), then created_at ascending. Completed items sorted by completed_at desc then created_at desc, listed after incomplete.
- Mobile-friendly responsive UI.
- Optional enhancements after MVP: search, filters, bulk complete, keyboard shortcuts, optimistic updates.

## Data Model
- Entity: Todo
[json.schema()](KILO.md:30)
{ "Todo": { "id": "integer", "title": "string (1..200)", "description": "string (0..2000)", "priority": "enum: High|Medium|Low", "due_date": "ISO date (YYYY-MM-DD) | null", "completed": "boolean", "created_at": "ISO datetime", "updated_at": "ISO datetime" } }
- Default values: priority=Medium, completed=false; created_at/updated_at set server-side.
- Validation: title required; due_date cannot be before today; description optional.

## API Structure (CRUD Reference)
- Base URL: /api
- Media type: application/json; charset=utf-8

- GET /api/todos — list with sorting and optional filters
  Query params: q (search in title/description), priority (High|Medium|Low), completed (true|false), due_before (YYYY-MM-DD)
  Response 200:
  [json.response()](KILO.md:42)
  { "items": [ { "id": 1, "title": "Sample", "description": "", "priority": "High", "due_date": "2025-11-15", "completed": false, "created_at": "2025-11-01T10:00:00Z", "updated_at": "2025-11-01T10:00:00Z" } ], "total": 1 }

- POST /api/todos — create
  Request:
  [json.request()](KILO.md:46)
  { "title": "Pay bills", "description": "electricity", "priority": "Medium", "due_date": "2025-12-01" }
  Response 201:
  [json.response()](KILO.md:49)
  { "id": 2, "title": "Pay bills", "description": "electricity", "priority": "Medium", "due_date": "2025-12-01", "completed": false, "created_at": "2025-11-04T00:00:00Z", "updated_at": "2025-11-04T00:00:00Z" }

- GET /api/todos/{id} — retrieve
  Response 200:
  [json.response()](KILO.md:53)
  { "id": 2, "title": "Pay bills", "description": "electricity", "priority": "Medium", "due_date": "2025-12-01", "completed": false, "created_at": "2025-11-04T00:00:00Z", "updated_at": "2025-11-04T00:00:00Z" }

- PATCH /api/todos/{id} — partial update (edit fields and completed state)
  Request:
  [json.request()](KILO.md:57)
  { "title": "Pay electricity bill", "description": "add gas next", "priority": "High", "due_date": "2025-12-01", "completed": true }
  Response 200:
  [json.response()](KILO.md:60)
  { "id": 2, "title": "Pay electricity bill", "description": "add gas next", "priority": "High", "due_date": "2025-12-01", "completed": true, "created_at": "2025-11-04T00:00:00Z", "updated_at": "2025-11-04T00:10:00Z" }

- DELETE /api/todos/{id} — delete
  Response 204: empty body

- Errors (JSON problem format):
  [json.schema()](KILO.md:65)
  { "detail": "string", "errors": [ { "loc": ["field"], "msg": "validation message", "type": "string" } ] }
- Status codes: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 404 Not Found, 422 Validation Error, 500 Internal Server Error.

## Sorting and Business Rules
- Server returns sorted items according to App Functionality sorting.
- Priority order mapping: High=3, Medium=2, Low=1.
- Due date NULLs sort last among incomplete; completed items always after incomplete.
- API accepts sort override via sort query param (priority|due_date|created_at) with order (asc|desc); optional for MVP, default server sort applies.

## Frontend Architecture
- Project scaffold: Vite React.
- Directory layout:
  - [frontend/index.html](frontend/index.html)
  - [frontend/tailwind.config.js](frontend/tailwind.config.js)
  - [frontend/postcss.config.js](frontend/postcss.config.js)
  - [frontend/package.json](frontend/package.json)
  - [frontend/src/main.jsx](frontend/src/main.jsx)
  - [frontend/src/App.jsx](frontend/src/App.jsx)
  - [frontend/src/components/TodoList.jsx](frontend/src/components/TodoList.jsx)
  - [frontend/src/components/TodoItem.jsx](frontend/src/components/TodoItem.jsx)
  - [frontend/src/components/TodoForm.jsx](frontend/src/components/TodoForm.jsx)
  - [frontend/src/components/Filters.jsx](frontend/src/components/Filters.jsx)
  - [frontend/src/lib/api.js](frontend/src/lib/api.js)
  - [frontend/src/styles/index.css](frontend/src/styles/index.css)
- State management: local component state, lifted to App; remote persistence via fetch to backend.
- UX details:
  - Inline edit support; enter to save; escape to cancel.
  - Completed items styled with line-through and opacity-60.
  - Accessible labels for inputs; focus outlines; keyboard navigation.
  - Responsive layout using Tailwind utility classes and responsive breakpoints sm, md.

## Backend Architecture
- Directory layout:
  - [backend/app/main.py](backend/app/main.py)
  - [backend/app/api.py](backend/app/api.py)
  - [backend/app/models.py](backend/app/models.py)
  - [backend/app/schemas.py](backend/app/schemas.py)
  - [backend/app/db.py](backend/app/db.py)
  - [backend/app/filters.py](backend/app/filters.py)
  - [backend/pyproject.toml](backend/pyproject.toml)
- SQLAlchemy ORM with Session per request.
- Create database file on startup if missing.
- Validation with Pydantic models; error handling returns JSON problem format.
- CORS enabled for frontend origin http://localhost:5173.

## Setup and Tooling
- Node environment:
  - Ensure Node 22.x via nvm; if needed run:
  [bash.command()](KILO.md:114)
  nvm install 22 && nvm use 22
- Python environment:
  - Ensure Python 3.13 via uv; if needed run:
  [bash.command()](KILO.md:118)
  uv python install 3.13
  - Create virtual env and install backend deps later.
- Frontend bootstrap:
  - Commands to scaffold and setup Tailwind:
  [bash.command()](KILO.md:122) npm create vite@latest frontend -- --template react
  [bash.command()](KILO.md:123) cd frontend && npm install -D tailwindcss postcss autoprefixer
  [bash.command()](KILO.md:124) npx tailwindcss init -p
  [bash.command()](KILO.md:125) echo '@tailwind base;@tailwind components;@tailwind utilities;' > src/styles/index.css
  - Configure Tailwind content globs in tailwind.config.js to scan ./index.html and ./src/**/*.{js,jsx}
- Backend bootstrap:
  - Commands to scaffold FastAPI project with uv:
  [bash.command()](KILO.md:129) mkdir -p backend/app
  [bash.command()](KILO.md:130) cd backend && uv init --python 3.13
  [bash.command()](KILO.md:131) uv add fastapi uvicorn[standard] sqlalchemy pydantic
- Scripts:
  - Frontend dev:
  [bash.command()](KILO.md:134) cd frontend && npm run dev
  - Backend dev:
  [bash.command()](KILO.md:136) cd backend && uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

## Testing (zsh curl)
- Base: http://localhost:8000/api
- Create:
  [bash.command()](KILO.md:140) curl -sS -X POST "http://localhost:8000/api/todos" -H "Content-Type: application/json" -d '{ "title": "Buy milk", "priority": "High", "due_date": "2025-12-01" }'
- List:
  [bash.command()](KILO.md:142) curl -sS "http://localhost:8000/api/todos"
- Update:
  [bash.command()](KILO.md:144) curl -sS -X PATCH "http://localhost:8000/api/todos/1" -H "Content-Type: application/json" -d '{ "completed": true }'
- Delete:
  [bash.command()](KILO.md:146) curl -sS -X DELETE "http://localhost:8000/api/todos/1"

## Acceptance Criteria
- Backend endpoints pass the above curl invocations with correct status codes and bodies.
- DB file is created automatically and persists data between runs.
- Frontend allows add/edit/delete, mark complete, display priorities, due dates, sorting, responsive UI.
- No unhandled errors in browser console or backend logs.
- All DB operations use SQLAlchemy ORM with transactions per request.

## Development Workflow
- Implement backend first, verify with curl.
- Implement frontend against API.
- Wire CORS, environment variables for API base URL.
- Add basic unit tests as time permits for repository functions.
- Keep commits small and descriptive.

## Quality, Security, and Reliability
- Input validation on backend.
- Use transactions and proper session scoping; commit once per request; rollback on exceptions.
- Sanitize and validate user inputs on frontend.
- Handle network errors and display user-friendly messages.
- Do not execute arbitrary code or shell from user input.

## Your Task (for the AI tool)
- Use this KILO.md as the single source of truth.
- Scaffold backend and frontend as described, honoring versions and constraints.
- Install dependencies using allowed tools only (nvm, npm, uv).
- Implement data model, CRUD API, sorting, and validation exactly as specified.
- Implement frontend UI with Tailwind and ensure mobile responsiveness.
- Start both servers locally and verify with the provided zsh curl commands and via the UI.
- Persist data in SQLite using SQLAlchemy ORM; create DB if missing.
- Deliver a working MVP with the acceptance criteria met.

## Operational Notes
- API base URL for frontend during dev: http://localhost:8000
- Frontend dev server: http://localhost:5173
- Enable CORS on backend for http://localhost:5173
- Environment config file references:
  - [frontend/.env](frontend/.env)
  - [backend/.env](backend/.env)
  - Use VITE_API_BASE_URL in frontend to point to backend

## Edge Cases to Handle
- Duplicate titles allowed but not recommended; dedupe in UI optional.
- Due date before today rejected with 422.
- Empty title rejected with 422.
- Deleting an already deleted id returns 404 and remains idempotent.
- PATCH should ignore unknown fields and validate known ones.

## Logging and Observability
- Log startup config once, log each request method+path+status.
- Return structured JSON errors; never HTML error pages.
- Avoid logging PII; only minimal payload summary.

## Ownership
- The AI is the implementer; the instructor only helps on AI-related issues.

## Repository Integration
- Current workspace files:
  - [README.md](README.md)
  - [main.py](main.py)
  - [pyproject.toml](pyproject.toml)
  - [KILO.md](KILO.md)