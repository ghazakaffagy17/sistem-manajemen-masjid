-- ============================================================
-- Migration 006: Modul & Tabel Inventaris Masjid
-- ============================================================

CREATE TABLE IF NOT EXISTS inventory_reports (
  id              VARCHAR(36)  NOT NULL,
  mosque_id       VARCHAR(36)  NOT NULL,
  location        VARCHAR(150) NOT NULL,
  inspection_date DATE         NOT NULL,
  status          ENUM('DRAFT','FINAL') NOT NULL DEFAULT 'FINAL',
  inspector_name  VARCHAR(150) NULL,
  notes           TEXT         NULL,
  created_by      VARCHAR(36)  NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at      TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_inv_reports_mosque (mosque_id),
  INDEX idx_inv_reports_date (inspection_date),
  CONSTRAINT fk_inv_reports_mosque FOREIGN KEY (mosque_id) REFERENCES mosques(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS inventory_items (
  id               VARCHAR(36)  NOT NULL,
  report_id        VARCHAR(36)  NOT NULL,
  item_name        VARCHAR(200) NOT NULL,
  quantity         VARCHAR(50)  NOT NULL DEFAULT '1',
  condition_status ENUM('baik','rusak_ringan','rusak_berat') NOT NULL DEFAULT 'baik',
  notes            TEXT         NULL,
  sort_order       INT(11)      NOT NULL DEFAULT 1,
  created_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at       TIMESTAMP    NULL,
  PRIMARY KEY (id),
  INDEX idx_inv_items_report (report_id),
  INDEX idx_inv_items_condition (condition_status),
  CONSTRAINT fk_inv_items_report FOREIGN KEY (report_id) REFERENCES inventory_reports(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO system_modules (id, code, name, description, category, icon_name, is_system_core, sort_order)
VALUES (
  'mod_inventory',
  'INVENTORY',
  'Inventaris Sarana & Prasarana',
  'Pendataan aset fisik masjid dan jadwal perawatan.',
  'Core Operasional',
  'inventory_2_outlined',
  0,
  7
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  description = VALUES(description),
  category = VALUES(category),
  icon_name = VALUES(icon_name);

INSERT IGNORE INTO mosque_module_configs (mosque_id, module_id, is_enabled, updated_by)
SELECT id, 'mod_inventory', 1, 'System'
FROM mosques
WHERE deleted_at IS NULL;

