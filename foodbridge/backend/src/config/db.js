import pg from "pg";
import bcrypt from "bcryptjs";

const isProduction = process.env.NODE_ENV === "production";
const isDemoModeAllowed = process.env.DEMO_MODE === "true" && !isProduction;

export const realPool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5432/foodbridge",
  max: process.env.VERCEL ? 5 : 20,
  idleTimeoutMillis: process.env.VERCEL ? 10000 : 30000,
  connectionTimeoutMillis: process.env.VERCEL ? 15000 : 5000,
});

let isPostgresConnected = false;
let dbOfflineFallback = false;

export async function checkDbConnection() {
  try {
    const client = await realPool.connect();
    await client.query("SELECT 1");
    client.release();
    isPostgresConnected = true;
    dbOfflineFallback = false;
    console.log("[OK] PostgreSQL database connected successfully.");
    return true;
  } catch (err) {
    isPostgresConnected = false;
    if (isDemoModeAllowed) {
      dbOfflineFallback = true;
      console.warn(`[WARN] PostgreSQL connection failed (${err.message}). DEMO_MODE=true is enabled: operating with memory fallback.`);
      return false;
    }
    console.error(`[FATAL] PostgreSQL connection failed: ${err.message}`);
    throw err;
  }
}

// In-Memory fallback store for offline development when DEMO_MODE=true
const defaultPasswordHash = bcrypt.hashSync("password123", 12);

const memoryStore = {
  users: [
    {
      id: 1,
      name: "Campus Canteen Manager (Demo)",
      email: "donor@foodbridge.org",
      password_hash: defaultPasswordHash,
      role: "donor",
      org: "Green Valley Dining Hall [DEMO ONLY]",
      phone: "+91 98765 43210",
      created_at: new Date(),
    },
    {
      id: 2,
      name: "Courier Alex (Demo)",
      email: "volunteer@foodbridge.org",
      password_hash: defaultPasswordHash,
      role: "volunteer",
      org: "Swift Rescue Network [DEMO ONLY]",
      phone: "+91 98765 43211",
      created_at: new Date(),
    },
    {
      id: 3,
      name: "Hope Shelter Staff (Demo)",
      email: "ngo@foodbridge.org",
      password_hash: defaultPasswordHash,
      role: "ngo",
      org: "Hope Community Shelter [DEMO ONLY]",
      phone: "+91 98765 43212",
      created_at: new Date(),
    },
  ],
  listings: [
    {
      id: 1,
      donor_id: 1,
      donor_name: "Campus Canteen Manager",
      donor_org: "Green Valley Dining Hall",
      title: "50 Servings Fresh Veg Curry & Rice",
      meals: 50,
      pickup_address: "Student Center Gate 3, Central Campus",
      pickup_latitude: 12.9716,
      pickup_longitude: 77.5946,
      dropoff_address: null,
      dropoff_latitude: null,
      dropoff_longitude: null,
      notes: "Packed in sanitized hot containers. Ready for immediate pickup.",
      expires_at: new Date(Date.now() + 120 * 60000).toISOString(),
      status: "available",
      volunteer_id: null,
      volunteer_name: null,
      ngo_id: null,
      ngo_org: null,
      created_at: new Date(Date.now() - 15 * 60000).toISOString(),
    },
    {
      id: 2,
      donor_id: 1,
      donor_name: "Campus Canteen Manager",
      donor_org: "Green Valley Dining Hall",
      title: "35 Packets Fresh Sandwiches & Fruit",
      meals: 35,
      pickup_address: "Faculty Club Dining, West Wing",
      pickup_latitude: 12.9732,
      pickup_longitude: 77.5961,
      dropoff_address: null,
      dropoff_latitude: null,
      dropoff_longitude: null,
      notes: "Vegetarian and vegan options clearly labeled.",
      expires_at: new Date(Date.now() + 60 * 60000).toISOString(),
      status: "available",
      volunteer_id: null,
      volunteer_name: null,
      ngo_id: null,
      ngo_org: null,
      created_at: new Date(Date.now() - 30 * 60000).toISOString(),
    },
    {
      id: 3,
      donor_id: 1,
      donor_name: "Campus Canteen Manager",
      donor_org: "Green Valley Dining Hall",
      title: "40 Portions Pasta & Salad Trays",
      meals: 40,
      pickup_address: "Main Kitchen Receiving Dock",
      pickup_latitude: 12.9701,
      pickup_longitude: 77.5931,
      dropoff_address: null,
      dropoff_latitude: null,
      dropoff_longitude: null,
      notes: "Chilled storage. Assigned to Courier Alex.",
      expires_at: new Date(Date.now() + 90 * 60000).toISOString(),
      status: "claimed",
      volunteer_id: 2,
      volunteer_name: "Courier Alex",
      ngo_id: null,
      ngo_org: null,
      created_at: new Date(Date.now() - 60 * 60000).toISOString(),
      claimed_at: new Date(Date.now() - 10 * 60000).toISOString(),
    },
  ],
  audits: [],
  scores: [],
  certificates: [],
  refreshTokens: [],
};

