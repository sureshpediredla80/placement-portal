package com.college.placement.service;

import com.college.placement.dto.request.StudentAchievementRequest;
import com.college.placement.dto.response.StudentAchievementResponse;
import com.college.placement.entity.*;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.StudentAchievementRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class StudentAchievementService {
    private final StudentAchievementRepository achievementRepository;
    private final StudentConnectionRepository studentConnectionRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CommunityOwnershipGuard ownershipGuard;
    private final CommunityMediaService mediaService;

    @Transactional(readOnly = true)
    public Page<StudentAchievementResponse> getMyAchievements(Pageable pageable) {
        StudentProfile student = getCurrentStudent();
        return achievementRepository
            .findByStudentIdAndStatus(student.getId(), CommunityContentStatus.ACTIVE, pageable)
            .map(this::map);
    }

    @Transactional(readOnly = true)
    public Page<StudentAchievementResponse> getPublicAchievements(Long studentId, Pageable pageable) {
        StudentProfile profile = studentProfileRepository.findById(studentId)
            .filter(value -> value.getUser().getIsActive())
            .orElseThrow(() -> new ResourceNotFoundException("Public student profile not found."));
        Long viewerStudentId = getCurrentStudentId();
        boolean owner = viewerStudentId != null && viewerStudentId.equals(profile.getId());
        boolean connected = viewerStudentId != null
            && studentConnectionRepository.existsConnectionBetween(viewerStudentId, profile.getId());
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.PRIVATE) {
            throw new ResourceNotFoundException("Public student profile not found.");
        }
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.CONNECTIONS && !connected) {
            throw new ResourceNotFoundException("Public student profile not found.");
        }
        return achievementRepository
            .findVisibleAchievements(
                studentId,
                CommunityContentStatus.ACTIVE,
                viewerStudentId == null ? -1L : viewerStudentId,
                CommunityVisibility.PUBLIC,
                CommunityVisibility.CONNECTIONS,
                pageable
            )
            .map(this::map);
    }

    @Transactional
    public StudentAchievementResponse create(StudentAchievementRequest request) {
        validateDate(request.getAchievementDate());
        StudentProfile student = getCurrentStudent();
        StudentAchievement achievement = StudentAchievement.builder()
            .student(student)
            .title(request.getTitle().trim())
            .description(request.getDescription().trim())
            .category(request.getCategory())
            .achievementDate(request.getAchievementDate())
            .issuingOrganization(request.getIssuingOrganization())
            .credentialUrl(request.getCredentialUrl())
            .mediaUrl(request.getMediaUrl())
            .visibility(request.getVisibility() == null ? CommunityVisibility.PUBLIC : request.getVisibility())
            .status(CommunityContentStatus.ACTIVE)
            .build();
        StudentAchievement saved = achievementRepository.save(achievement);
        if (request.getMediaKey() != null && !request.getMediaKey().isBlank()) {
            saved.setMediaUrl(mediaService.attachOwnedAchievementImage(student.getId(), request.getMediaKey(), saved));
            saved = achievementRepository.save(saved);
        }
        return map(saved);
    }

    @Transactional
    public StudentAchievementResponse update(Long achievementId, StudentAchievementRequest request) {
        validateDate(request.getAchievementDate());
        StudentProfile student = getCurrentStudent();
        StudentAchievement achievement = achievementRepository.findById(achievementId)
            .orElseThrow(() -> new ResourceNotFoundException("Achievement not found."));
        ownershipGuard.requireAchievementOwner(achievement, student.getId());
        achievement.setTitle(request.getTitle().trim());
        achievement.setDescription(request.getDescription().trim());
        achievement.setCategory(request.getCategory());
        achievement.setAchievementDate(request.getAchievementDate());
        achievement.setIssuingOrganization(request.getIssuingOrganization());
        achievement.setCredentialUrl(request.getCredentialUrl());
        achievement.setVisibility(request.getVisibility() == null ? CommunityVisibility.PUBLIC : request.getVisibility());
        if (request.getMediaKey() != null && !request.getMediaKey().isBlank()) {
            achievement.setMediaUrl(
                mediaService.attachOwnedAchievementImage(student.getId(), request.getMediaKey(), achievement)
            );
        } else {
            achievement.setMediaUrl(request.getMediaUrl());
        }
        achievement.setUpdatedAt(java.time.LocalDateTime.now());
        StudentAchievement saved = achievementRepository.save(achievement);
        mediaService.syncAchievementMediaVisibility(saved);
        return map(saved);
    }

    @Transactional
    public void delete(Long achievementId) {
        StudentProfile student = getCurrentStudent();
        StudentAchievement achievement = achievementRepository.findById(achievementId)
            .orElseThrow(() -> new ResourceNotFoundException("Achievement not found."));
        ownershipGuard.requireAchievementOwner(achievement, student.getId());
        achievement.setStatus(CommunityContentStatus.DELETED);
        achievement.setUpdatedAt(java.time.LocalDateTime.now());
        achievementRepository.save(achievement);
    }

    @Transactional(readOnly = true)
    public void requireAchievementAccess(Long achievementId) {
        StudentAchievement achievement = achievementRepository.findById(achievementId)
            .filter(value -> value.getStatus() == CommunityContentStatus.ACTIVE
                && value.getStudent().getUser().getIsActive())
            .orElseThrow(() -> new ResourceNotFoundException("Achievement not found."));
        StudentProfile profile = achievement.getStudent();
        Long viewerStudentId = getCurrentStudentId();
        boolean owner = viewerStudentId != null && viewerStudentId.equals(profile.getId());
        boolean connected = viewerStudentId != null
            && studentConnectionRepository.existsConnectionBetween(viewerStudentId, profile.getId());
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.PRIVATE) {
            throw new ResourceNotFoundException("Achievement not found.");
        }
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.CONNECTIONS && !connected) {
            throw new ResourceNotFoundException("Achievement not found.");
        }
        if (!owner && achievement.getVisibility() == CommunityVisibility.PRIVATE) {
            throw new ResourceNotFoundException("Achievement not found.");
        }
        if (!owner && achievement.getVisibility() == CommunityVisibility.CONNECTIONS && !connected) {
            throw new ResourceNotFoundException("Achievement not found.");
        }
    }

    private void validateDate(LocalDate date) {
        if (date == null) {
            throw new BadRequestException("Achievement date is required.");
        }
        if (date.isAfter(LocalDate.now())) {
            throw new BadRequestException("Achievement date cannot be in the future.");
        }
    }

    private StudentProfile getCurrentStudent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }

    private Long getCurrentStudentId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            return null;
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .map(StudentProfile::getId)
            .orElse(null);
    }

    private StudentAchievementResponse map(StudentAchievement achievement) {
        return StudentAchievementResponse.builder()
            .id(achievement.getId())
            .studentId(achievement.getStudent().getId())
            .title(achievement.getTitle())
            .description(achievement.getDescription())
            .category(achievement.getCategory())
            .achievementDate(achievement.getAchievementDate())
            .issuingOrganization(achievement.getIssuingOrganization())
            .credentialUrl(achievement.getCredentialUrl())
            .mediaUrl(achievement.getMediaUrl())
            .visibility(achievement.getVisibility())
            .createdAt(achievement.getCreatedAt())
            .build();
    }
}
