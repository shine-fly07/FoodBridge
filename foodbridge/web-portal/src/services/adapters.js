import { calculateWasteKg, calculateCo2eKg } from "../constants/impact.js";
import { buildShortAddressLabel } from "../../../shared/fieldLimits.js";

/**
 * Extract field-level validation errors from an API Validation Error (`details: [{ field, message }]`).
 */
export function extractFieldErrors(err) {
  const out = {};
  if (Array.isArray(err?.details)) {
    for (const item of err.details) {
      if (item?.field && item?.message && !out[item.field]) {
        out[item.field] = item.message;
      }
    }
  }
  return out;
}

/**
 * Coerce a value to a finite number, returning `fallback` when missing or NaN.
 */
export function toFiniteNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Normalize a listing from either the hardened backend API (camelCase + nested objects)
 * or the offline fallback store (snake_case + flat fields) into a unified shape.
 */
export function adaptListing(raw) {
  if (!raw || typeof raw !== "object") return null;

  const donorObj =
    raw.donor && typeof raw.donor === "object"
      ? {
          id: raw.donor.id ?? raw.donor_id ?? null,
          name: raw.donor.name ?? raw.donor_name ?? "Food Donor",
          org: raw.donor.org ?? raw.donor_org ?? null,
          phone: raw.donor.phone ?? raw.donor_phone ?? null,
        }
      : {
          id: raw.donor_id ?? null,
          name: raw.donor_name ?? "Food Donor",
          org: raw.donor_org ?? null,
          phone: raw.donor_phone ?? null,
        };

  const hasVolunteer =
    (raw.volunteer && typeof raw.volunteer === "object") ||
    raw.volunteer_id != null ||
    Boolean(raw.volunteer_name);
  const volunteerObj = hasVolunteer
    ? {
        id: raw.volunteer?.id ?? raw.volunteer_id ?? null,
        name: raw.volunteer?.name ?? raw.volunteer_name ?? "Courier",
        phone: raw.volunteer?.phone ?? raw.volunteer_phone ?? null,
      }
    : null;

  const hasNgo =
    (raw.ngo && typeof raw.ngo === "object") ||
    raw.ngo_id != null ||
    Boolean(raw.ngo_org);
  const ngoObj = hasNgo
    ? {
        id: raw.ngo?.id ?? raw.ngo_id ?? null,
        org: raw.ngo?.org ?? raw.ngo_org ?? "Community Shelter",
        name: raw.ngo?.name ?? raw.ngo_name ?? null,
        phone: raw.ngo?.phone ?? raw.ngo_phone ?? null,
      }
    : null;

  const pickupAddress = raw.pickupAddress ?? raw.pickup_address ?? "";
  const pickupShortLabel =
    raw.pickupShortLabel ?? raw.pickup_short_label ?? buildShortAddressLabel(pickupAddress);
  const dropoffAddress = raw.dropoffAddress ?? raw.dropoff_address ?? null;
  const dropoffShortLabel =
    raw.dropoffShortLabel ??
    raw.dropoff_short_label ??
    (dropoffAddress ? buildShortAddressLabel(dropoffAddress) : null);
  const pickupLatitude = raw.pickupLatitude ?? raw.pickup_latitude ?? null;
  const pickupLongitude = raw.pickupLongitude ?? raw.pickup_longitude ?? null;
  const dropoffLatitude = raw.dropoffLatitude ?? raw.dropoff_latitude ?? null;
  const dropoffLongitude = raw.dropoffLongitude ?? raw.dropoff_longitude ?? null;
  const expiresAt = raw.expiresAt ?? raw.expires_at ?? raw.safe_until ?? null;
  const createdAt = raw.createdAt ?? raw.created_at ?? null;
  const acceptedAt = raw.acceptedAt ?? raw.accepted_at ?? null;
  const claimedAt = raw.claimedAt ?? raw.claimed_at ?? null;
  const arrivedAtPickupAt = raw.arrivedAtPickupAt ?? raw.arrived_at_pickup_at ?? null;
  const collectedAt = raw.collectedAt ?? raw.collected_at ?? null;
  const outForDeliveryAt = raw.outForDeliveryAt ?? raw.out_for_delivery_at ?? null;
  const arrivedAtDropoffAt = raw.arrivedAtDropoffAt ?? raw.arrived_at_dropoff_at ?? null;
  const deliveredAt = raw.deliveredAt ?? raw.delivered_at ?? null;
  const distributedAt = raw.distributedAt ?? raw.distributed_at ?? null;

  return {
    ...raw,
    id: raw.id,
    title: raw.title ?? "",
    meals: toFiniteNumber(raw.meals, 0),
    status: raw.status ?? "available",
    notes: raw.notes ?? null,
    urgency: raw.urgency ?? null,
    minutesLeft: raw.minutesLeft != null ? toFiniteNumber(raw.minutesLeft, 0) : null,

    // Canonical camelCase + nested entities
    pickupAddress,
    pickupShortLabel,
    dropoffAddress,
    dropoffShortLabel,
    pickupLatitude: pickupLatitude != null ? Number(pickupLatitude) : null,
    pickupLongitude: pickupLongitude != null ? Number(pickupLongitude) : null,
    dropoffLatitude: dropoffLatitude != null ? Number(dropoffLatitude) : null,
    dropoffLongitude: dropoffLongitude != null ? Number(dropoffLongitude) : null,
    expiresAt,
    donor: donorObj,
    volunteer: volunteerObj,
    ngo: ngoObj,
    createdAt,
    acceptedAt,
    claimedAt,
    arrivedAtPickupAt,
    collectedAt,
    outForDeliveryAt,
    arrivedAtDropoffAt,
    deliveredAt,
    distributedAt,

    // Backwards-compatible aliases
    pickup_address: pickupAddress,
    dropoff_address: dropoffAddress,
    pickup_latitude: pickupLatitude != null ? Number(pickupLatitude) : null,
    pickup_longitude: pickupLongitude != null ? Number(pickupLongitude) : null,
    dropoff_latitude: dropoffLatitude != null ? Number(dropoffLatitude) : null,
    dropoff_longitude: dropoffLongitude != null ? Number(dropoffLongitude) : null,
    expires_at: expiresAt,
    safe_until: expiresAt,
    donor_id: donorObj.id,
    donor_name: donorObj.name,
    donor_org: donorObj.org,
    volunteer_id: volunteerObj?.id ?? null,
    volunteer_name: volunteerObj?.name ?? null,
    ngo_id: ngoObj?.id ?? null,
    ngo_org: ngoObj?.org ?? null,
    created_at: createdAt,
    accepted_at: acceptedAt,
    claimed_at: claimedAt,
    arrived_at_pickup_at: arrivedAtPickupAt,
    collected_at: collectedAt,
    out_for_delivery_at: outForDeliveryAt,
    arrived_at_dropoff_at: arrivedAtDropoffAt,
    delivered_at: deliveredAt,
    distributed_at: distributedAt,
  };
}

