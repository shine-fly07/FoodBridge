/**
 * FoodBridge Unified API Client
 *
 * Uses short-lived in-memory access JWTs paired with an httpOnly rotating refresh cookie.
 * Performs zero offline/mock authentication fallbacks: when the backend is unavailable,
 * surfaces explicit API status without fabricating sessions or data.
 */

import {
  adaptListing,
  adaptListingsResponse,
  adaptImpactSummary,
  adaptMonthlyImpact,
  adaptAuditSummary,
} from "./adapters";
import {
  getMemoryToken,
  setMemoryToken,
  clearMemoryToken,
  shouldRefreshToken,
} from "./authSession";

const API_BASE = (import.meta?.env?.VITE_API_URL || "").replace(/\/+$/, "");
const CSRF_HEADER = { "X-FoodBridge-CSRF": "1" };
const AUTH_NON_RETRY_PATHS = new Set([
  "/api/users/login",
  "/api/users/signup",
  "/api/users",
  "/api/users/refresh",
  "/api/users/logout",
]);

let apiStatus = { reachable: null, mode: null };
const statusListeners = new Set();
let inFlightRefresh = null;

function updateApiStatus(next) {
  if (apiStatus.reachable === next.reachable && apiStatus.mode === next.mode) return;
  apiStatus = next;
  statusListeners.forEach((cb) => cb(apiStatus));
}

export function subscribeApiStatus(callback) {
  statusListeners.add(callback);
  callback(apiStatus);
  return () => statusListeners.delete(callback);
}

export function getApiStatus() {
  return apiStatus;
}

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`, { credentials: "include" });
    if (res.ok) {
      const data = await res.json().catch(() => ({ ok: true }));
      const mode = data?.mode === "demo" ? "demo" : "live";
      updateApiStatus({ reachable: true, mode });
      return data;
    }
    updateApiStatus({ reachable: false, mode: null });
    return null;
  } catch {
    updateApiStatus({ reachable: false, mode: null });
    return null;
  }
}

/**
 * Refresh the in-memory access JWT using the httpOnly rotating refresh cookie.
 * Coalesces concurrent refresh callers into a single HTTP request.
 */
export async function refreshAccessToken({ throwOnError = false } = {}) {
  if (inFlightRefresh) {
    return inFlightRefresh;
  }

  inFlightRefresh = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/users/refresh`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...CSRF_HEADER,
        },
      });

      const data = await res.json().catch(() => ({}));
      updateApiStatus({
        reachable: true,
        mode: apiStatus.mode || "live",
      });

      if (!res.ok || !data?.token) {
        clearMemoryToken();
        if (throwOnError) {
          const err = new Error(data?.error?.message || "Your session has expired. Please sign in again.");
          err.status = res.status;
          err.code = data?.error?.code || "UNAUTHENTICATED";
          throw err;
        }
        return null;
      }

      setMemoryToken(data.token);
      return data;
    } catch (err) {
      if (!err.status) {
        updateApiStatus({ reachable: false, mode: null });
      }
      clearMemoryToken();
      if (throwOnError) throw err;
      return null;
    }
  })().finally(() => {
    inFlightRefresh = null;
  });

  return inFlightRefresh;
}

function buildApiError(res, data) {
  const message =
    typeof data.error === "object"
      ? data.error?.message || "Request failed."
      : data.error || data.message || `Request failed with status ${res.status}.`;
  const err = new Error(message);
  err.status = res.status;
  err.code = data.error?.code || data.code;
  err.details = data.error?.details || data.details;
  err.data = data;
  return err;
}

/**
 * Execute HTTP API requests with automatic proactive / single-retry silent refresh on 401.
 */
export async function apiCall(path, { method = "GET", body, skipAuthRefresh = false } = {}) {
  const canRefresh = !skipAuthRefresh && !AUTH_NON_RETRY_PATHS.has(path);

  // Proactively refresh if an access token exists in memory and is near/past expiry
  const existingToken = getMemoryToken();
  if (canRefresh && existingToken && shouldRefreshToken(existingToken)) {
    await refreshAccessToken();
  }

  const executeFetch = async (bearerToken) => {
    const headers = { "Content-Type": "application/json" };
    if (path.startsWith("/api/users/")) {
      Object.assign(headers, CSRF_HEADER);
    }
    if (bearerToken) {
      headers["Authorization"] = `Bearer ${bearerToken}`;
    }

    return fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  let res;
  const activeToken = getMemoryToken();
  try {
    res = await executeFetch(activeToken);
  } catch {
    updateApiStatus({ reachable: false, mode: null });
    const netErr = new Error("Unable to reach the FoodBridge server. Check your connection and try again.");
    netErr.code = "NETWORK_ERROR";
    throw netErr;
  }

  updateApiStatus({
    reachable: true,
    mode: apiStatus.mode || "live",
  });

  // On 401 for an expired/stale access token during an active session, attempt one shared silent refresh
  if (res.status === 401 && canRefresh && activeToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed?.token) {
      try {
        res = await executeFetch(refreshed.token);
      } catch {
        updateApiStatus({ reachable: false, mode: null });
        const netErr = new Error("Unable to reach the FoodBridge server. Check your connection and try again.");
        netErr.code = "NETWORK_ERROR";
        throw netErr;
      }
    } else {
      const data = await res.json().catch(() => ({}));
      const err = buildApiError(res, data);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("foodbridge:session-expired", { detail: { message: err.message } }));
      }
      throw err;
    }
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = buildApiError(res, data);
    if (res.status === 401 && !AUTH_NON_RETRY_PATHS.has(path) && activeToken) {
      clearMemoryToken();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("foodbridge:session-expired", { detail: { message: err.message } }));
      }
    }
    throw err;
  }

  return data;
}

