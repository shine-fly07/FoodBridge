# FoodBridge Deployment Guide

For the full step-by-step production rollout checklist, see:
1. **Frontend (Vercel)**
   - **Root Directory**: `foodbridge/web-portal`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Environment Variables**: `VITE_API_URL=https://<your-backend-domain>`
   - **SPA Rewrites**: Configured in [web-portal/vercel.json](../web-portal/vercel.json) so direct navigation to `/donate`, `/courier`, `/ngo`, and `/impact` rewrites cleanly to `/index.html`.

2. **Database (Managed PostgreSQL — Neon / Supabase / Render)**
   - Provision PostgreSQL 15+ and copy `DATABASE_URL`.
   - Run schema migrations only (`db:setup`, never `db:seed` in production):
     ```bash
     DATABASE_URL="<postgres-uri>" npm --prefix foodbridge/backend run db:setup
     ```

3. **Backend API (Render / Railway — Node 20+)**
   - **Root Directory**: `foodbridge/backend`
   - **Install Command**: `npm install`
   - **Start Command**: `npm start`
   - **Required Production Variables** (see [backend/.env.example](../backend/.env.example)):
     - `NODE_ENV=production`
     - `PORT=4000`
     - `DATABASE_URL=<postgres-uri>`
     - `DEMO_MODE=false`
     - `CORS_ORIGIN=https://<your-vercel-domain>.vercel.app`
     - `JWT_SECRET=<random-secret-at-least-32-chars>`
     - `AUDIT_API_KEY=<random-audit-api-key>`

4. **Verification Order**
   1. Verify Postgres tables via `db:setup`.
   2. Verify `GET https://<backend>/api/health` returns `200` with `"mode": "live"`.
   3. Verify direct loads of `/donate`, `/courier`, `/ngo`, and `/impact` on Vercel return `200`.
   4. Lock `CORS_ORIGIN` on the backend to your exact Vercel origin, confirm untrusted origins get `403`, and run a full Signup -> Donate -> NGO -> Courier -> Impact verification flow.