/**
 * Normalize a listings collection response from either `{ data, pagination }`
 * or a plain array into `{ listings, pagination }`.
 */
export function adaptListingsResponse(payload) {
  let rawList = [];
  if (Array.isArray(payload)) {
    rawList = payload;
  } else if (payload && Array.isArray(payload.data)) {
    rawList = payload.data;
  } else if (payload && Array.isArray(payload.listings)) {
    rawList = payload.listings;
  }

  const listings = rawList.map(adaptListing).filter(Boolean);
  const rawPagination = payload && !Array.isArray(payload) ? payload.pagination : null;

  return {
    listings,
    pagination: rawPagination
      ? {
          total: toFiniteNumber(rawPagination.total, listings.length),
          limit: toFiniteNumber(rawPagination.limit, listings.length || 50),
          offset: toFiniteNumber(rawPagination.offset, 0),
          hasMore: Boolean(rawPagination.hasMore),
        }
      : {
          total: listings.length,
          limit: listings.length || 50,
          offset: 0,
          hasMore: false,
        },
  };
}

/**
 * Normalize `/api/impact/summary` response (camelCase or snake_case) without NaN.
 */
export function adaptImpactSummary(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const mealsDiverted = toFiniteNumber(
    src.mealsDiverted ?? src.meals_diverted ?? src.meals,
    0
  );
  const wasteKg = toFiniteNumber(
    src.wasteKg ?? src.waste_kg,
    calculateWasteKg(mealsDiverted)
  );
  const co2eKg = toFiniteNumber(
    src.co2eKg ?? src.co2e_kg,
    calculateCo2eKg(mealsDiverted)
  );
  const available = toFiniteNumber(src.available, 0);
  const claimed = toFiniteNumber(src.claimed, 0);
  const collected = toFiniteNumber(src.collected, 0);
  const distributed = toFiniteNumber(src.distributed, 0);
  const activeListings = toFiniteNumber(
    src.activeListings ?? src.active_listings,
    available + claimed
  );

  return {
    available,
    claimed,
    collected,
    distributed,
    activeListings,
    active_listings: activeListings,
    mealsDiverted,
    meals_diverted: mealsDiverted,
    meals: mealsDiverted,
    wasteKg,
    waste_kg: wasteKg,
    co2eKg,
    co2e_kg: co2eKg,
  };
}

