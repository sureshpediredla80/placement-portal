ALTER TABLE community_post_media
    ADD COLUMN storage_provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    ADD COLUMN object_key VARCHAR(500) NULL,
    ADD COLUMN upload_status VARCHAR(20) NOT NULL DEFAULT 'UPLOADED',
    ADD COLUMN media_category VARCHAR(30) NOT NULL DEFAULT 'POST_IMAGE',
    ADD COLUMN owner_student_id BIGINT NULL,
    ADD COLUMN visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
    ADD COLUMN thumbnail_key VARCHAR(500) NULL,
    ADD COLUMN processed_key VARCHAR(500) NULL,
    ADD COLUMN deleted_at DATETIME NULL;

UPDATE community_post_media
SET object_key = storage_key
WHERE object_key IS NULL;

CREATE TABLE media_assets (
    id BIGINT NOT NULL AUTO_INCREMENT,
    owner_student_id BIGINT NOT NULL,
    storage_provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    object_key VARCHAR(500) NOT NULL,
    public_url VARCHAR(500) NULL,
    upload_status VARCHAR(20) NOT NULL DEFAULT 'UPLOADED',
    media_category VARCHAR(30) NOT NULL,
    original_filename VARCHAR(255) NULL,
    mime_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    visibility VARCHAR(20) NOT NULL DEFAULT 'PUBLIC',
    thumbnail_key VARCHAR(500) NULL,
    processed_key VARCHAR(500) NULL,
    profile_id BIGINT NULL,
    post_id BIGINT NULL,
    achievement_id BIGINT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    deleted_at DATETIME NULL,
    PRIMARY KEY (id),
    INDEX idx_media_owner (owner_student_id),
    INDEX idx_media_category (media_category),
    INDEX idx_media_profile (profile_id),
    INDEX idx_media_post (post_id),
    INDEX idx_media_achievement (achievement_id),
    CONSTRAINT fk_media_owner FOREIGN KEY (owner_student_id)
        REFERENCES student_profiles(id) ON DELETE CASCADE,
    CONSTRAINT fk_media_post FOREIGN KEY (post_id)
        REFERENCES community_posts(id) ON DELETE CASCADE,
    CONSTRAINT fk_media_achievement FOREIGN KEY (achievement_id)
        REFERENCES student_achievements(id) ON DELETE CASCADE
) ENGINE=InnoDB;
