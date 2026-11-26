-- ============================================================
-- Migration 002: Permohonan Akses Pengurus & Modul Berita/Dakwah
-- ============================================================

CREATE TABLE IF NOT EXISTS mosque_access_requests (
  id              VARCHAR(36)  NOT NULL,
  mosque_id       VARCHAR(36)  NOT NULL,
  applicant_name  VARCHAR(150) NOT NULL,
  applicant_email VARCHAR(150) NOT NULL,
  applicant_phone VARCHAR(30)  NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  position        VARCHAR(120) NOT NULL DEFAULT 'Pengurus Takmir',
  notes           TEXT,
  status          ENUM('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  reviewed_by     VARCHAR(150) NULL,
  reviewed_at     TIMESTAMP    NULL,
  reject_reason   VARCHAR(255) NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_mar_mosque (mosque_id),
  INDEX idx_mar_status (status),
  INDEX idx_mar_email (applicant_email),
  CONSTRAINT fk_mar_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mosque_articles (
  id           VARCHAR(36)  NOT NULL,
  mosque_id    VARCHAR(36)  NOT NULL,
  title        VARCHAR(250) NOT NULL,
  category     VARCHAR(80)  NOT NULL DEFAULT 'Berita Masjid',
  content      LONGTEXT     NOT NULL,
  author_name  VARCHAR(150) NOT NULL DEFAULT 'Admin Masjid',
  image_url    LONGTEXT     NULL,
  is_published TINYINT(1)   NOT NULL DEFAULT 1,
  created_by   VARCHAR(36)  NULL,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at   TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_ma_mosque (mosque_id),
  INDEX idx_ma_published (is_published),
  INDEX idx_ma_category (category),
  CONSTRAINT fk_ma_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELETE FROM mosque_module_configs WHERE module_id IN ('mod_quran_school', 'mod_library');
DELETE FROM system_modules WHERE id IN ('mod_quran_school', 'mod_library');

INSERT INTO system_modules (id, code, name, description, category, icon_name, is_system_core, sort_order)
VALUES (
  'mod_news',
  'NEWS',
  'Berita, Nasihat & Dakwah Islam',
  'Publikasi artikel nasihat, ringkasan ceramah, serta berita seputar dunia masjid dan Islam dilengkapi foto untuk jamaah.',
  'Dakwah & Jamaah',
  'newspaper',
  1,
  5
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  category = VALUES(category),
  icon_name = VALUES(icon_name),
  is_system_core = 1,
  sort_order = 5;

INSERT IGNORE INTO mosque_module_configs (mosque_id, module_id, is_enabled, updated_by)
SELECT id, 'mod_news', 1, 'System'
FROM mosques
WHERE deleted_at IS NULL;

