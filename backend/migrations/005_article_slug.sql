-- ============================================================
-- Migration 005: Permanent Slug untuk Modul Berita & Dakwah
-- ============================================================
ALTER TABLE mosque_articles
  ADD COLUMN IF NOT EXISTS slug VARCHAR(280) NULL AFTER title;

CREATE UNIQUE INDEX IF NOT EXISTS idx_ma_slug ON mosque_articles (slug);

