-- Feature: User-managed availability slots for Match Score and Spot Meetups.
-- Safe to run more than once; existing user and meetup data is untouched.
USE socioconnect;

CREATE TABLE IF NOT EXISTS user_availability (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    start_at DATETIME NOT NULL,
    end_at DATETIME NOT NULL,
    timezone_id VARCHAR(64) NOT NULL DEFAULT 'UTC',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_user_availability_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_user_availability_range CHECK (end_at > start_at),
    INDEX idx_user_availability_user_start_end (user_id, start_at, end_at)
);
