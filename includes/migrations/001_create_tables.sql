-- Migration 001: the first tables (submissions, CV files, admin sign-in attempts).
-- Runs automatically; see includes/migrations/README.md.

CREATE TABLE IF NOT EXISTS tb_submissions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  form_type     VARCHAR(20)  NOT NULL,                 -- contact | careers
  source_page   VARCHAR(40)  NOT NULL DEFAULT '',      -- Home page, Contact page, Careers page
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(254) NOT NULL,
  phone         VARCHAR(40)  NOT NULL DEFAULT '',
  company       VARCHAR(150) NOT NULL DEFAULT '',
  service       VARCHAR(120) NOT NULL DEFAULT '',
  start_time    VARCHAR(120) NOT NULL DEFAULT '',
  position      VARCHAR(150) NOT NULL DEFAULT '',
  portfolio     VARCHAR(300) NOT NULL DEFAULT '',
  message       TEXT         NOT NULL,
  ip_address    VARCHAR(45)  NOT NULL DEFAULT '',
  user_agent    VARCHAR(255) NOT NULL DEFAULT '',
  email_status  VARCHAR(10)  NOT NULL DEFAULT 'pending', -- pending | sent | failed
  email_error   VARCHAR(255) NOT NULL DEFAULT '',
  cv_note       VARCHAR(255) NOT NULL DEFAULT '',     -- why a CV could not be stored, if any
  is_read       TINYINT(1)   NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_type_date (form_type, created_at),
  KEY idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tb_cv_files (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  submission_id  INT UNSIGNED NOT NULL,
  file_name      VARCHAR(200) NOT NULL,
  mime_type      VARCHAR(120) NOT NULL,
  file_size      INT UNSIGNED NOT NULL,
  content        LONGBLOB     NOT NULL,
  created_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_submission (submission_id),
  CONSTRAINT fk_cv_submission FOREIGN KEY (submission_id) REFERENCES tb_submissions (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tb_login_attempts (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ip_address   VARCHAR(45)  NOT NULL,
  attempted_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_ip_time (ip_address, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
