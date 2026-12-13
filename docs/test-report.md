# Test & Coverage Report

Generated from the final verified codebase (`backend` + `frontend`) and live end-to-end Chrome verification.

---

## Summary

| Suite | Runner | Test Files | Tests Passed | Statement / Line Coverage | Branch Coverage | Function Coverage |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Backend API & Domain** | Vitest (`v2.1.9`) + Supertest | 8 | 33 / 33 | **94.70%** | 83.59% | 98.71% |
| **Frontend React SPA** | Vitest (`v2.1.9`) + Testing Library | 7 | 13 / 13 | **70.57%** | 71.49% | 54.73% |
| **Live Browser E2E** | Headless Chrome + Express + SQLite | 1 | 7 Screens Verified | — | — | — |

---

## Backend Test Suite (`npm --prefix backend run test:coverage`)

All tests run against isolated disk-persisted SQLite files (not `:memory:`) created per test suite and cleaned up in `afterEach`.

### Passed Test Files (8 / 8, 33 / 33 tests)

- `tests/unit/authService.test.ts` — 4 tests passed (registration, bcrypt password hashing, JWT claims, case-insensitive duplicate email conflict, login & invalid credential rejection)
- `tests/unit/eventService.test.ts` — 6 tests passed (normalized unique `eventCode`, duplicate rejection, chronological upcoming filter excluding past events, multi-criteria search & range validation, update collision detection, delete & `NotFoundError`)
- `tests/unit/bookingService.test.ts` — 6 tests passed (atomic booking & seat decrement, price snapshot isolation from future price edits, ticket whole-number & capacity guards, past-event rejection, admin seat addition, owner-only single-use pre-start cancellation)
- `tests/unit/seed.test.ts` — 1 test passed (idempotent admin, demo user, and 8 upcoming events seeding)
- `tests/integration/auth.api.test.ts` — 4 tests passed (`POST /api/auth/register` privilege-escalation guard, input validation & 409 conflict, `POST /api/auth/login`, `GET /api/auth/me` bearer JWT protection)
- `tests/integration/events.api.test.ts` — 6 tests passed (401 unauthenticated protection across `/api/events*`, 403 admin-only enforcement on `POST`/`PUT`/`DELETE`, unique `eventCode` & past event filtering, `/api/events/search` filters, update & delete including cascade cleanup on booked events, custom categories & malformed JSON `400` handling)
- `tests/integration/bookings.api.test.ts` — 5 tests passed (401 protection, `POST /api/events/:id/book` totalPrice & seat decrement, 400/409 validation & past event guards, `POST /api/events/:id/add-seats` admin-only check, `GET /api/bookings/me` isolation & `POST /api/bookings/:id/cancel` ownership + double-cancel rejection)
- `tests/integration/cors.api.test.ts` — 1 test passed (multi-origin comma-separated `CORS_ORIGIN` normalization and trailing-slash stripping)

### Backend V8 Coverage Breakdown

```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   94.70 |    83.59 |   98.71 |   94.70 |
 src/app.ts        |   97.87 |    88.88 |     100 |   97.87 | 75
 src/controllers/* |     100 |     91.3 |     100 |     100 |
 src/db/*          |     100 |      100 |     100 |     100 |
 src/domain/*      |     100 |      100 |     100 |     100 |
 src/middleware/*  |   73.23 |    69.23 |     100 |   73.23 |
 src/repositories/*|   96.11 |    87.14 |     100 |   96.11 |
 src/routes/*      |     100 |      100 |     100 |     100 |
 src/services/*    |   95.01 |    83.14 |     100 |   95.01 |
 src/utils/http.ts |   84.61 |       60 |     100 |   84.61 | 20-21
 src/validators/*  |     100 |    69.23 |     100 |     100 |
-------------------|---------|----------|---------|---------|-------------------
```

---

## Frontend Test Suite (`npm --prefix frontend run test:coverage`)

### Passed Test Files (7 / 7, 13 / 13 tests)

- `src/tests/apiClient.test.ts` — 2 tests passed (`resolveApiBase` defaulting and automatic `/api` suffix normalization)

- `src/tests/AuthScreen.test.tsx` — 2 tests passed (login/register mode switching, form submission, one-click demo credential login)
- `src/tests/DiscoverDashboard.test.tsx` — 2 tests passed (rendering upcoming & sold-out states with disabled CTA, category pills, advanced filter drawer venue & maxPrice submission)
- `src/tests/EventDetailModal.test.tsx` — 2 tests passed (host profile toggle, metadata rendering, `Buy Ticket` callback, disabled CTA for started events)
- `src/tests/BookingFlow.test.tsx` — 2 tests passed (ticket quantity stepper dynamic total price calculation & confirm, `MyBookingsPage` cancel button visibility & callback)
- `src/tests/CalendarTimeline.test.tsx` — 1 test passed (scheduled event timeline rendering & `See Tickets` trigger)
- `src/tests/AdminDashboard.test.tsx` — 2 tests passed (admin `+ Add Seats` flow and `New Event` modal form submission)

---

## Live End-to-End Verification

Executed against a running Express + disk-SQLite backend (`http://localhost:4000`) and Vite frontend (`http://localhost:5173`) driven via headless Google Chrome DevTools Protocol:

1. Authenticated via **Demo User** quick login (`user@eventify.dev`).
2. Verified Discover Dashboard on desktop (`1366×860`) and mobile (`390×844`) viewports, including disabled state on sold-out event (`CONC-2026-08`).
3. Opened **Event Detail** modal (`Expo Paint & Coatings Live`), clicked `Buy Ticket`, increased quantity to `2`, confirmed booking (`$600.00`), and observed live seat count drop from `140` to `138`.
4. Inspected **Schedule** (`CalendarTimeline`) and **My Bookings** confirming ticket stub and `Cancel Booking` control.
5. Signed out, authenticated via **Demo Admin** (`admin@eventify.dev`), and verified **Admin Event Studio** (`8` events, `493` open seats remaining after live booking, `1` sold out event).
