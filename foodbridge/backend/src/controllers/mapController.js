import { z } from "zod";
import { AppError } from "../middleware/errors.js";

const reverseQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

const geocodeQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(2, "Search query must be at least 2 characters.")
    .max(120, "Search query cannot exceed 120 characters."),
});

const NOMINATIM_USER_AGENT = "FoodBridge/0.1.0 (https://github.com/shine-fly07/FoodBridge; hello@foodbridge.org)";
const MAX_CACHE_ENTRIES = 500;
const geocodeCache = new Map();
let lastNominatimCallAt = 0;

function getRefererHeader(req) {
  const configured = (process.env.CORS_ORIGIN || "").split(",")[0]?.trim();
  return configured || req.get("origin") || "http://localhost:5174";
}

function setBoundedCache(key, value) {
  if (geocodeCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = geocodeCache.keys().next().value;
    geocodeCache.delete(firstKey);
  }
  geocodeCache.set(key, value);
}

async function waitForNominatimSlot() {
  const elapsed = Date.now() - lastNominatimCallAt;
  if (elapsed < 1000) {
    await new Promise((resolve) => setTimeout(resolve, 1000 - elapsed));
  }
  lastNominatimCallAt = Date.now();
}

/**
 * Reverse geocode lat/lng using Nominatim with >=1s rate limit, caching, and compliant headers.
 * GET /api/map/reverse?lat=...&lng=...
 */
export async function reverseGeocode(req, res, next) {
  const parsed = reverseQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return next(new AppError("VALIDATION_ERROR", 400, "Valid lat and lng query parameters are required."));
  }

  const { lat, lng } = parsed.data;
  const cacheKey = `rev:${lat.toFixed(4)},${lng.toFixed(4)}`;

  if (geocodeCache.has(cacheKey)) {
    return res.json({
      ...geocodeCache.get(cacheKey),
      cached: true,
    });
  }

  const fallbackAddress = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

  try {
    await waitForNominatimSlot();
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": NOMINATIM_USER_AGENT,
        Referer: getRefererHeader(req),
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.json({ address: fallbackAddress, lat, lng, source: "fallback" });
    }

    const data = await response.json();
    const result = {
      address: data?.display_name || fallbackAddress,
      lat,
      lng,
      source: "nominatim",
    };
    setBoundedCache(cacheKey, result);
    res.json({ ...result, cached: false });
  } catch (_err) {
    res.json({ address: fallbackAddress, lat, lng, source: "fallback" });
  }
}

/**
 * Forward geocode a search string using Nominatim with >=1s rate limit and caching.
 * GET /api/map/geocode?q=...
 */
export async function geocodeAddress(req, res, next) {
  const parsed = geocodeQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return next(new AppError("VALIDATION_ERROR", 400, "Search query parameter 'q' is required."));
  }

  const query = parsed.data.q;
  const cacheKey = `geo:${query.toLowerCase()}`;

  if (geocodeCache.has(cacheKey)) {
    return res.json({
      results: geocodeCache.get(cacheKey),
      cached: true,
    });
  }

  try {
    await waitForNominatimSlot();
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": NOMINATIM_USER_AGENT,
        Referer: getRefererHeader(req),
        "Accept-Language": "en",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return res.json({ results: [], source: "fallback" });
    }

    const data = await response.json();
    const results = Array.isArray(data)
      ? data.map((item) => ({
          address: item.display_name,
          lat: Number(item.lat),
          lng: Number(item.lon),
        }))
      : [];
    setBoundedCache(cacheKey, results);
    res.json({ results, cached: false });
  } catch (_err) {
    res.json({ results: [], source: "fallback" });
  }
}
