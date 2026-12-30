<div align="center">

# ✨ Touch Care

### Salon Appointment Booking & AI Beauty Advisor

A web-based salon appointment platform designed to help customers explore services, find available time slots, book and manage appointments, while giving administrators a single-salon operations dashboard.

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Frontend](https://img.shields.io/badge/frontend-React%2019-61DAFB?logo=react&logoColor=white)
![Build Tool](https://img.shields.io/badge/build-Vite%208-646CFF?logo=vite&logoColor=white)
![Backend](https://img.shields.io/badge/backend-Express%205-000000?logo=express&logoColor=white)
![Database](https://img.shields.io/badge/database-MongoDB-47A248?logo=mongodb&logoColor=white)

</div>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Project Goals](#-project-goals)
- [Features](#-features)
- [User Roles](#-user-roles)
- [Application Flow](#-application-flow)
- [System Architecture](#-system-architecture)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Environment Configuration](#-environment-configuration)
- [Local Development](#-local-development)
- [API Overview](#-api-overview)
- [Booking and Time Rules](#-booking-and-time-rules)
- [Security](#-security)
- [Development Roadmap](#-development-roadmap)
- [Quality and Acceptance Checklist](#-quality-and-acceptance-checklist)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌸 Overview

**Touch Care** is a salon appointment management application. It is planned around two main experiences:

1. **Customer experience** — browse active salon services, check available slots, book appointments, and manage bookings.
2. **Administrator experience** — manage services and appointment slots, review appointments, update appointment statuses, and monitor dashboard statistics.

An optional **AI Beauty Advisor** will recommend suitable services from the salon's real service catalogue. Recommendations are checked against the database and a customer's budget. The advisor will never create an appointment automatically.

> **Project status:** The implementation plan records the documentation and environment templates as complete. It also marks the Phase 5 admin dashboard tasks as complete, while its current-status note says feature implementation has not started. Treat the phase tracker as a working record and verify the repository before assuming any feature is live. Deployment is prepared but not completed.

---

## 🎯 Project Goals

- Provide a simple, responsive appointment-booking experience.
- Keep customer and administrator permissions separate.
- Prevent two customers from booking the same time.
- Handle Indian Standard Time (IST) consistently, regardless of device timezone.
- Preserve the service name and price attached to historical appointments.
- Give administrators control over services, slots, and appointment operations.
- Offer budget-aware AI recommendations based only on active database services.
- Keep secrets and privileged operations on the backend.

---

## 🚀 Features

### 👤 Customer

| Feature | Description |
|---|---|
| Account registration | Create a customer account. Public registration cannot assign the admin role. |
| Login | Authenticate and receive a session token. |
| Browse services | View active salon services and their descriptions and prices. |
| Find slots | View enabled, unbooked, future appointment slots. |
| Book appointment | Select a service and available slot. |
| My appointments | View appointments belonging to the signed-in customer. |
| Cancel appointment | Cancel an eligible future booking. |
| AI Beauty Advisor | Receive up to three verified service recommendations within the supplied budget. |

### 🛠️ Administrator

| Feature | Description |
|---|---|
| Dashboard | View operational statistics and appointment information. |
| Service management | Add, edit, activate, and deactivate services. |
| Slot management | Generate slots and enable or disable eligible slots. |
| Appointment management | View appointments, filter records, and manage allowed status transitions. |
| Availability | Review slot availability and booking status. |

### 🤖 AI Beauty Advisor

The advisor is designed to:

- Accept a customer prompt and an optional budget.
- Load active services from MongoDB.
- Avoid calling OpenAI when no service fits the supplied budget.
- Send an anonymous prompt and a limited service catalogue to the AI provider.
- Validate the structured AI response.
- Verify every recommended service ID against the database.
- Return no more than **three** active services.
- Calculate totals using database prices and keep the total within budget.
- Provide a booking link for a selected service.

**The AI advisor does not book appointments automatically.**

---

## 👥 User Roles

```mermaid
flowchart TD
    A[Touch Care] --> B{User role}
    B -->|Customer| C[Customer Portal]
    B -->|Admin| D[Admin Dashboard]

    C --> E[Browse Services]
    C --> F[Find Available Slots]
    C --> G[Book Appointment]
    C --> H[My Appointments]
    C --> I[AI Beauty Advisor]

    D --> J[Manage Services]
    D --> K[Manage Slots]
    D --> L[Manage Appointments]
    D --> M[View Dashboard Statistics]
```

- **Customer:** can use customer-facing features and access only their own appointments.
- **Admin:** can access protected administration operations.
- **Backend authorization is authoritative.** Hiding a button or page in the frontend is not a security boundary.

---

## 🔄 Application Flow

### Customer booking journey

```mermaid
flowchart TD
    A([Start]) --> B[Register or Login]
    B --> C[Browse Active Services]
    C --> D[Select a Service]
    D --> E[Choose Date]
    E --> F[View Available Slots]
    F --> G[Select a Slot]
    G --> H[Submit Booking]
    H --> I{Slot still available?}
    I -->|Yes| J[Create Appointment]
    I -->|No| K[Show Conflict and Refresh Slots]
    J --> L[View Appointment]
    L --> M[Cancel if Eligible]
    M --> N([End])
    K --> F
```

### Admin journey

```mermaid
flowchart TD
    A([Admin Login]) --> B[Admin Dashboard]
    B --> C[Manage Services]
    B --> D[Generate and Manage Slots]
    B --> E[Review Appointments]
    B --> F[View Statistics]
    C --> G[Changes Reflected in Customer Catalogue]
    D --> H[Availability Updated]
    E --> I[Allowed Status Transition]
```

---

## 🏗️ System Architecture

The application uses a React frontend and an Express API connected to MongoDB through Mongoose.

```mermaid
flowchart TB
    subgraph Client["Frontend — React 19 + Vite 8"]
        UI[Customer and Admin UI]
        Router[React Router]
        Axios[Axios API Client]
        UI --> Router
        UI --> Axios
    end

    subgraph Server["Backend — Node.js + Express 5"]
        API[REST API]
        Auth[Authentication and Role Guards]
        Validation[Zod Validation]
        Controllers[Route Controllers]
        Logic[Business Logic]
        API --> Auth
        Auth --> Validation
        Validation --> Controllers
        Controllers --> Logic
    end

    DB[(MongoDB)]
    AI[OpenAI API]

    Axios -->|HTTP / JSON| API
    Logic -->|Mongoose| DB
    Logic -->|Validated advisor request| AI
```

### Main backend domains

- **Authentication:** registration, login, current-user lookup, authentication middleware, and admin authorization.
- **Services:** public active-service catalogue and admin service management.
- **Slots:** slot generation, availability, and enable/disable operations.
- **Appointments:** booking, customer appointment history, cancellation, and admin operations.
- **AI Advisor:** backend-only OpenAI integration with database and budget verification.

---

## 🧰 Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 19 | Component-based user interface |
| Frontend tooling | Vite 8 | Development server and production build |
| Routing | React Router DOM | Client-side page navigation |
| Styling | Tailwind CSS v4 | Utility-first styling and design tokens |
| Icons | Lucide React | Interface icons |
| HTTP client | Axios | Frontend-to-backend API communication |
| Backend | Node.js + Express 5 | REST API |
| Database | MongoDB | Application data storage |
| ODM | Mongoose 9 | MongoDB models and queries |
| Validation | Zod | Request and AI-output validation |
| Password security | bcryptjs | Password hashing |
| Authentication | JSON Web Token | Signed authentication tokens |
| Rate limiting | express-rate-limit | Limits sensitive API requests |
| AI integration | OpenAI API | Beauty-service recommendations |
| Deployment target | Vercel + Render | Frontend and backend hosting |
| Database hosting target | MongoDB Atlas | Hosted MongoDB database |

---

## 📁 Project Structure

The implementation plan confirms the following workspace locations and selected files. This is a **planned/known structure**, not a claim that every listed file has already been implemented.

```text
touch-care/
│
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js
│   │   ├── config/
│   │   │   ├── env.js
│   │   │   ├── db.js
│   │   │   └── openai.js
│   │   ├── utils/
│   │   │   ├── time.js
│   │   │   └── seedAdmin.js
│   │   └── ...
│   ├── .env.example
│   └── ...
│
├── frontend/
│   └── touch/
│       ├── src/
│       │   ├── api/
│       │   │   └── client.js
│       │   ├── utils/
│       │   │   └── format.js
│       │   └── ...
│       ├── vite.config.js
│       ├── index.css
│       ├── .env.example
│       └── ...
│
├── .gitignore
├── ARCHITECTURE.md
├── CLAUDE.md
├── IMPLEMENTATION_PLAN.md
├── SECURITY.md
└── STYLE.md
```

### Important planned models

| Model | Main responsibility |
|---|---|
| `User` | Customer/admin identity, email, password hash, and role |
| `Service` | Salon service name, description, category, price, and active state |
| `Slot` | Appointment start time in UTC and enabled state |
| `Appointment` | Customer, slot, service snapshot, appointment time, status, and cancellation source |

---

## 🔐 Environment Configuration

Create local environment files from the examples. **Never commit real secrets or paste credentials into public repositories.**

### Backend — `backend/.env`

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/touch-care

JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Your Admin Name
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_secure_password

OPENAI_API_KEY=replace_with_your_openai_api_key
OPENAI_MODEL=replace_with_supported_model
```

### Frontend — `frontend/touch/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

> These are example values for local configuration. Use the variable names required by the backend configuration. Keep the OpenAI key, JWT secret, database credentials, and admin password on the server only. Never put private credentials in `VITE_*` variables.

---

## 💻 Local Development

### 1. Prerequisites

Install the following before starting:

- Node.js and npm
- MongoDB locally or a MongoDB Atlas database
- Git

### 2. Clone the repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd touch-care
```

### 3. Configure environment files

```bash
cp backend/.env.example backend/.env
cp frontend/touch/.env.example frontend/touch/.env
```

Edit the new `.env` files with your local configuration. Do not share their contents.

### 4. Install dependencies

```bash
# Backend
cd backend
npm install
```

```bash
# Frontend
cd ../frontend/touch
npm install
```

Install the packages specified in the implementation plan if they are not already present:

**Backend**
```bash
npm install bcryptjs jsonwebtoken zod openai express-rate-limit
```

**Frontend**
```bash
npm install tailwindcss @tailwindcss/vite react-router-dom axios lucide-react
```

### 5. Start the applications

Use the development scripts defined in each package's `package.json`:

```bash
# In the backend directory
npm run dev
```

```bash
# In frontend/touch
npm run dev
```

The planned local URLs are:

- Frontend: `http://localhost:5173`
- Backend health endpoint: `http://localhost:5000/api/health`

The actual scripts and port configuration should be checked in the repository's `package.json` and environment configuration.

---

## 🔌 API Overview

The following routes are specified by the implementation plan. Their availability depends on implementation progress.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register customer |
| `POST` | `/api/auth/login` | Public | Login |
| `GET` | `/api/auth/me` | Authenticated | Current user |
| `GET` | `/api/services` | Public | List active services |
| `GET` | `/api/admin/services` | Admin | List admin services |
| `POST` | `/api/admin/services` | Admin | Create service |
| `PATCH` | `/api/admin/services/:id` | Admin | Edit or change service active state |
| `GET` | `/api/slots?date=YYYY-MM-DD` | Public | List available slots |
| `GET` | `/api/admin/slots?date=YYYY-MM-DD` | Admin | List admin slot information |
| `POST` | `/api/admin/slots/generate` | Admin | Generate slots idempotently |
| `PATCH` | `/api/admin/slots/:id` | Admin | Enable or disable a slot |
| `POST` | `/api/appointments` | Authenticated | Book an appointment |
| `GET` | `/api/appointments/mine` | Authenticated | List own appointments |
| `PATCH` | `/api/appointments/:id/cancel` | Authenticated | Cancel own eligible appointment |
| `POST` | `/api/advisor/recommend` | Planned | Get verified AI recommendations |

### Typical booking request

The booking endpoint is designed to accept only the service and slot identifiers:

```json
{
  "serviceId": "SERVICE_ID",
  "slotId": "SLOT_ID"
}
```

The backend must load the service and slot from MongoDB and calculate/copy appointment details itself. The client must not be trusted to supply the service price or appointment time.

---

## 🕒 Booking and Time Rules

Touch Care uses **Asia/Kolkata (IST)** for customer-facing appointment times and UTC for stored timestamps.

- Parse IST dates and times explicitly.
- Store slot start times as UTC.
- Display times in `Asia/Kolkata`, regardless of the visitor's device timezone.
- Slots align to `:00` or `:30` minutes in IST.
- Slot generation must be idempotent: generating the same range again must not create duplicates.
- A booked slot must not be disabled.
- The slot model must not use an `isBooked` flag; booking status is derived from appointments.

### Double-booking protection

A partial unique index on `Appointment.startAt`, filtered to appointments whose status is `booked`, is planned as the database-level protection against concurrent bookings.

```mermaid
sequenceDiagram
    participant Customer
    participant API
    participant MongoDB

    Customer->>API: Request appointment
    API->>MongoDB: Verify active service and enabled future slot
    API->>MongoDB: Insert booked appointment
    MongoDB-->>API: Insert succeeds or unique-index conflict
    alt Booking succeeds
        API-->>Customer: 201 Created
    else Slot already booked
        API-->>Customer: 409 Conflict
    end
```

The intended concurrent-request result for the same slot is one successful `201` response and one `409 Conflict`.

---

## 🛡️ Security

Security requirements in the implementation plan include:

- Hash passwords with `bcryptjs`; never store plain-text passwords.
- Use JWT authentication with a minimal payload containing `userId` and `role`.
- Force public registrations to the `customer` role, even if a client submits `role: "admin"`.
- Protect admin endpoints with backend `requireAuth` and `requireAdmin` middleware.
- Validate incoming requests with Zod.
- Apply rate limiting to authentication and AI endpoints.
- Configure CORS using a strict allowlist from `CLIENT_URL`.
- Return generic authentication errors for invalid login credentials.
- Scope customer appointment reads and cancellations to the authenticated user's ID.
- Use database-derived service prices and appointment times.
- Keep API keys and secrets in backend environment variables.
- Do not hard-delete services; deactivate them instead to preserve historical references.
- Never allow AI output to create arbitrary services, prices, or bookings.

See [`SECURITY.md`](SECURITY.md) for the project's security notes.

---

## 🗺️ Development Roadmap

The phases below follow `IMPLEMENTATION_PLAN.md` and should be completed and verified in order.

```mermaid
flowchart TD
    P0["Phase 0 · Setup"] --> P1["Phase 1 · Authentication"]
    P1 --> P2["Phase 2 · Services"]
    P2 --> P3["Phase 3 · Slots"]
    P3 --> P4["Phase 4 · Booking"]
    P4 --> P5["Phase 5 · Admin Tools"]
    P5 --> P6["Phase 6 · AI Advisor"]
    P6 --> P7["Phase 7 · Polish & QA"]
    P7 --> P8["Phase 8 · Deployment"]
```

| Phase | Scope | Status in implementation plan |
|---|---|---|
| 0 | Setup, packages, Tailwind, API health | Not Started |
| 1 | Authentication and role guards | Not Started |
| 2 | Service management | Not Started |
| 3 | Slots and timezone helpers | Not Started |
| 4 | Booking and cancellation | Not Started |
| 5 | Admin tools and dashboard | Items checked as complete |
| 6 | AI Beauty Advisor | Not Started |
| 7 | Polish, responsive QA, accessibility | Not Started |
| 8 | Deployment | Prepared, not deployed |

For detailed tasks and phase completion criteria, see [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md).

---

## ✅ Quality and Acceptance Checklist

Before release, verify the following:

- [ ] Public registration cannot create an admin account.
- [ ] Duplicate email registration returns `409`.
- [ ] Customers cannot access admin operations.
- [ ] Customers cannot view or cancel another customer's appointment.
- [ ] Only active services and eligible future slots are offered.
- [ ] Concurrent booking attempts for one slot return one `201` and one `409`.
- [ ] Cancelling an eligible future booking makes the slot available again.
- [ ] Historical appointment service names and prices remain unchanged after service edits.
- [ ] Appointment times display correctly in IST on devices using other timezones.
- [ ] Re-generating the same slot range creates no duplicates.
- [ ] Booked slots cannot be disabled.
- [ ] Future appointments cannot be marked completed.
- [ ] AI recommendations contain only active database services.
- [ ] AI recommendations contain at most three services and never exceed the supplied budget.
- [ ] A budget below the cheapest service does not trigger an OpenAI call.
- [ ] The AI advisor never creates an appointment automatically.
- [ ] No OpenAI key or other server secret appears in the frontend bundle or Git history.
- [ ] Customer and admin journeys work on mobile and desktop.

---

## ☁️ Deployment

The planned deployment targets are:

| Component | Platform | Configuration |
|---|---|---|
| Frontend | Vercel | Root directory: `frontend/touch` |
| Backend | Render | Root directory: `backend` |
| Database | MongoDB Atlas | Confirm required indexes in production |

### Deployment checklist

1. Deploy the backend to Render with its required environment variables.
2. Confirm the partial unique appointment index exists in the production database.
3. Configure the frontend SPA rewrite for React Router.
4. Deploy `frontend/touch` to Vercel.
5. Set `VITE_API_URL` to the deployed backend's `/api` URL.
6. Run the full release acceptance checklist against the live application.

> Deployment and paid-resource creation must be performed only with explicit project-owner approval. The implementation plan records deployment as prepared, not deployed.

---

## 🤝 Contributing

Contributions should follow the project's implementation sequence and existing documentation.

1. Check `IMPLEMENTATION_PLAN.md` before starting work.
2. Complete and verify the current phase before moving to the next.
3. Follow `ARCHITECTURE.md` for architectural decisions.
4. Follow `STYLE.md` for visual consistency.
5. Follow `SECURITY.md` for security requirements.
6. Do not commit `.env` files, credentials, build output, or `node_modules`.
7. Test the affected customer and admin flows before submitting changes.

---

## 📄 License

No license is specified in the supplied implementation plan. Add a `LICENSE` file and update this section before distributing the project publicly.

---

<div align="center">

**Touch Care** · Making salon appointments simpler.

<sub>Built with React, Express, MongoDB, and a planned AI-powered service advisor.</sub>

</div>
