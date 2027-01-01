package com.college.placement.controller;

import com.college.placement.dto.request.CommunityCommentRequest;
import com.college.placement.dto.request.CommunityPostRequest;
import com.college.placement.dto.response.*;
import com.college.placement.entity.CommunityPostMedia;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.MediaAssetRepository;
import com.college.placement.service.CommunityMediaService;
import com.college.placement.service.CommunityPostService;
import com.college.placement.service.StudentAchievementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;
import java.net.URI;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityPostController {
    private final CommunityPostService postService;
    private final CommunityMediaService mediaService;
    private final CommunityPostMediaRepository mediaRepository;
    private final MediaAssetRepository mediaAssetRepository;
    private final StudentAchievementService achievementService;

    @GetMapping("/posts")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Page<CommunityPostResponse>> getFeed(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(postService.getFeed(
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"))
        ));
    }

    @GetMapping("/students/{studentId}/posts")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Page<CommunityPostResponse>> getStudentPosts(
        @PathVariable Long studentId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(postService.getStudentPosts(
            studentId,
            PageRequest.of(page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt"))
        ));
    }

    @PostMapping("/posts")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityPostResponse> createPost(@Valid @RequestBody CommunityPostRequest request) {
        return ResponseEntity.status(201).body(postService.createPost(request));
    }

    @PutMapping("/posts/{postId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityPostResponse> updatePost(
        @PathVariable Long postId,
        @Valid @RequestBody CommunityPostRequest request
    ) {
        return ResponseEntity.ok(postService.updatePost(postId, request));
    }

    @DeleteMapping("/posts/{postId}")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN')")
    public ResponseEntity<Void> deletePost(@PathVariable Long postId) {
        postService.deletePost(postId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/posts/{postId}/like")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityPostResponse> likePost(@PathVariable Long postId) {
        return ResponseEntity.ok(postService.likePost(postId));
    }

    @DeleteMapping("/posts/{postId}/like")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityPostResponse> unlikePost(@PathVariable Long postId) {
        return ResponseEntity.ok(postService.unlikePost(postId));
    }

    @GetMapping("/posts/{postId}/comments")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Page<CommunityCommentResponse>> getComments(
        @PathVariable Long postId,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(postService.getComments(
            postId,
            PageRequest.of(page, Math.min(size, 100), Sort.by(Sort.Direction.ASC, "createdAt"))
        ));
    }

    @PostMapping("/posts/{postId}/comments")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityCommentResponse> addComment(
        @PathVariable Long postId,
        @Valid @RequestBody CommunityCommentRequest request
    ) {
        return ResponseEntity.status(201).body(postService.addComment(postId, request));
    }

    @PutMapping("/comments/{commentId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<CommunityCommentResponse> updateComment(
        @PathVariable Long commentId,
        @Valid @RequestBody CommunityCommentRequest request
    ) {
        return ResponseEntity.ok(postService.updateComment(commentId, request));
    }

    @DeleteMapping("/comments/{commentId}")
    @PreAuthorize("hasAnyRole('STUDENT','ADMIN')")
    public ResponseEntity<Void> deleteComment(@PathVariable Long commentId) {
        postService.deleteComment(commentId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping(value = "/media/upload", consumes = "multipart/form-data")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<MediaUploadResponse> uploadMedia(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.status(201).body(mediaService.upload(file));
    }

    @GetMapping("/media/profile/{studentId}/{fileName}")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Resource> getProfileMedia(
        @PathVariable Long studentId,
        @PathVariable String fileName
    ) {
        String deliveryUrl = mediaService.getProfileMediaDeliveryUrl(studentId, fileName);
        if (deliveryUrl != null) {
            return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(deliveryUrl))
                .build();
        }
        Resource resource = mediaService.loadProfilePhoto(studentId, fileName);
        String mimeType = fileName.toLowerCase().endsWith(".png")
            ? "image/png"
            : fileName.toLowerCase().endsWith(".webp")
                ? "image/webp"
                : "image/jpeg";
        return ResponseEntity.ok()
            .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
            .contentType(MediaType.parseMediaType(mimeType))
            .body(resource);
    }

    @GetMapping("/media/profile/{studentId}/cover/{mediaId}")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Resource> getProfileCover(
        @PathVariable Long studentId,
        @PathVariable Long mediaId
    ) {
        var asset = mediaService.requireCurrentProfileCover(studentId, mediaId);
        return ResponseEntity.ok()
            .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
            .contentType(MediaType.parseMediaType(asset.getMimeType()))
            .body(mediaService.loadCloudinaryAsset(asset));
    }

    @GetMapping("/media/achievements/{achievementId}/{mediaId}")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Resource> getAchievementMedia(
        @PathVariable Long achievementId,
        @PathVariable Long mediaId
    ) {
        var asset = mediaAssetRepository.findById(mediaId)
            .filter(item -> item.getAchievement() != null
                && achievementId.equals(item.getAchievement().getId())
                && "ACHIEVEMENT_IMAGE".equals(item.getMediaCategory())
                && item.getDeletedAt() == null)
            .orElseThrow(() -> new ResourceNotFoundException("Media not found."));
        achievementService.requireAchievementAccess(achievementId);
        return ResponseEntity.ok()
            .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
            .contentType(MediaType.parseMediaType(asset.getMimeType()))
            .body(mediaService.loadCloudinaryAsset(asset));
    }

    @GetMapping("/media/{mediaId}")
    @PreAuthorize("hasAnyRole('STUDENT','COORDINATOR','ADMIN')")
    public ResponseEntity<Resource> getMedia(@PathVariable Long mediaId) {
        CommunityPostMedia media = mediaRepository.findById(mediaId)
            .orElseThrow(() -> new ResourceNotFoundException("Media not found."));
        if (media.getDeletedAt() != null
            || media.getPost().getStatus() != com.college.placement.entity.CommunityContentStatus.ACTIVE) {
            throw new ResourceNotFoundException("Media not found.");
        }
        postService.requirePostAccess(media.getPost());
        String deliveryUrl = mediaService.getPostMediaDeliveryUrl(media);
        if (deliveryUrl != null) {
            return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(deliveryUrl))
                .build();
        }
        Resource resource = mediaService.loadForPost(media);
        return ResponseEntity.ok()
            .header(HttpHeaders.CACHE_CONTROL, "private, max-age=3600")
            .contentType(MediaType.parseMediaType(media.getMimeType()))
            .body(resource);
    }

    @DeleteMapping("/media/{mediaId}")
    @PreAuthorize("hasRole('STUDENT')")
    public ResponseEntity<Void> deleteMedia(@PathVariable Long mediaId) {
        mediaService.deleteOwnedMedia(mediaId);
        return ResponseEntity.noContent().build();
    }
}
