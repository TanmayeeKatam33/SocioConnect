-- SocioConnect temporary registration drafts. Additive: does not alter existing user data.
USE socioconnect;

CREATE TABLE IF NOT EXISTS registration_drafts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(30) NULL,
    password_hash VARCHAR(255) NOT NULL,
    verification_session_token VARCHAR(64) NOT NULL,
    age INT NULL,
    gender VARCHAR(30) NULL,
    city VARCHAR(120) NULL,
    latitude DOUBLE NULL,
    longitude DOUBLE NULL,
    bio VARCHAR(500) NULL,
    otp_hash VARCHAR(64) NULL,
    otp_expires_at DATETIME NULL,
    otp_sent_at DATETIME NULL,
    otp_attempts INT NOT NULL DEFAULT 0,
    email_verified_at DATETIME NULL,
    registration_token_hash VARCHAR(64) NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT uq_registration_drafts_email UNIQUE (email),
    CONSTRAINT uq_registration_drafts_phone UNIQUE (phone),
    CONSTRAINT uq_registration_drafts_face_session UNIQUE (verification_session_token),
    INDEX idx_registration_drafts_expires_at (expires_at),
    INDEX idx_registration_drafts_email_verified (email, email_verified_at),
    INDEX idx_registration_drafts_token_hash (registration_token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registration_draft_interests (
    registration_draft_id BIGINT NOT NULL,
    interest VARCHAR(100) NOT NULL,
    PRIMARY KEY (registration_draft_id, interest),
    CONSTRAINT fk_registration_draft_interests_draft
        FOREIGN KEY (registration_draft_id) REFERENCES registration_drafts(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
