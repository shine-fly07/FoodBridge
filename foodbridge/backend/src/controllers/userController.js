import bcrypt from "bcryptjs";
import { z } from "zod";
import { pool } from "../config/db.js";
import { AppError } from "../middleware/errors.js";
import {
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_MAX_AGE_MS,
  clearRefreshCookie,
  generateFamilyId,
  generateRefreshSecret,
  hashRefreshToken,
  parseCookies,
  setRefreshCookie,
  signToken,
} from "../middleware/auth.js";
import { FIELD_LIMITS } from "../../../shared/fieldLimits.js";

const isProduction = process.env.NODE_ENV === "production";
const BCRYPT_COST = 12;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("foodbridge-constant-time-dummy-password-placeholder", BCRYPT_COST);

// Per-account failed-login throttling (10 failed attempts per normalized email within 15 minutes)
const ACCOUNT_WINDOW_MS = 15 * 60 * 1000;
const ACCOUNT_MAX_FAILURES = 10;
const accountFailureMap = new Map();

function isDemoModeAllowed() {
  return process.env.DEMO_MODE === "true" && process.env.NODE_ENV !== "production";
}

function recordAccountFailure(emailKey) {
  const now = Date.now();
  const prev = (accountFailureMap.get(emailKey) || []).filter((ts) => now - ts < ACCOUNT_WINDOW_MS);
  prev.push(now);
  accountFailureMap.set(emailKey, prev);
  if (accountFailureMap.size > 2000) {
    const oldestKey = accountFailureMap.keys().next().value;
    accountFailureMap.delete(oldestKey);
  }
}

function isAccountThrottled(emailKey) {
  const now = Date.now();
  const recent = (accountFailureMap.get(emailKey) || []).filter((ts) => now - ts < ACCOUNT_WINDOW_MS);
  if (recent.length === 0) {
    accountFailureMap.delete(emailKey);
    return false;
  }
  accountFailureMap.set(emailKey, recent);
  return recent.length >= ACCOUNT_MAX_FAILURES;
}

function clearAccountFailures(emailKey) {
  accountFailureMap.delete(emailKey);
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    org: user.org ?? null,
    phone: user.phone ?? null,
    ...(user.created_at ? { createdAt: user.created_at } : {}),
  };
}

async function issueSessionTokens(user, res, familyId = null) {
  const rawRefresh = generateRefreshSecret();
  const tokenHash = hashRefreshToken(rawRefresh);
  const nextFamilyId = familyId || generateFamilyId();
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

  await pool.query(
    `INSERT INTO refresh_tokens (user_id, family_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [user.id, nextFamilyId, tokenHash, expiresAt]
  );

  setRefreshCookie(res, rawRefresh);
  return signToken(user);
}

const optionalTrimmed = (maxLen, label) =>
  z
    .string()
    .trim()
    .max(maxLen, `Keep ${label} under ${maxLen} characters.`)
    .optional()
    .or(z.literal(""));

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(FIELD_LIMITS.signupNameMin, `Enter a name of at least ${FIELD_LIMITS.signupNameMin} characters.`)
    .max(FIELD_LIMITS.signupNameMax, `Keep your name under ${FIELD_LIMITS.signupNameMax} characters.`),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(FIELD_LIMITS.signupEmailMax, `Keep email under ${FIELD_LIMITS.signupEmailMax} characters.`),
  password: z
    .string()
    .min(FIELD_LIMITS.signupPasswordMin, `Choose a password of at least ${FIELD_LIMITS.signupPasswordMin} characters.`)
    .max(FIELD_LIMITS.signupPasswordMax, `Keep password under ${FIELD_LIMITS.signupPasswordMax} characters.`),
  role: z.enum(["donor", "volunteer", "ngo"], {
    message: "Choose donor, volunteer, or ngo as your role.",
  }),
  org: optionalTrimmed(FIELD_LIMITS.signupOrgMax, "organization name"),
  phone: optionalTrimmed(FIELD_LIMITS.signupPhoneMax, "phone number"),
});

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address.")
      .max(FIELD_LIMITS.signupEmailMax, `Keep email under ${FIELD_LIMITS.signupEmailMax} characters.`)
      .optional(),
    password: z.string().min(1, "Enter your password.").max(FIELD_LIMITS.signupPasswordMax).optional(),
    demoRole: z.enum(["donor", "volunteer", "ngo"]).optional(),
  })
  .refine((data) => Boolean(data.demoRole) || Boolean(data.email && data.password), {
    message: "Enter your email address and password to sign in.",
  });

/**
 * Register a new user with bcrypt cost-12 password hash and issue 15m JWT + httpOnly refresh cookie.
 */
export async function signupUser(req, res, next) {
  const { name, email, password, role, org, phone } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const existing = await pool.query("SELECT id FROM users WHERE LOWER(email) = LOWER($1)", [normalizedEmail]);

    if (existing.rows && existing.rows.length > 0) {
      throw new AppError("EMAIL_EXISTS", 409, "An account with this email address already exists.");
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

    const { rows } = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, org, phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, email, role, org, phone, created_at`,
      [name, normalizedEmail, passwordHash, role, org || null, phone || null]
    );

    const user = rows[0];
    const token = await issueSessionTokens(user, res);

    res.status(201).json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    if (err.code === "23505") {
      return next(new AppError("EMAIL_EXISTS", 409, "An account with this email address already exists."));
    }
    next(err);
  }
}

