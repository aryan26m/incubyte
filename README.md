# Eventify — Full-Stack Event Ticket Booking System

A full-stack Event Ticket Booking System built using **Test-Driven Development (TDD)** with a clean layered **Node.js / TypeScript / Express / SQLite** REST API and a dark obsidian, electric-lime, and violet **React / TypeScript / Tailwind CSS** single-page application.

> **Live Application:** [https://incubyte-ruby.vercel.app/](https://incubyte-ruby.vercel.app/)  
> **Live API Health Check:** [https://incubyte-1-vb5x.onrender.com/api/health](https://incubyte-1-vb5x.onrender.com/api/health) *(Render free tier may take ~30s on initial cold start)*

---

## Key Features

### Backend API & Business Rules
- **JWT Authentication & RBAC**: Secure registration and login using `bcryptjs` password hashing and signed JWT Bearer tokens (`user` and `admin` roles; public registration enforces `user` role).
- **Disk-Persisted SQLite Database**: Powered by `better-sqlite3` with WAL mode, foreign keys, and schema migrations (no in-memory database).
- **Upcoming Events & Multi-Criteria Search**: `GET /api/events` strictly returns chronological upcoming events; `GET /api/events/search` filters by keyword (`q`), `name`, `venue`, `category`, `startDate`/`endDate`, and `minPrice`/`maxPrice`.
- **Unique Event Code Enforcement**: Case-insensitive unique constraint on `eventCode` for both creation (`POST`) and updates (`PUT`), rejecting duplicates with `409 Conflict`.
- **Atomic Ticket Booking**: `POST /api/events/:id/book` validates positive whole-integer ticket counts, blocks past events, checks remaining capacity, decrements `seatsAvailable` inside a SQLite transaction, and snapshots `totalPrice = ticketPrice * tickets` at booking time.
- **Pre-Start Owner-Only Cancellation**: `POST /api/bookings/:id/cancel` enforces booking ownership (`403` for any other user), rejects post-start cancellations, prevents double cancellation (`409`), marks status `cancelled`, and atomically restores tickets to `seatsAvailable`.
- **Admin Seat Allocation & Event CRUD**: Admin-protected endpoints to create, update, delete events and add seats (`POST /api/events/:id/add-seats`).

### Frontend SPA
- **Responsive Dark UI**: Deep obsidian `#0B0A0F` canvas, electric lime `#C8F560` primary CTAs, muted violet `#6D5DF6` accents, and a signature 5-icon floating pill dock on mobile alongside a top navigation pill bar on desktop.
- **Discover Dashboard**: Live search bar, collapsible advanced filter drawer (venue, date range, min/max price), category pills (`All`, `Concert`, `Conference`, `Sports`, `Theatre`, `Cinema`, `Social`), Nearest Events showcase, and Popular Events list with disabled states for sold-out or past events.
- **Event Detail & Checkout**: Full hero cover, expandable description (`Show More / Show Less`), date/time/doors-open/seat metadata, Event Host card, sticky price + `Buy Ticket` bar, and interactive quantity stepper modal.
- **Schedule Timeline**: Interactive month/week date selector with event indicator dots and hourly schedule slots.
- **My Bookings**: Ticket-stub layout showing status (`Confirmed` / `Cancelled`), pass count, booking-time total paid, and pre-start cancellation.
- **Admin Event Studio**: KPI overview cards, Create/Edit Event modal, Delete action, and `+ Add Seats` capacity modal.

---

## Architecture

The codebase follows SOLID principles and clean separation of concerns:

```text
a:\incubyte
├── backend/
│   ├── src/
│   │   ├── config/env.ts                # Environment config loader
│   │   ├── db/
│   │   │   ├── database.ts              # Disk SQLite initialization & migrations
│   │   │   └── seed.ts                  # Idempotent demo accounts & sample events
│   │   ├── domain/
│   │   │   ├── errors.ts                # Typed HTTP domain errors
│   │   │   └── types.ts                 # Core domain interfaces
│   │   ├── repositories/
│   │   │   ├── interfaces.ts            # Repository abstractions (DIP)
│   │   │   ├── sqliteUserRepository.ts
│   │   │   ├── sqliteEventRepository.ts
│   │   │   └── sqliteBookingRepository.ts
│   │   ├── services/                    # Business rules & transaction orchestration
│   │   ├── controllers/                 # HTTP request/response adapters
│   │   ├── validators/schemas.ts        # Zod schema validation
│   │   ├── middleware/                  # JWT auth, Admin guard, error handler
│   │   ├── routes/                      # Express v5 routers
│   │   ├── app.ts                       # Dependency-injected Express app factory
│   │   └── index.ts                     # Server entrypoint
│   └── tests/
│       ├── unit/                        # Auth, Event, Booking, Seed unit tests
│       └── integration/                 # Supertest API tests on isolated SQLite files
├── frontend/
│   └── src/
│       ├── api/client.ts                # Typed API client
│       ├── context/AuthContext.tsx      # Session & JWT state management
│       ├── components/                  # Auth, Discover, Detail, Booking, Calendar, Admin
│       └── tests/                       # React Testing Library component specs
├── docs/
│   ├── screenshots/                     # Real application screenshots
│   └── test-report.md                   # Detailed test & V8 coverage report
└── prompts/                             # Raw AI chat session history
```

---

## API Reference

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new standard user and receive JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user/admin and receive JWT |
| `GET` | `/api/auth/me` | Protected | Return current authenticated user profile |
| `GET` | `/api/events` | Protected | List all upcoming events sorted chronologically |
| `GET` | `/api/events/search` | Protected | Filter by `q`, `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `GET` | `/api/events/:id` | Protected | Get single event details |
| `POST` | `/api/events` | Admin | Create an event (enforces unique `eventCode`) |
| `PUT` | `/api/events/:id` | Admin | Update event details (enforces unique `eventCode`) |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ "tickets": N }` seats atomically |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ "seats": N }` capacity to an event |
| `GET` | `/api/bookings/me` | Protected | View logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Protected | Cancel caller's upcoming confirmed booking and restore seats |

---

## Getting Started Locally

### Prerequisites
- **Node.js** v20+ (verified on v24.13.1) and **npm** v10+

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment (Optional)
Copy `backend/.env.example` to `backend/.env` if you wish to customize port, JWT secret, or SQLite file path. Default values work out of the box and store data at `backend/data/eventify.db`.

### 3. Run Both Servers Locally
Open two terminals from the repository root:

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Frontend SPA (http://localhost:5173)
npm run dev:frontend
```

The Vite dev server automatically proxies `/api/*` requests to `http://localhost:4000`.

### 4. Demo Accounts (Seeded Automatically on First Boot)
The login screen also includes one-click **Demo User** and **Demo Admin** buttons:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@eventify.dev` | `Admin@123` |
| **Standard User** | `user@eventify.dev` | `User@123` |

### 5. Run Tests & Production Builds
```bash
# Run all backend and frontend tests
npm test

# Run with coverage reports
npm --prefix backend run test:coverage
npm --prefix frontend run test:coverage

# Build backend & frontend for production
npm run build
```

See the full test & coverage summary in [docs/test-report.md](docs/test-report.md).

---

## Atomic Booking & Cancellation Flow

```mermaid
sequenceDiagram
    participant User as React SPA
    participant API as Express Controller + Service
    participant DB as SQLite Transaction

    User->>API: POST /api/events/:id/book { tickets: 2 }
    API->>DB: BEGIN TRANSACTION
    DB-->>API: Verify event exists & dateTime > now
    API->>DB: UPDATE events SET seats_available = seats_available - 2 WHERE id = ? AND seats_available >= 2
    alt Insufficient seats
        DB-->>API: changes === 0 -> ROLLBACK (409 Conflict)
    else Seats reserved
        API->>DB: INSERT INTO bookings (total_price = ticketPrice * 2, status = 'confirmed')
        DB-->>API: COMMIT -> 201 Created
    end
```

---

## Deploying Live (Vercel + Render)

The repository includes [render.yaml](render.yaml) (Express API) and [frontend/vercel.json](frontend/vercel.json) (React SPA routing) plus a GitHub Actions pipeline in [.github/workflows/ci.yml](.github/workflows/ci.yml):

1. **Deploy Backend on Render:** Create a new **Blueprint** or **Web Service** pointing to `backend/` (`npm install && npm run build` -> `npm start`). `seedDatabase` seeds demo accounts and upcoming events automatically on boot.
2. **Deploy Frontend on Vercel:** Import the repository with root directory `frontend/`, build command `npm run build`, output directory `dist`, and environment variable `VITE_API_URL=https://<your-render-api>.onrender.com/api`.
3. **Link CORS:** Set `CORS_ORIGIN=http://localhost:5173,https://<your-vercel-app>.vercel.app` on Render.

---

## Screenshots

### Authentication & Quick Demo Access
![Auth Screen](docs/screenshots/01-auth-screen.png)

### Discover Events (Desktop & Mobile)
![Discover Desktop](docs/screenshots/02-discover-desktop.png)
![Discover Mobile](docs/screenshots/03-discover-mobile.png)

### Event Detail & Sticky Booking Bar
![Event Detail Mobile](docs/screenshots/04-event-detail-mobile.png)

### Schedule Timeline & My Bookings
![Calendar Timeline](docs/screenshots/05-calendar-timeline.png)
![My Bookings](docs/screenshots/06-my-bookings.png)

### Admin Event Studio
![Admin Event Studio](docs/screenshots/07-admin-studio.png)

---

## My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used as an AI engineering pair programmer throughout the full-stack development lifecycle inside the IDE workspace.

### How I Used AI
1. **Architecture & API Planning**: Brainstormed the layered Express + Repository + SQLite transaction design (`IUserRepository`, `IEventRepository`, `IBookingRepository`) so domain logic remains decoupled from SQLite persistence and adheres to SOLID principles.
2. **Strict TDD Test Generation (Red -> Green -> Refactor)**: Used AI to scaffold failing unit and Supertest integration test suites (`authService.test.ts`, `eventService.test.ts`, `bookingService.test.ts`, and API integration specs) before writing implementation code, ensuring every edge case (case-insensitive `eventCode` uniqueness, whole-number ticket validation, booking price snapshots, past-event guards, and double-cancellation prevention) was verified first.
3. **UI/UX Translation**: Translated the dark obsidian/lime/violet visual reference screenshots into responsive React + Tailwind CSS components (`DiscoverDashboard`, `EventDetailModal`, `CalendarTimeline`, `MyBookingsPage`, and `AdminDashboard`) and React Testing Library component specs.
4. **Debugging & Live Verification**: Resolved a Windows native addon build failure with `better-sqlite3` v11 on Node 24 by upgrading to v13.2.0 prebuilt binaries, fixed an Express v5 `req.params` typing mismatch (`string | string[]`), and drove a headless Chrome CDP script to capture live screenshots — catching and fixing a mobile badge line-wrap, a desktop floating-dock overlap, and a `CalendarTimeline` hour-bucketing bug where early-morning events (`01:00 AM`) were omitted.

### Reflection on AI Impact
Using AI under strict TDD guardrails dramatically accelerated boilerplate creation and test authoring without sacrificing code quality. The key lesson was **never blindly trusting generated code or assuming UI layouts work without live inspection**: explicitly enforcing the Red-Green-Refactor commit cadence caught subtle invariants early (such as atomic SQLite transactions to prevent seat overselling and disallowing self-assigned `admin` roles on public signup), and inspecting real browser screenshots caught visual and scheduling bugs that unit tests alone missed.

---

## Creating a Submission Git Bundle (Optional)
```bash
git bundle create <your-full-name>.bundle --all
git bundle verify <your-full-name>.bundle
```
