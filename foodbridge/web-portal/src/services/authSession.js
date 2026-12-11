export const DEMO_OFFLINE_TOKEN = "demo-offline-token";

export const AUTH_STORAGE_KEYS = {
  token: "fb_token",
  user: "fb_user",
  userId: "fb_user_id",
  role: "fb_user_role",
};

/**
 * Decode a JWT payload without verifying its signature (client-side expiry check only).
 * Returns null when the token is malformed or not a JWT.
 */
export function parseJwtPayload(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json =
      typeof atob === "function"
        ? atob(padded)
        : Buffer.from(padded, "base64").toString("utf8");
    const payload = JSON.parse(json);
    return payload && typeof payload === "object" ? payload : null;
  } catch (_e) {
    return null;
  }
}

/**
 * Check whether a JWT is malformed or past its `exp` timestamp.
 * Offline demo tokens are not JWTs and are handled separately.
 */
export function isTokenExpired(token, nowMs = Date.now()) {
  if (!token || token === DEMO_OFFLINE_TOKEN) return false;
  const payload = parseJwtPayload(token);
  if (!payload) return true;
  if (typeof payload.exp === "number" && payload.exp * 1000 <= nowMs) {
    return true;
  }
  return false;
}

/**
 * Clear all persisted auth keys from storage.
 */
export function clearSessionStorage(storage) {
  if (!storage) return;
  storage.removeItem(AUTH_STORAGE_KEYS.token);
  storage.removeItem(AUTH_STORAGE_KEYS.user);
  storage.removeItem(AUTH_STORAGE_KEYS.userId);
  storage.removeItem(AUTH_STORAGE_KEYS.role);
}

/**
 * Persist an authenticated user and optional JWT to storage.
 */
export function persistSessionStorage(storage, user, token) {
  if (!storage) return;
  if (token) {
    storage.setItem(AUTH_STORAGE_KEYS.token, token);
  }
  if (user) {
    storage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user));
    if (user.id != null) {
      storage.setItem(AUTH_STORAGE_KEYS.userId, String(user.id));
    }
    if (user.role) {
      storage.setItem(AUTH_STORAGE_KEYS.role, user.role);
    }
  }
}

/**
 * Restore a valid session from storage. Returns `{ user, token, role }`.
 * Never fabricates a logged-in user when no token exists, and clears expired tokens.
 */
export function readStoredSession(storage, nowMs = Date.now()) {
  if (!storage) return { user: null, token: null, role: "donor" };

  const token = storage.getItem(AUTH_STORAGE_KEYS.token);
  const storedRole = storage.getItem(AUTH_STORAGE_KEYS.role) || "donor";

  if (!token) {
    // Clean up any orphaned user record left without a token
    storage.removeItem(AUTH_STORAGE_KEYS.user);
    storage.removeItem(AUTH_STORAGE_KEYS.userId);
    return { user: null, token: null, role: storedRole };
  }

  if (token !== DEMO_OFFLINE_TOKEN && isTokenExpired(token, nowMs)) {
    clearSessionStorage(storage);
    return { user: null, token: null, role: "donor" };
  }

  let user = null;
  try {
    const rawUser = storage.getItem(AUTH_STORAGE_KEYS.user);
    if (rawUser) user = JSON.parse(rawUser);
  } catch (_e) {
    user = null;
  }

  if (!user && token !== DEMO_OFFLINE_TOKEN) {
    const payload = parseJwtPayload(token);
    if (payload?.id && payload?.role) {
      user = {
        id: payload.id,
        name: payload.name || "FoodBridge User",
        email: payload.email || "",
        role: payload.role,
        org: payload.org || null,
      };
    }
  }

  if (!user) {
    clearSessionStorage(storage);
    return { user: null, token: null, role: "donor" };
  }

  return {
    user,
    token,
    role: user.role || storedRole,
  };
}
