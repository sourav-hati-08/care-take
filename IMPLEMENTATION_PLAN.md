# IMPLEMENTATION_PLAN.md — Touch Care Phased Build Plan

This is the live progress tracker for **Touch Care**. Follow the phases strictly in order—**finish and verify each phase before starting the next**. Update statuses and check off items as each phase is completed.

> **Current Status:** Documentation and environment templates are complete. Application feature implementation has **not** started yet.

---

## Pre-Implementation Documentation Setup
- [x] Inspect existing workspace (`frontend/touch/` React 19 + Vite 8, `backend/` Express 5 + Mongoose 9)
- [x] Review `Touch Care Project Plan.pdf`
- [x] Create root `.gitignore` (excludes `node_modules`, build output, actual `.env*` files; allows `.env.example`)
- [x] Create `backend/.env.example` and `frontend/touch/.env.example` (empty placeholders for secrets/credentials)
- [x] Create `CLAUDE.md`
- [x] Create `ARCHITECTURE.md`
- [x] Create `SECURITY.md`
- [x] Create `STYLE.md`
- [x] Create `IMPLEMENTATION_PLAN.md`

---

## Phase Overview

| Phase | Scope | Status |
|---|---|---|
| **0. Setup** | Packages, Tailwind v4 tokens, Express + MongoDB wiring, `/api/health` | `Not Started` |
| **1. Authentication** | `User` model, register/login/`me`, rate limits, role guards, admin seed, auth UI | `Not Started` |
| **2. Services** | `Service` model, public list, admin add/edit/activate/deactivate, UI | `Not Started` |
| **3. Slots** | `Slot` model, `Asia/Kolkata` ↔ UTC helpers, generate/enable/disable, UI | `Not Started` |
| **4. Booking** | `Appointment` model, partial unique index, atomic book, view, cancel, UI | `Not Started` |
| **5. Admin Tools** | All appointments, filters, status transitions, dashboard stats, admin UI | `Not Started` |
| **6. AI Advisor** | OpenAI backend endpoint, Zod + DB + budget validation, advisor page | `Not Started` |
| **7. Polish** | Responsive layout check, loading/empty/error states, accessibility review | `Not Started` |
| **8. Deployment** | Vercel (`frontend/touch`), Render (`backend`), Atlas index check, live QA | `Prepared (not deployed)` |

---

## Phase 0 — Setup
**Goal:** Both apps run locally and `GET /api/health` responds cleanly.
- [ ] Install backend packages: `bcryptjs`, `jsonwebtoken`, `zod`, `openai`, `express-rate-limit`
- [ ] Install frontend packages: `tailwindcss`, `@tailwindcss/vite`, `react-router-dom`, `axios`, `lucide-react`
- [ ] User creates local `backend/.env` and `frontend/touch/.env` from `.env.example` (manually—never paste secrets into AI chat)
- [ ] Configure Tailwind CSS v4 plugin in `frontend/touch/vite.config.js` and add `STYLE.md` theme tokens in `frontend/touch/src/index.css` (light mode only)
- [ ] Set up Express app (`backend/src/app.js`, `backend/src/server.js`, `config/env.js`, `config/db.js`, centralized `errorHandler.js` returning `{ message, errors }`)
- [ ] Configure strict CORS allowlist from `CLIENT_URL`
- [ ] Add `GET /api/health`
- [ ] Add single Axios instance in `frontend/touch/src/api/client.js`
- [ ] **Done when:** Both servers start without errors, `GET /api/health` returns `200`, frontend lint & build pass.

---

## Phase 1 — Authentication & Role Guards
**Goal:** Customers and admin can log in safely and access is restricted on both backend and frontend.
- [ ] Create `User` model (`name`, `email` unique lowercase, `passwordHash`, `role` default `"customer"`)
- [ ] Add Zod validators for register and login
- [ ] Implement `POST /api/auth/register` (always sets `role: "customer"`, strips any `role` sent, bcrypt hashes password)
- [ ] Implement `POST /api/auth/login` (generic `401` on invalid credentials, minimal JWT payload `{ userId, role }`)
- [ ] Implement `GET /api/auth/me`
- [ ] Add `requireAuth` and `requireAdmin` middleware + auth rate limiter (`express-rate-limit`)
- [ ] Create one-off `backend/src/utils/seedAdmin.js` reading `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` from `.env` (no hardcoded credentials)
- [ ] Build frontend `AuthContext`, `ProtectedRoute`, `AdminRoute`, `LoginPage`, `RegisterPage`, and `Navbar`
- [ ] Handle `401` expired session in Axios interceptor (clear token, reset state, redirect to `/login`)
- [ ] **Done when:** Registering with `role: "admin"` still creates a `customer`; duplicate email returns `409`; admin routes return `401`/`403` appropriately; both roles log in and refresh cleanly.

