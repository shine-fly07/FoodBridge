export const LEGACY_AUTH_STORAGE_KEYS = [
  "fb_token",
  "fb_user",
  "fb_user_id",
  "fb_user_role",
  "fb_mock_listings",
  "fb_certificates",
];

export const AUTH_SYNC_CHANNEL = "foodbridge_auth";
export const AUTH_SYNC_STORAGE_KEY = "fb_auth_sync";

const TAB_ID =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `tab-${Math.random().toString(36).slice(2)}-${Date.now()}`;

// Short-lived access JWT lives strictly in JS memory (never in localStorage or URLs).
let memoryAccessToken = null;

export function getMemoryToken() {
  return memoryAccessToken;
}

export function setMemoryToken(token) {
  memoryAccessToken = typeof token === "string" && token.trim() ? token.trim() : null;
  return memoryAccessToken;
}

export function clearMemoryToken() {
  memoryAccessToken = null;
}

/**
 * Decode a JWT payload for client-side expiry scheduling only (never trusts signature).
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
  } catch {
    return null;
  }
}

/**
 * Check whether an access JWT is missing, malformed, or past its `exp` claim.
 */
export function isTokenExpired(token, nowMs = Date.now()) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return true;
  return payload.exp * 1000 <= nowMs;
}

/**
 * Determine whether an access token should be silently refreshed proactively.
 */
export function shouldRefreshToken(token, nowMs = Date.now(), bufferMs = 60_000) {
  const payload = parseJwtPayload(token);
  if (!payload || typeof payload.exp !== "number") return true;
  return payload.exp * 1000 - nowMs <= bufferMs;
}

/**
 * Remove any legacy or leftover persisted auth keys from browser storage.
 */
export function clearLegacyAuthStorage(storage) {
  if (!storage) return;
  for (const key of LEGACY_AUTH_STORAGE_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }
}

/**
 * Broadcast a non-secret auth state change ("LOGIN" or "LOGOUT") to other open tabs.
 */
export function broadcastAuthEvent(type, { channelFactory, storage } = {}) {
  const payload = { type, tabId: TAB_ID, ts: Date.now(), nonce: Math.random().toString(36).slice(2, 8) };

  try {
    if (channelFactory) {
      const ch = channelFactory(AUTH_SYNC_CHANNEL);
      ch.postMessage(payload);
      ch.close?.();
    } else if (typeof BroadcastChannel === "function") {
      const ch = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      ch.postMessage(payload);
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }

  const targetStorage = storage || (typeof window !== "undefined" ? window.localStorage : null);
  if (targetStorage) {
    try {
      targetStorage.setItem(AUTH_SYNC_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }
}

/**
 * Subscribe to cross-tab auth events ("LOGIN" / "LOGOUT") using BroadcastChannel + storage fallback.
 */
export function subscribeAuthSync(onEvent) {
  if (typeof window === "undefined") return () => {};
  let lastSeenNonce = null;

  const emitIfForeign = (data) => {
    if (!data || typeof data !== "object") return;
    if (data.tabId === TAB_ID) return;
    if (data.nonce && data.nonce === lastSeenNonce) return;
    lastSeenNonce = data.nonce || null;
    if (data.type === "LOGIN" || data.type === "LOGOUT") {
      onEvent(data);
    }
  };

  let channel = null;
  if (typeof BroadcastChannel === "function") {
    try {
      channel = new BroadcastChannel(AUTH_SYNC_CHANNEL);
      channel.onmessage = (event) => emitIfForeign(event?.data);
    } catch {
      channel = null;
    }
  }

  const handleStorage = (event) => {
    if (event.key !== AUTH_SYNC_STORAGE_KEY || !event.newValue) return;
    try {
      emitIfForeign(JSON.parse(event.newValue));
    } catch {
      // Ignore malformed storage payload
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    if (channel) {
      try {
        channel.close();
      } catch {}
    }
    window.removeEventListener("storage", handleStorage);
  };
}
