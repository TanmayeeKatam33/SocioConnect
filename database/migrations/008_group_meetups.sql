USE socioconnect;
CREATE TABLE IF NOT EXISTS group_meetups (
 id BIGINT NOT NULL AUTO_INCREMENT,
 creator_id BIGINT NOT NULL,
 title VARCHAR(120) NOT NULL,
 description VARCHAR(500) NULL,
 location VARCHAR(255) NOT NULL,
 meetup_datetime DATETIME NOT NULL,
 max_participants INT NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(id),
 INDEX idx_group_meetups_datetime_status(status, meetup_datetime),
 INDEX idx_group_meetups_creator(creator_id),
 CONSTRAINT fk_group_meetups_creator FOREIGN KEY(creator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS group_meetup_members (
 id BIGINT NOT NULL AUTO_INCREMENT,
 group_meetup_id BIGINT NOT NULL,
 user_id BIGINT NOT NULL,
 status VARCHAR(20) NOT NULL,
 requested_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 responded_at DATETIME NULL,
 PRIMARY KEY(id),
 UNIQUE KEY uq_group_meetup_member(group_meetup_id,user_id),
 INDEX idx_group_meetup_members_user(user_id,status),
 CONSTRAINT fk_group_meetup_members_group FOREIGN KEY(group_meetup_id) REFERENCES group_meetups(id) ON DELETE CASCADE,
 CONSTRAINT fk_group_meetup_members_user FOREIGN KEY(user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
