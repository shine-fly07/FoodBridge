-- ============================================================
-- Migration 006: Widen listings.status column for extended pipeline stages
-- Fixes PostgreSQL "value too long for type character varying(12)"
-- for statuses like 'arrived_at_pickup' (17), 'out_for_delivery' (16),
-- and 'arrived_at_dropoff' (18).
-- ============================================================

ALTER TABLE listings
  ALTER COLUMN status TYPE VARCHAR(32);
