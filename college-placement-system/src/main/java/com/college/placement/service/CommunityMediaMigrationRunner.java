package com.college.placement.service;

import com.college.placement.entity.CommunityPostMedia;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@ConditionalOnProperty(
    prefix = "community.media.migration",
    name = "enabled",
    havingValue = "true"
)
public class CommunityMediaMigrationRunner implements ApplicationRunner {
    private static final Logger logger = LoggerFactory.getLogger(CommunityMediaMigrationRunner.class);

    private final CommunityMediaService mediaService;
    private final CommunityPostMediaRepository mediaRepository;
    private final StudentProfileRepository studentProfileRepository;

    @Override
    public void run(ApplicationArguments args) {
        if (!mediaService.isCloudinaryConfigured()) {
            logger.warn("Local media migration is enabled but Cloudinary is not configured; no files were changed.");
            return;
        }
        for (CommunityPostMedia media : mediaRepository.findByStorageProvider("LOCAL")) {
            mediaService.migrateLegacyPostMedia(media);
        }
        studentProfileRepository.findAll().forEach(mediaService::migrateLegacyProfilePhoto);
        logger.info("Local media migration pass completed. Original files were retained.");
    }
}