/**
 * Normalize a single monthly impact row, computing wasteKg and co2eKg when missing.
 */
export function adaptMonthlyRow(row) {
  const src = row && typeof row === "object" ? row : {};
  const meals = toFiniteNumber(src.meals, 0);
  const wasteKg = toFiniteNumber(
    src.wasteKg ?? src.waste_kg,
    calculateWasteKg(meals)
  );
  const co2eKg = toFiniteNumber(
    src.co2eKg ?? src.co2e_kg,
    calculateCo2eKg(meals)
  );

  return {
    month: String(src.month ?? ""),
    meals,
    wasteKg,
    waste_kg: wasteKg,
    co2eKg,
    co2e_kg: co2eKg,
  };
}

/**
 * Normalize `/api/impact/monthly` response (camelCase or snake_case) without NaN.
 */
export function adaptMonthlyImpact(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const monthly = Array.isArray(src.monthly) ? src.monthly.map(adaptMonthlyRow) : [];
  const totalMeals = toFiniteNumber(
    src.totalMeals ?? src.meals_diverted ?? src.meals,
    0
  );
  const totalWasteKg = toFiniteNumber(
    src.totalWasteKg ?? src.wasteKg ?? src.waste_kg,
    calculateWasteKg(totalMeals)
  );
  const totalCo2eKg = toFiniteNumber(
    src.totalCo2eKg ?? src.co2eKg ?? src.co2e_kg,
    calculateCo2eKg(totalMeals)
  );

  return {
    monthly,
    totalMeals,
    meals_diverted: totalMeals,
    meals: totalMeals,
    totalWasteKg,
    wasteKg: totalWasteKg,
    waste_kg: totalWasteKg,
    totalCo2eKg,
    co2eKg: totalCo2eKg,
    co2e_kg: totalCo2eKg,
  };
}

/**
 * Normalize `/api/audits/summary` response with finite numeric fallbacks.
 */
export function adaptAuditSummary(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const recent = Array.isArray(src.recent)
    ? src.recent
        .filter((rec) => rec && (rec.audit_date || rec.location || rec.food_type))
        .map((rec) => ({
          audit_date: String(rec.audit_date ?? ""),
          location: String(rec.location ?? ""),
          food_type: String(rec.food_type ?? ""),
          weight_kg: toFiniteNumber(rec.weight_kg, 0),
          meals_served: toFiniteNumber(rec.meals_served, 0),
        }))
    : [];

  return {
    verified_meals: toFiniteNumber(src.verified_meals, 0),
    total_kg: toFiniteNumber(src.total_kg, 0),
    audits: toFiniteNumber(src.audits, 0),
    recent,
  };
}
