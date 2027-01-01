package com.college.placement.scheduler;

import com.college.placement.service.CommunityMediaService;
import com.college.placement.service.CloudMediaAttachmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class CommunityMediaCleanupScheduler {
    private final CommunityMediaService mediaService;
    private final CloudMediaAttachmentService attachmentService;

    @Scheduled(cron = "0 10 3 * * *")
    public void cleanupCloudinaryMedia() {
        if (!mediaService.isCloudinaryConfigured()) return;
        attachmentService.cleanupAbandonedUploads();
        mediaService.cleanupAbandonedUploads();
        mediaService.cleanupDeletedPostMedia();
        mediaService.cleanupObsoleteProfilePhotos();
        mediaService.cleanupObsoleteProfileCovers();
        mediaService.cleanupObsoleteAchievementImages();
    }
}
