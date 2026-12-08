-- Feature 2: Mandatory profile photo & face verification audit/session tracking
USE socioconnect;

SET @col_face_verified := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'face_verified'
);
SET @sql_face_verified := IF(@col_face_verified = 0,
    'ALTER TABLE users ADD COLUMN face_verified BOOLEAN NOT NULL DEFAULT FALSE',
    'SELECT 1');
PREPARE stmt_face_verified FROM @sql_face_verified;
EXECUTE stmt_face_verified;
DEALLOCATE PREPARE stmt_face_verified;

SET @col_face_verified_at := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'face_verified_at'
);
SET @sql_face_verified_at := IF(@col_face_verified_at = 0,
    'ALTER TABLE users ADD COLUMN face_verified_at TIMESTAMP NULL',
    'SELECT 1');
PREPARE stmt_face_verified_at FROM @sql_face_verified_at;
EXECUTE stmt_face_verified_at;
DEALLOCATE PREPARE stmt_face_verified_at;

SET @col_biometric_consent_at := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'biometric_consent_at'
);
SET @sql_biometric_consent_at := IF(@col_biometric_consent_at = 0,
    'ALTER TABLE users ADD COLUMN biometric_consent_at TIMESTAMP NULL',
    'SELECT 1');
PREPARE stmt_biometric_consent_at FROM @sql_biometric_consent_at;
EXECUTE stmt_biometric_consent_at;
DEALLOCATE PREPARE stmt_biometric_consent_at;

CREATE TABLE IF NOT EXISTS face_verification_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_token VARCHAR(64) NOT NULL UNIQUE,
    photo_filename VARCHAR(255) NOT NULL,
    photo_url VARCHAR(500) NOT NULL,
    liveness_challenge VARCHAR(50) NOT NULL,
    liveness_passed BOOLEAN NOT NULL DEFAULT FALSE,
    face_matched BOOLEAN NOT NULL DEFAULT FALSE,
    similarity_score DOUBLE NULL,
    consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    consent_at TIMESTAMP NULL,
    status ENUM('PENDING', 'VERIFIED', 'FAILED', 'CONSUMED') NOT NULL DEFAULT 'PENDING',
    expires_at TIMESTAMP NOT NULL,
    verified_at TIMESTAMP NULL,
    consumed_by_user_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (consumed_by_user_id)
        REFERENCES users(id)
        ON DELETE SET NULL
);

SET @idx_face_token := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'face_verification_sessions'
      AND INDEX_NAME = 'idx_face_verification_token'
);
SET @sql_idx_face_token := IF(@idx_face_token = 0,
    'CREATE INDEX idx_face_verification_token ON face_verification_sessions(session_token)',
    'SELECT 1');
PREPARE stmt_idx_face_token FROM @sql_idx_face_token;
EXECUTE stmt_idx_face_token;
DEALLOCATE PREPARE stmt_idx_face_token;
