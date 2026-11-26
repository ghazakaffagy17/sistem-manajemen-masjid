-- ============================================================
-- Migration 003: Permohonan Pendaftaran Masjid Baru (Persetujuan Admin Platform)
-- ============================================================

CREATE TABLE IF NOT EXISTS mosque_registration_requests (
  id                  VARCHAR(36)  NOT NULL,
  mosque_name         VARCHAR(150) NOT NULL,
  mosque_type         VARCHAR(50)  NOT NULL DEFAULT 'Masjid Umum',
  address             TEXT         NOT NULL,
  city                VARCHAR(100) NOT NULL,
  province            VARCHAR(100) NOT NULL,
  postal_code         VARCHAR(10)  NULL,
  contact_phone       VARCHAR(30)  NULL,
  contact_email       VARCHAR(100) NULL,
  admin_name          VARCHAR(150) NOT NULL,
  admin_phone         VARCHAR(30)  NULL,
  admin_email         VARCHAR(150) NOT NULL,
  admin_password_hash VARCHAR(255) NOT NULL,
  status              ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  reviewed_by         VARCHAR(150) NULL,
  reviewed_at         TIMESTAMP    NULL,
  reject_reason       VARCHAR(255) NULL,
  created_mosque_id   VARCHAR(36)  NULL,
  created_admin_id    VARCHAR(36)  NULL,
  created_at          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_mrr_status (status),
  INDEX idx_mrr_admin_email (admin_email),
  INDEX idx_mrr_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

