-- Back up phishguard_db and stop the backend before running this migration.
-- Execute as a MySQL administrator on the server that contains the existing data.
-- Confirm phishurloriginals_db does not already contain application tables.
CREATE DATABASE IF NOT EXISTS phishurloriginals_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

RENAME USER 'phishguard'@'localhost' TO 'phishurloriginals'@'localhost';
GRANT ALL PRIVILEGES ON phishurloriginals_db.* TO 'phishurloriginals'@'localhost';

RENAME TABLE
    phishguard_db.audit_logs TO phishurloriginals_db.audit_logs,
    phishguard_db.password_reset_tokens TO phishurloriginals_db.password_reset_tokens,
    phishguard_db.scan_feedback TO phishurloriginals_db.scan_feedback,
    phishguard_db.reports TO phishurloriginals_db.reports,
    phishguard_db.scans TO phishurloriginals_db.scans,
    phishguard_db.threat_database TO phishurloriginals_db.threat_database,
    phishguard_db.threat_indicators TO phishurloriginals_db.threat_indicators,
    phishguard_db.url_features TO phishurloriginals_db.url_features,
    phishguard_db.users TO phishurloriginals_db.users;

UPDATE phishurloriginals_db.users AS old_admin
LEFT JOIN phishurloriginals_db.users AS new_admin
    ON new_admin.email = 'admin@phishurloriginals.ai'
SET old_admin.email = 'admin@phishurloriginals.ai',
    old_admin.name = 'phishurloriginals Security Administrator'
WHERE old_admin.email = 'admin@phishguard.ai'
    AND old_admin.name = 'PhishGuard Security Administrator'
    AND old_admin.role = 'ROLE_ADMIN'
    AND new_admin.id IS NULL;

FLUSH PRIVILEGES;
