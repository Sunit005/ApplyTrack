# ApplyTrack – Professional Job Application Tracker

ApplyTrack is a full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for tracking job and internship applications, monitoring interview schedules, and visualizing career pipeline metrics with real MongoDB persistence.

---

## 1. Project Overview

ApplyTrack replaces messy spreadsheets and scattered notes with a clean, responsive SaaS-style workspace. Every statistic, chart, table row, and calendar entry is powered dynamically by an Express REST API backed by MongoDB.

## 2. Problem Statement

Students and software engineering applicants often apply to dozens of roles simultaneously across multiple job boards. Without a centralized tracker, it is easy to lose track of:

- Which companies and roles you have applied to
- Current application statuses (`Applied`, `Interview`, `Offered`, `Rejected`)
- Upcoming interview dates and recruiter contact information
- Job descriptions, links, and preparation notes
- Overall application trends and conversion progress

ApplyTrack solves this with structured persistence, validation, dynamic analytics, and fast search/filtering.

## 3. Features

- **Real-Time Dashboard**
  - Dynamic KPI cards: *Total Applications*, *Applied*, *Interviews*, *Offers*, and *Rejected*
  - Interactive Recharts visualizations: *Status Distribution* (donut chart) and *Applications Over Time* (monthly bar chart)
  - Recent applications list and upcoming interviews panel
  - Quick-create action button and graceful empty-database states
- **Application Management (Full CRUD)**
  - Add, view, edit, and delete job applications persisted in MongoDB
  - Inline status updates directly from the table or detail view
  - Search by company name and job title (debounced with safe regex escaping)
  - Filter by status and job type; sort by application date, interview date, company name, or last updated
  - Server-side pagination with configurable page sizes
  - Confirmation dialog before deleting any record
  - Client-side and server-side validation with clear inline field errors and toast notifications
- **Interview Calendar**
  - Interactive monthly calendar showing scheduled interview dates fetched from MongoDB
  - Navigate between months or jump back to *Today*
  - Monthly agenda side panel listing interviews chronologically
  - Click any calendar entry to inspect, update, or delete the application
- **Settings & System Health**
  - Light / Dark theme toggle (saved in `localStorage`)
  - Table row density (*Comfortable* / *Compact*) and default pagination size
  - Customizable display name and role shown in the top navbar
  - Live backend API & MongoDB health monitor (`GET /api/health`)

## 4. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript (ES Modules), Tailwind CSS 3, React Router DOM 6, Axios, Lucide React, Recharts |
| **Backend** | Node.js, Express 4, MongoDB, Mongoose 8, `express-validator`, `cors`, `helmet`, `morgan`, `dotenv` |
| **Testing** | Vitest, Supertest, React Testing Library, `jsdom` (backend tests run against a real MongoDB instance) |
| **Deployment** | Frontend: Vercel · Backend: Render · Database: MongoDB Atlas |

## 5. Application Architecture

```text
React Frontend (Vite + Tailwind + Axios)
        │
        │  REST API (JSON over HTTP)
        ▼
Express.js Backend
  ├── Security & Parsing Middleware (helmet, cors, express.json, morgan)
  ├── Validation Middleware (express-validator + ObjectId checks)
  ├── Routes  ──▶  Controllers  ──▶  Mongoose Model (JobApplication)
  └── Centralized Error Handler (ApiError, Validation, CastError, 503 DB errors)
        │
        ▼
MongoDB (Local MongoDB or MongoDB Atlas)
```

Cross-page UI consistency is coordinated via React Context (`ApplicationContext` version sync, `SettingsContext` for preferences, `ToastContext` for notifications).

## 6. Folder Structure