---

## Phase 2 — Services
**Goal:** Admin manages salon services; public visitors browse active services only.
- [ ] Create `Service` model (`name` unique, `description`, `category`, `price` whole rupees `> 0`, `isActive` default `true`; no duration field)
- [ ] Add Zod validators for create/update service
- [ ] Implement `GET /api/services` (active only)
- [ ] Implement `GET /api/admin/services`, `POST /api/admin/services`, `PATCH /api/admin/services/:id` (edit, activate, deactivate — never hard delete)
- [ ] Build `ServiceCard`, `HomePage` (with featured services), `ServicesPage`, and `AdminServicesPage`
- [ ] **Done when:** Admin additions, edits, and deactivations immediately reflect on `/services`.

---

## Phase 3 — Slots & Timezone Helpers
**Goal:** Correct `Asia/Kolkata` ↔ UTC handling and admin slot generation without duplicates.
- [ ] Create `backend/src/utils/time.js` for explicit `+05:30` parsing and IST calendar-day UTC range calculation
- [ ] Create `frontend/touch/src/utils/format.js` formatting dates/times with `timeZone: "Asia/Kolkata"` and INR currency formatter
- [ ] Create `Slot` model (`startAt` unique UTC aligned to `:00` or `:30` IST, `isEnabled` default `true`; **no `isBooked` flag**)
- [ ] Implement `GET /api/slots?date=YYYY-MM-DD` (enabled, unbooked, future slots only)
- [ ] Implement `GET /api/admin/slots?date=YYYY-MM-DD` (all slots with computed booking status)
- [ ] Implement `POST /api/admin/slots/generate` (idempotent; skips existing slots)
- [ ] Implement `PATCH /api/admin/slots/:id` (enable/disable; reject disabling a booked slot)
- [ ] Build `SlotButton` and `AdminSlotsPage`
- [ ] **Done when:** `10:00 AM IST` stores as `04:30:00.000Z` in MongoDB, displays as `10:00 AM IST` regardless of device timezone, and regenerating the same date creates zero duplicates.

---

