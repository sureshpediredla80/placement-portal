package com.college.placement.service;

import com.college.placement.dto.request.CommunityCommentRequest;
import com.college.placement.dto.request.CommunityPostRequest;
import com.college.placement.dto.response.*;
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
import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommunityPostService {
    private final CommunityPostRepository postRepository;
    private final CommunityPostLikeRepository likeRepository;
    private final CommunityCommentRepository commentRepository;
    private final CommunityPostMediaRepository mediaRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentConnectionRepository studentConnectionRepository;
    private final CommunityOwnershipGuard ownershipGuard;
    private final CommunityMediaService mediaService;
    private final NotificationService notificationService;

    @Transactional(readOnly = true)
    public Page<CommunityPostResponse> getFeed(Pageable pageable) {
        StudentProfile viewer = getCurrentStudentOrNull();
        Long viewerId = viewer == null ? -1L : viewer.getId();
        return postRepository.findVisibleFeed(CommunityContentStatus.ACTIVE, viewerId, pageable)
            .map(post -> mapPost(post, viewer));
    }

    @Transactional(readOnly = true)
    public Page<CommunityPostResponse> getStudentPosts(Long studentId, Pageable pageable) {
        StudentProfile author = studentProfileRepository.findById(studentId)
            .filter(profile -> profile.getUser().getIsActive())
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        StudentProfile viewer = getCurrentStudentOrNull();
        boolean owner = viewer != null && author.getId().equals(viewer.getId());
        boolean admin = isCurrentUserAdmin();
        if (!owner && !admin && author.getProfileVisibility() == ProfileVisibility.PRIVATE) {
            throw new ResourceNotFoundException("Student profile not found.");
        }
        if (!owner && !admin && author.getProfileVisibility() == ProfileVisibility.CONNECTIONS
            && (viewer == null || !studentConnectionRepository.existsConnectionBetween(viewer.getId(), author.getId()))) {
            throw new ResourceNotFoundException("Student profile not found.");
        }
        Page<CommunityPost> visiblePosts = admin
            ? postRepository.findByAuthorAndStatusOrderByCreatedAtDesc(
                author, CommunityContentStatus.ACTIVE, pageable)
            : postRepository.findVisiblePostsByAuthor(
                author.getId(),
                CommunityContentStatus.ACTIVE,
                viewer == null ? -1L : viewer.getId(),
                CommunityVisibility.PUBLIC,
                CommunityVisibility.CONNECTIONS,
                pageable
            );
        return visiblePosts
            .map(post -> mapPost(post, viewer));
    }

    @Transactional
    public CommunityPostResponse createPost(CommunityPostRequest request) {
        StudentProfile author = getCurrentStudent();
        CommunityPost post = CommunityPost.builder()
            .author(author)
            .content(request.getContent().trim())
            .category(request.getCategory() == null ? CommunityPostCategory.GENERAL : request.getCategory())
            .visibility(request.getVisibility() == null ? CommunityVisibility.PUBLIC : request.getVisibility())
            .status(CommunityContentStatus.ACTIVE)
            .build();
        CommunityPost saved = postRepository.save(post);

        if (request.getMediaKeys() != null) {
            if (request.getMediaKeys().size() > 4) {
                throw new BadRequestException("A post can include at most 4 media files.");
            }
            if (new HashSet<>(request.getMediaKeys()).size() != request.getMediaKeys().size()) {
                throw new BadRequestException("The same media file cannot be attached more than once.");
            }
            int index = 0;
            for (String mediaKey : request.getMediaKeys()) {
                MediaAsset asset = mediaService.attachOwnedTempMedia(author.getId(), mediaKey, saved);
                CommunityPostMedia media = CommunityPostMedia.builder()
                    .post(saved)
                    .mediaType("IMAGE")
                    .storageKey(asset.getObjectKey())
                    .objectKey(asset.getObjectKey())
                    .fileName(asset.getOriginalFilename())
                    .mimeType(asset.getMimeType())
                    .fileSize(asset.getFileSize())
                    .sortOrder(index++)
                    .storageProvider(asset.getStorageProvider())
                    .uploadStatus("UPLOADED")
                    .mediaCategory("POST_IMAGE")
                    .ownerStudentId(author.getId())
                    .visibility(saved.getVisibility().name())
                    .build();
                saved.getMedia().add(mediaRepository.save(media));
            }
        }
        return mapPost(saved, author);
    }

    @Transactional
    public CommunityPostResponse updatePost(Long postId, CommunityPostRequest request) {
        StudentProfile student = getCurrentStudent();
        CommunityPost post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
        ownershipGuard.requirePostOwner(post, student.getId());
        post.setContent(request.getContent().trim());
        post.setCategory(request.getCategory() == null ? post.getCategory() : request.getCategory());
        post.setVisibility(request.getVisibility() == null ? post.getVisibility() : request.getVisibility());
        post.setUpdatedAt(LocalDateTime.now());
        CommunityPost saved = postRepository.save(post);
        mediaService.syncPostMediaVisibility(saved);
        return mapPost(saved, student);
    }

    @Transactional
    public void deletePost(Long postId) {
        CommunityPost post = postRepository.findById(postId)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
        if (!isCurrentUserAdmin()) {
            StudentProfile student = getCurrentStudent();
            ownershipGuard.requirePostOwner(post, student.getId());
        }
        post.setStatus(CommunityContentStatus.DELETED);
        post.setUpdatedAt(LocalDateTime.now());
        postRepository.save(post);
    }

    @Transactional
    public CommunityPostResponse likePost(Long postId) {
        StudentProfile student = getCurrentStudent();
        CommunityPost post = getActivePost(postId);
        requirePostAccess(post, student);
        if (!likeRepository.existsByPostIdAndStudentId(postId, student.getId())) {
            likeRepository.save(CommunityPostLike.builder().post(post).student(student).build());
            if (!post.getAuthor().getId().equals(student.getId())) {
                notificationService.createNotification(
                    "Post liked",
                    student.getUser().getFullName() + " liked your campus post.",
                    NotificationType.POST_LIKED,
                    post.getId(),
                    post.getAuthor().getUser()
                );
            }
        }
        return mapPost(post, student);
    }

    @Transactional
    public CommunityPostResponse unlikePost(Long postId) {
        StudentProfile student = getCurrentStudent();
        CommunityPost post = getActivePost(postId);
        requirePostAccess(post, student);
        likeRepository.findByPostIdAndStudentId(postId, student.getId())
            .ifPresent(likeRepository::delete);
        return mapPost(post, student);
    }

    @Transactional
    public CommunityCommentResponse addComment(Long postId, CommunityCommentRequest request) {
        StudentProfile student = getCurrentStudent();
        CommunityPost post = getActivePost(postId);
        requirePostAccess(post, student);
        CommunityComment comment = CommunityComment.builder()
            .post(post)
            .author(student)
            .content(request.getContent().trim())
            .status(CommunityContentStatus.ACTIVE)
            .build();
        CommunityComment saved = commentRepository.save(comment);
        if (!post.getAuthor().getId().equals(student.getId())) {
            notificationService.createNotification(
                "New comment",
                student.getUser().getFullName() + " commented on your campus post.",
                NotificationType.POST_COMMENTED,
                post.getId(),
                post.getAuthor().getUser()
            );
        }
        return mapComment(saved);
    }

    @Transactional
    public CommunityCommentResponse updateComment(Long commentId, CommunityCommentRequest request) {
        StudentProfile student = getCurrentStudent();
        CommunityComment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found."));
        ownershipGuard.requireCommentOwner(comment, student.getId());
        comment.setContent(request.getContent().trim());
        comment.setUpdatedAt(LocalDateTime.now());
        return mapComment(commentRepository.save(comment));
    }

    @Transactional
    public void deleteComment(Long commentId) {
        CommunityComment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment not found."));
        if (!isCurrentUserAdmin()) {
            StudentProfile student = getCurrentStudent();
            ownershipGuard.requireCommentOwner(comment, student.getId());
        }
        comment.setStatus(CommunityContentStatus.DELETED);
        comment.setUpdatedAt(LocalDateTime.now());
        commentRepository.save(comment);
    }

    @Transactional(readOnly = true)
    public Page<CommunityCommentResponse> getComments(Long postId, Pageable pageable) {
        requirePostAccess(getActivePost(postId), getCurrentStudentOrNull());
        return commentRepository
            .findByPostIdAndStatusOrderByCreatedAtAsc(postId, CommunityContentStatus.ACTIVE, pageable)
            .map(this::mapComment);
    }

    private CommunityPost getActivePost(Long postId) {
        return postRepository.findById(postId)
            .filter(post -> post.getStatus() == CommunityContentStatus.ACTIVE)
            .orElseThrow(() -> new ResourceNotFoundException("Post not found."));
    }

    public void requirePostAccess(CommunityPost post) {
        requirePostAccess(post, getCurrentStudentOrNull());
    }

    private void requirePostAccess(CommunityPost post, StudentProfile viewer) {
        if (post.getVisibility() == CommunityVisibility.PUBLIC
            || isCurrentUserAdmin()
            || (viewer != null && post.getAuthor().getId().equals(viewer.getId()))
            || (viewer != null
                && post.getVisibility() == CommunityVisibility.CONNECTIONS
                && studentConnectionRepository.existsConnectionBetween(viewer.getId(), post.getAuthor().getId()))) {
            return;
        }
        throw new ResourceNotFoundException("Post not found.");
    }

    private StudentProfile getCurrentStudent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }

    private StudentProfile getCurrentStudentOrNull() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            return null;
        }
        return studentProfileRepository.findByUserId(principal.getId()).orElse(null);
    }

    private boolean isCurrentUserAdmin() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        return authentication != null && authentication.getAuthorities().stream()
            .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
    }

    private CommunityPostResponse mapPost(CommunityPost post, StudentProfile viewer) {
        List<CommunityPostMediaResponse> media = post.getMedia() == null ? List.of() :
            post.getMedia().stream()
                .filter(item -> item.getDeletedAt() == null)
                .sorted(java.util.Comparator.comparing(CommunityPostMedia::getSortOrder))
                .map(item -> CommunityPostMediaResponse.builder()
                    .id(item.getId())
                    .fileName(item.getFileName())
                    .mimeType(item.getMimeType())
                    .fileSize(item.getFileSize())
                    .sortOrder(item.getSortOrder())
                    .mediaUrl("/api/community/media/" + item.getId())
                    .build())
                .collect(Collectors.toList());
        return CommunityPostResponse.builder()
            .id(post.getId())
            .authorStudentId(post.getAuthor().getId())
            .authorName(post.getAuthor().getUser().getFullName())
            .authorPhotoUrl(post.getAuthor().getProfilePhotoUrl())
            .authorHeadline(post.getAuthor().getProfessionalHeadline())
            .content(post.getContent())
            .category(post.getCategory())
            .visibility(post.getVisibility())
            .createdAt(post.getCreatedAt())
            .updatedAt(post.getUpdatedAt())
            .likeCount(likeRepository.countByPostId(post.getId()))
            .commentCount(commentRepository.countByPostIdAndStatus(post.getId(), CommunityContentStatus.ACTIVE))
            .likedByViewer(viewer != null && likeRepository.existsByPostIdAndStudentId(post.getId(), viewer.getId()))
            .ownedByViewer(viewer != null && post.getAuthor().getId().equals(viewer.getId()))
            .media(media)
            .build();
    }

    private CommunityCommentResponse mapComment(CommunityComment comment) {
        StudentProfile viewer = getCurrentStudentOrNull();
        return CommunityCommentResponse.builder()
            .id(comment.getId())
            .authorStudentId(comment.getAuthor().getId())
            .authorName(comment.getAuthor().getUser().getFullName())
            .authorPhotoUrl(comment.getAuthor().getProfilePhotoUrl())
            .content(comment.getContent())
            .createdAt(comment.getCreatedAt())
            .updatedAt(comment.getUpdatedAt())
            .ownedByViewer(viewer != null && comment.getAuthor().getId().equals(viewer.getId()))
            .build();
    }

    private String guessMimeType(String fileName) {
        String lower = fileName.toLowerCase();
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".webp")) return "image/webp";
        return "image/jpeg";
    }
}
