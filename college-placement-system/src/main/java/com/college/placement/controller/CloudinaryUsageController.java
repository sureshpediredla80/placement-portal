package com.college.placement.controller;

import com.college.placement.service.CommunityMediaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/media")
@RequiredArgsConstructor
public class CloudinaryUsageController {
    private final CommunityMediaService mediaService;

    @GetMapping("/cloudinary-usage")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> getUsage() {
        return mediaService.getCloudinaryUsage();
    }
}
