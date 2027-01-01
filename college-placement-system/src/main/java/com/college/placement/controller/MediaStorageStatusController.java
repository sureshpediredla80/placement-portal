package com.college.placement.controller;

import com.college.placement.service.CommunityMediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/community/media")
@RequiredArgsConstructor
public class MediaStorageStatusController {
    private final CommunityMediaService mediaService;

    @GetMapping("/storage-status")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public Map<String, Object> status() {
        return Map.of(
            "provider", mediaService.isCloudinaryConfigured() ? "CLOUDINARY" : "NOT_CONFIGURED",
            "configured", mediaService.isCloudinaryConfigured(),
            "missingVariables", mediaService.getMissingCloudinaryEnvironmentVariables(),
            "maxFileSizeBytes", mediaService.getMaxFileSizeBytes(),
            "legacyR2Configured", mediaService.isLegacyR2Configured(),
            "quotaNotice", "Cloudinary Free usage is limited by the account's monthly credits."
        );
    }
}
