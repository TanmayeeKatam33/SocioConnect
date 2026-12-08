-- Features 8 & 9: Emergency Contacts, SOS Alerts, User Blocks, and User Reports
USE socioconnect;

CREATE TABLE IF NOT EXISTS emergency_contacts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    contact_name VARCHAR(120) NOT NULL,
    relationship VARCHAR(80) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    contact_email VARCHAR(190),
    secondary_contact_name VARCHAR(120),
    secondary_relationship VARCHAR(80),
    secondary_phone_number VARCHAR(30),
    secondary_email VARCHAR(190),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS sos_alerts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meetup_id BIGINT NOT NULL,
    triggered_by_user_id BIGINT NOT NULL,
    latitude DOUBLE NULL,
    longitude DOUBLE NULL,
    location_accuracy_meters DOUBLE NULL,
    message TEXT NOT NULL,
    delivery_status VARCHAR(30) NOT NULL,
    delivery_details VARCHAR(500),
    test_mode BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    FOREIGN KEY (triggered_by_user_id) REFERENCES users(id) ON DELETE CASCADE
);

SET @idx_sos_meetup_user := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'sos_alerts'
      AND INDEX_NAME = 'idx_sos_meetup_user'
);
SET @sql_idx_sos_meetup_user := IF(@idx_sos_meetup_user = 0,
    'CREATE INDEX idx_sos_meetup_user ON sos_alerts(meetup_id, triggered_by_user_id, created_at)',
    'SELECT 1');
PREPARE stmt_idx_sos_meetup_user FROM @sql_idx_sos_meetup_user;
EXECUTE stmt_idx_sos_meetup_user;
DEALLOCATE PREPARE stmt_idx_sos_meetup_user;

CREATE TABLE IF NOT EXISTS user_blocks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    blocker_id BIGINT NOT NULL,
    blocked_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (blocker_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (blocked_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (blocker_id, blocked_id),
    CHECK (blocker_id <> blocked_id)
);

SET @idx_blocks_blocker := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_blocks'
      AND INDEX_NAME = 'idx_user_blocks_blocker'
);
SET @sql_idx_blocks_blocker := IF(@idx_blocks_blocker = 0,
    'CREATE INDEX idx_user_blocks_blocker ON user_blocks(blocker_id)',
    'SELECT 1');
PREPARE stmt_idx_blocks_blocker FROM @sql_idx_blocks_blocker;
EXECUTE stmt_idx_blocks_blocker;
DEALLOCATE PREPARE stmt_idx_blocks_blocker;

SET @idx_blocks_blocked := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_blocks'
      AND INDEX_NAME = 'idx_user_blocks_blocked'
);
SET @sql_idx_blocks_blocked := IF(@idx_blocks_blocked = 0,
    'CREATE INDEX idx_user_blocks_blocked ON user_blocks(blocked_id)',
    'SELECT 1');
PREPARE stmt_idx_blocks_blocked FROM @sql_idx_blocks_blocked;
EXECUTE stmt_idx_blocks_blocked;
DEALLOCATE PREPARE stmt_idx_blocks_blocked;

CREATE TABLE IF NOT EXISTS user_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reporter_id BIGINT NOT NULL,
    reported_user_id BIGINT NOT NULL,
    category VARCHAR(50) NOT NULL,
    explanation VARCHAR(1000),
    status ENUM('OPEN', 'REVIEWED', 'RESOLVED') NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (reporter_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reported_user_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (reporter_id <> reported_user_id)
);

SET @idx_reports_reported := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'user_reports'
      AND INDEX_NAME = 'idx_user_reports_reported'
);
SET @sql_idx_reports_reported := IF(@idx_reports_reported = 0,
    'CREATE INDEX idx_user_reports_reported ON user_reports(reported_user_id)',
    'SELECT 1');
PREPARE stmt_idx_reports_reported FROM @sql_idx_reports_reported;
EXECUTE stmt_idx_reports_reported;
DEALLOCATE PREPARE stmt_idx_reports_reported;