/**
 * Authenticate user with email + password (constant-time on unknown email) or demoRole in local demo mode.
 */
export async function loginUser(req, res, next) {
  const { email, password, demoRole } = req.body;

  try {
    // 1. Local development Demo Quick Login (strictly forbidden in production / when DEMO_MODE !== true)
    if (demoRole) {
      if (!isDemoModeAllowed() || isProduction) {
        throw new AppError(
          "DEMO_DISABLED",
          403,
          "Demo role quick-login is disabled in this environment. Sign in with your email and password."
        );
      }

      const { rows } = await pool.query(
        "SELECT id, name, email, password_hash, role, org, phone FROM users WHERE role = $1 ORDER BY id ASC LIMIT 1",
        [demoRole]
      );

      if (!rows || rows.length === 0) {
        throw new AppError("NOT_FOUND", 404, `No demo user seeded for role: ${demoRole}. Run db:seed first.`);
      }

      const user = rows[0];
      const token = await issueSessionTokens(user, res);

      return res.json({
        token,
        user: serializeUser(user),
      });
    }

    // 2. Standard Email + Password Login
    const normalizedEmail = String(email || "").trim().toLowerCase();
    if (isAccountThrottled(normalizedEmail)) {
      throw new AppError(
        "RATE_LIMITED",
        429,
        "Too many failed sign-in attempts for this email. Wait 15 minutes and try again."
      );
    }

    const { rows } = await pool.query(
      "SELECT id, name, email, password_hash, role, org, phone FROM users WHERE LOWER(email) = LOWER($1)",
      [normalizedEmail]
    );

    const user = rows?.[0] || null;
    const hashToCheck = user?.password_hash || DUMMY_PASSWORD_HASH;
    const passwordMatch = await bcrypt.compare(password, hashToCheck);

    if (!user || !passwordMatch) {
      recordAccountFailure(normalizedEmail);
      throw new AppError("INVALID_CREDENTIALS", 401, "Invalid email or password.");
    }

    clearAccountFailures(normalizedEmail);
    const token = await issueSessionTokens(user, res);

    res.json({
      token,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Rotate httpOnly refresh cookie and return fresh 15m access JWT + user profile.
 * Detects refresh-token reuse and revokes the full token family on replay.
 */
export async function refreshSession(req, res, next) {
  const rawToken = parseCookies(req.get("cookie"))[REFRESH_TOKEN_COOKIE];
  if (!rawToken) {
    clearRefreshCookie(res);
    return next(new AppError("UNAUTHENTICATED", 401, "No active session found. Please sign in."));
  }

  const tokenHash = hashRefreshToken(rawToken);

  try {
    const { rows } = await pool.query(
      `SELECT id, user_id, family_id, token_hash, expires_at, revoked_at, replaced_by_id
       FROM refresh_tokens
       WHERE token_hash = $1`,
      [tokenHash]
    );

    const existing = rows?.[0];
    if (!existing) {
      clearRefreshCookie(res);
      return next(new AppError("UNAUTHENTICATED", 401, "Session is invalid or has expired. Please sign in."));
    }

    if (existing.revoked_at) {
      // Reuse of a rotated/revoked token: revoke the entire family chain immediately
      await pool.query(
        "UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
        [existing.family_id]
      );
      clearRefreshCookie(res);
      return next(new AppError("TOKEN_REUSE", 401, "Session invalidated for security. Please sign in again."));
    }

    if (new Date(existing.expires_at).getTime() <= Date.now()) {
      await pool.query(
        "UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
        [existing.family_id]
      );
      clearRefreshCookie(res);
      return next(new AppError("TOKEN_EXPIRED", 401, "Your session expired. Please sign in again."));
    }

    const userRes = await pool.query(
      "SELECT id, name, email, role, org, phone FROM users WHERE id = $1",
      [existing.user_id]
    );
    const user = userRes.rows?.[0];
    if (!user) {
      await pool.query(
        "UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
        [existing.family_id]
      );
      clearRefreshCookie(res);
      return next(new AppError("UNAUTHENTICATED", 401, "Account no longer exists. Please sign in."));
    }

    const nextRawRefresh = generateRefreshSecret();
    const nextTokenHash = hashRefreshToken(nextRawRefresh);
    const nextExpiresAt = new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const insertRes = await client.query(
        `INSERT INTO refresh_tokens (user_id, family_id, token_hash, expires_at)
         VALUES ($1, $2, $3, $4)
         RETURNING id`,
        [user.id, existing.family_id, nextTokenHash, nextExpiresAt]
      );
      const newTokenId = insertRes.rows[0].id;

      const revokeOldRes = await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = now(), replaced_by_id = $2
         WHERE id = $1 AND revoked_at IS NULL
         RETURNING id`,
        [existing.id, newTokenId]
      );

      if (!revokeOldRes.rowCount) {
        await client.query("ROLLBACK");
        await pool.query(
          "UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
          [existing.family_id]
        );
        clearRefreshCookie(res);
        return next(new AppError("TOKEN_REUSE", 401, "Session invalidated for security. Please sign in again."));
      }

      await client.query("COMMIT");
    } catch (txErr) {
      await client.query("ROLLBACK").catch(() => {});
      throw txErr;
    } finally {
      client.release();
    }

    setRefreshCookie(res, nextRawRefresh);
    const accessToken = signToken(user);

    res.json({
      token: accessToken,
      user: serializeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Revoke the active refresh token family and clear the session cookie.
 */
export async function logoutUser(req, res, next) {
  const rawToken = parseCookies(req.get("cookie"))[REFRESH_TOKEN_COOKIE];
  try {
    if (rawToken) {
      const tokenHash = hashRefreshToken(rawToken);
      const { rows } = await pool.query("SELECT family_id FROM refresh_tokens WHERE token_hash = $1", [tokenHash]);
      if (rows?.[0]?.family_id) {
        await pool.query(
          "UPDATE refresh_tokens SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
          [rows[0].family_id]
        );
      }
    }
    clearRefreshCookie(res);
    res.json({ ok: true });
  } catch (err) {
    clearRefreshCookie(res);
    next(err);
  }
}

/**
 * Retrieve authenticated user's own profile.
 */
export async function getMe(req, res) {
  res.json({
    user: serializeUser(req.user),
  });
}

/**
 * Restricted listing: only returns public organizational partner summaries.
 * Never dumps raw emails or passwords.
 */
export async function getPartners(_req, res, next) {
  try {
    const { rows } = await pool.query(
      `SELECT id, name, role, org FROM users
       WHERE org IS NOT NULL
       ORDER BY id ASC LIMIT 30`
    );
    res.json({ data: rows });
  } catch (err) {
    next(err);
  }
}
