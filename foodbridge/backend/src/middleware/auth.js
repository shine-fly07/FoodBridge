import crypto from "crypto";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { AppError } from "./errors.js";

export const JWT_ALGORITHM = "HS256";
export const JWT_ISSUER = "foodbridge-api";
export const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_COOKIE = "fb_refresh";
export const REFRESH_TOKEN_TTL_DAYS = 7;
export const REFRESH_TOKEN_MAX_AGE_MS = REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000;

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim()) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET must be set in production.");
  }
  return "foodbridge-super-secret-jwt-dev-key-2026-min32chars";
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
    },
    getJwtSecret(),
    {
      algorithm: JWT_ALGORITHM,
      issuer: JWT_ISSUER,
      expiresIn: ACCESS_TOKEN_TTL,
    }
  );
}

export function generateRefreshSecret() {
  return crypto.randomBytes(48).toString("base64url");
}

export function generateFamilyId() {
  return crypto.randomBytes(16).toString("hex");
}

export function hashRefreshToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== "string") return cookies;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

export function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/users",
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
  };
}

export function setRefreshCookie(res, rawToken) {
  res.cookie(REFRESH_TOKEN_COOKIE, rawToken, getRefreshCookieOptions());
}

export function clearRefreshCookie(res) {
  const { maxAge: _omit, ...opts } = getRefreshCookieOptions();
  res.clearCookie(REFRESH_TOKEN_COOKIE, opts);
}

/**
 * Prevents CSRF on cookie-authenticated endpoints (/refresh, /logout):
 * requires custom X-FoodBridge-CSRF header and validates Origin/Referer when present.
 */
export function verifyCsrfRequest(req, _res, next) {
  const csrfHeader = req.get("x-foodbridge-csrf");
  if (!csrfHeader || csrfHeader !== "1") {
    return next(new AppError("CSRF_REQUIRED", 403, "Missing CSRF protection header."));
  }

  const originHeader = req.get("origin");
  const refererHeader = req.get("referer");
  const candidate = originHeader || refererHeader;

  if (candidate) {
    let requestOrigin = "";
    try {
      requestOrigin = new URL(candidate).origin;
    } catch {
      return next(new AppError("CSRF_ORIGIN_MISMATCH", 403, "Invalid request origin."));
    }

    const configuredOrigins = (process.env.CORS_ORIGIN ?? "")
      .split(",")
      .map((s) => s.trim().replace(/\/+$/, ""))
      .filter(Boolean);

    const hostHeader = req.get("x-forwarded-host") || req.get("host");
    const proto = req.get("x-forwarded-proto") || req.protocol || "http";
    const sameHostOrigin = hostHeader ? `${proto}://${hostHeader}` : "";
    const isDevLocalOrigin =
      process.env.NODE_ENV !== "production" &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(requestOrigin);

    const isAllowed =
      isDevLocalOrigin ||
      (sameHostOrigin && requestOrigin === sameHostOrigin) ||
      configuredOrigins.includes(requestOrigin);

    if (!isAllowed) {
      return next(new AppError("CSRF_ORIGIN_MISMATCH", 403, "Request origin not permitted for session action."));
    }
  }

  next();
}

/**
 * Authenticates requests via Bearer JWT token (pinned HS256, issuer, sub).
 * Restricts optional x-user-id header fallback strictly to DEMO_MODE=true in non-production
 * when TEST_BYPASS_AUTH=true; ignored completely when DEMO_MODE is false or in production.
 */
export async function authenticate(req, _res, next) {
  const authHeader = req.get("authorization");
  let token = null;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.substring(7).trim();
  }

  const isDemoBypassAllowed =
    process.env.DEMO_MODE === "true" &&
    process.env.NODE_ENV !== "production" &&
    process.env.TEST_BYPASS_AUTH === "true";

  if (!token && isDemoBypassAllowed) {
    const rawId = req.get("x-user-id");
    if (rawId) {
      const { rows } = await pool.query("SELECT id, name, email, role, org, phone FROM users WHERE id = $1", [
        Number(rawId) || 1,
      ]);
      if (rows[0]) {
        req.user = rows[0];
        return next();
      }
    }
  }

  if (!token) {
    return next(new AppError("UNAUTHENTICATED", 401, "Authentication token required. Please sign in."));
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: [JWT_ALGORITHM],
      issuer: JWT_ISSUER,
    });
    const userId = Number(decoded.sub ?? decoded.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      return next(new AppError("INVALID_TOKEN", 401, "Invalid authentication token."));
    }

    const { rows } = await pool.query("SELECT id, name, email, role, org, phone FROM users WHERE id = $1", [userId]);

    if (!rows || rows.length === 0) {
      return next(new AppError("UNAUTHENTICATED", 401, "User session invalid or user deleted."));
    }

    req.user = rows[0];
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return next(new AppError("TOKEN_EXPIRED", 401, "Your session has expired. Please sign in again."));
    }
    return next(new AppError("INVALID_TOKEN", 401, "Invalid authentication token."));
  }
}

/**
 * Enforces role-based permissions.
 * @param  {...string} roles - Allowed roles (e.g. 'donor', 'volunteer', 'ngo')
 */
export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("UNAUTHENTICATED", 401, "Authentication required."));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          "UNAUTHORIZED",
          403,
          `Access restricted. Requires role: ${roles.join(" or ")}. Current role: ${req.user.role}`
        )
      );
    }

    next();
  };
}
