-- Cloudinary profile photos. Additive only: existing rows and local /api/files URLs are left unchanged.
USE socioconnect;

SET @profile_url_len := (
    SELECT CHARACTER_MAXIMUM_LENGTH
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'profile_image_url'
);
SET @sql_profile_url := IF(@profile_url_len IS NULL OR @profile_url_len >= 1000,
    'SELECT 1',
    'ALTER TABLE users MODIFY COLUMN profile_image_url VARCHAR(1000) NULL');
PREPARE stmt_profile_url FROM @sql_profile_url;
EXECUTE stmt_profile_url;
DEALLOCATE PREPARE stmt_profile_url;

SET @col_profile_public_id := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'profile_image_public_id'
);
SET @sql_profile_public_id := IF(@col_profile_public_id = 0,
    'ALTER TABLE users ADD COLUMN profile_image_public_id VARCHAR(255) NULL',
    'SELECT 1');
PREPARE stmt_profile_public_id FROM @sql_profile_public_id;
EXECUTE stmt_profile_public_id;
DEALLOCATE PREPARE stmt_profile_public_id;

SET @session_url_len := (
    SELECT CHARACTER_MAXIMUM_LENGTH
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'face_verification_sessions'
      AND COLUMN_NAME = 'photo_url'
);
SET @sql_session_url := IF(@session_url_len IS NULL OR @session_url_len >= 1000,
    'SELECT 1',
    'ALTER TABLE face_verification_sessions MODIFY COLUMN photo_url VARCHAR(1000) NOT NULL');
PREPARE stmt_session_url FROM @sql_session_url;
EXECUTE stmt_session_url;
DEALLOCATE PREPARE stmt_session_url;

SET @col_session_public_id := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'face_verification_sessions'
      AND COLUMN_NAME = 'photo_public_id'
);
SET @sql_session_public_id := IF(@col_session_public_id = 0,
    'ALTER TABLE face_verification_sessions ADD COLUMN photo_public_id VARCHAR(255) NULL',
    'SELECT 1');
PREPARE stmt_session_public_id FROM @sql_session_public_id;
EXECUTE stmt_session_public_id;
DEALLOCATE PREPARE stmt_session_public_id;
