<p align="left">
  <img src="web-portal/public/logo-mark.svg" alt="FoodBridge logo" width="48" height="48" />
</p>

# FoodBridge

**Turn surplus dining-hall and restaurant meals into verified community deliveries before food-safety countdowns expire.**

Live Reference Demo: <https://foodbridge-tan-beta.vercel.app/>

---

## The Problem FoodBridge Solves

Every evening, university dining halls, campus canteens, restaurants, and caterers discard edible surplus food because coordinating pickup logistics takes too long—while nearby shelters and food-insecure households face empty shelves.

FoodBridge connects **food providers**, **volunteer couriers**, and **community shelters** in one real-time coordination pipeline with live safety countdowns, atomic pickup claiming, interactive map routing, and audited impact tracking (UN SDG 2 & SDG 12).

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

- **mjgangothri**: Backend (Express API, PostgreSQL, authentication)
- **Saanvi Gupta**: [role to confirm]
- **Ishika Kalawatiya**: [role to confirm]
