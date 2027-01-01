package com.college.placement.service;

import com.college.placement.dto.request.CommunityReportRequest;
import com.college.placement.dto.response.CommunityReportResponse;
import com.college.placement.entity.*;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.*;
import com.college.placement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class CommunityModerationService {
    private final CommunityReportRepository reportRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CommunityPostRepository postRepository;
    private final CommunityCommentRepository commentRepository;
    private final StudentAchievementRepository achievementRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public CommunityReportResponse report(CommunityReportRequest request) {
        StudentProfile reporter = getCurrentStudent();
        validateTarget(request.getTargetType(), request.getTargetId());
        if (reportRepository.findByReporterIdAndTargetTypeAndTargetIdAndStatus(
            reporter.getId(),
            request.getTargetType(),
            request.getTargetId(),
            CommunityReportStatus.OPEN
        ).isPresent()) {
            throw new BadRequestException("You already reported this content.");
        }
        CommunityReport report = CommunityReport.builder()
            .reporter(reporter)
            .targetType(request.getTargetType())
            .targetId(request.getTargetId())
            .reason(request.getReason().trim())
            .details(request.getDetails())
            .status(CommunityReportStatus.OPEN)
            .build();
        return map(reportRepository.save(report));
    }

    @Transactional(readOnly = true)
    public Page<CommunityReportResponse> openReports(Pageable pageable) {
        requireAdmin();
        return reportRepository.findByStatusOrderByCreatedAtDesc(
            CommunityReportStatus.OPEN,
            pageable
        ).map(this::map);
    }

    @Transactional
    public CommunityReportResponse resolve(Long reportId, boolean hideTarget) {
        User admin = requireAdmin();
        CommunityReport report = reportRepository.findById(reportId)
            .orElseThrow(() -> new ResourceNotFoundException("Report not found."));
        if (report.getStatus() != CommunityReportStatus.OPEN) {
            throw new BadRequestException("This report is already resolved.");
        }
        if (hideTarget) {
            hideTarget(report);
        }
        report.setStatus(hideTarget ? CommunityReportStatus.RESOLVED : CommunityReportStatus.DISMISSED);
        report.setResolvedBy(admin);
        report.setResolvedAt(LocalDateTime.now());
        return map(reportRepository.save(report));
    }

    @Transactional
    public void hidePost(Long postId) {
        requireAdmin();
        CommunityPost post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
        post.setStatus(CommunityContentStatus.HIDDEN);
        post.setUpdatedAt(LocalDateTime.now());
        postRepository.save(post);
        notificationService.createNotification(
            "Community content hidden",
            "A post you created was hidden by a moderator.",
            NotificationType.COMMUNITY_CONTENT_HIDDEN,
            post.getId(),
            post.getAuthor().getUser()
        );
    }

    @Transactional
    public void hideComment(Long commentId) {
        requireAdmin();
        CommunityComment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found."));
        comment.setStatus(CommunityContentStatus.HIDDEN);
        comment.setUpdatedAt(LocalDateTime.now());
        commentRepository.save(comment);
    }

    @Transactional
    public void hideAchievement(Long achievementId) {
        requireAdmin();
        StudentAchievement achievement = achievementRepository.findById(achievementId)
            .orElseThrow(() -> new ResourceNotFoundException("Achievement not found."));
        achievement.setStatus(CommunityContentStatus.HIDDEN);
        achievement.setUpdatedAt(LocalDateTime.now());
        achievementRepository.save(achievement);
    }

    @Transactional
    public void restorePost(Long postId) {
        requireAdmin();
        CommunityPost post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
        post.setStatus(CommunityContentStatus.ACTIVE);
        post.setUpdatedAt(LocalDateTime.now());
        postRepository.save(post);
    }

    @Transactional
    public void restoreComment(Long commentId) {
        requireAdmin();
        CommunityComment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found."));
        comment.setStatus(CommunityContentStatus.ACTIVE);
        comment.setUpdatedAt(LocalDateTime.now());
        commentRepository.save(comment);
    }

    @Transactional
    public void restoreAchievement(Long achievementId) {
        requireAdmin();
        StudentAchievement achievement = achievementRepository.findById(achievementId)
            .orElseThrow(() -> new ResourceNotFoundException("Achievement not found."));
        achievement.setStatus(CommunityContentStatus.ACTIVE);
        achievement.setUpdatedAt(LocalDateTime.now());
        achievementRepository.save(achievement);
    }

    private void hideTarget(CommunityReport report) {
        if (report.getTargetType() == CommunityReportTargetType.POST) {
            postRepository.findById(report.getTargetId()).ifPresent(post -> {
                post.setStatus(CommunityContentStatus.HIDDEN);
                post.setUpdatedAt(LocalDateTime.now());
                postRepository.save(post);
            });
        } else if (report.getTargetType() == CommunityReportTargetType.COMMENT) {
            commentRepository.findById(report.getTargetId()).ifPresent(comment -> {
                comment.setStatus(CommunityContentStatus.HIDDEN);
                comment.setUpdatedAt(LocalDateTime.now());
                commentRepository.save(comment);
            });
        } else if (report.getTargetType() == CommunityReportTargetType.ACHIEVEMENT) {
            achievementRepository.findById(report.getTargetId()).ifPresent(achievement -> {
                achievement.setStatus(CommunityContentStatus.HIDDEN);
                achievement.setUpdatedAt(LocalDateTime.now());
                achievementRepository.save(achievement);
            });
        }
    }

    private void validateTarget(CommunityReportTargetType targetType, Long targetId) {
        boolean exists = switch (targetType) {
            case POST -> postRepository.existsById(targetId);
            case COMMENT -> commentRepository.existsById(targetId);
            case ACHIEVEMENT -> achievementRepository.existsById(targetId);
            case STUDENT_PROFILE -> studentProfileRepository.existsById(targetId);
        };
        if (!exists) throw new BadRequestException("Reported content was not found.");
    }

    private StudentProfile getCurrentStudent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }

    private User requireAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        if (!authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"))) {
            throw new com.college.placement.exception.UnauthorizedException("Admin access required.");
        }
        return userRepository.findById(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Admin user not found."));
    }

    private CommunityReportResponse map(CommunityReport report) {
        return CommunityReportResponse.builder()
            .id(report.getId())
            .reporterStudentId(report.getReporter().getId())
            .reporterName(report.getReporter().getUser().getFullName())
            .targetType(report.getTargetType())
            .targetId(report.getTargetId())
            .reason(report.getReason())
            .details(report.getDetails())
            .status(report.getStatus())
            .createdAt(report.getCreatedAt())
            .build();
    }
}