```text
ApplyTrack/
├── client/
│   ├── src/
│   │   ├── assets/             # App SVG brand logo
│   │   ├── components/         # Reusable UI (Sidebar, Navbar, StatCard, Table, Modals, etc.)
│   │   ├── context/            # ApplicationContext, SettingsContext, ToastContext
│   │   ├── hooks/              # useDebounce hook
│   │   ├── layouts/            # AppLayout (responsive sidebar + sticky navbar)
│   │   ├── pages/              # Dashboard, Applications, Calendar, Settings, NotFound
│   │   ├── services/           # Centralized Axios instance & API wrappers
│   │   ├── test/               # Vitest + React Testing Library specs
│   │   ├── utils/              # Constants, formatters, validators
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/                 # env.js, db.js
│   ├── controllers/            # applicationController.js, dashboardController.js
│   ├── middleware/             # errorHandler.js, validateApplication.js
│   ├── models/                 # JobApplication.js
│   ├── routes/                 # healthRoutes.js, applicationRoutes.js, dashboardRoutes.js
│   ├── tests/                  # testDb.js, applications.test.js
│   ├── utils/                  # ApiError.js, asyncHandler.js, constants.js, sanitize.js
│   ├── .env.example
│   ├── app.js                  # Express app factory (used by server.js & Supertest)
│   ├── package.json
│   ├── server.js               # Entry point (DB connection + graceful shutdown)
│   └── vitest.config.js
├── docs/                       # Application screenshots
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

## 7. Database Schema Overview

Collection: `jobapplications` (Mongoose model: `JobApplication`)

| Field | Type | Constraints / Default |
| --- | --- | --- |
| `companyName` | String | Required, trimmed, max 120 chars |
| `jobTitle` | String | Required, trimmed, max 120 chars |
| `location` | String | Optional, trimmed, max 120 chars, default `""` |
| `jobType` | String | Enum: `Full-time`, `Part-time`, `Internship`, `Contract` (default `Internship`) |
| `workMode` | String | Enum: `Remote`, `Hybrid`, `On-site` (default `Remote`) |
| `salary` | String | Optional, trimmed, max 80 chars, default `""` |
| `applicationDate` | Date | Required, default `Date.now` |
| `status` | String | Enum: `Applied`, `Interview`, `Offered`, `Rejected` (default `Applied`) |
| `jobDescription` | String | Optional, trimmed, max 5000 chars |
| `jobUrl` | String | Optional, valid `http://` or `https://` URL, max 500 chars |
| `contactPerson` | String | Optional, trimmed, max 120 chars |
| `contactEmail` | String | Optional, valid email format, lowercase, max 160 chars |
| `notes` | String | Optional, trimmed, max 3000 chars |
| `interviewDate` | Date \| null | Optional, default `null` |
| `createdAt` / `updatedAt` | Date | Managed automatically via Mongoose `timestamps: true` |

Indexes are defined on `{ status, applicationDate }`, `{ jobType }`, `{ companyName, jobTitle }`, and `{ interviewDate }` for fast querying.

## 8. API Documentation

Base URL (local): `http://localhost:5000/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns server status, uptime, and MongoDB connection state (`200` when connected, `503` when degraded) |
| `GET` | `/api/applications` | Lists applications with search, filtering, sorting, calendar month filter, and pagination |
| `GET` | `/api/applications/:id` | Retrieves a single application by MongoDB ObjectId |
| `POST` | `/api/applications` | Validates and creates a new application (`201 Created`) |
| `PUT` | `/api/applications/:id` | Validates and updates an existing application |
| `DELETE` | `/api/applications/:id` | Deletes an application by ID |
| `GET` | `/api/dashboard/stats` | Returns total/status counts, status distribution, monthly trend, recent applications, and upcoming interviews |

### Query Parameters for `GET /api/applications`

- `search` — Case-insensitive match against `companyName` or `jobTitle`
- `status` — `Applied`, `Interview`, `Offered`, or `Rejected`
- `jobType` — `Full-time`, `Part-time`, `Internship`, or `Contract`
- `workMode` — `Remote`, `Hybrid`, or `On-site`
- `hasInterview` — `true` or `false`
- `interviewMonth` — `YYYY-MM` (used by the Calendar page)
- `sortBy` — `applicationDate`, `companyName`, `jobTitle`, `interviewDate`, `status`, `createdAt`, `updatedAt`
- `sortOrder` — `asc` or `desc` (default `desc`)
- `page` — Page number (default `1`)
- `limit` — Items per page, `1–200` (default `10`)

### Example `POST /api/applications` Request

```json
{
  "companyName": "Stripe",
  "jobTitle": "Software Engineer Intern",
  "location": "San Francisco, CA",
  "jobType": "Internship",
  "workMode": "Hybrid",
  "salary": "$50/hr",
  "applicationDate": "2026-12-15",
  "status": "Interview",
  "jobUrl": "https://stripe.com/jobs",
  "contactPerson": "Jordan Lee",
  "contactEmail": "jordan@stripe.com",
  "interviewDate": "2026-12-22",
  "notes": "Prepare REST API design and React state questions."
}
```

### Error Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "companyName", "message": "Company name is required" }
  ]
}
```

