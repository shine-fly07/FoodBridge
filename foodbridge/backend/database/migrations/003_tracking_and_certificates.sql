-- ============================================================
-- Migration 003: Tracking Coordinates, Extended Pipeline & Certificates
-- ============================================================

ALTER TABLE listings ADD COLUMN IF NOT EXISTS dropoff_address VARCHAR(160);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS pickup_latitude NUMERIC(9,6);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS pickup_longitude NUMERIC(9,6);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS dropoff_latitude NUMERIC(9,6);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS dropoff_longitude NUMERIC(9,6);
ALTER TABLE listings ADD COLUMN IF NOT EXISTS accepted_at TIMESTAMPTZ;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS arrived_at_pickup_at TIMESTAMPTZ;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS out_for_delivery_at TIMESTAMPTZ;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS arrived_at_dropoff_at TIMESTAMPTZ;
ALTER TABLE listings ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMPTZ;

ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check
CHECK (
  status IN (
    'available',
    'accepted',
    'claimed',
    'arrived_at_pickup',
    'collected',
    'picked_up',
    'out_for_delivery',
    'arrived_at_dropoff',
    'delivered',
    'distributed',
    'expired',
    'cancelled'
  )
);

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
