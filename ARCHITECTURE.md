# ARCHITECTURE.md — Touch Care System Architecture

This document describes the architecture of **Touch Care**, aligned with `Touch Care Project Plan.pdf` and the actual initialized folders (`frontend/touch/` and `backend/`).

---

## 1. High-Level System Overview

Touch Care is a simple, decoupled three-tier MERN web application with a single-salon booking model and a backend-mediated OpenAI advisor.

```mermaid
flowchart LR
    Visitor["Browser (Customer / Admin)"]
    FE["Frontend (React + Vite on Vercel)"]
    BE["Backend (Node.js + Express 5 on Render)"]
    DB["MongoDB Atlas (Mongoose 9)"]
    AI["OpenAI API (Official JS SDK)"]

    Visitor --> FE
    FE -->|"HTTPS + Axios + HTTP-only cookie via same-origin /api proxy"| BE
    BE -->|"Mongoose Queries + Partial Unique Index"| DB
    BE -->|"Active Catalogue + Prompt"| AI
    AI -->|"Structured JSON Output"| BE
```

**Core Design Principles:**
- Single salon, single booking resource, fixed 30-minute appointments.
- One service per appointment (three services = three separate bookings).
- Single source of truth for slot availability (no redundant `isBooked` flag on `Slot`).
- All authoritative state, pricing, timestamps, authorization, and AI validation live on the Express backend.

---

## 2. Frontend Structure (`frontend/touch/`)

Already initialized with **React `^19.3.1`**, **Vite `^8.4.5`**, **ESLint `^10.17.0`**, JavaScript, and `"type": "module"`.
Packages to add when implementation starts: `tailwindcss`, `@tailwindcss/vite`, `react-router-dom`, `axios`, `lucide-react`.

### Planned Directory Layout
```text
frontend/touch/
├── public/                 # Static assets (favicon, icons)
├── src/
│   ├── api/
│   │   ├── client.js       # Single Axios instance (baseURL, Bearer token, 401 handler)
│   │   └── endpoints.js    # Small wrapper functions per resource
│   ├── components/         # Shared UI: Navbar, Footer, Layout, AdminLayout,
│   │                       # ProtectedRoute, AdminRoute, ServiceCard, SlotButton,
│   │                       # StatusBadge, ConfirmDialog, FeedbackStates (loading/empty/error)
│   ├── context/
│   │   └── AuthContext.jsx # Current user, token, login, register, logout, loading
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── ServicesPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── BookAppointmentPage.jsx
│   │   ├── MyAppointmentsPage.jsx
│   │   ├── AdvisorPage.jsx
│   │   ├── NotFoundPage.jsx
│   │   └── admin/
│   │       ├── AdminDashboardPage.jsx
│   │       ├── AdminServicesPage.jsx
│   │       ├── AdminSlotsPage.jsx
│   │       └── AdminAppointmentsPage.jsx
│   ├── utils/
│   │   └── format.js       # Asia/Kolkata date/time & INR currency helpers
│   ├── App.jsx             # React Router route map
│   ├── index.css           # Tailwind CSS v4 import & STYLE.md theme tokens
│   └── main.jsx            # App entry point wrapped in AuthProvider + BrowserRouter
├── .env.example            # Public env template (VITE_API_URL=)
├── index.html
├── package.json
├── vercel.json             # SPA rewrite rule for React Router on Vercel
└── vite.config.js          # Vite + React + Tailwind v4 plugin
```

### Frontend Routes
| Route | Page | Access | Main Purpose |
|---|---|---|---|
| `/` | Home | Public | Salon intro, how it works, featured active services |
| `/services` | Services | Public | Active services with descriptions, categories, prices (`₹`) |
| `/register` | Register | Public | Customer sign-up form |
| `/login` | Login | Public | Email/password login for customers and admin |
| `/book` | Book | Customer | Select service (`?serviceId=...` supported), date, free slot, confirm |
| `/my-appointments` | My Appointments | Customer | Upcoming and past bookings with cancel action |
| `/advisor` | Beauty Advisor | Customer | Needs/occasion text box, optional budget override, verified results |
| `/admin` | Dashboard | Admin | Salon summary statistics |
| `/admin/services` | Manage Services | Admin | Add, edit, activate, or deactivate services |
| `/admin/slots` | Manage Slots | Admin | Generate 30-min slots by IST range, enable/disable unbooked slots |
| `/admin/appointments` | Appointments | Admin | Filter by date/status, mark `completed` or `cancelled` |
| `*` | Not Found | Public | Friendly 404 page with link home |

