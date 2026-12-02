-- ============================================================
-- Migration 009: Geolokasi Masjid, Link Google Maps & Zona Waktu
-- ============================================================

USE `IMARUNA_db`;

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS district VARCHAR(100) NULL AFTER city;

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS google_maps_url VARCHAR(1000) NULL AFTER website;

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,7) NULL AFTER google_maps_url;

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS longitude DECIMAL(10,7) NULL AFTER latitude;

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS timezone VARCHAR(40) NULL DEFAULT NULL AFTER longitude;

ALTER TABLE mosque_registration_requests
  ADD COLUMN IF NOT EXISTS district VARCHAR(100) NULL AFTER city;

ALTER TABLE mosque_registration_requests
  ADD COLUMN IF NOT EXISTS google_maps_url VARCHAR(1000) NULL AFTER contact_email;

ALTER TABLE mosque_registration_requests
  ADD COLUMN IF NOT EXISTS latitude DECIMAL(10,7) NULL AFTER google_maps_url;

ALTER TABLE mosque_registration_requests
  ADD COLUMN IF NOT EXISTS longitude DECIMAL(10,7) NULL AFTER latitude;

ALTER TABLE mosque_registration_requests
  ADD COLUMN IF NOT EXISTS timezone VARCHAR(40) NULL DEFAULT NULL AFTER longitude;

-- Backfill masjid existing hanya bila koordinat masih NULL
UPDATE mosques
SET district = COALESCE(NULLIF(district, ''), 'Wonokromo'),
    latitude = -7.2913890,
    longitude = 112.7388890,
    timezone = 'Asia/Jakarta'
WHERE id = 'seed-mosque-alfalah-0001' AND latitude IS NULL;

UPDATE mosques
SET district = COALESCE(NULLIF(district, ''), 'Lowokwaru'),
    latitude = -7.9513000,
    longitude = 112.6075000,
    timezone = 'Asia/Jakarta'
WHERE id = 'seed-mosque-ululalbab-02' AND latitude IS NULL;

UPDATE mosques
SET district = COALESCE(NULLIF(district, ''), 'Diwek'),
    latitude = -7.6061110,
    longitude = 112.2394440,
    timezone = 'Asia/Jakarta'
WHERE id = 'seed-mosque-darulhuda-03' AND latitude IS NULL;

UPDATE mosques
SET district = COALESCE(NULLIF(district, ''), 'Lowokwaru'),
    latitude = -7.9525460,
    longitude = 112.6140900,
    timezone = 'Asia/Jakarta'
WHERE name = 'Masjid Raden Patah' AND latitude IS NULL;

UPDATE mosques
SET district = COALESCE(NULLIF(district, ''), 'Gondomanan'),
    latitude = -7.8039000,
    longitude = 110.3627000,
    timezone = 'Asia/Jakarta'
WHERE name = 'Masjid Panembahan Senopati' AND latitude IS NULL;