/* -------------------------------------------------------------------------- */
/* High-Level API Helpers                                                     */
/* -------------------------------------------------------------------------- */

export async function fetchListings() {
  const res = await apiCall("/api/listings", { skipAuthRefresh: true });
  return adaptListingsResponse(res).listings;
}

export async function createListing(data) {
  const mins =
    Number(data.expiresInMinutes) ||
    (data.safe_until
      ? Math.max(15, Math.min(1440, Math.floor((new Date(data.safe_until) - Date.now()) / 60000)))
      : 120);
  const payload = {
    title: data.title,
    meals: Number(data.meals),
    pickupAddress: data.pickupAddress || data.pickup_address,
    pickupLatitude: data.pickupLatitude ?? undefined,
    pickupLongitude: data.pickupLongitude ?? undefined,
    notes: data.notes || null,
    expiresInMinutes: mins,
  };
  const created = await apiCall("/api/listings", {
    method: "POST",
    body: payload,
  });
  return adaptListing(created);
}

export async function acceptNgoListing(id, payload) {
  const updated = await apiCall(`/api/listings/${id}/accept-ngo`, {
    method: "POST",
    body: payload,
  });
  return adaptListing(updated);
}

export async function claimListing(id) {
  const updated = await apiCall(`/api/listings/${id}/claim`, { method: "POST" });
  return adaptListing(updated);
}

export async function arriveListing(id) {
  const updated = await apiCall(`/api/listings/${id}/arrive`, { method: "POST" });
  return adaptListing(updated);
}

export async function collectListing(id) {
  const updated = await apiCall(`/api/listings/${id}/collect`, { method: "POST" });
  return adaptListing(updated);
}

export async function startDeliveryListing(id) {
  const updated = await apiCall(`/api/listings/${id}/start-delivery`, { method: "POST" });
  return adaptListing(updated);
}

export async function arriveDropoffListing(id) {
  const updated = await apiCall(`/api/listings/${id}/arrive-dropoff`, { method: "POST" });
  return adaptListing(updated);
}

export async function deliverListing(id) {
  const updated = await apiCall(`/api/listings/${id}/deliver`, { method: "POST" });
  return adaptListing(updated);
}

export async function distributeListing(id) {
  const updated = await apiCall(`/api/listings/${id}/distribute`, { method: "POST" });
  return adaptListing(updated);
}

export async function notifyVolunteersForListing(listingId) {
  return apiCall("/api/volunteer-alerts", {
    method: "POST",
    body: { listingId },
  });
}

export async function issueLanternCertificate({ name, lanternId }) {
  const res = await apiCall("/api/certificates", {
    method: "POST",
    body: { name, lanternId },
  });
  return res?.certificate || res;
}

const geocodeCache = new Map();
let lastGeocodeRequestAt = 0;

export async function reverseGeocodeCoords(lat, lng) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  const cacheKey = `${numLat.toFixed(4)},${numLng.toFixed(4)}`;

  if (geocodeCache.has(cacheKey)) {
    return geocodeCache.get(cacheKey);
  }

  const elapsed = Date.now() - lastGeocodeRequestAt;
  if (elapsed < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 1000 - elapsed));
  }
  lastGeocodeRequestAt = Date.now();

  try {
    const res = await fetch(
      `${API_BASE}/api/map/reverse?lat=${encodeURIComponent(numLat)}&lng=${encodeURIComponent(numLng)}`
    );
    if (res.ok) {
      const data = await res.json();
      if (data?.address) {
        geocodeCache.set(cacheKey, data.address);
        return data.address;
      }
    }
  } catch {
    // Fall back to direct Nominatim below if map proxy route unavailable
  }

  try {
    const nom = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(numLat)}&lon=${encodeURIComponent(numLng)}`,
      { headers: { "Accept-Language": "en" } }
    );
    if (nom.ok) {
      const data = await nom.json();
      if (data?.display_name) {
        geocodeCache.set(cacheKey, data.display_name);
        return data.display_name;
      }
    }
  } catch {
    // Fall back to coordinates string
  }

  return `${numLat.toFixed(5)}, ${numLng.toFixed(5)}`;
}

export async function cancelListing(id) {
  const updated = await apiCall(`/api/listings/${id}/cancel`, { method: "POST" });
  return adaptListing(updated);
}

export async function loginUser(credentials) {
  return apiCall("/api/users/login", {
    method: "POST",
    body: credentials,
    skipAuthRefresh: true,
  });
}

export async function registerUser(userData) {
  return apiCall("/api/users/signup", {
    method: "POST",
    body: userData,
    skipAuthRefresh: true,
  });
}

export async function logoutUser() {
  try {
    await apiCall("/api/users/logout", {
      method: "POST",
      skipAuthRefresh: true,
    });
  } finally {
    clearMemoryToken();
  }
}

export async function fetchCurrentUser() {
  return apiCall("/api/users/me");
}

export async function fetchImpactSummary() {
  const res = await apiCall("/api/impact/summary", { skipAuthRefresh: true });
  return adaptImpactSummary(res);
}

export async function fetchMonthlyImpact() {
  const res = await apiCall("/api/impact/monthly", { skipAuthRefresh: true });
  return adaptMonthlyImpact(res);
}

export async function fetchAuditSummary() {
  const res = await apiCall("/api/audits/summary", { skipAuthRefresh: true });
  return adaptAuditSummary(res);
}

export async function fetchPartners() {
  const res = await apiCall("/api/users/partners", { skipAuthRefresh: true });
  return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
}
