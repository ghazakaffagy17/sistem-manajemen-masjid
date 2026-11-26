-- ============================================================
-- Migration 001: Skema Utama Sistem Manajemen Masjid
-- Multi-Tenant, Shared Database, Shared Schema
-- ============================================================

USE `IMARUNA_db`;

-- ============================================================
-- 1. TABEL MASJID
-- ============================================================
CREATE TABLE IF NOT EXISTS mosques (
  id           VARCHAR(36)  NOT NULL,
  name         VARCHAR(150) NOT NULL,
  type         ENUM('Masjid Umum','Masjid Kampus','Masjid Pesantren') NOT NULL DEFAULT 'Masjid Umum',
  address      TEXT         NOT NULL,
  city         VARCHAR(100) NOT NULL,
  province     VARCHAR(100) NOT NULL,
  postal_code  VARCHAR(10),
  phone        VARCHAR(30),
  email        VARCHAR(100),
  website      VARCHAR(200),
  founded_year SMALLINT,
  takmir_leader VARCHAR(150),
  bank_account VARCHAR(50),
  bank_name    VARCHAR(100) DEFAULT 'Bank Syariah Indonesia (BSI)',
  qris_image   LONGTEXT     NULL,
  description  TEXT,
  image_url    VARCHAR(500),
  is_active    TINYINT(1)   NOT NULL DEFAULT 1,
  is_verified  TINYINT(1)   NOT NULL DEFAULT 0,
  follower_count INT        NOT NULL DEFAULT 0,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at   TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_mosques_city (city),
  INDEX idx_mosques_is_active (is_active),
  INDEX idx_mosques_is_verified (is_verified)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. TABEL PENGGUNA (users)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id                VARCHAR(36)  NOT NULL,
  name              VARCHAR(150) NOT NULL,
  email             VARCHAR(150) NOT NULL,
  password_hash     VARCHAR(255) NOT NULL,
  role              ENUM('ADMIN_PLATFORM','ADMIN_MASJID','JAMAAH') NOT NULL,
  mosque_id         VARCHAR(36)  NULL,
  phone             VARCHAR(30),
  membership_number VARCHAR(30)  NULL COMMENT 'Hanya untuk JAMAAH',
  is_active         TINYINT(1)   NOT NULL DEFAULT 1,
  last_login        TIMESTAMP    NULL,
  created_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at        TIMESTAMP    NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  INDEX idx_users_role (role),
  INDEX idx_users_mosque_id (mosque_id),
  INDEX idx_users_is_active (is_active),
  CONSTRAINT fk_users_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. LOGIN HISTORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS login_histories (
  id         INT          NOT NULL AUTO_INCREMENT,
  user_id    VARCHAR(36)  NOT NULL,
  ip_address VARCHAR(45),
  user_agent TEXT,
  success    TINYINT(1)   NOT NULL DEFAULT 1,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_login_user_id (user_id),
  INDEX idx_login_created_at (created_at),
  CONSTRAINT fk_login_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. MODUL SISTEM (platform-wide catalog)
-- ============================================================
CREATE TABLE IF NOT EXISTS system_modules (
  id              VARCHAR(50)  NOT NULL,
  code            VARCHAR(50)  NOT NULL,
  name            VARCHAR(150) NOT NULL,
  description     TEXT,
  category        VARCHAR(80),
  icon_name       VARCHAR(80),
  is_system_core  TINYINT(1)   NOT NULL DEFAULT 0,
  sort_order      SMALLINT     NOT NULL DEFAULT 0,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_modules_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. KONFIGURASI MODUL PER MASJID (mosque_module_configs)
-- ============================================================
CREATE TABLE IF NOT EXISTS mosque_module_configs (
  mosque_id  VARCHAR(36) NOT NULL,
  module_id  VARCHAR(50) NOT NULL,
  is_enabled TINYINT(1)  NOT NULL DEFAULT 1,
  updated_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updated_by VARCHAR(150),
  PRIMARY KEY (mosque_id, module_id),
  CONSTRAINT fk_mmc_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE,
  CONSTRAINT fk_mmc_module FOREIGN KEY (module_id) REFERENCES system_modules(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. KEGIATAN (activities)
-- ============================================================
CREATE TABLE IF NOT EXISTS activities (
  id              VARCHAR(36)  NOT NULL,
  mosque_id       VARCHAR(36)  NOT NULL,
  title           VARCHAR(250) NOT NULL,
  category        VARCHAR(80)  NOT NULL DEFAULT 'Kajian Rutin',
  date            DATE         NOT NULL,
  time_start      VARCHAR(10),
  time_end        VARCHAR(10),
  time_label      VARCHAR(100) COMMENT 'Label waktu bebas, e.g. "Ba`da Maghrib - Isya"',
  location        VARCHAR(200) NOT NULL DEFAULT 'Ruang Utama Masjid',
  speaker         VARCHAR(200) COMMENT 'Nama ustaz/penceramah',
  description     TEXT,
  target_audience VARCHAR(100) NOT NULL DEFAULT 'Umum',
  is_public       TINYINT(1)   NOT NULL DEFAULT 1,
  status          ENUM('terencana','berlangsung','selesai','dibatalkan') NOT NULL DEFAULT 'terencana',
  max_participants INT,
  registered_count INT NOT NULL DEFAULT 0,
  created_by      VARCHAR(36),
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_activities_mosque (mosque_id),
  INDEX idx_activities_date (date),
  INDEX idx_activities_status (status),
  INDEX idx_activities_public (is_public),
  CONSTRAINT fk_activities_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. PENDAFTARAN KEGIATAN (activity_registrations)
-- ============================================================
CREATE TABLE IF NOT EXISTS activity_registrations (
  id          INT         NOT NULL AUTO_INCREMENT,
  activity_id VARCHAR(36) NOT NULL,
  user_id     VARCHAR(36) NOT NULL,
  mosque_id   VARCHAR(36) NOT NULL,
  created_at  TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_registration (activity_id, user_id),
  INDEX idx_reg_user (user_id),
  INDEX idx_reg_activity (activity_id),
  CONSTRAINT fk_reg_activity FOREIGN KEY (activity_id) REFERENCES activities(id) ON DELETE CASCADE,
  CONSTRAINT fk_reg_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. PENGUMUMAN (announcements)
-- ============================================================
CREATE TABLE IF NOT EXISTS announcements (
  id         VARCHAR(36)  NOT NULL,
  mosque_id  VARCHAR(36)  NOT NULL,
  title      VARCHAR(250) NOT NULL,
  content    TEXT         NOT NULL,
  author     VARCHAR(150) NOT NULL DEFAULT 'Takmir Masjid',
  category   VARCHAR(80)  NOT NULL DEFAULT 'Informasi Umum',
  is_pinned  TINYINT(1)   NOT NULL DEFAULT 0,
  is_public  TINYINT(1)   NOT NULL DEFAULT 1,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_announcements_mosque (mosque_id),
  INDEX idx_announcements_public (is_public),
  INDEX idx_announcements_created (created_at),
  CONSTRAINT fk_ann_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 9. KATEGORI KEUANGAN (finance_categories)
-- ============================================================
CREATE TABLE IF NOT EXISTS finance_categories (
  id        INT         NOT NULL AUTO_INCREMENT,
  mosque_id VARCHAR(36) NOT NULL,
  name      VARCHAR(100) NOT NULL,
  type      ENUM('income','expense') NOT NULL,
  PRIMARY KEY (id),
  INDEX idx_fc_mosque (mosque_id),
  CONSTRAINT fk_fc_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 10. KEUANGAN (finances)
-- ============================================================
CREATE TABLE IF NOT EXISTS finances (
  id             VARCHAR(36)    NOT NULL,
  mosque_id      VARCHAR(36)    NOT NULL,
  type           ENUM('income','expense') NOT NULL,
  category       VARCHAR(100)   NOT NULL,
  amount         DECIMAL(15,2)  NOT NULL,
  date           DATE           NOT NULL,
  description    TEXT           NULL,
  recorded_by    VARCHAR(150)   NOT NULL,
  receipt_number VARCHAR(80)    NULL DEFAULT NULL,
  created_at     TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at     TIMESTAMP      NULL,
  PRIMARY KEY (id),
  INDEX idx_finances_mosque (mosque_id),
  INDEX idx_finances_date (date),
  INDEX idx_finances_type (type),
  CONSTRAINT fk_finances_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 11. JADWAL PETUGAS SHALAT — IMAM & MUAZIN (prayer_schedules)
-- ============================================================
CREATE TABLE IF NOT EXISTS prayer_schedules (
  id              VARCHAR(36) NOT NULL,
  mosque_id       VARCHAR(36) NOT NULL,
  officer_name    VARCHAR(150) NOT NULL COMMENT 'Nama imam / muazin',
  officer_type    ENUM('imam','muazin') NOT NULL,
  prayer_time     ENUM('subuh','zuhur','asar','magrib','isya') NOT NULL,
  schedule_date   DATE        NOT NULL,
  time_start      VARCHAR(10) COMMENT 'Jam pelaksanaan, e.g. 05:00',
  notes           TEXT,
  status          ENUM('terjadwal','selesai','diganti','dibatalkan') NOT NULL DEFAULT 'terjadwal',
  created_by      VARCHAR(36),
  created_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP   NULL,
  PRIMARY KEY (id),
  INDEX idx_ps_mosque (mosque_id),
  INDEX idx_ps_date (schedule_date),
  INDEX idx_ps_prayer_time (prayer_time),
  UNIQUE KEY uq_ps_conflict (mosque_id, officer_name, officer_type, prayer_time, schedule_date),
  CONSTRAINT fk_ps_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 12. JADWAL KAJIAN / PENGISI MATERI (study_sessions)
-- ============================================================
CREATE TABLE IF NOT EXISTS study_sessions (
  id           VARCHAR(36)  NOT NULL,
  mosque_id    VARCHAR(36)  NOT NULL,
  ustaz_name   VARCHAR(200) NOT NULL COMMENT 'Nama ustaz / kiai pengisi',
  title        VARCHAR(250) NOT NULL COMMENT 'Judul / tema kajian',
  category     VARCHAR(100) NOT NULL DEFAULT 'Kajian Umum',
  session_date DATE         NOT NULL,
  time_start   VARCHAR(10)  NOT NULL COMMENT 'e.g. 08:00',
  time_end     VARCHAR(10)  NOT NULL COMMENT 'e.g. 10:00',
  location     VARCHAR(200) NOT NULL DEFAULT 'Ruang Utama Masjid',
  description  TEXT,
  is_public    TINYINT(1)   NOT NULL DEFAULT 1,
  status       ENUM('terjadwal','berlangsung','selesai','dibatalkan') NOT NULL DEFAULT 'terjadwal',
  created_by   VARCHAR(36),
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at   TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_ss_mosque (mosque_id),
  INDEX idx_ss_date (session_date),
  INDEX idx_ss_public (is_public),
  INDEX idx_ss_status (status),
  CONSTRAINT fk_ss_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 13. FOLLOW MASJID (mosque_follows)
-- ============================================================
CREATE TABLE IF NOT EXISTS mosque_follows (
  id         INT         NOT NULL AUTO_INCREMENT,
  user_id    VARCHAR(36) NOT NULL,
  mosque_id  VARCHAR(36) NOT NULL,
  created_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_follow (user_id, mosque_id),
  INDEX idx_follow_user (user_id),
  INDEX idx_follow_mosque (mosque_id),
  CONSTRAINT fk_follow_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_follow_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 14. NOTIFIKASI IN-APP (notifications)
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id           INT         NOT NULL AUTO_INCREMENT,
  user_id      VARCHAR(36) NOT NULL,
  mosque_id    VARCHAR(36) NOT NULL,
  type         ENUM('announcement','activity','study_session','prayer_schedule','general') NOT NULL,
  title        VARCHAR(250) NOT NULL,
  message      TEXT        NOT NULL,
  ref_id       VARCHAR(36)  NULL COMMENT 'ID referensi entitas (activity, announcement, dll)',
  is_read      TINYINT(1)   NOT NULL DEFAULT 0,
  created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at      TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_notif_user (user_id),
  INDEX idx_notif_is_read (is_read),
  INDEX idx_notif_created (created_at),
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notif_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