### State Management
- **No Redux.** Use `useState` for page/form state and a single `AuthContext` for the authenticated user and token.
- React route guards (`ProtectedRoute`, `AdminRoute`) only improve UX; backend middleware enforces real security.

---

## 3. Backend Structure (`backend/`)

Already initialized with **Node.js + npm**, **Express `^5.3.0`**, **Mongoose `^9.13.7`**, **cors `^2.8.6`**, and **dotenv `^18.0.10`** (CommonJS).
Packages to add when implementation starts: `bcryptjs`, `jsonwebtoken`, `zod`, `openai`, `express-rate-limit`.

> **Version Note:** Express 5 forwards rejected promises from `async` route handlers directly to the error-handling middleware, and Mongoose 9 uses modern promise-based APIs. Keep handlers clean and compatible with Express 5 and Mongoose 9.

### Planned Directory Layout
```text
backend/
├── src/
│   ├── config/
│   │   ├── env.js          # Reads and validates required environment variables
│   │   ├── db.js           # Mongoose Atlas/local connection helper
│   │   └── openai.js       # Official OpenAI JS SDK client configuration
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Slot.js
│   │   └── Appointment.js
│   ├── middleware/
│   │   ├── auth.js         # requireAuth (JWT), requireAdmin (role guard)
│   │   ├── rateLimit.js    # Rate limiters for auth and AI advisor endpoints
│   │   ├── validate.js     # Zod validation wrapper
│   │   └── errorHandler.js # Centralized error handler returning { message, errors }
│   ├── validators/
│   │   ├── auth.validator.js
│   │   ├── service.validator.js
│   │   ├── slot.validator.js
│   │   ├── appointment.validator.js
│   │   └── advisor.validator.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── service.controller.js
│   │   ├── slot.controller.js
│   │   ├── appointment.controller.js
│   │   ├── advisor.controller.js
│   │   └── admin.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── service.routes.js
│   │   ├── slot.routes.js
│   │   ├── appointment.routes.js
│   │   ├── advisor.routes.js
│   │   └── admin.routes.js
│   ├── utils/
│   │   ├── time.js         # Explicit Asia/Kolkata (+05:30) <-> UTC helpers
│   │   └── seedAdmin.js    # One-off admin bootstrap script (reads .env)
│   ├── app.js              # Express app setup (CORS, JSON, routes, error handler)
│   └── server.js           # Entry point: load env, connect DB, start listening
├── .env.example            # Backend env template (all secrets empty)
├── package.json
└── package-lock.json
```

---

## 4. Database Models (MongoDB + Mongoose)

Every collection uses Mongoose timestamps (`createdAt`, `updatedAt`) stored in UTC.

```mermaid
erDiagram
    USER ||--o{ APPOINTMENT : "books"
    SERVICE ||--o{ APPOINTMENT : "referenced by"
    SLOT ||--o{ APPOINTMENT : "reserved by"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
    }

    SERVICE {
        ObjectId _id PK
        string name UK
        string description
        string category
        number price
        boolean isActive
    }

    SLOT {
        ObjectId _id PK
        date startAt UK
        boolean isEnabled
    }

    APPOINTMENT {
        ObjectId _id PK
        ObjectId customerId FK
        ObjectId slotId FK
        ObjectId serviceId FK
        string serviceName
        number servicePrice
        date startAt
        date endAt
        string status
        string cancelledBy
    }
```

### Model Details & Key Design Decisions

1. **`User`**
   - `name` (String, required)
   - `email` (String, required, unique, lowercase, trimmed)
   - `passwordHash` (String, required, never returned to clients)
   - `role` (String, enum: `"customer" | "admin"`, default `"customer"`)

2. **`Service`**
   - `name` (String, required, unique)
   - `description` (String, required — written clearly because the AI advisor relies on it)
   - `category` (String, required — e.g., `hair`, `skin`, `nails`, `makeup`, `grooming`)
   - `price` (Number, required, whole rupees, integer `> 0`)
   - `isActive` (Boolean, default `true` — services are deactivated, never deleted)
   - *No duration field:* every service is fixed at 30 minutes.

