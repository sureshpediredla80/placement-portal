package com.college.placement.controller;

import com.college.placement.dto.response.PublicStudentProfileResponse;
import com.college.placement.dto.response.StudentAchievementResponse;
import com.college.placement.dto.response.MediaUploadResponse;
import com.college.placement.dto.request.StudentAchievementRequest;
import com.college.placement.service.CommunityMediaService;
import com.college.placement.service.PublicStudentProfileService;
import com.college.placement.service.StudentAchievementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityProfileController {
    private final PublicStudentProfileService publicProfileService;
    private final StudentAchievementService achievementService;
    private final CommunityMediaService mediaService;

    @GetMapping("/students/discover")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Page<PublicStudentProfileResponse>> discover(
        @RequestParam(required = false) String name,
        @RequestParam(required = false) Long branchId,
        @RequestParam(required = false) Integer year,
        @RequestParam(required = false) Integer graduationYear,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        Pageable pageable = PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.ASC, "id"));
        return ResponseEntity.ok(publicProfileService.discover(name, branchId, year, graduationYear, pageable));
    }

    @GetMapping("/students/{studentId}/profile")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<PublicStudentProfileResponse> getPublicProfile(@PathVariable Long studentId) {
        return ResponseEntity.ok(publicProfileService.getPublicProfile(studentId));
    }

    @GetMapping("/students/me/achievements")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Page<StudentAchievementResponse>> getMyAchievements(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(achievementService.getMyAchievements(
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "achievementDate"))
        ));
    }

    @PostMapping("/students/me/achievements")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentAchievementResponse> createAchievement(
        @Valid @RequestBody StudentAchievementRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(achievementService.create(request));
    }

    @PostMapping(value = "/students/me/achievements/media", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<MediaUploadResponse> uploadAchievementImage(
        @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(mediaService.uploadAchievementImage(file));
    }

    @PutMapping("/students/me/achievements/{achievementId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<StudentAchievementResponse> updateAchievement(
        @PathVariable Long achievementId,
        @Valid @RequestBody StudentAchievementRequest request
    ) {
        return ResponseEntity.ok(achievementService.update(achievementId, request));
    }

    @DeleteMapping("/students/me/achievements/{achievementId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> deleteAchievement(@PathVariable Long achievementId) {
        achievementService.delete(achievementId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/students/{studentId}/achievements")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Page<StudentAchievementResponse>> getPublicAchievements(
        @PathVariable Long studentId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(achievementService.getPublicAchievements(
            studentId,
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "achievementDate"))
        ));
    }
}
