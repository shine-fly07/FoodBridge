# FoodBridge

**Turn surplus dining-hall and restaurant meals into verified community deliveries before food-safety countdowns expire.**

[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%205-2F5D3A)](foodbridge/web-portal)
[![Backend](https://img.shields.io/badge/Backend-Express%20%2B%20PostgreSQL-E8643C)](foodbridge/backend)
[![Safety](https://img.shields.io/badge/Auth-JWT%20%2B%20Zod%20%2B%20Helmet-F2B33D)](foodbridge/backend/src/server.js)

Live Reference Demo: <https://foodbridge-tan-beta.vercel.app/>

---

## The Problem FoodBridge Solves

Every evening, university dining halls, campus canteens, restaurants, and caterers discard edible surplus food because coordinating pickup logistics takes too long—while nearby shelters and food-insecure households face empty shelves. Traditional spreadsheets and group chats fail under tight food-safety windows.

FoodBridge connects **food providers** (dining halls, canteens, restaurants), **student volunteer couriers**, and **community NGO shelters** in one real-time coordination pipeline with live safety countdowns, atomic pickup claiming, interactive map routing, and audited impact tracking (supporting UN SDG 2: Zero Hunger and SDG 12: Responsible Consumption).

---

## Screenshots

| Landing Hero & Live Rescue Flow | Dark Mode |
| :---: | :---: |
| ![FoodBridge Hero Desktop](docs/screenshots/home-desktop.png) | ![FoodBridge Dark Mode](docs/screenshots/home-dark-desktop.png) |

| Donor / Canteen Hub (`/donate`) | Delivery Partner Dispatch Board (`/courier`) |
| :---: | :---: |
| ![Donor Hub](docs/screenshots/donate-desktop.png) | ![Courier Dispatch Board](docs/screenshots/courier-desktop.png) |

| NGO Shelter Hub (`/ngo`) | Quantified Impact & Audits (`/impact`) |
| :---: | :---: |
| ![NGO Shelter Hub](docs/screenshots/ngo-desktop.png) | ![Impact Dashboard](docs/screenshots/impact-desktop.png) |

| Light Your Lantern (`/#light-your-lantern`) | Responsive Mobile View |
| :---: | :---: |
| ![Light Your Lantern](docs/screenshots/lantern-desktop.png) | ![Mobile Landing](docs/screenshots/home-mobile.png) |

---

## Key Features

- **Role-Based Rescue Pipeline (`/donate`, `/courier`, `/ngo`)**
  - **Donors / Canteens**: Post surplus batches with estimated portion counts, safety window presets (45m to 8h), handling notes, and interactive map pickup pins.
  - **NGOs / Shelters**: Accept available donations, lock drop-off coordinates, broadcast volunteer alerts, and confirm final shelter distribution.
  - **Volunteer Couriers**: Claim open or NGO-accepted batches (guarded by atomic SQL updates against double-claims), step through pickup arrival -> collection -> transit -> drop-off arrival -> delivery, and open interactive route maps.
- **Live Safety Countdowns & Automatic Expiry Sweeper**
  - Color-coded urgency indicators (`green` >= 2h, `yellow` 1-2h, `red` < 1h, `expired` <= 0) paired with a 60-second backend background expiry sweeper.
- **Interactive Maps & Compliant Geocoding**
  - Built with Leaflet and OpenStreetMap (`CoordinatePicker` and `DeliveryMapModal`) featuring client-side debounce, backend >= 1 req/sec Nominatim throttling + bounded LRU caching (`/api/map/reverse`, `/api/map/geocode`), and visible OpenStreetMap attribution.
- **Quantified Impact & Community Audits (`/impact`)**
  - Calculates verified meals diverted, landfill waste avoided (`0.40 kg/meal`), and greenhouse gas offset (`2.50 kg CO2e/kg`) alongside monthly recovery trajectories and physical canteen audit logs.
- **Light Your Lantern Recognition (`/#light-your-lantern`)**
  - Verified Donors, Volunteers, and NGOs can light one of six custom SVG lanterns and generate/download personalized HTML5 Canvas PNG E-Certificates and E-Badges backed by `POST /api/certificates` and `GET /api/certificates/:id`.
- **Dual Database & Offline Demo Architecture**
  - Runs against real **PostgreSQL** in production/development or switches seamlessly to an in-memory `DEMO_MODE=true` store for local demos and offline fallback.
- **Security Hardening**
  - Helmet security headers, env-driven CORS allowlist, 256 KB JSON body limit, per-route rate limiting (general API, auth, and `/api/map/*`), Zod request validation, JWT authentication, and strict owner/role authorization on pipeline transitions.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 5, Tailwind CSS v4, React Router v7, Leaflet 1.9, Lucide React |
| **Backend API** | Node.js (ESM), Express 4, Zod v4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| **Database** | PostgreSQL (`pg`), versioned SQL migrations (`001_init.sql` – `003_tracking_and_certificates.sql`), `DEMO_MODE` in-memory fallback |
| **Testing** | Node native test runner (`node --test`), Supertest (17 backend API/security tests + 8 frontend adapter/auth tests) |
| **Deployment** | Vercel (SPA frontend via `vercel.json`), Render / Railway (Express API), Neon / Supabase / Render (PostgreSQL) |

---

## Architecture Overview

```text
foodbridge/
├── foodbridge/
│   ├── web-portal/              # React 19 + Vite SPA (deployed to Vercel)
│   │   ├── src/
│   │   │   ├── components/      # Navbar, Hero, CoordinatePicker, DeliveryMapModal, LightYourLantern, AuthModal
│   │   │   ├── views/           # LandingView, DonateView, CourierView, NgoView, ImpactView, NotFoundView
│   │   │   ├── context/         # AuthContext (JWT session), ThemeContext (Light/Dark)
│   │   │   └── services/        # api.js, adapters.js (snake/camel normalization), authSession.js
│   │   ├── test/                # Frontend unit tests for adapters and JWT session logic
│   │   └── vercel.json          # SPA rewrite rules for /donate, /courier, /ngo, /impact
│   ├── backend/                 # Express REST API (deployed to Render / Railway)
│   │   ├── database/            # SQL migrations (001..003), migrate.js, dev-only seed.js
│   │   ├── src/
│   │   │   ├── config/          # env.js (production secret guards), db.js (pg Pool + DEMO_MODE fallback)
│   │   │   ├── controllers/     # user, listing, map, certificate, impact, audit, score controllers
│   │   │   ├── middleware/      # auth.js (JWT + requireRole), validation.js (Zod), errors.js
│   │   │   └── server.js        # App composition, Helmet, CORS, rate limiters, expiry sweeper
│   │   └── test/                # Supertest API, concurrency, auth & hardening test suite
│   ├── docs/DEPLOY.md           # Step-by-step Vercel + Render/Railway + Postgres deployment guide
│   └── package.json             # Monorepo scripts (build, dev:backend, dev:portal, db:setup, test:*)
└── docs/screenshots/            # Verified UI screenshots from the running app
```

---

## Setup & Run Locally (Tested from a Clean Clone)

### Prerequisites
- **Node.js 20+** (tested on Node 24) and **npm**
- **PostgreSQL 15+** *(optional if running in `DEMO_MODE=true`)*

### 1. Clone & Configure Environment Files

```bash
git clone https://github.com/shine-fly07/FoodBridge.git
cd FoodBridge/foodbridge

# Create environment files from templates
cp .env.example .env
cp backend/.env.example backend/.env
cp web-portal/.env.example web-portal/.env
```

To run locally **without** PostgreSQL (in-memory demo database), set `DEMO_MODE=true` in `foodbridge/.env`:
```dotenv
DEMO_MODE=true
```

### 2. Install Dependencies

```bash
npm --prefix backend install
npm --prefix web-portal install
```

### 3a. Run in Demo Mode (No PostgreSQL Required)

Open two terminals inside `FoodBridge/foodbridge/`:

**Terminal 1 — Backend API (`http://localhost:4000`)**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend Portal (`http://localhost:5174`)**
```bash
npm run dev:portal
```

### 3b. Run with Local PostgreSQL

1. Create a database named `foodbridge` and ensure `DATABASE_URL` in `foodbridge/.env` matches it (`DEMO_MODE=false`).
2. Run schema migrations and optional development seed data:
   ```bash
   npm run db:setup
   npm run db:seed
   ```
   > **Note:** `db:setup` runs SQL schema migrations only; `db:seed` populates clearly labelled local demo accounts (`donor@foodbridge.org`, `volunteer@foodbridge.org`, `ngo@foodbridge.org`, password `password123`) and refuses to execute when `NODE_ENV=production`.
3. Start both servers (`npm run dev:backend` and `npm run dev:portal`).

### 4. Run Tests & Production Build

```bash
npm run test:frontend
npm run test:backend
npm run build
```

---

## Environment Variables

### Backend (`foodbridge/backend/.env.example` / `foodbridge/.env.example`)

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `PORT` | HTTP server port | `4000` |
| `NODE_ENV` | Runtime environment (`development`, `test`, `production`) | `development` |
| `DATABASE_URL` | PostgreSQL connection string (required when `DEMO_MODE=false`) | `postgres://postgres:postgres@localhost:5432/foodbridge` |
| `DEMO_MODE` | Enables in-memory fallback & demo logins locally (forbidden in production) | `false` (`true` for local demo) |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins | `http://localhost:5173,http://localhost:5174` |
| `JWT_SECRET` | Secret for signing JWTs (>= 32 chars, non-default required in production) | `<random-32+-char-secret>` |
| `AUDIT_API_KEY` | API key for `POST /api/audits/bulk` (`x-api-key` header) | `<random-api-key>` |
| `TEST_BYPASS_AUTH` | Optional non-production test flag allowing `x-user-id` only when `DEMO_MODE=true` | Omit / `false` |

### Web Portal (`foodbridge/web-portal/.env.example`)

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `VITE_API_URL` | Deployed backend API origin (no trailing slash). Leave empty in Vite dev to use `/api` proxy | `http://localhost:4000` |

See [foodbridge/docs/DEPLOY.md](foodbridge/docs/DEPLOY.md) for production deployment instructions (Vercel + Render/Railway + Managed PostgreSQL).

---

## Contributors

FoodBridge was built by:

- **Saanvi Gupta**
- **Ishika Kalawatiya**
- **mjgangothri**