3. **`Slot`**
   - `startAt` (Date, required, unique, stored in UTC, aligned to `:00` or `:30` in India time)
   - `isEnabled` (Boolean, default `true`)
   - *No `isBooked` flag:* avoids two drifting copies of the same fact. A slot is considered booked iff an `Appointment` exists for that `slotId`/`startAt` with `status: "booked"`.

4. **`Appointment`**
   - `customerId` (ObjectId ref `User`, required, indexed)
   - `slotId` (ObjectId ref `Slot`, required)
   - `serviceId` (ObjectId ref `Service`, required)
   - `serviceName` (String, required — **snapshot** copied at booking time)
   - `servicePrice` (Number, required — **snapshot** copied at booking time)
   - `startAt` (Date, UTC, required — copied from `Slot`)
   - `endAt` (Date, UTC, required — `startAt + 30 minutes`)
   - `status` (String, enum: `"booked" | "completed" | "cancelled"`, default `"booked"`)
   - `cancelledBy` (String, optional enum: `"customer" | "admin"`)

### Database-Level Double-Booking Prevention
- **Partial unique index** on `Appointment.startAt` applying **only** where `{ status: "booked" }`.
- When two customers confirm the same slot simultaneously, MongoDB accepts the first insert and rejects the second with duplicate key error `11000`, which the API maps to HTTP `409 Conflict`.
- When an appointment is cancelled, its `status` becomes `"cancelled"`, which falls outside the partial index filter—**automatically freeing the slot** for future booking if `startAt` is still in the future.
- Safe because past slots cannot be booked and appointments can only be marked `completed` after `startAt`.

---

## 5. API Conventions & Endpoints

- **Base path:** `/api`
- **Auth header:** `Authorization: Bearer <token>`
- **Error shape (always):** `{ "message": "...", "errors": [] }`
- **Status codes:** `200` OK, `201` Created, `400` Invalid input/rule violation, `401` Not logged in, `403` Wrong role, `404` Not found, `409` Conflict (duplicates/double booking), `429` Rate limited, `503` AI unavailable.

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Create a `customer` account (ignores any `role` sent) |
| `POST` | `/api/auth/login` | Public | Authenticate and return JWT + safe user object |
| `GET` | `/api/auth/me` | Logged in | Return current user from verified JWT |
| `GET` | `/api/services` | Public | List active services |
| `GET` | `/api/slots?date=YYYY-MM-DD` | Public | List enabled, unbooked, future slots for the IST day |
| `POST` | `/api/appointments` | Customer | Book a slot using only `{ serviceId, slotId }` |
| `GET` | `/api/appointments/mine` | Customer | List logged-in customer's appointments |
| `PATCH` | `/api/appointments/:id/cancel` | Customer | Cancel own future `booked` appointment (`404` if not owner) |
| `POST` | `/api/ai/recommend-services` | Customer | Get up to 3 validated AI service recommendations |
| `GET` | `/api/admin/stats` | Admin | Dashboard stats (today IST, upcoming, completed, cancelled, active services, completed revenue) |
| `GET` | `/api/admin/services` | Admin | List all services (active and inactive) |
| `POST` | `/api/admin/services` | Admin | Create a new service |
| `PATCH` | `/api/admin/services/:id` | Admin | Edit, activate, or deactivate a service |
| `GET` | `/api/admin/slots?date=YYYY-MM-DD` | Admin | List all slots for the IST day with computed booking status |
| `POST` | `/api/admin/slots/generate` | Admin | Generate 30-min IST slots for a date & range (skip existing) |
| `PATCH` | `/api/admin/slots/:id` | Admin | Enable or disable an unbooked slot |
| `GET` | `/api/admin/appointments` | Admin | List all appointments (filterable by date and status) |
| `PATCH` | `/api/admin/appointments/:id/status` | Admin | Transition `booked` → `completed` (if started) or `cancelled` |

---

## 6. Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant FE as React Frontend
    participant BE as Express Backend
    participant DB as MongoDB

    User->>FE: Submit login or register form
    FE->>BE: POST /api/auth/login (or /register) through /api proxy
    BE->>BE: Zod validate input (+ strip role on register)
    BE->>DB: Find/create user (bcrypt hash/compare)
    DB-->>BE: User document
    BE-->>FE: 200/201 { user (no passwordHash) } + HTTP-only cookie
    FE->>FE: Set AuthContext
    FE->>BE: Subsequent same-origin requests with cookie
    BE->>BE: requireAuth verifies JWT (+ requireAdmin checks role)
    alt Token expired or invalid
        BE-->>FE: 401 Unauthorized
        FE->>FE: Clear token, reset AuthContext, redirect to /login
    end
