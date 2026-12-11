import { test, describe, before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../src/server.js";
import { validateEnvironment } from "../src/config/env.js";

describe("FoodBridge Hardened API Test Suite", () => {
  let donorToken = "";
  let volunteerToken = "";
  let ngoToken = "";
  let testListingId = null;

  before(async () => {
    // Authenticate demo roles to obtain JWT tokens
    const donorRes = await request(app)
      .post("/api/users/login")
      .send({ demoRole: "donor" });
    assert.equal(donorRes.status, 200, "Donor demo login failed");
    donorToken = donorRes.body.token;

    const volunteerRes = await request(app)
      .post("/api/users/login")
      .send({ demoRole: "volunteer" });
    assert.equal(volunteerRes.status, 200, "Volunteer demo login failed");
    volunteerToken = volunteerRes.body.token;

    const ngoRes = await request(app)
      .post("/api/users/login")
      .send({ demoRole: "ngo" });
    assert.equal(ngoRes.status, 200, "NGO demo login failed");
    ngoToken = ngoRes.body.token;
  });

  test("1. System Health Check: GET /api/health", async () => {
    const res = await request(app).get("/api/health");
    assert.equal(res.status, 200);
    assert.equal(res.body.ok, true);
    assert.equal(res.body.status, "healthy");
    assert.ok(res.body.timestamp);
  });

  test("2. User Signup & Duplicate Email Guard: POST /api/users/signup", async () => {
    const testEmail = `newuser_${Date.now()}@foodbridge.org`;

    // Successful registration
    const signupRes = await request(app)
      .post("/api/users/signup")
      .send({
        name: "Test Partner Chef",
        email: testEmail,
        password: "securePassword123",
        role: "donor",
        org: "City Bakery",
      });
    assert.equal(signupRes.status, 201);
    assert.ok(signupRes.body.token, "Expected token in signup response");
    assert.equal(signupRes.body.user.email, testEmail);
    assert.equal(signupRes.body.user.password_hash, undefined, "password_hash must never leak");

    // Duplicate email returns 409
    const dupRes = await request(app)
      .post("/api/users/signup")
      .send({
        name: "Duplicate User",
        email: testEmail,
        password: "securePassword123",
        role: "donor",
      });
    assert.equal(dupRes.status, 409);
    assert.equal(dupRes.body.error.code, "EMAIL_EXISTS");
  });

  test("3. User Login & Password Verification: POST /api/users/login", async () => {
    // Valid login
    const validLogin = await request(app)
      .post("/api/users/login")
      .send({
        email: "donor@foodbridge.org",
        password: "password123",
      });
    assert.equal(validLogin.status, 200);
    assert.ok(validLogin.body.token);
    assert.equal(validLogin.body.user.role, "donor");

    // Invalid password returns 401
    const invalidLogin = await request(app)
      .post("/api/users/login")
      .send({
        email: "donor@foodbridge.org",
        password: "wrongPassword!",
      });
    assert.equal(invalidLogin.status, 401);
    assert.equal(invalidLogin.body.error.code, "INVALID_CREDENTIALS");
  });

  test("4. Auth Guard & Role Verification: GET /api/users/me & Safe Partners", async () => {
    // Without token returns 401
    const noToken = await request(app).get("/api/users/me");
    assert.equal(noToken.status, 401);
    assert.equal(noToken.body.error.code, "UNAUTHENTICATED");

    // With valid token returns profile
    const withToken = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${donorToken}`);
    assert.equal(withToken.status, 200);
    assert.equal(withToken.body.user.role, "donor");

    // Safe partners endpoint returns public info only (no emails or passwords)
    const partners = await request(app).get("/api/users/partners");
    assert.equal(partners.status, 200);
    assert.ok(Array.isArray(partners.body.data));
    if (partners.body.data.length > 0) {
      assert.equal(partners.body.data[0].email, undefined);
      assert.equal(partners.body.data[0].password_hash, undefined);
    }
  });

  test("5. Role Enforcement: Volunteers cannot create listings", async () => {
    const res = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${volunteerToken}`)
      .send({
        title: "Unauthorized Food Listing",
        meals: 20,
        pickupAddress: "Main Gate",
        expiresInMinutes: 60,
      });
    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, "UNAUTHORIZED");
  });

  test("6. Listing Creation & Owner Cancellation", async () => {
    // Donor creates listing
    const createRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "30 Servings Fresh Salad & Bread",
        meals: 30,
        pickupAddress: "Dining Hall B Loading Bay",
        notes: "Kept chilled, ready now.",
        expiresInMinutes: 120,
      });
    assert.equal(createRes.status, 201);
    const listing = createRes.body;
    assert.equal(listing.status, "available");
    assert.equal(listing.meals, 30);

    // Volunteer tries to cancel -> 403
    const badCancel = await request(app)
      .post(`/api/listings/${listing.id}/cancel`)
      .set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(badCancel.status, 403);

    // Donor cancels own listing -> 200
    const cancelRes = await request(app)
      .post(`/api/listings/${listing.id}/cancel`)
      .set("Authorization", `Bearer ${donorToken}`);
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.status, "cancelled");
  });

  test("7. Concurrency & Race Condition Guard: 10 concurrent claim requests", async () => {
    // Step 1: Donor creates a fresh listing for race test
    const createRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "Hot Soup & Rice for 45 people",
        meals: 45,
        pickupAddress: "Campus Center East",
        expiresInMinutes: 90,
      });
    assert.equal(createRes.status, 201);
    testListingId = createRes.body.id;

    // Step 2: Fire 10 concurrent claim requests simultaneously
    const claimPromises = Array.from({ length: 10 }, () =>
      request(app)
        .post(`/api/listings/${testListingId}/claim`)
        .set("Authorization", `Bearer ${volunteerToken}`)
    );

    const responses = await Promise.all(claimPromises);

    // Step 3: Verify atomic locking guarantees exactly 1 winner (200) and 9 conflicts (409)
    const successCount = responses.filter((r) => r.status === 200).length;
    const conflictCount = responses.filter((r) => r.status === 409).length;

    assert.equal(successCount, 1, `Expected exactly 1 claim success, got ${successCount}`);
    assert.equal(conflictCount, 9, `Expected exactly 9 claim conflicts (409), got ${conflictCount}`);
  });

  test("8. Full Food Rescue Pipeline: Claim -> Collect -> Distribute", async () => {
    // Current status is 'claimed' from the race test winner
    // Attempting to distribute before collection fails with 409
    const earlyDistribute = await request(app)
      .post(`/api/listings/${testListingId}/distribute`)
      .set("Authorization", `Bearer ${ngoToken}`);
    assert.equal(earlyDistribute.status, 409);

    // Volunteer collects food
    const collectRes = await request(app)
      .post(`/api/listings/${testListingId}/collect`)
      .set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(collectRes.status, 200);
    assert.equal(collectRes.body.status, "collected");

    // NGO distributes food
    const distributeRes = await request(app)
      .post(`/api/listings/${testListingId}/distribute`)
      .set("Authorization", `Bearer ${ngoToken}`);
    assert.equal(distributeRes.status, 200);
    assert.equal(distributeRes.body.status, "distributed");
  });

  test("9. Impact Metrics & Canonical Formula Verification", async () => {
    const summary = await request(app).get("/api/impact/summary");
    assert.equal(summary.status, 200);
    assert.ok(typeof summary.body.mealsDiverted === "number");
    assert.ok(typeof summary.body.wasteKg === "number");
    assert.ok(typeof summary.body.co2eKg === "number");

    // Environmental math verification (0.4 kg/meal and 2.5 kg CO2e/kg waste)
    const expectedWaste = Math.round(summary.body.mealsDiverted * 0.4 * 10) / 10;
    const expectedCo2e = Math.round(expectedWaste * 2.5 * 10) / 10;
    assert.equal(summary.body.wasteKg, expectedWaste);
    assert.equal(summary.body.co2eKg, expectedCo2e);
  });

  test("10. Community Physical Audit: Bulk Sync & Duplicate Handling", async () => {
    const sampleRows = [
      {
        audit_date: "2026-11-20",
        location: "Green Valley Dining Hall",
        volunteer: "Courier Alex",
        food_type: "Prepared Meals",
        weight_kg: 18.5,
        meals_served: 45,
        notes: "Direct handover verified",
      },
      {
        audit_date: "2026-11-21",
        location: "Faculty Club West",
        volunteer: "Courier Alex",
        food_type: "Sandwiches",
        weight_kg: 12.0,
        meals_served: 30,
        notes: "All sealed and fresh",
      },
    ];

    const auditKey = process.env.AUDIT_API_KEY || "foodbridge-secret-key-2026";

    // Unauthorized without key
    const noKey = await request(app).post("/api/audits/bulk").send({ rows: sampleRows });
    assert.equal(noKey.status, 401);

    // Initial bulk insert with valid key
    const firstSync = await request(app)
      .post("/api/audits/bulk")
      .set("x-api-key", auditKey)
      .send({ rows: sampleRows });
    assert.equal(firstSync.status, 200);
    assert.equal(firstSync.body.inserted, 2);

    // Resyncing identical rows gracefully skips duplicates (ON CONFLICT DO NOTHING)
    const secondSync = await request(app)
      .post("/api/audits/bulk")
      .set("x-api-key", auditKey)
      .send({ rows: sampleRows });
    assert.equal(secondSync.status, 200);
    assert.equal(secondSync.body.inserted, 0, "Duplicate rows should be skipped");
    assert.equal(secondSync.body.totalProcessed, 2);
  });

  test("11. Side Game Scores: Isolation from real meal totals", async () => {
    // Record initial platform meals
    const beforeImpact = await request(app).get("/api/impact/summary");
    const platformMealsBefore = beforeImpact.body.mealsDiverted;

    // Submit a game score
    const gameRes = await request(app)
      .post("/api/scores")
      .send({
        playerName: "SpeedyPlayer",
        points: 450,
        itemsSaved: 20,
        itemsWasted: 2,
      });
    assert.equal(gameRes.status, 201);
    assert.ok(gameRes.body.estimatedMeals > 0);

    // Query game impact endpoint
    const gameImpact = await request(app).get("/api/scores/impact");
    assert.equal(gameImpact.status, 200);
    assert.ok(gameImpact.body.gamesPlayed >= 1);

    // Confirm real platform meal total was NOT affected by game scores
    const afterImpact = await request(app).get("/api/impact/summary");
    assert.equal(afterImpact.body.mealsDiverted, platformMealsBefore, "Game score must NOT count towards platform meals");
  });

  test("12. Lantern Certificates: POST /api/certificates & GET /api/certificates/:id", async () => {
    // Unauthenticated rejected
    const unauth = await request(app)
      .post("/api/certificates")
      .send({ name: "Alex", lanternId: "hope" });
    assert.equal(unauth.status, 401);

    // Zod validation rejects invalid lanternId and short name
    const badInput = await request(app)
      .post("/api/certificates")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({ name: "A", lanternId: "invalid_lantern" });
    assert.equal(badInput.status, 422);
    assert.equal(badInput.body.error.code, "VALIDATION_ERROR");

    // Valid certificate issued
    const created = await request(app)
      .post("/api/certificates")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({ name: "Campus Canteen Lead", lanternId: "hope" });
    assert.equal(created.status, 201);
    assert.equal(created.body.verified, true);
    assert.equal(created.body.certificate.lanternId, "hope");
    assert.equal(created.body.certificate.role, "donor");
    assert.ok(created.body.certificate.id.startsWith("FB-HOPE-"));

    // Public verification lookup succeeds
    const lookup = await request(app).get(`/api/certificates/${created.body.certificate.id}`);
    assert.equal(lookup.status, 200);
    assert.equal(lookup.body.verified, true);
    assert.equal(lookup.body.certificate.name, "Campus Canteen Lead");

    // Unknown ID returns 404
    const missing = await request(app).get("/api/certificates/FB-HOPE-DOESNOTEXIST");
    assert.equal(missing.status, 404);
  });

  test("13. Extended Geo-Tracked Pipeline: NGO Accept -> Claim -> Arrive -> Collect -> Deliver -> Distribute", async () => {
    const postRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "80 Servings Vegetable Khichdi",
        meals: 80,
        pickupAddress: "Hostel 2 Loading Gate",
        pickupLatitude: 12.9716,
        pickupLongitude: 77.5946,
        expiresInMinutes: 150,
      });
    assert.equal(postRes.status, 201);
    assert.equal(postRes.body.pickupLatitude, 12.9716);
    const id = postRes.body.id;

    // NGO accepts & sets drop-off coordinates
    const acceptRes = await request(app)
      .post(`/api/listings/${id}/accept-ngo`)
      .set("Authorization", `Bearer ${ngoToken}`)
      .send({
        dropoffAddress: "Hope Shelter Kitchen",
        dropoffLatitude: 12.981,
        dropoffLongitude: 77.602,
      });
    assert.equal(acceptRes.status, 200);
    assert.equal(acceptRes.body.status, "accepted");
    assert.equal(acceptRes.body.dropoffAddress, "Hope Shelter Kitchen");

    // NGO notifies volunteers
    const alertRes = await request(app)
      .post("/api/volunteer-alerts")
      .set("Authorization", `Bearer ${ngoToken}`)
      .send({ listingId: id });
    assert.equal(alertRes.status, 200);
    assert.equal(alertRes.body.notified, true);

    // Volunteer claims, arrives, collects, starts delivery, arrives drop-off, delivers
    const claimRes = await request(app).post(`/api/listings/${id}/claim`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(claimRes.status, 200);

    const arriveRes = await request(app).post(`/api/listings/${id}/arrive`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(arriveRes.status, 200);
    assert.equal(arriveRes.body.status, "arrived_at_pickup");

    const collectRes = await request(app).post(`/api/listings/${id}/collect`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(collectRes.status, 200);
    assert.equal(collectRes.body.status, "collected");

    const startRes = await request(app).post(`/api/listings/${id}/start-delivery`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(startRes.status, 200);
    assert.equal(startRes.body.status, "out_for_delivery");

    const dropRes = await request(app).post(`/api/listings/${id}/arrive-dropoff`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(dropRes.status, 200);
    assert.equal(dropRes.body.status, "arrived_at_dropoff");

    const deliverRes = await request(app).post(`/api/listings/${id}/deliver`).set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(deliverRes.status, 200);
    assert.equal(deliverRes.body.status, "delivered");

    const distRes = await request(app).post(`/api/listings/${id}/distribute`).set("Authorization", `Bearer ${ngoToken}`);
    assert.equal(distRes.status, 200);
    assert.equal(distRes.body.status, "distributed");
  });

  test("14. Map Validation & Env-Driven CORS Policy", async () => {
    const badCoords = await request(app).get("/api/map/reverse?lat=999&lng=77.5");
    assert.equal(badCoords.status, 400);
    assert.equal(badCoords.body.error.code, "VALIDATION_ERROR");

    const allowedOrigin = (process.env.CORS_ORIGIN || "http://localhost:5174").split(",")[0].trim();
    const okCors = await request(app)
      .get("/api/health")
      .set("Origin", allowedOrigin);
    assert.equal(okCors.status, 200);
    assert.equal(okCors.headers["access-control-allow-origin"], allowedOrigin);

    if (process.env.CORS_ORIGIN) {
      const blockedCors = await request(app)
        .get("/api/health")
        .set("Origin", "https://malicious-example.invalid");
      assert.equal(blockedCors.status, 403);
      assert.equal(blockedCors.body.error.code, "CORS_FORBIDDEN");
    }
  });

  test("15. Security Hardening: Production Env Guard & x-user-id Restriction", async () => {
    assert.throws(
      () =>
        validateEnvironment(
          {
            NODE_ENV: "production",
            PORT: "4000",
            DATABASE_URL: "postgres://user:pass@localhost:5432/foodbridge",
            AUDIT_API_KEY: "prod-audit-key-strong-value-1234",
            CORS_ORIGIN: "https://foodbridge.example.com",
          },
          { exitOnFailure: false }
        ),
      /JWT_SECRET/
    );

    assert.throws(
      () =>
        validateEnvironment(
          {
            NODE_ENV: "production",
            PORT: "4000",
            DATABASE_URL: "postgres://user:pass@localhost:5432/foodbridge",
            JWT_SECRET: "your-secure-jwt-secret-at-least-32-characters",
            AUDIT_API_KEY: "prod-audit-key-strong-value-1234",
            CORS_ORIGIN: "https://foodbridge.example.com",
          },
          { exitOnFailure: false }
        ),
      /default or placeholder/
    );

    assert.throws(
      () =>
        validateEnvironment(
          {
            NODE_ENV: "production",
            PORT: "4000",
            DATABASE_URL: "postgres://user:pass@localhost:5432/foodbridge",
            JWT_SECRET: "a-very-strong-non-default-production-jwt-secret-999",
            AUDIT_API_KEY: "prod-audit-key-strong-value-1234",
            CORS_ORIGIN: "https://foodbridge.example.com",
            DEMO_MODE: "true",
          },
          { exitOnFailure: false }
        ),
      /DEMO_MODE=true is forbidden/
    );

    // x-user-id must be ignored whenever DEMO_MODE is false
    const prevDemo = process.env.DEMO_MODE;
    const prevBypass = process.env.TEST_BYPASS_AUTH;
    try {
      process.env.DEMO_MODE = "false";
      process.env.TEST_BYPASS_AUTH = "true";
      const bypassAttempt = await request(app)
        .get("/api/users/me")
        .set("x-user-id", "1");
      assert.equal(bypassAttempt.status, 401);
      assert.equal(bypassAttempt.body.error.code, "UNAUTHENTICATED");
    } finally {
      process.env.DEMO_MODE = prevDemo;
      if (prevBypass === undefined) delete process.env.TEST_BYPASS_AUTH;
      else process.env.TEST_BYPASS_AUTH = prevBypass;
    }

    // Verify CORS preflight allowedHeaders excludes x-user-id when DEMO_MODE is not enabled at boot
    const preflight = await request(app)
      .options("/api/health")
      .set("Origin", (process.env.CORS_ORIGIN || "http://localhost:5174").split(",")[0].trim())
      .set("Access-Control-Request-Method", "GET");
    assert.equal(preflight.status, 204);
    const allowHeaders = String(preflight.headers["access-control-allow-headers"] || "").toLowerCase();
    if (process.env.DEMO_MODE !== "true" || process.env.NODE_ENV === "production") {
      assert.ok(!allowHeaders.includes("x-user-id"));
    } else {
      assert.ok(allowHeaders.includes("x-user-id"));
    }
  });

  test("16. Pipeline Authorization: Logged-Out 401, Role 403 & Owner Checks", async () => {
    // Sign up a second volunteer and second NGO to test ownership checks
    const ts = Date.now();
    const vol2Signup = await request(app).post("/api/users/signup").send({
      name: "Second Courier",
      email: `vol2_${ts}@foodbridge.org`,
      password: "securePassword123",
      role: "volunteer",
      org: "Campus Cyclists",
    });
    assert.equal(vol2Signup.status, 201);
    const volunteer2Token = vol2Signup.body.token;

    const ngo2Signup = await request(app).post("/api/users/signup").send({
      name: "Second Shelter",
      email: `ngo2_${ts}@foodbridge.org`,
      password: "securePassword123",
      role: "ngo",
      org: "Eastside Shelter",
    });
    assert.equal(ngo2Signup.status, 201);
    const ngo2Token = ngo2Signup.body.token;

    // Create a fresh donation as donor
    const createRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "Auth Check Surplus Trays",
        meals: 18,
        pickupAddress: "North Dining Pavilion",
        expiresInMinutes: 120,
      });
    assert.equal(createRes.status, 201);
    const id = createRes.body.id;

    // Logged-out users receive 401 on protected pipeline & alert endpoints
    for (const ep of [
      { method: "post", path: `/api/listings/${id}/accept-ngo`, body: { dropoffAddress: "X" } },
      { method: "post", path: `/api/listings/${id}/arrive` },
      { method: "post", path: `/api/listings/${id}/start-delivery` },
      { method: "post", path: `/api/listings/${id}/arrive-dropoff` },
      { method: "post", path: `/api/listings/${id}/deliver` },
      { method: "post", path: "/api/volunteer-alerts", body: { listingId: id } },
    ]) {
      const unauthRes = await request(app)[ep.method](ep.path).send(ep.body || {});
      assert.equal(unauthRes.status, 401, `Expected 401 on ${ep.path}`);
    }

    // Donors cannot act as NGOs
    const donorAcceptRes = await request(app)
      .post(`/api/listings/${id}/accept-ngo`)
      .set("Authorization", `Bearer ${donorToken}`)
      .send({ dropoffAddress: "Unauthorized Shelter" });
    assert.equal(donorAcceptRes.status, 403);
    assert.equal(donorAcceptRes.body.error.code, "UNAUTHORIZED");

    const donorAlertRes = await request(app)
      .post("/api/volunteer-alerts")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({ listingId: id });
    assert.equal(donorAlertRes.status, 403);

    // NGO 1 accepts, claims, and alerts
    const acceptRes = await request(app)
      .post(`/api/listings/${id}/accept-ngo`)
      .set("Authorization", `Bearer ${ngoToken}`)
      .send({ dropoffAddress: "Hope Community Shelter" });
    assert.equal(acceptRes.status, 200);

    // Non-owning NGO 2 cannot broadcast volunteer alerts for NGO 1's listing
    const ngo2AlertRes = await request(app)
      .post("/api/volunteer-alerts")
      .set("Authorization", `Bearer ${ngo2Token}`)
      .send({ listingId: id });
    assert.equal(ngo2AlertRes.status, 403);
    assert.equal(ngo2AlertRes.body.error.code, "NOT_OWNER");

    // Volunteer 1 claims listing
    const claimRes = await request(app)
      .post(`/api/listings/${id}/claim`)
      .set("Authorization", `Bearer ${volunteerToken}`);
    assert.equal(claimRes.status, 200);

    // Unassigned Volunteer 2 cannot advance any courier step
    const vol2Arrive = await request(app)
      .post(`/api/listings/${id}/arrive`)
      .set("Authorization", `Bearer ${volunteer2Token}`);
    assert.equal(vol2Arrive.status, 403);
    assert.equal(vol2Arrive.body.error.code, "NOT_OWNER");

    // Advance Volunteer 1 to delivered
    assert.equal((await request(app).post(`/api/listings/${id}/arrive`).set("Authorization", `Bearer ${volunteerToken}`)).status, 200);
    assert.equal((await request(app).post(`/api/listings/${id}/collect`).set("Authorization", `Bearer ${volunteerToken}`)).status, 200);

    const vol2Start = await request(app)
      .post(`/api/listings/${id}/start-delivery`)
      .set("Authorization", `Bearer ${volunteer2Token}`);
    assert.equal(vol2Start.status, 403);
    assert.equal(vol2Start.body.error.code, "NOT_OWNER");

    assert.equal((await request(app).post(`/api/listings/${id}/start-delivery`).set("Authorization", `Bearer ${volunteerToken}`)).status, 200);

    const vol2Dropoff = await request(app)
      .post(`/api/listings/${id}/arrive-dropoff`)
      .set("Authorization", `Bearer ${volunteer2Token}`);
    assert.equal(vol2Dropoff.status, 403);
    assert.equal(vol2Dropoff.body.error.code, "NOT_OWNER");

    assert.equal((await request(app).post(`/api/listings/${id}/arrive-dropoff`).set("Authorization", `Bearer ${volunteerToken}`)).status, 200);

    const vol2Deliver = await request(app)
      .post(`/api/listings/${id}/deliver`)
      .set("Authorization", `Bearer ${volunteer2Token}`);
    assert.equal(vol2Deliver.status, 403);
    assert.equal(vol2Deliver.body.error.code, "NOT_OWNER");

    assert.equal((await request(app).post(`/api/listings/${id}/deliver`).set("Authorization", `Bearer ${volunteerToken}`)).status, 200);

    // Non-owning NGO 2 cannot confirm distribution on NGO 1's listing
    const ngo2Distribute = await request(app)
      .post(`/api/listings/${id}/distribute`)
      .set("Authorization", `Bearer ${ngo2Token}`);
    assert.equal(ngo2Distribute.status, 403);
    assert.equal(ngo2Distribute.body.error.code, "NOT_OWNER");

    // Owning NGO 1 succeeds
    const ngo1Distribute = await request(app)
      .post(`/api/listings/${id}/distribute`)
      .set("Authorization", `Bearer ${ngoToken}`);
    assert.equal(ngo1Distribute.status, 200);
    assert.equal(ngo1Distribute.body.status, "distributed");
  });

  test("17. Helmet Headers, Body Limit & Map Query Length Guard", async () => {
    const healthRes = await request(app).get("/api/health");
    assert.equal(healthRes.headers["x-content-type-options"], "nosniff");

    const longQuery = "a".repeat(121);
    const badGeocode = await request(app).get(`/api/map/geocode?q=${longQuery}`);
    assert.equal(badGeocode.status, 400);
    assert.equal(badGeocode.body.error.code, "VALIDATION_ERROR");

    const oversizedRes = await request(app)
      .post("/api/certificates")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({ name: "X".repeat(300 * 1024), role: "Donor", badge: "100 Meals" });
    assert.equal(oversizedRes.status, 413);
  });

  test("18. Shared Field Limits: 200-char Address Succeeds, 161-char Description & Empty Address Fail Cleanly", async () => {
    // 200-character pickup address succeeds and builds <=80-char short label
    const longAddress =
      "Arab Lane B street, Arab Lines, Ashok Nagar, Ashokanagar, Bengaluru Central City Corporation, Bengaluru North Subdivision, Bengaluru Urban District, Karnataka State, Southern Region, 560025, India!";
    assert.ok(longAddress.length >= 195 && longAddress.length <= 210);
    const padAddress = longAddress.padEnd(200, "x").slice(0, 200);
    assert.equal(padAddress.length, 200);

    const okRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "Fresh Canteen Trays",
        meals: 25,
        pickupAddress: padAddress,
        expiresInMinutes: 120,
      });
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.pickupAddress.length, 200);
    assert.ok(okRes.body.pickupShortLabel && okRes.body.pickupShortLabel.length <= 80);

    // 161-character description fails with friendly field-level message
    const tooLongTitle = "T".repeat(161);
    const badTitleRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: tooLongTitle,
        meals: 25,
        pickupAddress: "Central Dining Hall Dock 2",
        expiresInMinutes: 120,
      });
    assert.equal(badTitleRes.status, 422);
    assert.equal(badTitleRes.body.error.code, "VALIDATION_ERROR");
    const titleErr = badTitleRes.body.error.details?.find((d) => d.field === "title");
    assert.equal(titleErr?.message, "Keep the description under 160 characters.");

    // Empty pickup address fails with its own field-level message
    const emptyAddrRes = await request(app)
      .post("/api/listings")
      .set("Authorization", `Bearer ${donorToken}`)
      .send({
        title: "Valid Surplus Meal Batch",
        meals: 25,
        pickupAddress: "",
        expiresInMinutes: 120,
      });
    assert.equal(emptyAddrRes.status, 422);
    const addrErr = emptyAddrRes.body.error.details?.find((d) => d.field === "pickupAddress");
    assert.equal(addrErr?.message, "Enter a pickup address of at least 5 characters.");
  });

  test("19. JWT Hardening: sub/role/iss/15m expiry, no PII, and tampered token rejection", async () => {
    const [hdrB64, payB64] = donorToken.split(".");
    const header = JSON.parse(Buffer.from(hdrB64, "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(payB64, "base64url").toString("utf8"));

    assert.equal(header.alg, "HS256");
    assert.equal(payload.iss, "foodbridge-api");
    assert.equal(payload.sub, "1");
    assert.equal(payload.role, "donor");
    assert.equal(payload.email, undefined);
    assert.equal(payload.name, undefined);
    assert.equal(payload.org, undefined);
    assert.ok(typeof payload.iat === "number" && typeof payload.exp === "number");
    assert.ok(payload.exp - payload.iat <= 905 && payload.exp - payload.iat >= 895);

    const tampered = `${donorToken.slice(0, -4)}zzzz`;
    const tamperedRes = await request(app).get("/api/users/me").set("Authorization", `Bearer ${tampered}`);
    assert.equal(tamperedRes.status, 401);
    assert.equal(tamperedRes.body.error.code, "INVALID_TOKEN");

    const malformedRes = await request(app).get("/api/users/me").set("Authorization", "Bearer not-a-jwt");
    assert.equal(malformedRes.status, 401);
    assert.equal(malformedRes.body.error.code, "INVALID_TOKEN");
  });

  test("20. Email Normalization, Zod Validation Wiring, and Safe Generic Auth Errors", async () => {
    // Malformed signup is caught cleanly by wired signupSchema (422)
    const shortPw = await request(app).post("/api/users/signup").send({
      name: "Test Chef",
      email: "bad-email",
      password: "123",
      role: "donor",
    });
    assert.equal(shortPw.status, 422);
    assert.equal(shortPw.body.error.code, "VALIDATION_ERROR");

    const rawEmail = `  Mixed.User_${Date.now()}@FoodBridge.ORG  `;
    const normalized = rawEmail.trim().toLowerCase();
    const signup = await request(app).post("/api/users/signup").send({
      name: "Normalized Donor",
      email: rawEmail,
      password: "StrongPassword123",
      role: "volunteer",
    });
    assert.equal(signup.status, 201);
    assert.equal(signup.body.user.email, normalized);
    assert.equal(signup.body.user.role, "volunteer");

    // Login with trimmed/uppercased email succeeds cleanly
    const login = await request(app).post("/api/users/login").send({
      email: `  ${normalized.toUpperCase()} `,
      password: "StrongPassword123",
    });
    assert.equal(login.status, 200);
    assert.equal(login.body.user.email, normalized);

    // Unknown email and wrong password return identical safe generic errors
    const unknownRes = await request(app).post("/api/users/login").send({
      email: "nobody_registered_here@foodbridge.org",
      password: "AnyPassword123",
    });
    const wrongPwRes = await request(app).post("/api/users/login").send({
      email: normalized,
      password: "WrongPassword999",
    });
    assert.equal(unknownRes.status, 401);
    assert.equal(wrongPwRes.status, 401);
    assert.equal(unknownRes.body.error.message, "Invalid email or password.");
    assert.equal(wrongPwRes.body.error.message, "Invalid email or password.");
  });

  test("21. Rotating Refresh Cookie, CSRF Guard, Reuse Detection, and Logout Revocation", async () => {
    const email = `refresh_test_${Date.now()}@foodbridge.org`;
    const signupRes = await request(app).post("/api/users/signup").send({
      name: "Refresh Flow User",
      email,
      password: "StrongPassword123",
      role: "ngo",
      org: "Community Kitchen Hub",
    });
    assert.equal(signupRes.status, 201);
    const setCookies1 = signupRes.headers["set-cookie"] || [];
    const cookie1Line = setCookies1.find((c) => c.startsWith("fb_refresh="));
    assert.ok(cookie1Line, "Expected httpOnly fb_refresh cookie");
    assert.match(cookie1Line, /HttpOnly/i);
    assert.match(cookie1Line, /SameSite=Lax/i);
    const cookie1 = cookie1Line.split(";")[0];

    // Missing CSRF header rejected
    const noCsrf = await request(app).post("/api/users/refresh").set("Cookie", cookie1);
    assert.equal(noCsrf.status, 403);
    assert.equal(noCsrf.body.error.code, "CSRF_REQUIRED");

    // Foreign Referer rejected by verifyCsrfRequest
    const badReferer = await request(app)
      .post("/api/users/refresh")
      .set("Cookie", cookie1)
      .set("X-FoodBridge-CSRF", "1")
      .set("Referer", "https://evil.attacker.example/phish");
    assert.equal(badReferer.status, 403);
    assert.equal(badReferer.body.error.code, "CSRF_ORIGIN_MISMATCH");

    // Valid refresh rotates cookie and returns new access token
    const refreshRes = await request(app)
      .post("/api/users/refresh")
      .set("Cookie", cookie1)
      .set("X-FoodBridge-CSRF", "1");
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.token);
    assert.equal(refreshRes.body.user.email, email);
    const cookie2Line = (refreshRes.headers["set-cookie"] || []).find((c) => c.startsWith("fb_refresh="));
    assert.ok(cookie2Line);
    const cookie2 = cookie2Line.split(";")[0];
    assert.notEqual(cookie2, cookie1);

    // Reusing OLD rotated cookie triggers TOKEN_REUSE and revokes whole family (including cookie2)
    const reuseRes = await request(app)
      .post("/api/users/refresh")
      .set("Cookie", cookie1)
      .set("X-FoodBridge-CSRF", "1");
    assert.equal(reuseRes.status, 401);
    assert.equal(reuseRes.body.error.code, "TOKEN_REUSE");

    const poisonedNextRes = await request(app)
      .post("/api/users/refresh")
      .set("Cookie", cookie2)
      .set("X-FoodBridge-CSRF", "1");
    assert.equal(poisonedNextRes.status, 401);

    // Fresh login + logout revokes session cleanly
    const login2 = await request(app).post("/api/users/login").send({ email, password: "StrongPassword123" });
    assert.equal(login2.status, 200);
    const freshCookie = (login2.headers["set-cookie"] || []).find((c) => c.startsWith("fb_refresh=")).split(";")[0];

    const logoutRes = await request(app)
      .post("/api/users/logout")
      .set("Cookie", freshCookie)
      .set("X-FoodBridge-CSRF", "1");
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.ok, true);

    const afterLogout = await request(app)
      .post("/api/users/refresh")
      .set("Cookie", freshCookie)
      .set("X-FoodBridge-CSRF", "1");
    assert.equal(afterLogout.status, 401);
  });

  test("22. Repeated Consecutive Logins Work Without 15-Minute 429 Lockout", async () => {
    const email = `unthrottled_${Date.now()}@foodbridge.org`;
    await request(app).post("/api/users/signup").send({
      name: "Repeat Login User",
      email,
      password: "StrongPassword123",
      role: "donor",
    });

    for (let i = 0; i < 12; i += 1) {
      const failRes = await request(app).post("/api/users/login").send({
        email,
        password: "WrongPassword!",
      });
      assert.equal(failRes.status, 401);
      assert.equal(failRes.body.error.code, "INVALID_CREDENTIALS");
    }

    const validRes = await request(app).post("/api/users/login").send({
      email,
      password: "StrongPassword123",
    });
    assert.equal(validRes.status, 200);
    assert.ok(validRes.body.token);
  });
});