## 9. Installation Instructions

### Prerequisites

- Node.js `>= 18`
- npm `>= 9`
- MongoDB running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Setup

```bash
# 1. Install backend dependencies
cd server
npm install

# 2. Install frontend dependencies
cd ../client
npm install
```

## 10. Environment Variable Configuration

Never commit real `.env` files. Copy the example templates:

- **Backend (`server/.env`)** — copy from `server/.env.example`:

  ```env
  NODE_ENV=development
  PORT=5000
  MONGODB_URI=mongodb://127.0.0.1:27017/applytrack
  CLIENT_ORIGIN=http://localhost:5173
  ```

- **Frontend (`client/.env`)** — copy from `client/.env.example`:

  ```env
  VITE_API_BASE_URL=http://localhost:5000/api
  ```

> **Note:** In local Vite development, leaving `VITE_API_BASE_URL` unset also works because `client/vite.config.js` proxies `/api` requests to `http://localhost:5000`.

## 11. Running the Application Locally

### Start the Backend

```bash
cd server
npm run dev
```

Backend runs at `http://localhost:5000`. Verify health at `http://localhost:5000/api/health`.

### Start the Frontend

In a second terminal:

```bash
cd client
npm run dev
```

Frontend runs at `http://localhost:5173`.

## 12. Executing Automated Tests

### Backend Tests (Vitest + Supertest + Real MongoDB)

```bash
cd server
npm test
```

If MongoDB is installed locally, `server/tests/testDb.js` automatically starts an isolated temporary `mongod` instance for tests and cleans it up afterwards. You can also supply `MONGODB_TEST_URI` or `MONGOD_PATH` explicitly.

### Frontend Tests (Vitest + React Testing Library)

```bash
cd client
npm test
```

## 13. Screenshots

### Dashboard Overview
![ApplyTrack Dashboard](docs/dashboard.png)

### My Applications Management
![ApplyTrack My Applications](docs/applications.png)

### Interview Calendar
![ApplyTrack Interview Calendar](docs/calendar.png)

### Settings & System Status
![ApplyTrack Settings](docs/settings.png)

## 14. AI Development Experience (Code0)

