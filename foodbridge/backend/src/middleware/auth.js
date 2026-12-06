import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { AppError } from "./errors.js";

function getJwtSecret() {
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
      id: user.id,
      role: user.role,
      email: user.email,
      name: user.name,
      org: user.org,
    },
    getJwtSecret(),
    { expiresIn: "24h" }
  );
}

/**
 * Authenticates requests via Bearer JWT token.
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
    const decoded = jwt.verify(token, getJwtSecret());
    const { rows } = await pool.query("SELECT id, name, email, role, org, phone FROM users WHERE id = $1", [
      decoded.id,
    ]);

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
