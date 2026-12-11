CREATE TABLE IF NOT EXISTS players (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(30) NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scores (
  id               SERIAL PRIMARY KEY,
  player_id        INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  points           INTEGER NOT NULL CHECK (points >= 0),
  items_saved      INTEGER NOT NULL CHECK (items_saved >= 0),
  items_wasted     INTEGER NOT NULL CHECK (items_wasted >= 0),
  estimated_meals  NUMERIC(10,2) NOT NULL CHECK (estimated_meals >= 0),
  played_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_scores_points ON scores (points DESC);

CREATE TABLE IF NOT EXISTS audits (
  id             SERIAL PRIMARY KEY,
  audit_date     DATE NOT NULL,
  location       VARCHAR(80) NOT NULL,
  volunteer      VARCHAR(60) NOT NULL,
  food_type      VARCHAR(40) NOT NULL,
  weight_kg      NUMERIC(8,2) NOT NULL CHECK (weight_kg >= 0),
  meals_served   INTEGER NOT NULL CHECK (meals_served >= 0),
  notes          TEXT,
  synced_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (audit_date, location, volunteer, food_type)
);

-- ===== Core platform: users & listings =====
CREATE TABLE IF NOT EXISTS users (
<<<<<<< HEAD
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(60) NOT NULL,
  email         VARCHAR(120) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10) NOT NULL CHECK (role IN ('donor','volunteer','ngo')),
  org           VARCHAR(80),                       -- restaurant, campus, hostel, NGO name
  phone         VARCHAR(20),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

CREATE TABLE IF NOT EXISTS listings (
  id               SERIAL PRIMARY KEY,
  donor_id         INTEGER NOT NULL REFERENCES users(id),
  title            VARCHAR(80) NOT NULL,
  meals            INTEGER NOT NULL CHECK (meals > 0),
  pickup_address   VARCHAR(160) NOT NULL,
  notes            TEXT,
  expires_at       TIMESTAMPTZ NOT NULL,
  status           VARCHAR(12) NOT NULL DEFAULT 'available'
                   CHECK (status IN ('available','accepted','claimed','collected','delivered','distributed','cancelled','expired')),
  volunteer_id     INTEGER REFERENCES users(id),
  ngo_id           INTEGER REFERENCES users(id),
  dropoff_address  VARCHAR(160),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  claimed_at       TIMESTAMPTZ,
  collected_at     TIMESTAMPTZ,
  delivered_at     TIMESTAMPTZ,
  distributed_at   TIMESTAMPTZ,
=======
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(60) NOT NULL,
  email          VARCHAR(120) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL,
  role           VARCHAR(10) NOT NULL CHECK (role IN ('donor','volunteer','ngo')),
  org            VARCHAR(80),
  phone          VARCHAR(20),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

CREATE TABLE IF NOT EXISTS listings (
  id                    SERIAL PRIMARY KEY,
  donor_id              INTEGER NOT NULL REFERENCES users(id),
  title                 VARCHAR(160) NOT NULL,
  meals                 INTEGER NOT NULL CHECK (meals > 0),
  pickup_address        VARCHAR(300) NOT NULL,
  pickup_short_label    VARCHAR(80),
  dropoff_address       VARCHAR(300),
  dropoff_short_label   VARCHAR(80),
  pickup_latitude       NUMERIC(9,6),
  pickup_longitude      NUMERIC(9,6),
  dropoff_latitude      NUMERIC(9,6),
  dropoff_longitude     NUMERIC(9,6),
  notes                 TEXT,
  expires_at            TIMESTAMPTZ NOT NULL,
  status                VARCHAR(24) NOT NULL DEFAULT 'available'
                        CHECK (status IN (
                          'available','accepted','claimed','arrived_at_pickup',
                          'collected','picked_up','out_for_delivery','arrived_at_dropoff',
                          'delivered','distributed','expired','cancelled'
                        )),
  volunteer_id          INTEGER REFERENCES users(id),
  ngo_id                INTEGER REFERENCES users(id),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ DEFAULT now(),
  accepted_at           TIMESTAMPTZ,
  claimed_at            TIMESTAMPTZ,
  arrived_at_pickup_at  TIMESTAMPTZ,
  collected_at          TIMESTAMPTZ,
  out_for_delivery_at   TIMESTAMPTZ,
  arrived_at_dropoff_at TIMESTAMPTZ,
  delivered_at          TIMESTAMPTZ,
  distributed_at        TIMESTAMPTZ,
>>>>>>> 7d485abd2831bcb32c14b995dc9d51f7c5d9f9ff
  CONSTRAINT chk_expiry_future CHECK (expires_at > created_at)
);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings (status, expires_at);
CREATE INDEX IF NOT EXISTS idx_listings_donor_id ON listings (donor_id);
CREATE INDEX IF NOT EXISTS idx_listings_volunteer_id ON listings (volunteer_id);
CREATE INDEX IF NOT EXISTS idx_listings_ngo_id ON listings (ngo_id);

CREATE TABLE IF NOT EXISTS certificates (
  id          VARCHAR(64) PRIMARY KEY,
  user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name        VARCHAR(80) NOT NULL,
  lantern_id  VARCHAR(24) NOT NULL CHECK (lantern_id IN ('hope','kindness','community','gratitude','courage','care')),
  role        VARCHAR(16) NOT NULL CHECK (role IN ('donor','volunteer','ngo')),
  verified    BOOLEAN NOT NULL DEFAULT TRUE,
  issued_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_certificates_user_id ON certificates (user_id);
