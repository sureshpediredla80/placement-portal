package com.college.placement.controller;

import com.college.placement.dto.request.CommunityReportRequest;
import com.college.placement.dto.response.CommunityReportResponse;
import com.college.placement.service.CommunityModerationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityModerationController {
    private final CommunityModerationService moderationService;

    @PostMapping("/reports")
    @PreAuthorize("hasRole('STUDENT')")
    public CommunityReportResponse report(@Valid @RequestBody CommunityReportRequest request) {
        return moderationService.report(request);
    }

    @GetMapping("/reports")
    @PreAuthorize("hasRole('ADMIN')")
    public Page<CommunityReportResponse> openReports(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return moderationService.openReports(PageRequest.of(page, Math.min(size, 100)));
    }

    @PutMapping("/reports/{reportId}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public CommunityReportResponse resolve(
        @PathVariable Long reportId,
        @RequestParam(defaultValue = "true") boolean hideTarget
    ) {
        return moderationService.resolve(reportId, hideTarget);
    }

    @PutMapping("/posts/{postId}/moderation/hide")
    @PreAuthorize("hasRole('ADMIN')")
    public void hidePost(@PathVariable Long postId) {
        moderationService.hidePost(postId);
    }

    @PutMapping("/comments/{commentId}/moderation/hide")
    @PreAuthorize("hasRole('ADMIN')")
    public void hideComment(@PathVariable Long commentId) {
        moderationService.hideComment(commentId);
    }

    @PutMapping("/achievements/{achievementId}/moderation/hide")
    @PreAuthorize("hasRole('ADMIN')")
    public void hideAchievement(@PathVariable Long achievementId) {
        moderationService.hideAchievement(achievementId);
    }

    @PutMapping("/posts/{postId}/moderation/restore")
    @PreAuthorize("hasRole('ADMIN')")
    public void restorePost(@PathVariable Long postId) {
        moderationService.restorePost(postId);
    }

    @PutMapping("/comments/{commentId}/moderation/restore")
    @PreAuthorize("hasRole('ADMIN')")
    public void restoreComment(@PathVariable Long commentId) {
        moderationService.restoreComment(commentId);
    }

    @PutMapping("/achievements/{achievementId}/moderation/restore")
    @PreAuthorize("hasRole('ADMIN')")
    public void restoreAchievement(@PathVariable Long achievementId) {
        moderationService.restoreAchievement(achievementId);
    }
}
