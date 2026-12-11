<p align="left">
  <img src="web-portal/public/logo-mark.svg" alt="FoodBridge logo" width="48" height="48" />
</p>

# FoodBridge

**Redirect surplus dining-hall and restaurant meals to volunteer couriers and local shelters before food-safety countdowns expire.**

---

## The problem it solves

<<<<<<< HEAD
```
Donor Posts Surplus ➔ NGO Accepts & Sets Drop-off ➔ Volunteer Claims ➔ Courier Collects ➔ Volunteer Confirms Delivery
[ Available ]       ➔ [ Accepted ]                ➔ [ Claimed ]       ➔ [ Collected ]  ➔ [ Delivered ]
=======
Dining halls, campus canteens, restaurants, and caterers frequently discard edible surplus food because manual coordination via calls or chat takes too long—while nearby shelters need dependable meals. FoodBridge connects donors, volunteer couriers, and community shelters in a single workflow with real-time safety countdowns, atomic pickup claiming, interactive map pins, and an auditable impact ledger aligned with Zero Hunger | Responsible Consumption.

---

## Screenshots

| Light theme — desktop (`1440px`) | Dark theme — desktop (`1440px`) |
| :---: | :---: |
| ![FoodBridge light desktop](docs/screenshots/home-light-desktop.png) | ![FoodBridge dark desktop](docs/screenshots/home-dark-desktop.png) |

| Light theme — mobile (`390px`) | Dark theme — mobile (`390px`) |
| :---: | :---: |
| ![FoodBridge light mobile](docs/screenshots/home-light-mobile.png) | ![FoodBridge dark mobile](docs/screenshots/home-dark-mobile.png) |

| Donor hub (`/donate`, light) | Courier dispatch board (`/courier`, dark) |
| :---: | :---: |
| ![Donor hub](docs/screenshots/donate-light-desktop.png) | ![Courier dispatch board](docs/screenshots/courier-dark-desktop.png) |

| Shelter hub (`/ngo`, light) | Impact ledger (`/impact`, dark) |
| :---: | :---: |
| ![Shelter hub](docs/screenshots/ngo-light-desktop.png) | ![Impact ledger](docs/screenshots/impact-dark-desktop.png) |

| Light your lantern (`/#light-your-lantern`, light) |
| :---: |
| ![Light your lantern](docs/screenshots/lantern-light-desktop.png) |

---

## Key features

- **Role-based rescue workflow (`/donate`, `/courier`, `/ngo`)**
  - **Donors / canteens**: Publish batches with portion counts, holding-window presets (45 minutes to 8 hours), packaging notes, GPS or Leaflet map pins, live character counters, and inline field validation backed by shared limits in [fieldLimits.js](shared/fieldLimits.js). Full geocoded addresses (up to 300 characters) are paired with concise 80-character short labels for listing cards.
  - **Shelters / NGOs**: Accept open donations, pin shelter drop-off locations, broadcast volunteer alerts, and confirm final receipt.
  - **Volunteer couriers**: Claim open or shelter-accepted batches via atomic SQL updates (preventing concurrent double-claims) and log arrival at pickup, collection, transit, drop-off arrival, and delivery completion.
- **Safety countdowns and automatic expiry sweeper**
  - Every batch displays a live icon-and-text status pill (`Safe`, `Urgent`, `Critical`, or `Expired`), backed by a 60-second backend expiry sweeper.
- **Interactive mapping and compliant Nominatim geocoding**
  - Leaflet and OpenStreetMap pickers and route maps (`CoordinatePicker`, `DeliveryMapModal`) use theme CSS variables, client-side debouncing, visible OpenStreetMap attribution, and a backend Nominatim proxy (`/api/map/reverse`, `/api/map/geocode`) with a 1-second request throttle and bounded cache.
- **Quantified impact and community audits (`/impact`)**
  - Computes verified meals rescued, landfill waste averted (`0.40 kg` per meal), greenhouse gas offset (`2.50 kg CO2e` per kg), monthly recovery summaries, and physical canteen weigh-in audits (`/api/audits/bulk`, `/api/audits/summary`).
- **Light your lantern recognition (`/#light-your-lantern`)**
  - Eligible signed-in donors, couriers, and shelters can issue recognition records (`POST /api/certificates`, `GET /api/certificates/:id`) and download theme-styled HTML5 Canvas PNG certificates and badges.
- **Adaptive light and dark themes**
  - Follows system `prefers-color-scheme` by default while persisting manual theme toggles in `localStorage`.
- **Dual storage and API hardening**
  - Runs against PostgreSQL via `pg` or switches to an in-memory fallback when `DEMO_MODE=true` (blocked in `NODE_ENV=production`). Protected by Helmet, env-driven CORS allowlists, a 256 KB JSON limit, route rate limiters, Zod v4 validation, JWT authentication, and owner/role checks.

---

## Tech stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 5, Tailwind CSS v4, React Router v7, Leaflet 1.9, Lucide React |
| **Backend API** | Node.js (ESM), Express 4, Zod v4, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| **Shared** | ESM shared validation constants and address short-label helper ([fieldLimits.js](shared/fieldLimits.js)) |
| **Database** | PostgreSQL (`pg`), SQL migrations (`001`–`004`), optional `DEMO_MODE` in-memory store |
| **Testing** | Node native test runner (`node --test`), Supertest |

---

## Architecture overview

