-- ============================================================
-- Migration 008:
--   Memisahkan kolom barcode QRIS Infaq/Sedekah (qris_image)
--   dengan barcode QRIS Zakat & Wakaf (zakat_qris_image) per masjid.
-- ============================================================

ALTER TABLE mosques
  ADD COLUMN IF NOT EXISTS zakat_qris_image LONGTEXT NULL AFTER qris_image;

