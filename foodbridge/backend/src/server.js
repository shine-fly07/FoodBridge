import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { fileURLToPath } from "url";
import path from "path";
import { readFileSync } from "fs";
import { validateEnvironment } from "./config/env.js";
import { pool, checkDbConnection } from "./config/db.js";
import { AppError, globalErrorHandler } from "./middleware/errors.js";
import { authenticate, requireRole, verifyCsrfRequest } from "./middleware/auth.js";
import { validateBody } from "./middleware/validation.js";
import {
  signupSchema,
  loginSchema,
  signupUser,
  loginUser,
  refreshSession,
  logoutUser,
  getMe,
  getPartners,
} from "./controllers/userController.js";
import {
  createListingSchema,
  acceptNgoSchema,
  listListings,
  createListing,
  acceptNgoListing,
  claimListing,
  arriveListing,
  collectListing,
  startDeliveryListing,
  arriveDropoffListing,
  deliverListing,
  distributeListing,
  cancelListing,
  notifyVolunteers,
  monthlyImpact,
  pipelineSummary,
  sweepExpiredListings,
} from "./controllers/listingController.js";
import {
  issueCertificate,
  getCertificateById,
} from "./controllers/certificateController.js";
import {
  reverseGeocode,
  geocodeAddress,
} from "./controllers/mapController.js";
import {
  submitScore,
  getLeaderboard,
  getImpactTotal,
} from "./controllers/scoreController.js";
import {
  bulkInsertAudits,
  getAuditSummary,
  requireApiKey,
} from "./controllers/auditController.js";

// Validate required environment variables at boot
validateEnvironment();

const app = express();
app.set("trust proxy", 1);

// Security headers
app.use(helmet());

// CORS configuration (driven by CORS_ORIGIN env var)
const allowedOrigins = (process.env.CORS_ORIGIN ?? "")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const isDemoCorsAllowed = process.env.DEMO_MODE === "true" && process.env.NODE_ENV !== "production";

app.use(
  cors((req, callback) => {
    const originHeader = req.get("origin");
    const corsOptions = {
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: isDemoCorsAllowed
        ? ["Content-Type", "Authorization", "X-FoodBridge-CSRF", "x-user-id", "x-api-key"]
        : ["Content-Type", "Authorization", "X-FoodBridge-CSRF", "x-api-key"],
    };

    if (!originHeader || allowedOrigins.length === 0) {
      return callback(null, { ...corsOptions, origin: true });
    }

    const normalized = originHeader.replace(/\/+$/, "");
    const hostHeader = req.get("x-forwarded-host") || req.get("host");
    const proto = req.get("x-forwarded-proto") || req.protocol || "https";
    const sameHostOrigin = hostHeader ? `${proto}://${hostHeader}` : "";

    if (
      allowedOrigins.includes(normalized) ||
      (process.env.VERCEL === "1" && sameHostOrigin && normalized === sameHostOrigin)
    ) {
      return callback(null, { ...corsOptions, origin: true });
    }

    return callback(new AppError("CORS_FORBIDDEN", 403, `Origin ${originHeader} is not allowed by CORS policy.`));
  })
);

// Body parser
app.use(express.json({ limit: "256kb" }));

// Rate limiting (general API & geocoding guards; auth login/signup unrestricted for testing/switching)
const isTestEnv =
  process.env.NODE_ENV === "test" ||
  Boolean(process.env.NODE_TEST_CONTEXT) ||
  process.argv.some((a) => a.includes("--test"));

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many session refresh attempts. Please sign in again later.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
});

const mapLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: {
    error: {
      code: "RATE_LIMITED",
      message: "Too many map geocoding requests. Please slow down.",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isTestEnv,
});

app.use("/api", apiLimiter);

// Health check endpoint
let pkgVersion = "0.1.0";
try {
  const pkgPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../package.json");
  pkgVersion = JSON.parse(readFileSync(pkgPath, "utf8")).version || "0.1.0";
} catch {
  // Fallback when bundled without backend/package.json adjacent
}
const isDemoEnv = process.env.DEMO_MODE === "true" && process.env.NODE_ENV !== "production";

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    status: "healthy",
    version: pkgVersion,
    mode: isDemoEnv ? "demo" : "live",
    timestamp: new Date().toISOString(),
  });
});