During development and review, I used the **[Code0 (CodeZero) VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** connected to OpenRouter (`Auto (free)`) for code understanding and security review. Below are the two tasks completed with Code0 and what I independently verified against the actual codebase.

### Task 1: Dashboard MongoDB Aggregation & Rendering Walkthrough
- **Goal:** Understand how `server/controllers/dashboardController.js` aggregates `statusDistribution` and `applicationsOverTime` from MongoDB and how `client/src/pages/DashboardPage.jsx` renders them.
- **How Code0 helped:** Clearly broke down the four parallel `Promise.all` queries, the `$group` stages on `status` and `$dateToString` (`%Y-%m`), the `buildMonthlyTimeline` zero-filling logic, and how Recharts `PieChart` and `BarChart` consume the returned arrays.
- **Independent verification:** Checking the source files directly caught four small inaccuracies in Code0's explanation:
  1. `MONTH_FORMATTER` uses `month: 'short'` (e.g., `"Dec 2026"`), not full month names (`MMMM YYYY`).
  2. In `buildMonthlyTimeline`, `offset = 0` produces the **current month**, not the previous month.
  3. `applicationsOverTime` is sorted **ascending** (`a.month.localeCompare(b.month)`), whereas Code0's sample JSON listed `"2025-05"` before `"2025-04"`.
  4. `DashboardPage.jsx` renders **5** `StatCard` components (not 6), and the controller returns `summary` plus 2 extra arrays (`recentApplications` and `upcomingInterviews`), not 3.
- **Outcome:** Confirmed the aggregation and chart rendering logic work as intended and built a clear mental model of the end-to-end dashboard data flow.

### Task 2: Security & Input Validation Review
- **Goal:** Review `server/middleware/validateApplication.js` and `server/utils/sanitize.js` for validation edge cases and potential security gaps.
- **How Code0 helped:** Produced a structured report covering date parsing, ObjectId checks, regex escaping, mass-assignment whitelisting, optional empty fields, URL handling, empty updates, and authorization.
- **Independent verification:** Cross-checking each finding against the full backend codebase separated genuine hardening ideas from items already handled elsewhere:
  - **Valid hardening ideas noted for future improvement:** stricter 24-character hex ObjectId checking alongside `mongoose.Types.ObjectId.isValid()`, strict ISO 8601 date validation instead of loose `new Date(value)`, and adding a type/max-length guard inside `escapeRegex()`.
  - **Already handled or not applicable in this scope:**
    - Empty `PUT` requests are already rejected with `400` in `server/controllers/applicationController.js` (`if (Object.keys(payload).length === 0)`) and covered by automated tests.
    - `pickAllowedFields()` uses the fixed server-side `ALLOWED_APPLICATION_FIELDS` whitelist in `server/utils/constants.js` with flat fields only.
    - Empty optional values are intentionally normalized in `normalizeApplicationPayload()` (`null` → `""` for text fields, `""` → `null` for `interviewDate`).
    - SSRF warnings do not apply because the server never fetches `jobUrl`; it only stores validated `http://`/`https://` links for frontend display.
    - Missing records return `404`; per-user authorization/ownership is out of scope for this single-user build and listed under *Known Limitations*.
- **Outcome:** Verified that existing validation, sanitization, and error-handling protections are properly wired across routes and controllers, and documented concrete hardening improvements for future iterations.

## 15. Deployment Instructions

### 1. Database — MongoDB Atlas

1. Create a cluster on MongoDB Atlas.
2. Create a database user with read/write permissions.
3. Configure Network Access (allow Render's outbound IPs or `0.0.0.0/0` for testing).
4. Copy the connection string (`mongodb+srv://...`) and replace `<password>`.

### 2. Backend — Render

This repository includes a `render.yaml` blueprint.

1. Push the repository to GitHub.
2. In Render, choose **New + → Web Service** (or **Blueprint**) and point to `ApplyTrack`.
3. Settings:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/api/health`
4. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `CLIENT_ORIGIN=https://<your-vercel-domain>.vercel.app`

### 3. Frontend — Vercel

`client/vercel.json` is included for SPA client-side routing rewrites.

1. Import the repository into Vercel.
2. Settings:
   - Root Directory: `client`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. Set environment variable:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
4. Deploy, then ensure that exact Vercel URL is listed in the backend's `CLIENT_ORIGIN` variable on Render.

## 16. Known Limitations

- **Single-user workspace:** Authentication and multi-user accounts are not implemented in this assessment build (the navbar profile area is a local preference placeholder).
- **Date-only interviews:** `interviewDate` stores the date without a specific time slot or timezone picker.
- **No automated email/calendar reminders:** Interview notifications are viewed inside the app rather than sent via email or synced with Google Calendar.

## 17. Future Improvements

- JWT authentication with per-user application isolation
- Resume & cover letter file attachments stored in cloud object storage
- CSV / Excel export and import
- Interview time slots, stages (OA, Technical, Behavioral, Final), and automated email reminders
- Kanban drag-and-drop pipeline view
