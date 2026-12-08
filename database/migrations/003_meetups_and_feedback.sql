-- Features 5, 6, 7: Meetups, Meetup Feedback, Meetup-linked Reviews, and New User / Trust tracking
USE socioconnect;

SET @col_completed_meetups := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'users'
      AND COLUMN_NAME = 'completed_meetups_count'
);
SET @sql_completed_meetups := IF(@col_completed_meetups = 0,
    'ALTER TABLE users ADD COLUMN completed_meetups_count INT NOT NULL DEFAULT 0',
    'SELECT 1');
PREPARE stmt_completed_meetups FROM @sql_completed_meetups;
EXECUTE stmt_completed_meetups;
DEALLOCATE PREPARE stmt_completed_meetups;

CREATE TABLE IF NOT EXISTS meetups (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    proposer_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    meetup_datetime DATETIME NOT NULL,
    location VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    status ENUM('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    responded_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (proposer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (proposer_id <> recipient_id)
);

SET @idx_meetups_proposer := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'meetups'
      AND INDEX_NAME = 'idx_meetups_proposer'
);
SET @sql_idx_meetups_proposer := IF(@idx_meetups_proposer = 0,
    'CREATE INDEX idx_meetups_proposer ON meetups(proposer_id, status)',
    'SELECT 1');
PREPARE stmt_idx_meetups_proposer FROM @sql_idx_meetups_proposer;
EXECUTE stmt_idx_meetups_proposer;
DEALLOCATE PREPARE stmt_idx_meetups_proposer;

SET @idx_meetups_recipient := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'meetups'
      AND INDEX_NAME = 'idx_meetups_recipient'
);
SET @sql_idx_meetups_recipient := IF(@idx_meetups_recipient = 0,
    'CREATE INDEX idx_meetups_recipient ON meetups(recipient_id, status)',
    'SELECT 1');
PREPARE stmt_idx_meetups_recipient FROM @sql_idx_meetups_recipient;
EXECUTE stmt_idx_meetups_recipient;
DEALLOCATE PREPARE stmt_idx_meetups_recipient;

SET @idx_meetups_datetime := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'meetups'
      AND INDEX_NAME = 'idx_meetups_datetime'
);
SET @sql_idx_meetups_datetime := IF(@idx_meetups_datetime = 0,
    'CREATE INDEX idx_meetups_datetime ON meetups(meetup_datetime)',
    'SELECT 1');
PREPARE stmt_idx_meetups_datetime FROM @sql_idx_meetups_datetime;
EXECUTE stmt_idx_meetups_datetime;
DEALLOCATE PREPARE stmt_idx_meetups_datetime;

CREATE TABLE IF NOT EXISTS meetup_feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    meetup_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    reviewed_user_id BIGINT NOT NULL,
    was_successful BOOLEAN NOT NULL,
    failure_reason VARCHAR(120),
    explanation VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE (meetup_id, reviewer_id),
    CHECK (reviewer_id <> reviewed_user_id)
);

SET @idx_mf_reviewed := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'meetup_feedback'
      AND INDEX_NAME = 'idx_meetup_feedback_reviewed'
);
SET @sql_idx_mf_reviewed := IF(@idx_mf_reviewed = 0,
    'CREATE INDEX idx_meetup_feedback_reviewed ON meetup_feedback(reviewed_user_id)',
    'SELECT 1');
PREPARE stmt_idx_mf_reviewed FROM @sql_idx_mf_reviewed;
EXECUTE stmt_idx_mf_reviewed;
DEALLOCATE PREPARE stmt_idx_mf_reviewed;

-- Safely add meetup_id to reviews
SET @col_reviews_meetup_id := (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'reviews'
      AND COLUMN_NAME = 'meetup_id'
);
SET @sql_reviews_meetup_id := IF(@col_reviews_meetup_id = 0,
    'ALTER TABLE reviews ADD COLUMN meetup_id BIGINT NULL',
    'SELECT 1');
PREPARE stmt_reviews_meetup_id FROM @sql_reviews_meetup_id;
EXECUTE stmt_reviews_meetup_id;
DEALLOCATE PREPARE stmt_reviews_meetup_id;

SET @fk_exists := (
    SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = DATABASE()
      AND TABLE_NAME = 'reviews'
      AND CONSTRAINT_NAME = 'fk_reviews_meetup'
);
SET @sql_fk := IF(@fk_exists = 0,
    'ALTER TABLE reviews ADD CONSTRAINT fk_reviews_meetup FOREIGN KEY (meetup_id) REFERENCES meetups(id) ON DELETE SET NULL',
    'SELECT 1');
PREPARE stmt_fk FROM @sql_fk;
EXECUTE stmt_fk;
DEALLOCATE PREPARE stmt_fk;

-- Drop old unique index on (reviewer_id, reviewed_user_id) if present,
-- ensuring an index on reviewer_id exists first for the FK.
SET @rev_idx := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'reviews'
      AND INDEX_NAME = 'idx_reviews_reviewer'
);
SET @sql_rev_idx := IF(@rev_idx = 0,
    'CREATE INDEX idx_reviews_reviewer ON reviews(reviewer_id)',
    'SELECT 1');
PREPARE stmt_rev_idx FROM @sql_rev_idx;
EXECUTE stmt_rev_idx;
DEALLOCATE PREPARE stmt_rev_idx;

SET @old_idx := (
    SELECT t.INDEX_NAME FROM (
        SELECT INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols
        FROM information_schema.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'reviews'
          AND NON_UNIQUE = 0
          AND INDEX_NAME <> 'PRIMARY'
        GROUP BY INDEX_NAME
    ) t
    WHERE t.cols = 'reviewer_id,reviewed_user_id'
    LIMIT 1
);
SET @sql_drop := IF(@old_idx IS NOT NULL,
    CONCAT('ALTER TABLE reviews DROP INDEX `', @old_idx, '`'),
    'SELECT 1');
PREPARE stmt_drop FROM @sql_drop;
EXECUTE stmt_drop;
DEALLOCATE PREPARE stmt_drop;

SET @new_uq := (
    SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'reviews'
      AND INDEX_NAME = 'uq_reviews_meetup_reviewer'
);
SET @sql_uq := IF(@new_uq = 0,
    'ALTER TABLE reviews ADD CONSTRAINT uq_reviews_meetup_reviewer UNIQUE (meetup_id, reviewer_id)',
    'SELECT 1');
PREPARE stmt_uq FROM @sql_uq;
EXECUTE stmt_uq;
DEALLOCATE PREPARE stmt_uq;
