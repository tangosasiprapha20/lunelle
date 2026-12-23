CREATE DATABASE IF NOT EXISTS carecheck
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE carecheck;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role ENUM('admin', 'inspector', 'executive') NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role_status (role, status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_sessions_token_hash (token_hash),
  KEY idx_user_sessions_expiry (expires_at),
  CONSTRAINT fk_user_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_password_reset_token_hash (token_hash),
  KEY idx_password_reset_user_expiry (user_id, expires_at),
  CONSTRAINT fk_password_reset_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS areas (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(150) NOT NULL,
  type ENUM('ห้องตรวจ', 'ห้องพักเจ้าหน้าที่', 'ห้องประชุม', 'ห้องน้ำ', 'พื้นที่ส่วนกลาง') NOT NULL,
  building VARCHAR(120) NOT NULL,
  floor VARCHAR(30) NOT NULL,
  details VARCHAR(1000) NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_areas_type_active (type, is_active, deleted_at),
  KEY idx_areas_name (name),
  CONSTRAINT fk_areas_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_area_assignments (
  user_id BIGINT UNSIGNED NOT NULL,
  area_id BIGINT UNSIGNED NOT NULL,
  assigned_by BIGINT UNSIGNED NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, area_id),
  KEY idx_assignments_area (area_id),
  CONSTRAINT fk_assignments_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_assignments_area FOREIGN KEY (area_id) REFERENCES areas (id) ON DELETE CASCADE,
  CONSTRAINT fk_assignments_admin FOREIGN KEY (assigned_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS checklist_categories (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  code VARCHAR(60) NOT NULL,
  name VARCHAR(160) NOT NULL,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_checklist_categories_code (code)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS checklist_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id BIGINT UNSIGNED NOT NULL,
  code VARCHAR(80) NOT NULL,
  label VARCHAR(500) NOT NULL,
  is_critical_safety BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (id),
  UNIQUE KEY uq_checklist_items_code (code),
  KEY idx_checklist_items_category_active (category_id, is_active, sort_order),
  CONSTRAINT fk_checklist_items_category FOREIGN KEY (category_id) REFERENCES checklist_categories (id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inspections (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  area_id BIGINT UNSIGNED NOT NULL,
  inspector_id BIGINT UNSIGNED NOT NULL,
  readiness_score DECIMAL(5,2) UNSIGNED NOT NULL,
  status ENUM('ready', 'should_improve', 'must_improve') NOT NULL,
  has_critical_safety_failure BOOLEAN NOT NULL DEFAULT FALSE,
  note TEXT NULL,
  inspected_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_inspections_area_date (area_id, inspected_at),
  KEY idx_inspections_status_date (status, inspected_at),
  KEY idx_inspections_inspector_date (inspector_id, inspected_at),
  CONSTRAINT fk_inspections_area FOREIGN KEY (area_id) REFERENCES areas (id) ON DELETE RESTRICT,
  CONSTRAINT fk_inspections_inspector FOREIGN KEY (inspector_id) REFERENCES users (id) ON DELETE RESTRICT,
  CONSTRAINT chk_inspections_score CHECK (readiness_score <= 100)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inspection_results (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  inspection_id BIGINT UNSIGNED NOT NULL,
  checklist_item_id BIGINT UNSIGNED NOT NULL,
  checklist_item_code_snapshot VARCHAR(80) NOT NULL,
  checklist_item_label_snapshot VARCHAR(500) NOT NULL,
  category_code_snapshot VARCHAR(60) NOT NULL,
  category_name_snapshot VARCHAR(160) NOT NULL,
  is_critical_safety_snapshot BOOLEAN NOT NULL DEFAULT FALSE,
  result ENUM('pass', 'fail', 'na') NOT NULL,
  note VARCHAR(1000) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inspection_result_item (inspection_id, checklist_item_id),
  KEY idx_inspection_results_item_result (checklist_item_id, result),
  CONSTRAINT fk_inspection_results_inspection FOREIGN KEY (inspection_id) REFERENCES inspections (id) ON DELETE CASCADE,
  CONSTRAINT fk_inspection_results_item FOREIGN KEY (checklist_item_id) REFERENCES checklist_items (id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inspection_images (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  inspection_id BIGINT UNSIGNED NOT NULL,
  stored_name CHAR(36) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  mime_type ENUM('image/jpeg', 'image/png', 'image/webp') NOT NULL,
  byte_size INT UNSIGNED NOT NULL,
  sha256 CHAR(64) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inspection_images_stored_name (stored_name),
  KEY idx_inspection_images_inspection (inspection_id),
  CONSTRAINT fk_inspection_images_inspection FOREIGN KEY (inspection_id) REFERENCES inspections (id) ON DELETE CASCADE
) ENGINE=InnoDB;
