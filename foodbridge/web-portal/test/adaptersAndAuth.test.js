import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  toFiniteNumber,
  adaptListing,
  adaptListingsResponse,
  adaptImpactSummary,
  adaptMonthlyRow,
  adaptMonthlyImpact,
  adaptAuditSummary,
} from "../src/services/adapters.js";
import {
  getMemoryToken,
  setMemoryToken,
  clearMemoryToken,
  LEGACY_AUTH_STORAGE_KEYS,
  AUTH_SYNC_STORAGE_KEY,
  parseJwtPayload,
  isTokenExpired,
  shouldRefreshToken,
  clearLegacyAuthStorage,
  broadcastAuthEvent,
} from "../src/services/authSession.js";

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

function makeFakeJwt(payloadObj) {
  const encode = (obj) => Buffer.from(JSON.stringify(obj), "utf8").toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payloadObj)}.fake-signature`;
}

describe("FoodBridge Frontend Adapters", () => {
  it("unwraps backend { data, pagination } camelCase listings response", () => {
    const backendPayload = {
      data: [
        {
          id: 42,
          title: "60 Servings Veg Pulao",
          meals: 60,
          pickupAddress: "North Hostel Gate 2",
          notes: "Packed hot",
          expiresAt: "2026-12-06T18:00:00.000Z",
          status: "claimed",
          urgency: "yellow",
          minutesLeft: 95,
          donor: { id: 1, name: "Canteen Lead", org: "North Dining" },
          volunteer: { id: 2, name: "Courier Maya" },
          ngo: null,
          createdAt: "2026-12-06T16:00:00.000Z",
          claimedAt: "2026-12-06T16:10:00.000Z",
          collectedAt: null,
          distributedAt: null,
        },
      ],
      pagination: { total: 1, limit: 50, offset: 0, hasMore: false },
    };

    const { listings, pagination } = adaptListingsResponse(backendPayload);
    assert.equal(listings.length, 1);
    assert.equal(pagination.total, 1);
    assert.equal(pagination.hasMore, false);

    const item = listings[0];
    assert.equal(item.pickupAddress, "North Hostel Gate 2");
    assert.equal(item.pickup_address, "North Hostel Gate 2");
    assert.equal(item.expiresAt, "2026-12-06T18:00:00.000Z");
    assert.equal(item.expires_at, "2026-12-06T18:00:00.000Z");
    assert.equal(item.donor.name, "Canteen Lead");
    assert.equal(item.donor_name, "Canteen Lead");
    assert.equal(item.donor_org, "North Dining");
    assert.equal(item.volunteer.name, "Courier Maya");
    assert.equal(item.volunteer_name, "Courier Maya");
    assert.equal(item.ngo, null);
    assert.equal(item.ngo_org, null);
  });

  it("handles offline snake_case array payloads consistently", () => {
    const offlinePayload = [
      {
        id: 5,
        donor_id: 1,
        donor_name: "Green Valley Dining Hall",
        donor_org: "Campus Canteen",
        title: "30 Sandwiches",
        meals: "30",
        pickup_address: "West Wing",
        safe_until: "2026-12-06T19:00:00.000Z",
        status: "distributed",
        volunteer_id: 2,
        volunteer_name: "Courier Alex",
        ngo_id: 3,
        ngo_org: "Hope Community Shelter",
      },
    ];

    const { listings, pagination } = adaptListingsResponse(offlinePayload);
    assert.equal(listings.length, 1);
    assert.equal(pagination.total, 1);
    assert.equal(listings[0].meals, 30);
    assert.equal(listings[0].pickupAddress, "West Wing");
    assert.equal(listings[0].expiresAt, "2026-12-06T19:00:00.000Z");
    assert.equal(listings[0].ngo.org, "Hope Community Shelter");
    assert.equal(listings[0].ngo_org, "Hope Community Shelter");
  });

  it("handles null/empty listing payloads safely", () => {
    assert.equal(adaptListing(null), null);
    assert.deepEqual(adaptListingsResponse(null).listings, []);
    assert.deepEqual(adaptListingsResponse({}).listings, []);
  });

  it("prevents NaN in monthly impact adaptation for camelCase, snake_case, and incomplete rows", () => {
    const camelMonthly = adaptMonthlyImpact({
      monthly: [
        { month: "Aug", meals: 180, wasteKg: 72, co2eKg: 180 },
        { month: "Sep", meals: 340 }, // missing wasteKg & co2eKg
        { month: "Oct", meals: "invalid", wasteKg: undefined, co2eKg: NaN },
      ],
      totalMeals: 520,
      totalWasteKg: 208,
      totalCo2eKg: 520,
    });

    assert.equal(camelMonthly.monthly[0].wasteKg, 72);
    assert.equal(camelMonthly.monthly[0].waste_kg, 72);
    assert.equal(camelMonthly.monthly[0].co2eKg, 180);

    // Derived when missing
    assert.equal(camelMonthly.monthly[1].wasteKg, 136);
    assert.equal(camelMonthly.monthly[1].co2eKg, 340);

    // Zero fallback instead of NaN when invalid
    assert.equal(camelMonthly.monthly[2].meals, 0);
    assert.equal(camelMonthly.monthly[2].wasteKg, 0);
    assert.equal(camelMonthly.monthly[2].co2eKg, 0);
    assert.ok(!Number.isNaN(camelMonthly.monthly[2].co2eKg));

    const snakeRow = adaptMonthlyRow({ month: "Nov", meals: 100, waste_kg: 40 });
    assert.equal(snakeRow.wasteKg, 40);
    assert.equal(snakeRow.co2eKg, 100);
  });

  it("normalizes impact summary and audit summary without NaN", () => {
    const summary = adaptImpactSummary({
      available: 2,
      claimed: 1,
      mealsDiverted: 225,
      wasteKg: 90,
      co2eKg: 225,
    });
    assert.equal(summary.mealsDiverted, 225);
    assert.equal(summary.meals_diverted, 225);
    assert.equal(summary.waste_kg, 90);
    assert.equal(summary.co2e_kg, 225);
    assert.equal(summary.activeListings, 3);

    const emptySummary = adaptImpactSummary(undefined);
    assert.equal(emptySummary.mealsDiverted, 0);
    assert.equal(emptySummary.wasteKg, 0);
    assert.equal(emptySummary.co2eKg, 0);
    assert.equal(toFiniteNumber("abc", 0), 0);

    const audits = adaptAuditSummary({
      verified_meals: 50,
      total_kg: "20",
      audits: 2,
      recent: [{ location: "North Canteen" }, {}],
    });
    assert.equal(audits.total_kg, 20);
    assert.equal(audits.recent.length, 1);
    assert.equal(audits.recent[0].weight_kg, 0);
  });
});

describe("AuthSession In-Memory JWT & Cross-Tab Sync", () => {
  it("parses valid JWT payloads, detects expiration, and flags proactive refresh window", () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const validToken = makeFakeJwt({ sub: "7", role: "volunteer", exp: nowSec + 900 });
    const expiringSoonToken = makeFakeJwt({ sub: "7", role: "volunteer", exp: nowSec + 30 });
    const expiredToken = makeFakeJwt({ sub: "7", role: "volunteer", exp: nowSec - 60 });

    assert.equal(parseJwtPayload(validToken).sub, "7");
    assert.equal(isTokenExpired(validToken), false);
    assert.equal(shouldRefreshToken(validToken), false);

    assert.equal(isTokenExpired(expiringSoonToken), false);
    assert.equal(shouldRefreshToken(expiringSoonToken), true);

    assert.equal(isTokenExpired(expiredToken), true);
    assert.equal(shouldRefreshToken(expiredToken), true);
    assert.equal(isTokenExpired("not-a-jwt"), true);
    assert.equal(isTokenExpired("demo-offline-token"), true);
  });

  it("holds access tokens strictly in memory and wipes legacy persisted keys", () => {
    clearMemoryToken();
    assert.equal(getMemoryToken(), null);

    const token = makeFakeJwt({ sub: "1", role: "donor", exp: Math.floor(Date.now() / 1000) + 900 });
    setMemoryToken(token);
    assert.equal(getMemoryToken(), token);

    clearMemoryToken();
    assert.equal(getMemoryToken(), null);

    const dirtyStorage = createMemoryStorage({
      fb_token: "stale",
      fb_user: JSON.stringify({ id: 1 }),
      fb_user_id: "1",
      fb_user_role: "ngo",
      fb_theme: "dark",
    });
    clearLegacyAuthStorage(dirtyStorage);
    for (const k of LEGACY_AUTH_STORAGE_KEYS) {
      assert.equal(dirtyStorage.getItem(k), null);
    }
    assert.equal(dirtyStorage.getItem("fb_theme"), "dark");
  });

  it("broadcasts non-secret LOGIN and LOGOUT sync signals across tabs", () => {
    const storage = createMemoryStorage();
    const posted = [];
    broadcastAuthEvent("LOGOUT", {
      storage,
      channelFactory: () => ({
        postMessage: (msg) => posted.push(msg),
        close: () => {},
      }),
    });

    assert.equal(posted.length, 1);
    assert.equal(posted[0].type, "LOGOUT");
    assert.equal(posted[0].token, undefined);

    const synced = JSON.parse(storage.getItem(AUTH_SYNC_STORAGE_KEY));
    assert.equal(synced.type, "LOGOUT");
    assert.equal(synced.token, undefined);
  });
});