```text
foodbridge/
├── shared/
│   └── fieldLimits.js        # Shared validation bounds and short address label builder
├── web-portal/               # React 19 + Vite SPA (Vercel root directory)
│   ├── public/               # logo-mark.svg, favicon.svg, PNG icons, og-image.png
│   ├── src/
│   │   ├── components/       # Navbar, Footer, Logo, AuthModal, DonorForm, ListingCard, maps, ui/
│   │   ├── context/          # AuthContext (JWT), ThemeContext
│   │   ├── hooks/            # useListings, useCountdown
│   │   ├── services/         # api.js, adapters.js, authSession.js
│   │   ├── styles/           # tokens.css
│   │   └── views/            # LandingView, DonateView, CourierView, NgoView, ImpactView, NotFoundView
│   ├── test/                 # Frontend unit tests (adapters & auth session)
│   └── vercel.json           # SPA rewrite rules
├── backend/                  # Express API (Render / Railway root directory)
│   ├── database/
│   │   ├── migrations/       # 001_baseline.sql .. 004_address_limits_and_short_labels.sql
│   │   ├── migrate.js        # Schema migration runner
│   │   ├── schema.sql        # Canonical PostgreSQL schema
│   │   └── seed.js           # Development-only demo seed script
│   ├── src/
│   │   ├── config/           # env.js, db.js
│   │   ├── controllers/      # user, listing, map, certificate, audit, score controllers
│   │   ├── middleware/       # auth.js, errors.js, validation.js
│   │   └── server.js         # Express app, security middleware, routes, expiry sweeper
│   └── test/                 # Backend Supertest API, auth, and security suite
├── docs/
│   ├── DEPLOY.md             # Deployment instructions
│   └── screenshots/          # Light and dark desktop/mobile screenshots
└── package.json              # Root workspace scripts
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
```

---

## Setup and run locally

<<<<<<< HEAD
| Role | Route | Description |
|------|-------|-------------|
| **Landing** | `/` | Mission, problem statement, live workflow simulator, four action pathways, and impact preview |
| **Donor / Canteen** | `/donate` | Post surplus food listings with portions, pickup dock address, and safe expiry window |
| **Volunteer Courier** | `/courier` | View NGO-accepted orders with pickup and drop-off addresses, claim pickups, and report food drop-off |
| **NGO Shelter Hub** | `/ngo` | Accept donor listings, provide a drop-off address, track pickups, and confirm food receipt |
| **Unified Portal** | `/portal`, `/portal/:role` | Multi-role command center with search, status filters, and live stats |
| **Impact & Audits** | `/impact` | Monthly progress trajectory, carbon calculations, and verified physical audit ledger |
| **Side Game** | `/game` | Launch 2D Food Rescue Runner (Phaser mini-game on port 5173) |
=======
### Prerequisites
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff

- **Node.js 20+** and **npm**
- **PostgreSQL 15+** *(optional if running in demo mode)*

### 1. Clone and create environment files

```bash
git clone https://github.com/shine-fly07/FoodBridge.git
cd FoodBridge/foodbridge

cp .env.example .env
cp backend/.env.example backend/.env
cp web-portal/.env.example web-portal/.env
```

Fill in the variables in `.env`, `backend/.env`, and `web-portal/.env` using the templates.

### 2. Install dependencies

```bash
npm --prefix backend install
npm --prefix web-portal install
```

### 3a. Run in demo mode (without PostgreSQL)

Ensure `DEMO_MODE` is enabled in `foodbridge/.env`, then start both processes from `foodbridge/`:

```bash
npm run dev:backend
npm run dev:portal
```

### 3b. Run with PostgreSQL

1. Configure `DATABASE_URL` and keep `DEMO_MODE` disabled in `foodbridge/.env`.
2. Apply schema migrations (`001` through `004`) and optionally load development demo records:
   ```bash
   npm run db:setup
   npm run db:seed
   ```
   `db:setup` runs migrations only; `db:seed` is restricted to non-production environments.
3. Start the backend and web portal:
   ```bash
   npm run dev:backend
   npm run dev:portal
   ```

### 4. Production build

```bash
npm run build
```

---

## Environment variables

Refer to [backend/.env.example](backend/.env.example), [web-portal/.env.example](web-portal/.env.example), and [.env.example](.env.example) for template structure. Names only:

### Backend and root runtime

- `PORT`
- `NODE_ENV`
- `DATABASE_URL`
- `DEMO_MODE`
- `CORS_ORIGIN`
- `JWT_SECRET`
- `AUDIT_API_KEY`
- `TEST_BYPASS_AUTH`
- `FOODBRIDGE_API_URL`

### Web portal

- `VITE_API_URL`

---

## Running tests

From `foodbridge/`:

```bash
npm run test:frontend
npm run test:backend
```

- `test:frontend`: 8 unit tests across 2 suites covering response normalization, `NaN` guards, and JWT session handling.
- `test:backend`: 18 Supertest API tests covering authentication, role and owner authorization, concurrency claim locking, extended geo-tracked delivery transitions, certificates, map validation, CORS, rate/body limits, production env guards, and shared field length limits.

---

## Deployment

See [docs/DEPLOY.md](docs/DEPLOY.md) for Vercel (`foodbridge/web-portal` root directory), backend service hosting, managed PostgreSQL migration order, and post-deploy verification steps.

---

## What's next

- Execute `db:setup`, `db:seed`, and `test:backend` against a live hosted PostgreSQL instance once `DATABASE_URL` is configured in `backend/.env`.
- Deploy the backend API, PostgreSQL database, and Vercel web portal following [docs/DEPLOY.md](docs/DEPLOY.md), then verify end-to-end production requests.
