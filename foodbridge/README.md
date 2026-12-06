# FoodBridge

**Turn surplus dining-hall and restaurant meals into verified community deliveries before food-safety countdowns expire.**

Live Reference Demo: <https://foodbridge-tan-beta.vercel.app/>

---

## The Problem FoodBridge Solves

Every evening, university dining halls, campus canteens, restaurants, and caterers discard edible surplus food because coordinating pickup logistics takes too long—while nearby shelters and food-insecure households face empty shelves.

FoodBridge connects **food providers**, **student volunteer couriers**, and **community NGO shelters** in one real-time coordination pipeline with live safety countdowns, atomic pickup claiming, interactive map routing, and audited impact tracking (supporting UN SDG 2 & SDG 12).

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

## Key Features & Stack

- **Frontend (`web-portal/`)**: React 19, Vite 5, Tailwind CSS v4, React Router v7, Leaflet 1.9 + OpenStreetMap (`CoordinatePicker`, `DeliveryMapModal`), custom SVG lanterns + HTML5 Canvas PNG E-Certificates/E-Badges, Light/Dark themes.
- **Backend (`backend/`)**: Node.js ESM, Express 4, Zod v4, PostgreSQL (`pg`) + versioned SQL migrations + `DEMO_MODE` in-memory fallback, JWT + `bcryptjs`, Helmet, env-driven CORS, and rate limiting on general/auth/`/api/map/*` routes.
- **Tests**: 17 backend Supertest API & security tests (`npm run test:backend`) + 8 frontend adapter & JWT session tests (`npm run test:frontend`).

---

## Quick Start

```bash
# Inside foodbridge/
cp .env.example .env
cp backend/.env.example backend/.env
cp web-portal/.env.example web-portal/.env

npm --prefix backend install
npm --prefix web-portal install

# Set DEMO_MODE=true in .env to run without PostgreSQL, or run migrations for Postgres:
# npm run db:setup && npm run db:seed

npm run dev:backend   # http://localhost:4000
npm run dev:portal    # http://localhost:5174
```

Run verification:
```bash
npm run test:frontend
npm run test:backend
npm run build
```

For production deployment instructions (Vercel + Render/Railway + PostgreSQL), see [docs/DEPLOY.md](docs/DEPLOY.md).

---

## Contributors

- **Saanvi Gupta**
- **Ishika Kalawatiya**
- **mjgangothri**
