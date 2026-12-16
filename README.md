# CareerTrack – Job Application Management System

A MERN application that helps students and job seekers organise job applications, interview dates
and outcomes in one place.

## Problem statement
Job seekers often apply to many companies at once and track progress across spreadsheets, emails
and memory. Interviews get missed and it is hard to see where the search stands. CareerTrack keeps
every application, its status and notes together, with a dashboard summary.

## Features
- Registration, login and JWT authentication; each user sees only their own data
- Dashboard: totals per status, status distribution chart, five most recent applications
- Add, view, edit and delete applications (delete asks for confirmation)
- Search by company or role, filter by status, sort by application date, pagination
- Optional interview date
- Loading, empty and error states, success and error notifications, mobile layout
- Server-side validation with messages shown next to each field

## Technologies
| Layer | Tools |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, Axios, Recharts |
| Backend | Node.js, Express 5, Mongoose, JSON Web Tokens, bcrypt, express-rate-limit, CORS |
| Database | MongoDB |
| Testing | `node:test`, Supertest, Playwright, GitHub Actions |

## Architecture
```
Browser (React) ──Axios, Bearer token──▶ Express routes ─▶ auth middleware ─▶ controllers ─▶ Mongoose ─▶ MongoDB
                                                            errors ─▶ central error handler
```
- Every application query includes the owner's id, so another user's record returns 404.
- Request bodies are whitelisted and must be strings, which blocks query-operator injection.
- List filters are kept in the URL, so they survive a refresh.
- In development, Vite forwards `/api` to Express.

## Folder structure
```
client/src
  components/  reusable UI (layout, forms, badges, chart, dialog)
  pages/       one file per screen
  services/    Axios instance and API calls
  context/     authentication and notifications
  hooks/       useFetch
  utils/       constants and date formatting
server/src
  config/      environment and database connection
  models/      User, Application
  routes/      URL definitions
  controllers/ request handling
  middleware/  authentication, errors
  utils/       input parsing, tokens, HttpError
server/tests   API integration tests
e2e/           browser test
```

## Prerequisites
- Node.js 22.9 or newer
- MongoDB: a local install, Docker, or a free MongoDB Atlas cluster
- Git

## Installation
```bash
git clone <repository-url> careertrack-mern
cd careertrack-mern/server && npm install
cd ../client && npm install
```

### MongoDB
- **Atlas:** create a free cluster, add a database user, allow your IP address under Network Access,
  and copy the connection string. Add the database name `careertrack` before the `?`.
- **Docker:** `docker run -d -p 27017:27017 --name careertrack-db mongo:7`

## Environment variables
Copy `server/.env.example` to `server/.env`.

| Variable | Description |
|---|---|
| `PORT` | API port, default 5000 |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Random string of at least 32 characters |
| `CLIENT_URL` | Allowed browser origin(s), comma-separated |
| `VITE_API_URL` (client, production only) | Deployed API address ending in `/api` |

Generate a secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Running
```bash
cd server && npm run dev   # terminal 1, http://localhost:5000
cd client && npm run dev   # terminal 2, http://localhost:5173
```

## API
All `/api/applications` routes need `Authorization: Bearer <token>`.

| Method | Path | Body / query | Success |
|---|---|---|---|
| GET | `/api/health` | | 200 |
| POST | `/api/auth/register` | `name, email, password` | 201 `{ token, user }` |
| POST | `/api/auth/login` | `email, password` | 200 `{ token, user }` |
| GET | `/api/auth/me` | | 200 `{ user }` |
| GET | `/api/applications` | `search, status, sort=newest\|oldest, page, limit` | 200 `{ items, total, page, pages }` |
| GET | `/api/applications/stats` | | 200 `{ total, byStatus, recent }` |
| POST | `/api/applications` | application fields | 201 |
| GET | `/api/applications/:id` | | 200 |
| PUT | `/api/applications/:id` | fields to change | 200 |
| DELETE | `/api/applications/:id` | | 204 |

Fields: `company`, `role`, `location`, `applicationDate` (YYYY-MM-DD), `jobType`
(`Full-time`, `Internship`, `Remote`), `status` (`Applied`, `Interview Scheduled`, `Selected`,
`Rejected`), `interviewDate`, `description`, `notes`.

Errors: `{ "message": "...", "fields": { "company": "..." } }` with 400, 401, 404, 409, 429 or 500.

## Screenshots
![Dashboard](docs/screenshots/dashboard.png)
![Applications](docs/screenshots/applications.png)
![Details](docs/screenshots/details.png)
<img src="docs/screenshots/mobile.png" alt="Mobile dashboard" width="300">

## Testing
**API tests** (10 tests: authentication, CRUD, validation, search, statistics, data isolation).
They clear the `careertrack_test` database, so never point `MONGODB_TEST_URI` at real data.
```bash
cd server && npm test
```
**Browser test** (17 checks, including refresh, mobile layout and API failure). With MongoDB, API and
client running:
```bash
cd e2e && npm install && npx playwright install chromium && npm test
```
It creates a demo account on each run, so use a development database.

## Deployment
Not deployed yet. To deploy:
1. **Atlas:** create a cluster and database user. Render's free plan has no fixed IP address, so
   Network Access needs `0.0.0.0/0`; use a strong database password.
2. **Render:** New → Blueprint → this repository (`render.yaml`). Set `MONGODB_URI`, and set
   `CLIENT_URL` once the frontend address is known.
3. **Vercel:** import the repository with root directory `client`, and set
   `VITE_API_URL=https://<your-render-service>.onrender.com/api`.
4. Set `CLIENT_URL` on Render to the Vercel address (no trailing slash) and redeploy.

Free Render services sleep when idle, so the first request can be slow.

## Known limitations
- The token is stored in `localStorage`, so a cross-site scripting flaw could expose it. An
  httpOnly cookie with CSRF protection would be safer.
- Logging out does not revoke the token on the server; tokens expire after 7 days.
- No email verification or password reset.
- Interview dates have no time of day or reminders.
- Search uses an unindexed regular expression, suitable for modest data sizes.
- If the same record is edited in two tabs, the last save wins.
- No component-level unit tests.

## AI development experience
The initial version of this project was generated with Claude (Anthropic).

### Code0 (CodeZero)
Activities not yet recorded.


## AI-Assisted Development – CodeZero Activities

### Activity 1: Understanding Application Architecture
- **Task:** Trace the complete flow of adding a job application.
- **CodeZero assistance:** Identified React components, API services, Express routes, controllers and MongoDB models.
- **Outcome:** Understood the frontend-to-backend data flow.
- **Code changes:** None.

### Activity 2: API Test Development
- **Task:** Add a test for rejecting an application with a missing company name.
- **CodeZero assistance:** Suggested a test following the existing API test structure.
- **Verification:** Ran the complete API test suite; all 11 tests passed.
- **Outcome:** Confirmed missing company names are rejected with HTTP 400.
- **Code changes:** Added one API test.

### Activity 3: Security Review
- **Task:** Review authentication, JWT validation, password hashing and user-specific access.
- **CodeZero assistance:** Identified security strengths and potential improvements, including rate limiting and token revocation.
- **Verification:** Review the named source files independently.
- **Outcome:** Better understanding of authentication security and production hardening.
- **Code changes:** None.
