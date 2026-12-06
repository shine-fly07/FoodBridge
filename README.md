<p align="left">
  <img src="foodbridge/web-portal/public/logo-mark.svg" alt="FoodBridge logo" width="48" height="48" />
</p>

# FoodBridge

**Turn surplus dining-hall and restaurant meals into verified community deliveries before food-safety countdowns expire.**

[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%205-7b1935)](foodbridge/web-portal)
[![Backend](https://img.shields.io/badge/Backend-Express%20%2B%20PostgreSQL-22070f)](foodbridge/backend)
[![Safety](https://img.shields.io/badge/Auth-JWT%20%2B%20Zod%20%2B%20Helmet-b57e26)](foodbridge/backend/src/server.js)

Live Reference Demo: <https://foodbridge-tan-beta.vercel.app/>

---

## The Problem FoodBridge Solves

Every evening, university dining halls, campus canteens, restaurants, and caterers discard edible surplus food because coordinating pickup logistics takes too long—while nearby shelters and food-insecure households face empty shelves. Manual spreadsheets and group chats break down under tight food-safety windows.

FoodBridge connects **food providers**, **volunteer couriers**, and **community shelters** in one real-time coordination pipeline with live safety countdowns, atomic pickup claiming, interactive map routing, and audited impact tracking supporting UN SDG 2 (Zero Hunger) and UN SDG 12 (Responsible Consumption).

---

## Screenshots

| Light Theme — Desktop (`1440px`) | Dark Theme — Desktop (`1440px`) |
| :---: | :---: |
| ![FoodBridge Light Desktop](docs/screenshots/home-light-desktop.png) | ![FoodBridge Dark Desktop](docs/screenshots/home-dark-desktop.png) |

| Light Theme — Mobile (`390px`) | Dark Theme — Mobile (`390px`) |
| :---: | :---: |
| ![FoodBridge Light Mobile](docs/screenshots/home-light-mobile.png) | ![FoodBridge Dark Mobile](docs/screenshots/home-dark-mobile.png) |

| Donor / Canteen Hub (`/donate`, Light) | Courier Dispatch Board (`/courier`, Dark) |
| :---: | :---: |
| ![Donor Hub](docs/screenshots/donate-light-desktop.png) | ![Courier Dispatch Board](docs/screenshots/courier-dark-desktop.png) |

| NGO Shelter Hub (`/ngo`, Light) | Quantified Impact & Audits (`/impact`, Dark) |
| :---: | :---: |
| ![NGO Shelter Hub](docs/screenshots/ngo-light-desktop.png) | ![Impact Ledger](docs/screenshots/impact-dark-desktop.png) |

| Light Your Lantern (`/#light-your-lantern`, Light) |
| :---: |
| ![Light Your Lantern](docs/screenshots/lantern-light-desktop.png) |

---

## Key Features

- **Role-Based Rescue Pipeline (`/donate`, `/courier`, `/ngo`)**
  - **Donors / Canteens**: Publish surplus portions with holding-window presets (45 min to 8 hours), packaging notes, interactive Leaflet map pins, shared validation bounds (`shared/fieldLimits.js`), and concise short address labels (`<= 80` chars) generated from full geocoded addresses (`<= 300` chars).
  - **NGOs / Shelters**: Accept available donations, lock shelter drop-off coordinates, alert nearby couriers, and confirm final receipt.
  - **Volunteer Couriers**: Claim open or NGO-accepted batches (guarded by atomic SQL updates against double-claims), update pickup arrival -> collection -> transit -> drop-off -> delivery milestones, and view interactive route maps.
- **Live Safety Countdowns & Automatic Expiry Sweeper**
  - Status badges always pair icons and text labels (`Safe`, `Urgent`, `Critical`, `Expired`) alongside a 60-second backend background expiry sweeper.
- **Interactive Maps & Compliant Geocoding**
  - Leaflet + OpenStreetMap (`CoordinatePicker`, `DeliveryMapModal`) with client debounce, >= 1 req/sec Nominatim throttling + bounded cache (`/api/map/reverse`, `/api/map/geocode`), theme-aware markers/popups, and visible OpenStreetMap attribution.
- **Quantified Impact & Community Audits (`/impact`)**
  - Tracks verified meals rescued, landfill waste averted (`0.40 kg/meal`), and greenhouse gas offset (`2.50 kg CO2e/kg`) alongside monthly recovery trajectories and physical canteen audit logs.
- **Light Your Lantern Recognition (`/#light-your-lantern`)**
  - Verified Donors, Volunteers, and NGOs can claim downloadable HTML5 Canvas PNG E-Certificates and E-Badges backed by `POST /api/certificates` and `GET /api/certificates/:id`.
- **Dual Database & Adaptive Theme System**
  - Runs against real **PostgreSQL** (`DEMO_MODE=false`) or an in-memory `DEMO_MODE=true` store for local demos; defaults to Light or Dark automatically from `prefers-color-scheme` while persisting manual theme toggles.
- **Security Hardening**
  - Helmet headers, env-driven CORS allowlist, 256 KB JSON body limit, per-route rate limits (API, auth, `/api/map/*`), Zod v4 field validation, JWT + `bcryptjs` auth, and strict owner/role authorization on pipeline transitions.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 5, Tailwind CSS v4, React Router v7, Leaflet 1.9, Lucide React |
| **Backend API** | Node.js (ESM), Express 4, Zod v4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| **Shared** | `foodbridge/shared/fieldLimits.js` (canonical field bounds & short address label helper) |
| **Database** | PostgreSQL (`pg`), SQL migrations (`001` – `004`), `DEMO_MODE` in-memory fallback |
| **Testing** | Node native test runner (`node --test`), Supertest (18 backend API/security tests + 8 frontend adapter/auth tests) |
| **Deployment** | Vercel (SPA frontend via `web-portal/vercel.json`), Render / Railway (Express API), Neon / Supabase / Render (PostgreSQL) |

---

## Architecture Overview

```text
FoodBridge/
├── foodbridge/
│   ├── shared/
│   │   └── fieldLimits.js       # Shared max lengths & buildShortAddressLabel()
│   ├── web-portal/              # React 19 + Vite SPA (Vercel Root Directory)
│   │   ├── public/              # logo-mark.svg, favicon.svg, 32px/180px PNGs, og-image.png
│   │   ├── src/
│   │   │   ├── components/      # Navbar, Footer, Logo, CoordinatePicker, DeliveryMapModal, AuthModal
│   │   │   ├── views/           # LandingView, DonateView, CourierView, NgoView, ImpactView, NotFoundView
│   │   │   ├── context/         # AuthContext (JWT), ThemeContext (system preference + toggle)
│   │   │   └── services/        # api.js, adapters.js (extractFieldErrors + camel/snake normalization)
│   │   ├── test/                # Frontend unit tests
│   │   └── vercel.json          # SPA rewrites for /donate, /courier, /ngo, /impact
│   ├── backend/                 # Express REST API (deployed to Render / Railway)
│   │   ├── database/            # SQL migrations (001..004), migrate.js, dev-only seed.js
│   │   ├── src/
│   │   │   ├── config/          # env.js (production secret guards), db.js (pg Pool + DEMO_MODE fallback)
│   │   │   ├── controllers/     # user, listing, map, certificate, impact, audit, score controllers
│   │   │   ├── middleware/      # auth.js, validation.js (Zod), errors.js
│   │   │   └── server.js        # Helmet, CORS, rate limiters, expiry sweeper
│   │   └── test/                # Supertest API, concurrency, auth, and field-limit tests
│   ├── docs/DEPLOY.md           # Production deployment guide
│   └── package.json             # Monorepo npm scripts
└── docs/screenshots/            # Verified Light & Dark desktop/mobile screenshots
```

---

## Setup & Run Locally (Tested from a Clean Clone)

### Prerequisites
- **Node.js 20+** (tested on Node 24) and **npm**
- **PostgreSQL 15+** *(optional if running locally with `DEMO_MODE=true`)*

### 1. Clone & Configure Environment Files

```bash
git clone https://github.com/shine-fly07/FoodBridge.git
cd FoodBridge/foodbridge

cp .env.example .env
cp backend/.env.example backend/.env
cp web-portal/.env.example web-portal/.env
```

To run locally **without** PostgreSQL (in-memory demo database), set `DEMO_MODE=true` in `foodbridge/.env`.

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

### 3b. Run with PostgreSQL

1. Set `DATABASE_URL` in `foodbridge/.env` (or `foodbridge/backend/.env`) with `DEMO_MODE=false`.
2. Run schema migrations and optional development seed data:
   ```bash
   npm run db:setup
   npm run db:seed
   ```
   > **Note:** `db:setup` runs SQL migrations (`001`–`004`) only; `db:seed` populates demo accounts and refuses to execute when `NODE_ENV=production`.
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

### Web Portal (`foodbridge/web-portal/.env.example`)

| Variable | Description | Example / Notes |
| :--- | :--- | :--- |
| `VITE_API_URL` | Deployed backend API origin (no trailing slash). Leave empty in Vite dev to use `/api` proxy | `http://localhost:4000` |

See [foodbridge/docs/DEPLOY.md](foodbridge/docs/DEPLOY.md) for production deployment instructions.

---

## Contributors

- **mjgangothri**: Backend (Express API, PostgreSQL, authentication)
- **Saanvi Gupta**: [role to confirm]
- **Ishika Kalawatiya**: [role to confirm]
