CREATE DATABASE IF NOT EXISTS socioconnect
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE socioconnect;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    phone VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    age INT,
    gender VARCHAR(30),
    city VARCHAR(120),
    latitude DOUBLE,
    longitude DOUBLE,
    bio VARCHAR(500),
    profile_image_url VARCHAR(500),
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    face_verified BOOLEAN NOT NULL DEFAULT FALSE,
    face_verified_at TIMESTAMP NULL,
    biometric_consent_at TIMESTAMP NULL,
    profile_completed BOOLEAN NOT NULL DEFAULT FALSE,
    trust_score DOUBLE NOT NULL DEFAULT 50.0,
    average_rating DOUBLE NOT NULL DEFAULT 0.0,
    review_count INT NOT NULL DEFAULT 0,
    completed_meetups_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_interests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    interest VARCHAR(100) NOT NULL,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (user_id, interest)
);

CREATE TABLE IF NOT EXISTS connection_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,

    status ENUM('PENDING', 'ACCEPTED', 'REJECTED')
        NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP NULL,

    FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (receiver_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (sender_id, receiver_id),

    CHECK (sender_id <> receiver_id)
);

CREATE TABLE IF NOT EXISTS skipped_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    skipped_user_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (skipped_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (user_id, skipped_user_id),

    CHECK (user_id <> skipped_user_id)
);

CREATE TABLE IF NOT EXISTS matches (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user1_id BIGINT NOT NULL,
    user2_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user1_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user2_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (user1_id, user2_id),

    CHECK (user1_id <> user2_id)
);

CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT NOT NULL,
    receiver_id BIGINT NOT NULL,
    body TEXT NOT NULL,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,

    FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (receiver_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CHECK (sender_id <> receiver_id)
);

CREATE TABLE IF NOT EXISTS email_verification_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempts INT NOT NULL DEFAULT 0,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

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

CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reviewer_id BIGINT NOT NULL,
    reviewed_user_id BIGINT NOT NULL,
    meetup_id BIGINT NULL,
    rating INT NOT NULL,
    comment VARCHAR(1000),
    sentiment VARCHAR(20),
    sentiment_score DOUBLE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (reviewer_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (reviewed_user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    FOREIGN KEY (meetup_id)
        REFERENCES meetups(id)
        ON DELETE SET NULL,

    UNIQUE (meetup_id, reviewer_id),

    CHECK (rating BETWEEN 1 AND 5),

    CHECK (reviewer_id <> reviewed_user_id)
);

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

CREATE INDEX idx_face_verification_token
ON face_verification_sessions(session_token);

CREATE INDEX idx_users_city
ON users(city);

CREATE INDEX idx_connection_receiver_status
ON connection_requests(receiver_id, status);

CREATE INDEX idx_connection_sender_status
ON connection_requests(sender_id, status);

CREATE INDEX idx_skipped_user
ON skipped_profiles(user_id);

CREATE INDEX idx_match_user1
ON matches(user1_id);

CREATE INDEX idx_match_user2
ON matches(user2_id);

CREATE INDEX idx_message_sender
ON messages(sender_id);

CREATE INDEX idx_message_receiver
ON messages(receiver_id);

CREATE INDEX idx_reviewed_user
ON reviews(reviewed_user_id);