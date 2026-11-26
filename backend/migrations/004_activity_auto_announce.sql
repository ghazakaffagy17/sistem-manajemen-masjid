-- Migration 004: Tambah auto_announce pada activities dan ref_activity_id pada announcements
ALTER TABLE activities ADD COLUMN IF NOT EXISTS auto_announce TINYINT(1) DEFAULT 1 AFTER is_public;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS ref_activity_id VARCHAR(36) NULL AFTER is_public;