```

- On page refresh, `AuthContext` calls `GET /api/auth/me`; the browser sends the HTTP-only session cookie.
- When a logged-out user clicks **Book** on a service, redirect to `/login` preserving the target `/book?serviceId=...` route so they return cleanly after signing in.

---

## 7. Timezone Strategy (`Asia/Kolkata` ↔ UTC)

- India observes **UTC+05:30** all year (no DST).
- **Example:** `10:00 AM IST` on `2026-12-29` is stored in MongoDB as `2026-12-29T04:30:00.000Z`.
- **IST Day Boundary:** `2026-12-29 00:00:00+05:30` (`2026-12-28T18:30:00.000Z`) through `2026-12-29 23:59:59.999+05:30` (`2026-12-29T18:29:59.999Z`).
- **Rule:** Never rely on the server's or browser's local timezone. Always parse dates with explicit `+05:30` on the backend and format display strings with `timeZone: "Asia/Kolkata"` on the frontend.

---

## 8. AI Integration Architecture (`POST /api/ai/recommend-services`)

Single-request, stateless advisor (no chat memory, no vector DB, no agents).

```mermaid
flowchart TD
    In["Customer Prompt (10-500 chars) + Optional Budget"] --> Validate["Zod Validation + Rate Limit"]
    Validate --> Load["Load Active Services from MongoDB"]
    Load --> PreFilter{"Budget field provided?"}
    PreFilter -->|"Yes"| DropExpensive["Filter out services > budget"]
    PreFilter -->|"No"| CheckEmpty
    DropExpensive --> CheckEmpty{"Any services eligible?"}
    CheckEmpty -->|"No"| EmptyReply["Return friendly message (skip OpenAI)"]
    CheckEmpty -->|"Yes"| CallAI["Call OpenAI JS SDK (Structured Output, no PII)"]
    CallAI --> ZodAI["Validate AI JSON with Zod"]
    ZodAI --> VerifyDB["Re-fetch IDs in DB; drop unknown, inactive, duplicates"]
    VerifyDB --> BudgetCap["Accumulate DB prices in order <= budget (max 3)"]
    BudgetCap --> Neutral{"Any item dropped?"}
    Neutral -->|"Yes"| ReplaceSummary["Replace summary with neutral DB-backed text"]
    Neutral -->|"No"| Return["Return verified list + budget used + total"]
    ReplaceSummary --> Return
```

- **No PII sent:** Only active catalogue fields (`id`, `name`, `description`, `category`, `price`) and the customer's prompt are sent to OpenAI.
- **No prices in AI prose:** Instructions ask OpenAI not to embed prices in summary/reason text so displayed numbers always match MongoDB.
- **Model choice:** Read from `OPENAI_MODEL` env var (pick a low-cost model supporting structured outputs).
- **Graceful errors:** Return `503` on OpenAI errors/timeouts; normal booking continues working unaffected.
- **No auto-booking:** Each result card links to `/book?serviceId=...`.

---

## 9. Deployment Architecture

| Component | Service | Key Configuration |
|---|---|---|
| Frontend | **Vercel** | Root directory: `frontend/touch`. Set `VITE_API_URL=/api`. `vercel.json` sends `/api/*` to Render before the SPA fallback serves `index.html`. |
| Backend | **Render** | Root directory: `backend`; build `npm ci`; start `npm start`. Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `FRONTEND_URL` (exact Vercel origin), `OPENAI_API_KEY`, and `OPENAI_MODEL`. Render supplies `PORT`. |
| Database | **MongoDB Atlas** | Network access configured for Render. Verify that the **partial unique index** on `Appointment.startAt` (`status: "booked"`) exists in the production database. |

**Cookie Note:** Since the browser calls `/api` on the Vercel origin, session cookies are same-origin: HTTP-only, Secure in production, and `SameSite=Lax`. `FRONTEND_URL` remains the exact browser origin used by CORS and CSRF origin checks.

See [`DEPLOYMENT.md`](DEPLOYMENT.md) for the exact provider setup, environment variable values, seed/admin steps, verification checklist, and current limitations. Never automatically deploy or provision paid resources without explicit user confirmation.