// --- Auth & Users ---
app.post("/api/users/signup", validateBody(signupSchema), signupUser);
app.post("/api/users", validateBody(signupSchema), signupUser); // backwards compatibility
app.post("/api/users/login", validateBody(loginSchema), loginUser);
app.post("/api/users/refresh", refreshLimiter, verifyCsrfRequest, refreshSession);
app.post("/api/users/logout", verifyCsrfRequest, logoutUser);
app.get("/api/users/me", authenticate, getMe);
app.get("/api/users/partners", getPartners);
app.get("/api/users", getPartners); // backwards-compatible safe partner summary

// --- Core Surplus Food Pipeline ---
app.get("/api/listings", listListings);
app.post("/api/listings", authenticate, requireRole("donor"), validateBody(createListingSchema), createListing);
app.post("/api/listings/:id/accept-ngo", authenticate, requireRole("ngo"), validateBody(acceptNgoSchema), acceptNgoListing);
app.post("/api/listings/:id/claim", authenticate, requireRole("volunteer"), claimListing);
app.post("/api/listings/:id/arrive", authenticate, requireRole("volunteer"), arriveListing);
app.post("/api/listings/:id/collect", authenticate, requireRole("volunteer"), collectListing);
app.post("/api/listings/:id/start-delivery", authenticate, requireRole("volunteer"), startDeliveryListing);
app.post("/api/listings/:id/arrive-dropoff", authenticate, requireRole("volunteer"), arriveDropoffListing);
app.post("/api/listings/:id/deliver", authenticate, requireRole("volunteer"), deliverListing);
app.post("/api/listings/:id/distribute", authenticate, requireRole("ngo"), distributeListing);
app.post("/api/listings/:id/cancel", authenticate, requireRole("donor"), cancelListing);
app.post("/api/volunteer-alerts", authenticate, requireRole("ngo"), notifyVolunteers);

// --- Map & Geocoding (Nominatim rate-limited & cached) ---
app.get("/api/map/reverse", mapLimiter, reverseGeocode);
app.get("/api/map/geocode", mapLimiter, geocodeAddress);

// --- Social Service Recognition Certificates ---
app.post("/api/certificates", authenticate, issueCertificate);
app.get("/api/certificates/:id", getCertificateById);

// --- Impact Metrics ---
app.get("/api/impact/summary", pipelineSummary);
app.get("/api/impact/monthly", monthlyImpact);

// --- Community Audit (Independent Verification) ---
app.post("/api/audits/bulk", requireApiKey, bulkInsertAudits);
app.get("/api/audits/summary", getAuditSummary);

// --- Engagement Game (Isolated from real meal totals) ---
app.post("/api/scores", submitScore);
app.get("/api/scores/leaderboard", getLeaderboard);
app.get("/api/scores/impact", getImpactTotal);

// 404 handler for unknown API routes
app.all("/api/*", (req, _res, next) => {
  next(new AppError("NOT_FOUND", 404, `Endpoint ${req.method} ${req.path} not found.`));
});

// Global Error Handler
app.use(globalErrorHandler);

// Expiry Sweeper (Requirement 4: Auto-expire overdue listings every 60 seconds in long-running mode)
let sweeperInterval = null;
if (!process.env.VERCEL && !isTestEnv) {
  sweeperInterval = setInterval(() => {
    sweepExpiredListings().catch((err) => {
      console.error("[ExpirySweeper] Background sweep failed:", err.message);
    });
  }, 60000);
  sweeperInterval.unref();
}

const port = Number(process.env.PORT) || 4000;
let server;

export { app, server };

export async function startServer() {
  await checkDbConnection().catch(() => {});
  return new Promise((resolve, reject) => {
    server = app.listen(port, () => {
      console.log(`FoodBridge API server listening on :${port}`);
      resolve(server);
    });
    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`[FATAL] Port ${port} is already in use. Run npm run kill:ports before starting.`);
      }
      reject(err);
    });
  });
}

// Start automatically if run directly as script
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain && !isTestEnv) {
  startServer().catch((err) => {
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  });
}

// Graceful shutdown
async function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}. Gracefully shutting down FoodBridge server...`);
  if (sweeperInterval) clearInterval(sweeperInterval);
  if (server) {
    server.close(async () => {
      console.log("HTTP server closed.");
      await pool.end().catch(() => {});
      console.log("Database connection pool closed.");
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