## Phase 4 — Core Booking & Cancellation
**Goal:** Database-enforced double-booking prevention and snapshot preservation.
- [ ] Create `Appointment` model (`customerId`, `slotId`, `serviceId`, `serviceName`, `servicePrice`, `startAt`, `endAt`, `status`, `cancelledBy`)
- [ ] Add **partial unique index** on `Appointment.startAt` filtered to `{ status: "booked" }`
- [ ] Implement `POST /api/appointments` (accepts only `serviceId` and `slotId`; verifies active service, enabled future slot; copies `serviceName`/`servicePrice`/`startAt`/`endAt` from DB; catches error `11000` → `409 Conflict`)
- [ ] Implement `GET /api/appointments/mine` (scoped to `req.user.id`)
- [ ] Implement `PATCH /api/appointments/:id/cancel` (scoped to `req.user.id`, returns `404` for other users' bookings, future `booked` only, sets `cancelledBy: "customer"`)
- [ ] Build `BookAppointmentPage` (supports `?serviceId=...` and login return flow), `MyAppointmentsPage`, `StatusBadge`, and `ConfirmDialog`
- [ ] **Done when:** Two simultaneous bookings for the same slot return exactly one `201` and one `409`; cancelling a future booking frees the slot; editing a service's name/price leaves past appointments unchanged.

---

## Phase 5 — Admin Tools & Dashboard
**Goal:** Full single-salon operations console for the admin.
- [x] Confirm existing admin endpoints for appointments, status updates, statistics, service management, and slot availability
- [x] Build responsive admin dashboard sections for stats, appointments, services, and slot availability
- [x] Connect the UI to the existing `/api/admin/*` response formats with loading, error, success, and empty states
- [x] Redirect admins to `/admin` after login and route customers to their customer destination
- [x] **Done when:** Admin dashboard reads backend stats, prevents early completion in the UI, and hides slot disable actions for booked slots; backend remains the authorization source.

---

## Phase 6 — AI Beauty Advisor
**Goal:** Grounded, budget-safe, backend-only OpenAI recommendations with zero auto-booking.
- [ ] Create `backend/src/config/openai.js` reading `OPENAI_API_KEY` and `OPENAI_MODEL` from `.env`
- [ ] Add Zod validator for request (`prompt` 10–500 chars, optional numeric `budget`) and for OpenAI structured JSON output
- [ ] Add AI rate limiter (`express-rate-limit`)
- [ ] Implement `POST /api/advisor/recommend`:
  - [ ] Load active services; pre-filter if budget field given; short-circuit without OpenAI call if none fit
  - [ ] Send only anonymous prompt + catalogue (`id`, `name`, `description`, `category`, `price`)
  - [ ] Validate structured response with Zod
  - [ ] Re-verify IDs against MongoDB, drop unknown/inactive/duplicate IDs
  - [ ] Accumulate DB prices in AI order while total `<= budget` (max 3)
  - [ ] Replace summary with neutral backend message if any item was dropped
  - [ ] Handle missing budget, nothing affordable, and OpenAI errors/timeouts (`503`)
- [ ] Build `AdvisorPage` showing budget used, verified services, reasons, prices, total, and **Book this** button linking to `/book?serviceId=...`
- [ ] **Done when:** Results never exceed 3 items, never exceed budget, only show active DB services, prompt injections cannot invent services/prices, and no appointment is auto-created.

---

## Phase 7 — Polish & QA
**Goal:** Consistent styling (`STYLE.md`) and smooth experience on mobile and desktop.
- [ ] Audit every page for consistent colors, typography, spacing, and button/input styling per `STYLE.md`
- [ ] Verify loading, empty, and error states on all data-fetching pages
- [ ] Test key flows at `375px` mobile and `1280px` desktop viewports (no horizontal overflow)
- [ ] Run `npm run lint` and `npm run build` in `frontend/touch/`
- [ ] Confirm zero secrets exist in frontend bundle or Git status
- [ ] **Done when:** All visual, responsive, and security checks pass locally.

---

## Phase 8 — Deployment (Manual / User-Approved Only)
**Do NOT auto-deploy or create paid resources without explicit user instruction.**
- [ ] Deploy `backend/` to Render with `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `OPENAI_API_KEY`, `OPENAI_MODEL`
- [ ] Confirm the partial unique index on `Appointment.startAt` (`status: "booked"`) exists in MongoDB Atlas production
- [ ] Add `frontend/touch/vercel.json` SPA rewrite for React Router routes
- [ ] Deploy `frontend/touch/` to Vercel with `VITE_API_URL` pointing to Render `/api`
- [ ] Run the full acceptance checklist from `Touch Care Project Plan.pdf` on the live site

---

## Release Acceptance Checklist
- [ ] Registering with `role: "admin"` still creates a `customer`
- [ ] Duplicate email is rejected (`409`)
- [ ] Customer calling any admin endpoint gets `403`
- [ ] Customer cannot view or cancel another person's appointment (`404`)
- [ ] Only active services and free, enabled, future slots are offered
- [ ] Two simultaneous requests for one slot produce one `201` and one `409`
- [ ] Cancelled future slot can be booked again
- [ ] Editing a service's name or price leaves historical appointments unchanged
- [ ] Times display in `Asia/Kolkata` regardless of device timezone
- [ ] Admin can add, edit, activate, and deactivate services
- [ ] Generating the same slot range twice creates no duplicates
- [ ] Future appointment cannot be marked `completed`
- [ ] Booked slot cannot be disabled
- [ ] AI advisor returns 0–3 real, active services with combined DB price `<= budget`
- [ ] Budget below cheapest service returns a clear message without calling OpenAI
- [ ] No appointment is created automatically by the AI advisor
- [ ] OpenAI API key never appears in the frontend bundle or Git history
- [ ] Full customer and admin journeys work on desktop and mobile