export const pool = {
  async query(text, params = []) {
    if (dbOfflineFallback && isDemoModeAllowed) {
      return handleMemoryQuery(text, params);
    }
    try {
      const res = await realPool.query(text, params);
      return res;
    } catch (err) {
      if (isDemoModeAllowed) {
        dbOfflineFallback = true;
        return handleMemoryQuery(text, params);
      }
      throw err;
    }
  },
  async connect() {
    if (dbOfflineFallback && isDemoModeAllowed) {
      return {
        query: (t, p) => pool.query(t, p),
        release: () => {},
      };
    }
    try {
      return await realPool.connect();
    } catch (err) {
      if (isDemoModeAllowed) {
        dbOfflineFallback = true;
        return {
          query: (t, p) => pool.query(t, p),
          release: () => {},
        };
      }
      throw err;
    }
  },
  async end() {
    return realPool.end();
  },
  on() {},
};

function handleMemoryQuery(text, params = []) {
  const sql = text.trim();
  const now = Date.now();

  if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
    return { rows: [], rowCount: 0 };
  }

  // Users queries
  if (sql.includes("FROM users")) {
    if (sql.includes("WHERE role = $1")) {
      const user = memoryStore.users.find((u) => u.role === String(params[0]));
      return { rows: user ? [user] : [] };
    }
    if (sql.includes("WHERE LOWER(email) = LOWER($1)") || sql.includes("WHERE email = $1")) {
      const user = memoryStore.users.find((u) => u.email.toLowerCase() === String(params[0]).toLowerCase());
      return { rows: user ? [user] : [] };
    }
    if (sql.includes("WHERE org IS NOT NULL")) {
      return {
        rows: memoryStore.users
          .filter((u) => u.org)
          .map((u) => ({ id: u.id, name: u.name, role: u.role, org: u.org }))
          .slice(0, 30),
      };
    }
    if (sql.includes("WHERE id = $1") || sql.includes("id = $1")) {
      const user = memoryStore.users.find((u) => u.id === Number(params[0]));
      return { rows: user ? [user] : [] };
    }
    return { rows: memoryStore.users };
  }

  if (sql.includes("INSERT INTO users")) {
    const id = memoryStore.users.length + 1;
    const user = {
      id,
      name: params[0],
      email: params[1],
      password_hash: params[2],
      role: params[3],
      org: params[4] || null,
      phone: params[5] || null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    memoryStore.users.push(user);
    return { rows: [user] };
  }

  // Listings count query
  if (sql.includes("SELECT COUNT(*)::int AS total FROM listings")) {
    const filtered = memoryStore.listings.filter(
      (l) => l.status !== "available" || !l.expires_at || new Date(l.expires_at).getTime() > now
    );
    const statusFilter = params.length > 0 && sql.includes("l.status = $1") ? String(params[0]) : null;
    const rows = statusFilter ? filtered.filter((l) => l.status === statusFilter) : filtered;
    return { rows: [{ total: rows.length }] };
  }

  // Listings pipeline & summary queries
  if (sql.includes("FROM listings") && (sql.includes("meals_diverted") || sql.includes("SUM(l.meals)") || sql.includes("COUNT(*) FILTER"))) {
    const available = memoryStore.listings.filter(
      (l) => l.status === "available" && (!l.expires_at || new Date(l.expires_at).getTime() > now)
    ).length;
    const claimed = memoryStore.listings.filter((l) => ["claimed", "accepted", "arrived_at_pickup"].includes(l.status)).length;
    const collected = memoryStore.listings.filter((l) => ["collected", "picked_up", "out_for_delivery", "arrived_at_dropoff"].includes(l.status)).length;
    const distributed = memoryStore.listings.filter((l) => ["delivered", "distributed"].includes(l.status)).length;
    const mealsDiverted = memoryStore.listings
      .filter((l) => ["collected", "picked_up", "out_for_delivery", "arrived_at_dropoff", "delivered", "distributed"].includes(l.status))
      .reduce((acc, l) => acc + (Number(l.meals) || 0), 0);

    return {
      rows: [
        {
          available,
          claimed,
          collected,
          distributed,
          active_listings: available + claimed,
          meals_diverted: mealsDiverted,
          total_meals: mealsDiverted,
          meals: mealsDiverted,
        },
      ],
    };
  }

  // Select listings query
  if (sql.includes("SELECT l.*") || sql.includes("FROM listings")) {
    if (sql.includes("WHERE l.id = $1") || sql.includes("WHERE id = $1")) {
      const item = memoryStore.listings.find((l) => l.id === Number(params[0]));
      return { rows: item ? [item] : [] };
    }
    // Filter out expired unclaimed listings
    let rows = memoryStore.listings.filter(
      (l) => l.status !== "available" || !l.expires_at || new Date(l.expires_at).getTime() > now
    );
    if (sql.includes("l.status = $1") && params[0]) {
      rows = rows.filter((l) => l.status === String(params[0]));
    }
    return { rows };
  }

  // Insert listing query
  if (sql.includes("INSERT INTO listings")) {
    const id = memoryStore.listings.length + 1;
    const donorId = Number(params[0]) || 1;
    const donor = memoryStore.users.find((u) => u.id === donorId) || memoryStore.users[0];
    const mins = Number(params[6]) || 120;
    const item = {
      id,
      donor_id: donorId,
      donor_name: donor ? donor.name : "Campus Canteen Manager",
      donor_org: donor ? donor.org || donor.name : "Green Valley Dining Hall",
      donor_phone: donor?.phone || null,
      title: params[1],
      meals: Number(params[2]),
      pickup_address: params[3],
      pickup_short_label: params[4] || params[3],
      pickup_latitude: params[7] != null ? Number(params[7]) : null,
      pickup_longitude: params[8] != null ? Number(params[8]) : null,
      dropoff_address: null,
      dropoff_short_label: null,
      dropoff_latitude: null,
      dropoff_longitude: null,
      notes: params[5] || null,
      expires_at: new Date(now + mins * 60000).toISOString(),
      status: "available",
      volunteer_id: null,
      volunteer_name: null,
      ngo_id: null,
      ngo_org: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    memoryStore.listings.unshift(item);
    return { rows: [item] };
  }

  // Update listing transition query
  if (sql.includes("UPDATE listings")) {
    const id = Number(params[0]);
    const item = memoryStore.listings.find((l) => l.id === id);
    if (!item) return { rows: [], rowCount: 0 };

    if (sql.includes("SET status = 'accepted'")) {
      if (item.status !== "available" || (item.expires_at && new Date(item.expires_at).getTime() <= now)) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "accepted";
      item.ngo_id = Number(params[1]);
      const ngo = memoryStore.users.find((u) => u.id === item.ngo_id);
      item.ngo_org = ngo ? ngo.org || ngo.name : "Community Shelter";
      item.dropoff_address = params[2] || item.ngo_org;
      item.dropoff_short_label = params[3] || item.dropoff_address;
      item.dropoff_latitude = params[4] != null ? Number(params[4]) : null;
      item.dropoff_longitude = params[5] != null ? Number(params[5]) : null;
      item.accepted_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'claimed'") || sql.includes("SET status='claimed'")) {
      const canClaim = item.status === "available" || (item.status === "accepted" && !item.volunteer_id);
      if (!canClaim || (item.expires_at && new Date(item.expires_at).getTime() <= now)) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "claimed";
      item.volunteer_id = Number(params[1]);
      const vol = memoryStore.users.find((u) => u.id === item.volunteer_id);
      if (vol) item.volunteer_name = vol.name;
      item.claimed_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'arrived_at_pickup'")) {
      if (!["claimed", "accepted"].includes(item.status) || item.volunteer_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "arrived_at_pickup";
      item.arrived_at_pickup_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'collected'") || sql.includes("SET status='collected'")) {
      if (!["claimed", "accepted", "arrived_at_pickup"].includes(item.status) || item.volunteer_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "collected";
      item.collected_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'out_for_delivery'")) {
      if (!["collected", "picked_up"].includes(item.status) || item.volunteer_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "out_for_delivery";
      item.out_for_delivery_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'arrived_at_dropoff'")) {
      if (item.status !== "out_for_delivery" || item.volunteer_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "arrived_at_dropoff";
      item.arrived_at_dropoff_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'delivered'")) {
      if (!["out_for_delivery", "arrived_at_dropoff", "collected", "picked_up"].includes(item.status) || item.volunteer_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "delivered";
      item.delivered_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'distributed'") || sql.includes("SET status='distributed'")) {
      if (!["collected", "picked_up", "arrived_at_dropoff", "delivered"].includes(item.status)) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "distributed";
      item.ngo_id = Number(params[1]);
      const ngo = memoryStore.users.find((u) => u.id === item.ngo_id);
      if (ngo) item.ngo_org = ngo.org || ngo.name;
      item.distributed_at = new Date().toISOString();
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("SET status = 'cancelled'") || sql.includes("SET status='cancelled'")) {
      if (item.status !== "available" || item.donor_id !== Number(params[1])) {
        return { rows: [], rowCount: 0 };
      }
      item.status = "cancelled";
      return { rows: [item], rowCount: 1 };
    }

    if (sql.includes("status = 'expired'")) {
      const expiredItems = memoryStore.listings.filter(
        (l) => (l.status === "available" || l.status === "claimed") && l.expires_at && new Date(l.expires_at).getTime() <= now
      );
      expiredItems.forEach((l) => {
        l.status = "expired";
        l.volunteer_id = null;
        l.volunteer_name = null;
      });
      return { rows: expiredItems, rowCount: expiredItems.length };
    }
  }

  // Audits queries
  if (sql.includes("INSERT INTO audits")) {
    const exists = memoryStore.audits.some(
      (a) =>
        a.audit_date === params[0] &&
        a.location === params[1] &&
        a.volunteer === params[2] &&
        a.food_type === params[3]
    );
    if (!exists) {
      memoryStore.audits.push({
        id: memoryStore.audits.length + 1,
        audit_date: params[0],
        location: params[1],
        volunteer: params[2],
        food_type: params[3],
        weight_kg: Number(params[4]),
        meals_served: Number(params[5]),
        notes: params[6] || null,
      });
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  if (sql.includes("FROM audits")) {
    if (sql.includes("SELECT audit_date")) {
      return {
        rows: [...memoryStore.audits].slice(-8).reverse(),
      };
    }
    const totalAudits = memoryStore.audits.length;
    const totalWeight = memoryStore.audits.reduce((acc, a) => acc + (a.weight_kg || 0), 0);
    const totalMeals = memoryStore.audits.reduce((acc, a) => acc + (a.meals_served || 0), 0);
    return {
      rows: [
        {
          verified_meals: totalMeals,
          total_kg: totalWeight,
          audits: totalAudits,
        },
      ],
    };
  }

  // Certificates queries
  if (sql.includes("INSERT INTO certificates")) {
    const cert = {
      id: params[0],
      user_id: params[1] ?? null,
      name: params[2],
      lantern_id: params[3],
      role: params[4],
      verified: true,
      issued_at: new Date().toISOString(),
    };
    memoryStore.certificates.unshift(cert);
    return { rows: [cert], rowCount: 1 };
  }

  if (sql.includes("FROM certificates")) {
    const id = String(params[0] ?? "");
    const found = memoryStore.certificates.find((c) => c.id === id);
    return { rows: found ? [found] : [] };
  }

  // Refresh tokens queries (DEMO_MODE in-memory parity)
  if (sql.includes("INSERT INTO refresh_tokens")) {
    const id = memoryStore.refreshTokens.length + 1;
    const row = {
      id,
      user_id: Number(params[0]),
      family_id: String(params[1]),
      token_hash: String(params[2]),
      expires_at: new Date(params[3]),
      revoked_at: null,
      replaced_by_id: null,
      created_at: new Date(),
    };
    memoryStore.refreshTokens.push(row);
    return { rows: [row], rowCount: 1 };
  }

  if (sql.includes("FROM refresh_tokens")) {
    const hash = String(params[0] ?? "");
    const found = memoryStore.refreshTokens.find((rt) => rt.token_hash === hash);
    return { rows: found ? [found] : [] };
  }

  if (sql.includes("UPDATE refresh_tokens")) {
    if (sql.includes("replaced_by_id = $2")) {
      const targetId = Number(params[0]);
      const replacedById = Number(params[1]);
      const item = memoryStore.refreshTokens.find((rt) => rt.id === targetId && !rt.revoked_at);
      if (!item) return { rows: [], rowCount: 0 };
      item.revoked_at = new Date();
      item.replaced_by_id = replacedById;
      return { rows: [item], rowCount: 1 };
    }
    if (sql.includes("WHERE family_id = $1")) {
      const familyId = String(params[0]);
      let updated = 0;
      memoryStore.refreshTokens.forEach((rt) => {
        if (rt.family_id === familyId && !rt.revoked_at) {
          rt.revoked_at = new Date();
          updated += 1;
        }
      });
      return { rows: [], rowCount: updated };
    }
  }

  if (sql.includes("DELETE FROM refresh_tokens")) {
    const before = memoryStore.refreshTokens.length;
    memoryStore.refreshTokens = memoryStore.refreshTokens.filter((rt) => new Date(rt.expires_at).getTime() > now);
    return { rows: [], rowCount: before - memoryStore.refreshTokens.length };
  }

  // Scores & Players queries
  if (sql.includes("INSERT INTO players")) {
    let player = (memoryStore.players = memoryStore.players || []).find((p) => p.name === params[0]);
    if (!player) {
      player = { id: memoryStore.players.length + 1, name: params[0] };
      memoryStore.players.push(player);
    }
    return { rows: [player] };
  }

  if (sql.includes("INSERT INTO scores")) {
    const id = (memoryStore.scores = memoryStore.scores || []).length + 1;
    const score = {
      id,
      player_id: Number(params[0]),
      points: Number(params[1]),
      items_saved: Number(params[2]),
      items_wasted: Number(params[3]),
      estimated_meals: Number(params[4]),
    };
    memoryStore.scores.push(score);
    return { rows: [score] };
  }

  if (sql.includes("FROM scores")) {
    const scores = memoryStore.scores || [];
    const gameMeals = scores.reduce((acc, s) => acc + (s.estimated_meals || 0), 0);
    const gamesPlayed = scores.length;
    return {
      rows: [
        {
          game_estimated_meals: gameMeals,
          games_played: gamesPlayed,
          total_games: gamesPlayed,
        },
      ],
    };
  }

  return { rows: [] };
}
