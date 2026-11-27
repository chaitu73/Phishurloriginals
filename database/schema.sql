CREATE DATABASE IF NOT EXISTS phishurloriginals_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE phishurloriginals_db;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'ROLE_USER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_role (role)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_password_reset_token_hash (token_hash),
    KEY idx_password_reset_user (user_id),
    CONSTRAINT fk_password_reset_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS scans (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NULL,
    url VARCHAR(2048) NOT NULL,
    domain VARCHAR(255) NOT NULL,
    classification VARCHAR(32) NOT NULL,
    risk_score INT UNSIGNED NOT NULL,
    confidence DOUBLE NOT NULL,
    model_prediction VARCHAR(32) NULL,
    model_version VARCHAR(64) NULL,
    summary_text TEXT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_scans_user_created (user_id, created_at),
    KEY idx_scans_classification (classification),
    CONSTRAINT fk_scans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    CONSTRAINT chk_scans_risk CHECK (risk_score BETWEEN 0 AND 100),
    CONSTRAINT chk_scans_classification
        CHECK (classification IN ('SAFE','SUSPICIOUS','PHISHING','UNKNOWN'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS url_features (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    scan_id BIGINT UNSIGNED NOT NULL,
    url_length INT UNSIGNED NULL,
    domain_length INT UNSIGNED NULL,
    path_length INT UNSIGNED NULL,
    query_length INT UNSIGNED NULL,
    dot_count INT UNSIGNED NULL,
    hyphen_count INT UNSIGNED NULL,
    special_character_count INT UNSIGNED NULL,
    subdomain_count INT UNSIGNED NULL,
    has_ip BOOLEAN NULL,
    has_https BOOLEAN NULL,
    has_at_symbol BOOLEAN NULL,
    redirect_count INT UNSIGNED NULL,
    digit_count INT UNSIGNED NULL,
    keyword_count INT UNSIGNED NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_url_features_scan (scan_id),
    CONSTRAINT fk_url_features_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS threat_indicators (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    scan_id BIGINT UNSIGNED NOT NULL,
    indicator VARCHAR(255) NOT NULL,
    severity VARCHAR(32) NOT NULL,
    description TEXT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_threat_indicators_scan (scan_id),
    CONSTRAINT fk_threat_indicators_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS scan_feedback (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    scan_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    url VARCHAR(2048) NOT NULL,
    predicted_classification VARCHAR(32) NOT NULL,
    reported_classification VARCHAR(32) NOT NULL,
    details TEXT NULL,
    status VARCHAR(32) NOT NULL,
    created_at DATETIME NOT NULL,
    reviewed_at DATETIME NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_scan_feedback_user_scan (scan_id, user_id),
    KEY idx_scan_feedback_status (status),
    CONSTRAINT fk_scan_feedback_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE,
    CONSTRAINT fk_scan_feedback_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS threat_database (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    url VARCHAR(2048) NOT NULL,
    domain VARCHAR(255) NOT NULL,
    classification VARCHAR(32) NOT NULL,
    category VARCHAR(255) NOT NULL,
    source VARCHAR(255) NULL,
    notes TEXT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_threat_database_domain (domain),
    KEY idx_threat_database_classification (classification)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reports (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    scan_id BIGINT UNSIGNED NOT NULL,
    report_path VARCHAR(1024) NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reports_scan (scan_id),
    CONSTRAINT fk_reports_scan FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    action VARCHAR(128) NOT NULL,
    details TEXT NULL,
    user_email VARCHAR(255) NULL,
    ip_address VARCHAR(64) NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_audit_logs_created (created_at),
    KEY idx_audit_logs_action (action)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_contact_messages_created (created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS security_notifications (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    severity VARCHAR(32) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    KEY idx_security_notifications_user (user_id, is_read),
    CONSTRAINT fk_security_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS model_information (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    model_version VARCHAR(64) NOT NULL,
    algorithm VARCHAR(128) NOT NULL,
    training_data_source VARCHAR(255) NOT NULL,
    training_data_type VARCHAR(64) NOT NULL,
    dataset_size INT UNSIGNED NOT NULL,
    accuracy DOUBLE NULL,
    precision_score DOUBLE NULL,
    recall_score DOUBLE NULL,
    f1_score DOUBLE NULL,
    roc_auc DOUBLE NULL,
    confusion_matrix_json JSON NULL,
    features_json JSON NULL,
    split_strategy VARCHAR(255) NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_model_information_version (model_version)
) ENGINE=InnoDB;
