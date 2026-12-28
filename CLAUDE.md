# CLAUDE.md — Persistent Project Instructions for Touch Care

This file defines persistent rules and context for **any AI assistant or developer** working in the **Touch Care** repository. Read this file together with `ARCHITECTURE.md`, `SECURITY.md`, `STYLE.md`, and `IMPLEMENTATION_PLAN.md` before making changes.

---

## 1. Project Summary

- **Application:** **Touch Care** — an online appointment booking website for a **single salon** with **one booking resource**.
- **Core Capabilities:**
  - Customers browse active services, register/log in, book fixed 30-minute slots, view/cancel personal upcoming appointments, and use an **AI Beauty Advisor** for up to 3 budget-safe service recommendations.
  - Admin views dashboard statistics, adds/edits/activates/deactivates services, generates/enables/disables slots, views all appointments, and marks appointments `completed` or `cancelled`.
- **Source of Truth:** `Touch Care Project Plan.pdf` (plus these five root Markdown docs).
- **Timezone:** `Asia/Kolkata` (IST, UTC+5:30 all year) for display, filtering, and slot creation. **Always store timestamps in UTC in MongoDB.**
- **Currency:** Whole Indian Rupees (`₹`), stored as positive integers.
- **Duration:** Every service takes a fixed **30 minutes**. Do not add variable duration fields unless requirements change.
- **Slot Booking Rule:** One appointment holds **one service** and **one 30-minute slot**. Three services = three separate bookings.
- **Out of Scope (do NOT build):** Online payments, email/SMS notifications, multiple salon branches, multiple employees, AI agents, vector databases, conversational memory, Redux, or advanced microservices/queue architectures.

---

## 2. Current Repository Layout

Keep frontend and backend cleanly separated:

- `frontend/touch/` — React `^19.3.1` + Vite `^8.4.5` + JavaScript (ESM, `"type": "module"`). ESLint `^10.17.0` configured.
- `backend/` — Node.js + npm (`express` `^5.3.0`, `mongoose` `^9.13.7`, `cors` `^2.8.6`, `dotenv` `^18.0.10`). CommonJS currently (no `"type": "module"` in `backend/package.json`).
- Root documentation: `CLAUDE.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `SECURITY.md`, `STYLE.md`, `Touch Care Project Plan.pdf`, and `.gitignore`.

Do **not** move or rename `frontend/touch/` or `backend/` without asking first.

---

## 3. Mandatory Technology & Language Rules

- **JavaScript only.** No TypeScript (`.ts` / `.tsx`) anywhere in the project.
- **No Next.js.** Keep React + Vite for the frontend and Node.js + Express for the backend.
- **No Redux or unnecessary libraries.** Use `useState` plus a single lightweight `AuthContext` on the frontend.
- **Approved Frontend Stack:** React, Vite, JavaScript, Tailwind CSS v4 (`@tailwindcss/vite`), React Router, Axios, Lucide React.
- **Approved Backend Stack:** Node.js, Express 5, Mongoose 9, MongoDB, JWT (`jsonwebtoken`), `bcryptjs`, `zod`, official `openai` JavaScript SDK, `cors`, `dotenv`, and `express-rate-limit` (small addition to protect login and AI endpoints).
- Note on installed major versions: `backend/` already has **Express 5** and **Mongoose 9**; `frontend/touch/` already has **React 19** and **Vite 8**. Do **not** downgrade these packages unnecessarily—write code compatible with their installed APIs.

---

## 4. Non-Negotiable Engineering Rules

1. **Keep frontend and backend strictly separate.** Never import backend code into the frontend or bundle server packages/secrets in `frontend/touch/`.
2. **Never allow public registration as an admin.** `POST /api/auth/register` must always assign `role: "customer"` and strip/ignore any `role` field sent in the request body. Create the first admin only via a one-off seed script.
3. **Prevent duplicate bookings at the database level.**
   - Create a **partial unique index** on `Appointment.startAt` applying only where `status` is `"booked"`.
   - Catch MongoDB duplicate key errors (`11000`) and return HTTP `409 Conflict`.
   - Do **not** store an `isBooked` boolean flag on `Slot` (two sources of truth can drift apart). Derive availability from active `Appointment` records where `status: "booked"`.
4. **Preserve historical snapshots.** Copy `serviceName` and `servicePrice` onto every `Appointment` at booking time. Services are deactivated (`isActive: false`), never hard-deleted.
5. **All OpenAI API requests must originate from the Express backend.** Never call OpenAI from the React frontend.
6. **Validate AI-generated structured responses before using them.**
   - Validate shape with Zod.
   - Re-verify every `serviceId` against active MongoDB `Service` documents (drop unknown, inactive, or duplicate IDs).
   - Never trust AI-supplied prices or names—always use DB values.
   - Enforce `combinedPrice <= budget` and a hard maximum of **3** services.
   - If any item is dropped during validation, replace the AI summary with a neutral backend summary.
   - Never let AI automatically create a booking.
7. **Secrets & Environment Variables:**
   - Never expose API keys, database credentials, JWT secrets, or admin passwords in code, comments, logs, frontend bundles, or Git.
   - Use `.env` files (gitignored) and `.env.example` templates (committed).
   - Whenever a new secret or external credential is required, add the variable name with an **empty value** in the relevant `.env.example` file so the user can generate and paste the actual credential manually.
   - **Never ask the user to paste secrets into the AI conversation.**
   - **Never read, print, log, or modify actual secret values unnecessarily.**
8. **Keep code readable and beginner-friendly.** Use clear filenames, small single-purpose functions, descriptive variable names, and short helpful comments explaining *why* (not obvious *what*). Avoid clever abstractions or premature optimization.
9. **Respect scope.** Do not modify unrelated functionality, files, or formatting outside the task at hand.
10. **Ask before destructive operations.** Always ask for confirmation before deleting files, dropping databases/collections, resetting Git history, removing packages, or overwriting user work.
11. **Verify before declaring done.** Run the relevant checks (build, lint, syntax check, and targeted manual/API checks) before reporting any feature or phase as complete.
12. **Track progress.** Update `IMPLEMENTATION_PLAN.md` after completing each phase.
13. **No automatic deploys or paid resources.** Do not run cloud deployments (Vercel/Render/Atlas) or provision paid resources without explicit user instruction.

---

## 5. Conventions Quick Reference

- **API prefix:** All backend endpoints start with `/api`.
- **Error shape:** Always return JSON `{ "message": "...", "errors": [] }` with appropriate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `429`, `503`).
- **Time handling:** Store UTC `Date` objects; explicitly parse salon dates/times as `+05:30`; format display strings explicitly with `timeZone: "Asia/Kolkata"`.
- **Customer isolation:** Every customer read/cancel endpoint filters by `customerId: req.user.id`. Returning `404` for someone else's appointment avoids leaking IDs.
- **Role protection:** React `ProtectedRoute` / `AdminRoute` are for UX only. Backend middleware (`requireAuth`, `requireAdmin`) enforces access on every protected endpoint.
- **Styling:** Follow `STYLE.md` strictly so every page uses the exact same palette, typography, spacing, and component patterns.
