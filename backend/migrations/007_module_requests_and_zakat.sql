-- ============================================================
-- Migration 007:
--   1. Hapus modul redundant 'mod_study' (STUDY) karena sudah
--      disatukan ke Manajemen Kegiatan & Kajian (mod_activities)
--   2. Tabel mosque_module_requests (Permohonan Tambahan Modul)
--   3. Tabel zakat_records (Sistem Manajemen Zakat Fitrah, Mal, Fidyah & Penyaluran)
-- ============================================================

-- 1. Hapus modul STUDY dari konfigurasi masjid & katalog modul sistem
DELETE FROM mosque_module_configs
WHERE module_id = 'mod_study'
   OR module_id IN (SELECT id FROM system_modules WHERE code = 'STUDY');

DELETE FROM system_modules
WHERE id = 'mod_study' OR code = 'STUDY';

-- Sinkronkan nama & deskripsi mod_activities dan mod_zakat
UPDATE system_modules
SET name = 'Manajemen Kegiatan & Kajian',
    description = 'Pengelolaan agenda kegiatan masjid, jadwal kajian rutin/tematik, tabligh akbar, serta pendaftaran online jamaah.'
WHERE id = 'mod_activities' OR code = 'ACTIVITIES';

INSERT INTO system_modules (id, code, name, description, category, icon_name, is_system_core, sort_order)
VALUES (
  'mod_zakat',
  'ZAKAT',
  'Manajemen Zakat (Fitrah, Mal, Fidyah & Penyaluran)',
  'Sistem amil zakat terintegrasi: Zakat Fitrah (beras & uang), Zakat Mal (kalkulasi nisab 2,5%), Fidyah, kalkulasi hak Amil/Mustahik, estimasi kemasan beras, dan penyaluran 8 Asnaf.',
  'Keuangan & Sosial',
  'volunteer_activism_outlined',
  0,
  6
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description);

-- 2. Tabel permohonan tambahan modul dari Admin Masjid ke Admin Platform
CREATE TABLE IF NOT EXISTS mosque_module_requests (
  id                 VARCHAR(36)  NOT NULL,
  mosque_id          VARCHAR(36)  NOT NULL,
  requested_by       VARCHAR(36)  NULL,
  requested_by_name  VARCHAR(150) NOT NULL,
  module_name        VARCHAR(150) NOT NULL,
  category           VARCHAR(80)  NOT NULL DEFAULT 'Operasional Masjid',
  description        TEXT         NOT NULL,
  status             ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  admin_note         TEXT         NULL,
  created_module_id  VARCHAR(50)  NULL,
  reviewed_by        VARCHAR(150) NULL,
  reviewed_at        TIMESTAMP    NULL,
  created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_mmr_mosque_id (mosque_id),
  INDEX idx_mmr_status (status),
  INDEX idx_mmr_created_at (created_at),
  CONSTRAINT fk_mmr_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Tabel pencatatan Zakat Fitrah, Zakat Mal, Fidyah & Penyaluran Mustahik (8 Asnaf)
CREATE TABLE IF NOT EXISTS zakat_records (
  id                   VARCHAR(36)   NOT NULL,
  mosque_id            VARCHAR(36)   NOT NULL,
  record_kind          ENUM('COLLECTION','DISTRIBUTION') NOT NULL,
  zakat_type           ENUM('FITRAH','MAL','FIDYAH','INFAQ_ZAKAT') NOT NULL,
  period_label         VARCHAR(80)   NOT NULL DEFAULT 'Ramadhan 1447 H',
  person_name          VARCHAR(150)  NOT NULL,
  family_members       INT           NOT NULL DEFAULT 1,
  phone                VARCHAR(30)   NULL,
  address              TEXT          NULL,
  asnaf_category       VARCHAR(50)   NULL,
  payment_method       ENUM('BERAS','UANG','MAKANAN','CAMPURAN') NOT NULL DEFAULT 'UANG',
  amount_idr           DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  rice_kg              DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  mal_subtype          VARCHAR(60)   NULL,
  gross_asset_idr      DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  fidyah_days          INT           NOT NULL DEFAULT 0,
  officer_name         VARCHAR(150)  NULL,
  distribution_status  ENUM('DITERIMA','SIAP_SALUR','TERSALURKAN') NOT NULL DEFAULT 'DITERIMA',
  transaction_date     DATE          NOT NULL,
  notes                TEXT          NULL,
  created_by           VARCHAR(150)  NULL,
  created_at           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_zakat_mosque (mosque_id),
  INDEX idx_zakat_kind (record_kind),
  INDEX idx_zakat_type (zakat_type),
  INDEX idx_zakat_period (period_label),
  INDEX idx_zakat_date (transaction_date),
  CONSTRAINT fk_zakat_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

