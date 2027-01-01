ALTER TABLE student_profiles
    ADD COLUMN professional_headline VARCHAR(160) NULL,
    ADD COLUMN about TEXT NULL,
    ADD COLUMN profile_photo_url VARCHAR(255) NULL,
    ADD COLUMN cover_image_url VARCHAR(255) NULL,
    ADD COLUMN profile_visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC';

CREATE TABLE community_posts (
    id BIGINT NOT NULL AUTO_INCREMENT,
    author_student_id BIGINT NOT NULL,
    content VARCHAR(3000) NOT NULL,
    category VARCHAR(30) NOT NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_community_post_author FOREIGN KEY (author_student_id)
        REFERENCES student_profiles(id),
    INDEX idx_community_posts_author (author_student_id),
    INDEX idx_community_posts_feed (visibility, status, created_at)
) ENGINE=InnoDB;

CREATE TABLE community_post_media (
    id BIGINT NOT NULL AUTO_INCREMENT,
    post_id BIGINT NOT NULL,
    media_type VARCHAR(20) NOT NULL,
    storage_key VARCHAR(255) NOT NULL,
    public_url VARCHAR(255) NULL,
    file_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_post_media_post FOREIGN KEY (post_id)
        REFERENCES community_posts(id) ON DELETE CASCADE,
    INDEX idx_post_media_post (post_id, sort_order)
) ENGINE=InnoDB;

CREATE TABLE community_post_likes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    post_id BIGINT NOT NULL,
    student_profile_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_post_like UNIQUE (post_id, student_profile_id),
    CONSTRAINT fk_post_like_post FOREIGN KEY (post_id)
        REFERENCES community_posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_post_like_student FOREIGN KEY (student_profile_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    INDEX idx_post_like_post (post_id),
    INDEX idx_post_like_student (student_profile_id)
) ENGINE=InnoDB;

CREATE TABLE community_comments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    post_id BIGINT NOT NULL,
    author_student_id BIGINT NOT NULL,
    content VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_comment_post FOREIGN KEY (post_id)
        REFERENCES community_posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_comment_author FOREIGN KEY (author_student_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    INDEX idx_comment_post (post_id, status, created_at),
    INDEX idx_comment_author (author_student_id)
) ENGINE=InnoDB;

CREATE TABLE student_achievements (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_profile_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    category VARCHAR(30) NOT NULL,
    achievement_date DATE NOT NULL,
    issuing_organization VARCHAR(150) NULL,
    credential_url VARCHAR(255) NULL,
    media_url VARCHAR(255) NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_achievement_student FOREIGN KEY (student_profile_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    INDEX idx_achievement_student (student_profile_id),
    INDEX idx_achievement_public (visibility, status, achievement_date)
) ENGINE=InnoDB;

CREATE TABLE student_connection_requests (
    id BIGINT NOT NULL AUTO_INCREMENT,
    sender_student_id BIGINT NOT NULL,
    receiver_student_id BIGINT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at DATETIME NOT NULL,
    responded_at DATETIME NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_connection_request_pair UNIQUE (sender_student_id, receiver_student_id),
    CONSTRAINT fk_connection_request_sender FOREIGN KEY (sender_student_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_connection_request_receiver FOREIGN KEY (receiver_student_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    INDEX idx_connection_receiver (receiver_student_id, status),
    INDEX idx_connection_sender (sender_student_id, status)
) ENGINE=InnoDB;

CREATE TABLE student_connections (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_a_id BIGINT NOT NULL,
    student_b_id BIGINT NOT NULL,
    connected_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_student_connection UNIQUE (student_a_id, student_b_id),
    CONSTRAINT fk_student_connection_a FOREIGN KEY (student_a_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_student_connection_b FOREIGN KEY (student_b_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    INDEX idx_student_connection_a (student_a_id),
    INDEX idx_student_connection_b (student_b_id),
    CONSTRAINT chk_student_connection_order CHECK (student_a_id < student_b_id)
) ENGINE=InnoDB;

CREATE TABLE community_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reporter_student_id BIGINT NOT NULL,
    target_type VARCHAR(30) NOT NULL,
    target_id BIGINT NOT NULL,
    reason VARCHAR(80) NOT NULL,
    details VARCHAR(1000) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    resolved_by_user_id BIGINT NULL,
    resolved_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_report_reporter FOREIGN KEY (reporter_student_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_report_resolver FOREIGN KEY (resolved_by_user_id)
        REFERENCES users(id),
    INDEX idx_report_status (status, created_at),
    INDEX idx_report_target (target_type, target_id),
    INDEX idx_report_reporter (reporter_student_id)
) ENGINE=InnoDB;
