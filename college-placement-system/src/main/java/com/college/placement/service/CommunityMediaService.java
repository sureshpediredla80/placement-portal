package com.college.placement.service;

import com.college.placement.config.CloudinaryProperties;
import com.college.placement.dto.response.MediaUploadResponse;
import com.college.placement.dto.response.ProfileCoverUploadResponse;
import com.college.placement.dto.response.ProfilePhotoUploadResponse;
import com.college.placement.entity.*;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.MediaAssetRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommunityMediaService {
    private static final Logger logger = LoggerFactory.getLogger(CommunityMediaService.class);

    private final StudentProfileRepository studentProfileRepository;
    private final MediaAssetRepository mediaAssetRepository;
    private final CommunityPostMediaRepository communityPostMediaRepository;
    private final StudentConnectionRepository studentConnectionRepository;
    private final CloudinaryProperties cloudinaryProperties;
    private final CloudinaryMediaStorageService cloudinaryMediaStorageService;
    private final R2MediaStorageService legacyR2MediaStorageService;

    @Value("${community.media.storage-directory:uploads/community}")
    private String storageDirectory;

    @Value("${community.media.max-file-size-bytes:5242880}")
    private long maxFileSizeBytes;

    @Value("${community.media.max-profile-photo-size-bytes:2097152}")
    private long maxProfilePhotoSizeBytes;

    @Value("${community.media.max-uploads-per-user-per-hour:20}")
    private long maxUploadsPerUserPerHour;

    @Value("${community.media.allowed-mime-types:image/jpeg,image/png,image/webp}")
    private List<String> allowedMimeTypes;

    @Transactional
    public MediaUploadResponse upload(MultipartFile file) {
        ValidatedImage image = validateImage(file, maxFileSizeBytes);
        StudentProfile owner = getCurrentStudent();
        enforceUploadLimit(owner);
        String publicId = UUID.randomUUID().toString();
        CloudinaryMediaStorageService.UploadResult uploaded = cloudinaryMediaStorageService.upload(
            image.bytes(),
            "anits/community/posts/" + owner.getId() + "/temp",
            publicId,
            false
        );
        String fileName = sanitizeFilename(file.getOriginalFilename(), image.extension());
        MediaAsset asset = MediaAsset.builder()
            .owner(owner)
            .storageProvider("CLOUDINARY")
            .objectKey(uploaded.getPublicId())
            .publicUrl(uploaded.getSecureUrl())
            .uploadStatus("UPLOADED")
            .mediaCategory("POST_IMAGE")
            .originalFilename(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .visibility(CommunityVisibility.PUBLIC)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        try {
            mediaAssetRepository.saveAndFlush(asset);
        } catch (RuntimeException ex) {
            cloudinaryMediaStorageService.delete(uploaded.getPublicId());
            throw ex;
        }
        return MediaUploadResponse.builder()
            .mediaKey(uploaded.getPublicId())
            .fileName(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .build();
    }

    @Transactional
    public MediaAsset attachOwnedTempMedia(Long studentId, String mediaKey, CommunityPost post) {
        MediaAsset asset = mediaAssetRepository
            .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(mediaKey, studentId)
            .filter(item -> "POST_IMAGE".equals(item.getMediaCategory()))
            .orElseThrow(() -> new BadRequestException("Uploaded media does not belong to the current student."));
        if (asset.getPost() != null || !"CLOUDINARY".equals(asset.getStorageProvider())
            || !"UPLOADED".equals(asset.getUploadStatus())) {
            throw new BadRequestException("Uploaded media is no longer available to attach.");
        }
        asset.setPost(post);
        asset.setVisibility(post.getVisibility());
        asset.setUpdatedAt(LocalDateTime.now());
        return mediaAssetRepository.save(asset);
    }

    @Transactional
    public ProfilePhotoUploadResponse uploadProfilePhoto(MultipartFile file) {
        ValidatedImage image = validateImage(file, maxProfilePhotoSizeBytes);
        StudentProfile owner = getCurrentStudent();
        enforceUploadLimit(owner);
        String fileName = "profile-" + UUID.randomUUID() + image.extension();
        CloudinaryMediaStorageService.UploadResult uploaded = cloudinaryMediaStorageService.upload(
            image.bytes(),
            "anits/students/profiles/" + owner.getId(),
            UUID.randomUUID().toString(),
            false
        );
        MediaAsset asset = MediaAsset.builder()
            .owner(owner)
            .profile(owner)
            .storageProvider("CLOUDINARY")
            .objectKey(uploaded.getPublicId())
            .publicUrl(uploaded.getSecureUrl())
            .uploadStatus("UPLOADED")
            .mediaCategory("PROFILE_PHOTO")
            .originalFilename(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .visibility(toCommunityVisibility(owner.getProfileVisibility()))
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        try {
            mediaAssetRepository.saveAndFlush(asset);
        } catch (RuntimeException ex) {
            cloudinaryMediaStorageService.delete(uploaded.getPublicId());
            throw ex;
        }
        return ProfilePhotoUploadResponse.builder()
            .profilePhotoUrl("/api/community/media/profile/" + owner.getId() + "/" + fileName)
            .fileName(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .build();
    }

    @Transactional
    public ProfileCoverUploadResponse uploadProfileCover(MultipartFile file) {
        ValidatedImage image = validateImage(file, maxFileSizeBytes);
        StudentProfile owner = getCurrentStudent();
        enforceUploadLimit(owner);
        String fileName = sanitizeFilename(file.getOriginalFilename(), image.extension());
        MediaAsset asset = storeImageAsset(
            image,
            fileName,
            owner,
            "COVER_PHOTO",
            "anits/students/covers/" + owner.getId(),
            owner,
            null,
            toCommunityVisibility(owner.getProfileVisibility())
        );
        return ProfileCoverUploadResponse.builder()
            .coverImageUrl("/api/community/media/profile/" + owner.getId() + "/cover/" + asset.getId())
            .fileName(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .build();
    }

    @Transactional
    public MediaUploadResponse uploadAchievementImage(MultipartFile file) {
        ValidatedImage image = validateImage(file, maxFileSizeBytes);
        StudentProfile owner = getCurrentStudent();
        enforceUploadLimit(owner);
        String fileName = sanitizeFilename(file.getOriginalFilename(), image.extension());
        MediaAsset asset = storeImageAsset(
            image,
            fileName,
            owner,
            "ACHIEVEMENT_IMAGE",
            "anits/community/achievements/" + owner.getId() + "/temp",
            null,
            null,
            CommunityVisibility.PUBLIC
        );
        return MediaUploadResponse.builder()
            .mediaKey(asset.getObjectKey())
            .fileName(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .build();
    }

    @Transactional
    public String attachOwnedAchievementImage(Long studentId, String mediaKey, StudentAchievement achievement) {
        MediaAsset asset = mediaAssetRepository
            .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(mediaKey, studentId)
            .filter(item -> "ACHIEVEMENT_IMAGE".equals(item.getMediaCategory()))
            .orElseThrow(() -> new BadRequestException("Uploaded image does not belong to the current student."));
        if (asset.getPost() != null || asset.getProfile() != null || asset.getAchievement() != null
            || !"CLOUDINARY".equals(asset.getStorageProvider()) || !"UPLOADED".equals(asset.getUploadStatus())) {
            throw new BadRequestException("Uploaded image is no longer available to attach.");
        }
        asset.setAchievement(achievement);
        asset.setVisibility(achievement.getVisibility());
        asset.setUpdatedAt(LocalDateTime.now());
        mediaAssetRepository.save(asset);
        return "/api/community/media/achievements/" + achievement.getId() + "/" + asset.getId();
    }

    @Transactional(readOnly = true)
    public MediaAsset requireCurrentProfileCover(Long studentId, Long mediaId) {
        StudentProfile profile = studentProfileRepository.findById(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        requireProfileMediaAccess(profile);
        MediaAsset asset = mediaAssetRepository.findById(mediaId)
            .filter(item -> item.getProfile() != null
                && studentId.equals(item.getProfile().getId())
                && "COVER_PHOTO".equals(item.getMediaCategory())
                && "CLOUDINARY".equals(item.getStorageProvider())
                && item.getDeletedAt() == null)
            .orElseThrow(() -> new ResourceNotFoundException("Profile cover not found."));
        String expectedUrl = "/api/community/media/profile/" + studentId + "/cover/" + mediaId;
        if (!expectedUrl.equals(profile.getCoverImageUrl())) {
            throw new ResourceNotFoundException("Profile cover not found.");
        }
        return asset;
    }

    @Transactional(readOnly = true)
    public Resource loadCloudinaryAsset(MediaAsset asset) {
        if (asset == null || !"CLOUDINARY".equals(asset.getStorageProvider())
            || asset.getDeletedAt() != null) {
            throw new ResourceNotFoundException("Media not found.");
        }
        return cloudinaryMediaStorageService.download(asset.getObjectKey());
    }

    @Transactional(readOnly = true)
    public String getProfileMediaDeliveryUrl(Long studentId, String fileName) {
        StudentProfile profile = studentProfileRepository.findById(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        requireProfileMediaAccess(profile);
        MediaAsset asset = mediaAssetRepository
            .findByOwner_IdAndMediaCategoryAndOriginalFilenameAndDeletedAtIsNull(
                studentId,
                "PROFILE_PHOTO",
                fileName
            )
            .orElse(null);
        if (asset != null && "CLOUDINARY".equals(asset.getStorageProvider())) return null;
        if (asset != null && "R2".equals(asset.getStorageProvider())) {
            if (!legacyR2MediaStorageService.isConfigured()) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Legacy R2 media is unavailable.");
            }
            return legacyR2MediaStorageService.createSignedGetUrl(
                studentId + "/profile/" + fileName,
                java.time.Duration.ofMinutes(10)
            );
        }
        if (asset == null && legacyR2MediaStorageService.isConfigured()) {
            return legacyR2MediaStorageService.createSignedGetUrl(
                studentId + "/profile/" + fileName,
                java.time.Duration.ofMinutes(10)
            );
        }
        return null;
    }

    @Transactional(readOnly = true)
    public String getPostMediaDeliveryUrl(CommunityPostMedia media) {
        if ("R2".equals(media.getStorageProvider())) {
            if (!legacyR2MediaStorageService.isConfigured()) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Legacy R2 media is unavailable.");
            }
            return legacyR2MediaStorageService.createSignedGetUrl(
                media.getObjectKey(),
                java.time.Duration.ofMinutes(10)
            );
        }
        return null;
    }

    @Transactional(readOnly = true)
    public Resource loadForPost(CommunityPostMedia media) {
        if ("CLOUDINARY".equals(media.getStorageProvider())) {
            return cloudinaryMediaStorageService.download(media.getObjectKey());
        }
        try {
            Path root = getRoot();
            Path file = root.resolve(media.getStorageKey()).normalize();
            if (!file.startsWith(root) || !Files.isRegularFile(file)) {
                throw new ResourceNotFoundException("Media not found.");
            }
            return new UrlResource(file.toUri());
        } catch (IOException ex) {
            throw new ResourceNotFoundException("Media not found.");
        }
    }

    @Transactional(readOnly = true)
    public Resource loadProfilePhoto(Long studentId, String fileName) {
        validateProfileFilename(fileName);
        StudentProfile profile = studentProfileRepository.findById(studentId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
        requireProfileMediaAccess(profile);
        MediaAsset profileAsset = mediaAssetRepository
            .findByOwner_IdAndMediaCategoryAndOriginalFilenameAndDeletedAtIsNull(
                studentId,
                "PROFILE_PHOTO",
                fileName
            )
            .orElse(null);
        if (profileAsset != null && "CLOUDINARY".equals(profileAsset.getStorageProvider())) {
            return cloudinaryMediaStorageService.download(profileAsset.getObjectKey());
        }
        Path root = getRoot();
        Path file = root.resolve(studentId + "/profile/" + fileName).normalize();
        if (!file.startsWith(root) || !Files.isRegularFile(file)) {
            throw new ResourceNotFoundException("Profile photo not found.");
        }
        try {
            return new UrlResource(file.toUri());
        } catch (IOException ex) {
            throw new ResourceNotFoundException("Profile photo not found.");
        }
    }

    @Transactional
    public void deleteOwnedMedia(Long mediaId) {
        StudentProfile owner = getCurrentStudent();
        CommunityPostMedia media = communityPostMediaRepository.findById(mediaId)
            .orElseThrow(() -> new ResourceNotFoundException("Media not found."));
        if (media.getOwnerStudentId() == null || !media.getOwnerStudentId().equals(owner.getId())) {
            throw new com.college.placement.exception.UnauthorizedException(
                "You cannot delete media owned by another student."
            );
        }
        if ("CLOUDINARY".equals(media.getStorageProvider())) {
            cloudinaryMediaStorageService.delete(media.getObjectKey());
        } else if ("R2".equals(media.getStorageProvider())) {
            if (!legacyR2MediaStorageService.isConfigured()) {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Legacy R2 media is unavailable.");
            }
            legacyR2MediaStorageService.delete(media.getObjectKey());
        } else {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Legacy local media must be migrated before deletion.");
        }
        media.setDeletedAt(LocalDateTime.now());
        media.setUploadStatus("DELETED");
        communityPostMediaRepository.save(media);
        mediaAssetRepository
            .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(media.getObjectKey(), owner.getId())
            .ifPresent(asset -> {
                asset.setDeletedAt(LocalDateTime.now());
                asset.setUploadStatus("DELETED");
                asset.setUpdatedAt(LocalDateTime.now());
                mediaAssetRepository.save(asset);
            });
    }

    @Transactional
    public void cleanupAbandonedUploads() {
            LocalDateTime cutoff = LocalDateTime.now().minusHours(24);
            for (MediaAsset asset : mediaAssetRepository
                .findByPostIsNullAndProfileIsNullAndAchievementIsNullAndCreatedAtBeforeAndDeletedAtIsNull(cutoff)) {
                if (!"CLOUDINARY".equals(asset.getStorageProvider())) continue;
                try {
                    cloudinaryMediaStorageService.delete(asset.getObjectKey());
                    markDeleted(asset);
                } catch (RuntimeException ex) {
                    logger.error("Abandoned media cleanup failed for asset ID {} ({}).",
                        asset.getId(), ex.getClass().getSimpleName());
                }
            }
    }

    @Transactional
    public void cleanupDeletedPostMedia() {
            for (CommunityPostMedia media : communityPostMediaRepository
                .findByStorageProviderAndDeletedAtIsNull("CLOUDINARY")) {
                if (media.getPost().getStatus() == CommunityContentStatus.ACTIVE) continue;
                try {
                    cloudinaryMediaStorageService.delete(media.getObjectKey());
                    media.setDeletedAt(LocalDateTime.now());
                    media.setUploadStatus("DELETED");
                    communityPostMediaRepository.save(media);
                    mediaAssetRepository
                        .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(media.getObjectKey(), media.getOwnerStudentId())
                        .ifPresent(this::markDeleted);
                } catch (RuntimeException ex) {
                    logger.error("Deleted post media cleanup failed for media ID {} ({}).",
                        media.getId(), ex.getClass().getSimpleName());
                }
            }
    }

    @Transactional
    public void cleanupObsoleteProfilePhotos() {
            for (MediaAsset asset : mediaAssetRepository
                .findByMediaCategoryAndStorageProviderAndDeletedAtIsNull("PROFILE_PHOTO", "CLOUDINARY")) {
                if (asset.getProfile() == null) continue;
                String activeUrl = asset.getProfile().getProfilePhotoUrl();
                String activeFilename = activeUrl == null ? "" : activeUrl.substring(activeUrl.lastIndexOf('/') + 1);
                if (Objects.equals(asset.getOriginalFilename(), activeFilename)) continue;
                try {
                    cloudinaryMediaStorageService.delete(asset.getObjectKey());
                    markDeleted(asset);
                } catch (RuntimeException ex) {
                    logger.error("Obsolete profile photo cleanup failed for asset ID {} ({}).",
                        asset.getId(), ex.getClass().getSimpleName());
                }
            }
    }

    @Transactional
    public void cleanupObsoleteProfileCovers() {
        cleanupObsoleteProfileMedia("COVER_PHOTO", StudentProfile::getCoverImageUrl);
    }

    @Transactional
    public void cleanupObsoleteAchievementImages() {
        for (MediaAsset asset : mediaAssetRepository
            .findByMediaCategoryAndStorageProviderAndDeletedAtIsNull("ACHIEVEMENT_IMAGE", "CLOUDINARY")) {
            if (asset.getAchievement() == null) continue;
            String activeUrl = asset.getAchievement().getMediaUrl();
            String expectedUrl = "/api/community/media/achievements/"
                + asset.getAchievement().getId() + "/" + asset.getId();
            if (Objects.equals(activeUrl, expectedUrl)
                && asset.getAchievement().getStatus() == CommunityContentStatus.ACTIVE) continue;
            try {
                cloudinaryMediaStorageService.delete(asset.getObjectKey());
                markDeleted(asset);
            } catch (RuntimeException ex) {
                logger.error("Obsolete achievement image cleanup failed for asset ID {} ({}).",
                    asset.getId(), ex.getClass().getSimpleName());
            }
        }
    }

    @Transactional
    public void syncCurrentProfilePhotoVisibility() {
            StudentProfile profile = getCurrentStudent();
            CommunityVisibility visibility = toCommunityVisibility(profile.getProfileVisibility());
            mediaAssetRepository
                .findByOwner_IdAndMediaCategoryAndDeletedAtIsNull(profile.getId(), "PROFILE_PHOTO")
                .stream()
                .filter(asset -> asset.getDeletedAt() == null)
                .forEach(asset -> {
                    asset.setVisibility(visibility);
                    asset.setUpdatedAt(LocalDateTime.now());
                    mediaAssetRepository.save(asset);
                });
            mediaAssetRepository
                .findByOwner_IdAndMediaCategoryAndDeletedAtIsNull(profile.getId(), "COVER_PHOTO")
                .stream()
                .filter(asset -> asset.getDeletedAt() == null)
                .forEach(asset -> {
                    asset.setVisibility(visibility);
                    asset.setUpdatedAt(LocalDateTime.now());
                    mediaAssetRepository.save(asset);
                });
    }

    @Transactional
    public void syncPostMediaVisibility(CommunityPost post) {
            for (CommunityPostMedia media : post.getMedia()) {
                if (media.getDeletedAt() != null) continue;
                media.setVisibility(post.getVisibility().name());
                communityPostMediaRepository.save(media);
                mediaAssetRepository
                    .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(media.getObjectKey(), media.getOwnerStudentId())
                    .ifPresent(asset -> {
                        asset.setVisibility(post.getVisibility());
                        asset.setUpdatedAt(LocalDateTime.now());
                        mediaAssetRepository.save(asset);
                    });
            }
    }

    @Transactional
    public void syncAchievementMediaVisibility(StudentAchievement achievement) {
        mediaAssetRepository
            .findByAchievement_IdAndMediaCategoryAndDeletedAtIsNull(achievement.getId(), "ACHIEVEMENT_IMAGE")
            .stream()
            .filter(asset -> asset.getDeletedAt() == null)
            .forEach(asset -> {
                asset.setVisibility(achievement.getVisibility());
                asset.setUpdatedAt(LocalDateTime.now());
                mediaAssetRepository.save(asset);
            });
    }

    @Transactional
    public void migrateLegacyPostMedia(CommunityPostMedia media) {
            if (!"LOCAL".equals(media.getStorageProvider()) || media.getDeletedAt() != null
                || media.getPost().getStatus() != CommunityContentStatus.ACTIVE) {
                return;
            }
            try {
                media.setUploadStatus("MIGRATING");
                communityPostMediaRepository.save(media);
                Path source = getLegacyPath(media.getStorageKey());
                byte[] bytes = Files.readAllBytes(source);
                if (bytes.length == 0 || bytes.length > maxFileSizeBytes) {
                    throw new IOException("Legacy image is empty or exceeds the configured size limit.");
                }
                String actualMimeType = detectImageMimeType(bytes);
                if (!actualMimeType.equalsIgnoreCase(media.getMimeType())) {
                    throw new IOException("Legacy image content does not match its stored media type.");
                }
                Long ownerId = media.getPost().getAuthor().getId();
                String publicId = "legacy-post-" + media.getId();
                CloudinaryMediaStorageService.UploadResult uploaded = cloudinaryMediaStorageService.upload(
                    bytes,
                    "anits/community/posts/" + ownerId + "/" + media.getPost().getId(),
                    publicId,
                    true
                );
                MediaAsset asset = mediaAssetRepository
                    .findByObjectKeyAndOwner_IdAndDeletedAtIsNull(uploaded.getPublicId(), ownerId)
                    .orElseGet(() -> MediaAsset.builder()
                        .owner(media.getPost().getAuthor())
                        .post(media.getPost())
                        .mediaCategory("POST_IMAGE")
                        .createdAt(LocalDateTime.now())
                        .build());
                asset.setPost(media.getPost());
                asset.setStorageProvider("CLOUDINARY");
                asset.setObjectKey(uploaded.getPublicId());
                asset.setPublicUrl(uploaded.getSecureUrl());
                asset.setUploadStatus("UPLOADED");
                asset.setOriginalFilename(media.getFileName());
                asset.setMimeType(actualMimeType);
                asset.setFileSize((long) bytes.length);
                asset.setVisibility(media.getPost().getVisibility());
                asset.setUpdatedAt(LocalDateTime.now());
                mediaAssetRepository.save(asset);

                media.setStorageProvider("CLOUDINARY");
                media.setStorageKey(uploaded.getPublicId());
                media.setObjectKey(uploaded.getPublicId());
                media.setPublicUrl(uploaded.getSecureUrl());
                media.setOwnerStudentId(ownerId);
                media.setUploadStatus("UPLOADED");
                communityPostMediaRepository.save(media);
            } catch (IOException | RuntimeException ex) {
                media.setUploadStatus("MIGRATION_FAILED");
                communityPostMediaRepository.save(media);
                logger.error("Local community media migration failed for media ID {} ({}).",
                    media.getId(), ex.getClass().getSimpleName());
            }
    }

    @Transactional
    public void migrateLegacyProfilePhoto(StudentProfile profile) {
            String prefix = "/api/community/media/profile/" + profile.getId() + "/";
            String profilePhotoUrl = profile.getProfilePhotoUrl();
            if (profilePhotoUrl == null || !profilePhotoUrl.startsWith(prefix)) {
                return;
            }
            String fileName = profilePhotoUrl.substring(prefix.length());
            MediaAsset asset = null;
            try {
                validateProfileFilename(fileName);
                asset = mediaAssetRepository
                    .findByOwner_IdAndMediaCategoryAndOriginalFilenameAndDeletedAtIsNull(
                        profile.getId(),
                        "PROFILE_PHOTO",
                        fileName
                    )
                    .orElseGet(() -> MediaAsset.builder()
                        .owner(profile)
                        .profile(profile)
                        .storageProvider("LOCAL")
                        .mediaCategory("PROFILE_PHOTO")
                        .originalFilename(fileName)
                        .createdAt(LocalDateTime.now())
                        .build());
                if ("CLOUDINARY".equals(asset.getStorageProvider())) {
                    return;
                }
                Path source = getLegacyPath(profile.getId() + "/profile/" + fileName);
                byte[] bytes = Files.readAllBytes(source);
                if (bytes.length == 0 || bytes.length > maxProfilePhotoSizeBytes) {
                    throw new IOException("Legacy profile photo is empty or exceeds the configured size limit.");
                }
                String actualMimeType = detectImageMimeType(bytes);
                asset.setStorageProvider("LOCAL");
                asset.setObjectKey(profile.getId() + "/profile/" + fileName);
                asset.setUploadStatus("MIGRATING");
                asset.setMimeType(actualMimeType);
                asset.setFileSize((long) bytes.length);
                asset.setVisibility(toCommunityVisibility(profile.getProfileVisibility()));
                asset.setUpdatedAt(LocalDateTime.now());
                mediaAssetRepository.save(asset);
                String publicId = "legacy-profile-" + profile.getId();
                CloudinaryMediaStorageService.UploadResult uploaded = cloudinaryMediaStorageService.upload(
                    bytes,
                    "anits/students/profiles/" + profile.getId(),
                    publicId,
                    true
                );
                asset.setStorageProvider("CLOUDINARY");
                asset.setObjectKey(uploaded.getPublicId());
                asset.setPublicUrl(uploaded.getSecureUrl());
                asset.setUploadStatus("UPLOADED");
                asset.setMimeType(actualMimeType);
                asset.setFileSize((long) bytes.length);
                asset.setVisibility(toCommunityVisibility(profile.getProfileVisibility()));
                asset.setUpdatedAt(LocalDateTime.now());
                mediaAssetRepository.save(asset);
            } catch (IOException | RuntimeException ex) {
                if (asset != null && asset.getObjectKey() != null && asset.getMimeType() != null
                    && !"CLOUDINARY".equals(asset.getStorageProvider())) {
                    asset.setStorageProvider("LOCAL");
                    asset.setUploadStatus("MIGRATION_FAILED");
                    asset.setUpdatedAt(LocalDateTime.now());
                    mediaAssetRepository.save(asset);
                }
                logger.error("Local profile photo migration failed for student ID {} ({}).",
                    profile.getId(), ex.getClass().getSimpleName());
            }
    }

    @Transactional(readOnly = true)
    public boolean isCloudinaryConfigured() {
        return cloudinaryProperties.isConfigured();
    }

    @Transactional(readOnly = true)
    public List<String> getMissingCloudinaryEnvironmentVariables() {
        return cloudinaryProperties.getMissingEnvironmentVariables();
    }

    @Transactional(readOnly = true)
    public boolean isLegacyR2Configured() {
        return legacyR2MediaStorageService.isConfigured();
    }

    @Transactional(readOnly = true)
    public long getMaxFileSizeBytes() {
        return maxFileSizeBytes;
    }

    @Transactional(readOnly = true)
    public java.util.Map<String, Object> getCloudinaryUsage() {
        return cloudinaryMediaStorageService.getUsage();
    }

    private ValidatedImage validateImage(MultipartFile file, long categoryMaxSize) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("An image file is required.");
        }
        if (file.getSize() > categoryMaxSize) {
            throw new BadRequestException("Image exceeds the maximum allowed file size.");
        }
        String declaredMimeType = file.getContentType();
        if (declaredMimeType == null || allowedMimeTypes.stream().noneMatch(type ->
            type.trim().equalsIgnoreCase(declaredMimeType))) {
            throw new BadRequestException("Unsupported image type.");
        }
        try {
            byte[] bytes = file.getBytes();
            String actualMimeType = detectImageMimeType(bytes);
            if (!actualMimeType.equalsIgnoreCase(declaredMimeType)) {
                throw new BadRequestException("Image content does not match the declared media type.");
            }
            String extension = extensionFor(actualMimeType);
            String originalFilename = file.getOriginalFilename();
            String declaredExtension = extensionFrom(originalFilename);
            if (declaredExtension.isEmpty() || !extensionMatches(declaredExtension, extension)) {
                throw new BadRequestException("Image file extension does not match its content.");
            }
            if (!cloudinaryProperties.isConfigured()) {
                throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Cloudinary media storage is not configured on the server."
                );
            }
            return new ValidatedImage(bytes, actualMimeType, extension);
        } catch (IOException ex) {
            throw new BadRequestException("Unable to validate uploaded image.");
        }
    }

    private void enforceUploadLimit(StudentProfile owner) {
        long recentUploads = mediaAssetRepository.countByOwner_IdAndCreatedAtAfterAndDeletedAtIsNull(
            owner.getId(),
            LocalDateTime.now().minusHours(1)
        );
        if (recentUploads >= maxUploadsPerUserPerHour) {
            throw new ResponseStatusException(
                HttpStatus.TOO_MANY_REQUESTS,
                "You have reached the hourly image upload limit."
            );
        }
    }

    private MediaAsset storeImageAsset(
        ValidatedImage image,
        String fileName,
        StudentProfile owner,
        String category,
        String folder,
        StudentProfile profile,
        StudentAchievement achievement,
        CommunityVisibility visibility
    ) {
        String publicId = UUID.randomUUID().toString();
        CloudinaryMediaStorageService.UploadResult uploaded = cloudinaryMediaStorageService.upload(
            image.bytes(),
            folder,
            publicId,
            false
        );
        MediaAsset asset = MediaAsset.builder()
            .owner(owner)
            .profile(profile)
            .achievement(achievement)
            .storageProvider("CLOUDINARY")
            .objectKey(uploaded.getPublicId())
            .publicUrl(uploaded.getSecureUrl())
            .uploadStatus("UPLOADED")
            .mediaCategory(category)
            .originalFilename(fileName)
            .mimeType(image.mimeType())
            .fileSize((long) image.bytes().length)
            .visibility(visibility)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        try {
            return mediaAssetRepository.saveAndFlush(asset);
        } catch (RuntimeException ex) {
            cloudinaryMediaStorageService.delete(uploaded.getPublicId());
            throw ex;
        }
    }

    private void cleanupObsoleteProfileMedia(
        String category,
        java.util.function.Function<StudentProfile, String> activeUrl
    ) {
        for (MediaAsset asset : mediaAssetRepository
            .findByMediaCategoryAndStorageProviderAndDeletedAtIsNull(category, "CLOUDINARY")) {
            if (asset.getProfile() == null) continue;
            String currentUrl = activeUrl.apply(asset.getProfile());
            String expectedUrl = "/api/community/media/profile/" + asset.getProfile().getId()
                + "/cover/" + asset.getId();
            if (Objects.equals(currentUrl, expectedUrl)) continue;
            try {
                cloudinaryMediaStorageService.delete(asset.getObjectKey());
                markDeleted(asset);
            } catch (RuntimeException ex) {
                logger.error("Obsolete profile cover cleanup failed for asset ID {} ({}).",
                    asset.getId(), ex.getClass().getSimpleName());
            }
        }
    }

    private String detectImageMimeType(byte[] bytes) {
        boolean jpeg = bytes.length >= 3
            && (bytes[0] & 0xff) == 0xff
            && (bytes[1] & 0xff) == 0xd8
            && (bytes[2] & 0xff) == 0xff;
        boolean png = bytes.length >= 8
            && (bytes[0] & 0xff) == 0x89
            && bytes[1] == 0x50
            && bytes[2] == 0x4e
            && bytes[3] == 0x47
            && bytes[4] == 0x0d
            && bytes[5] == 0x0a
            && bytes[6] == 0x1a
            && bytes[7] == 0x0a;
        boolean webp = bytes.length >= 12
            && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
            && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P';
        if (jpeg) return "image/jpeg";
        if (png) return "image/png";
        if (webp) return "image/webp";
        throw new BadRequestException("Uploaded file content is not a valid JPEG, PNG or WebP image.");
    }

    private String extensionFor(String mimeType) {
        return switch (mimeType.toLowerCase(Locale.ROOT)) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new BadRequestException("Unsupported image type.");
        };
    }

    private String extensionFrom(String originalName) {
        if (originalName == null) return "";
        String name = originalName.replace('\\', '/');
        int slash = name.lastIndexOf('/');
        String baseName = slash >= 0 ? name.substring(slash + 1) : name;
        int dot = baseName.lastIndexOf('.');
        return dot >= 0 ? baseName.substring(dot).toLowerCase(Locale.ROOT) : "";
    }

    private boolean extensionMatches(String declared, String actual) {
        return declared.equals(actual) || (".jpeg".equals(declared) && ".jpg".equals(actual));
    }

    private String sanitizeFilename(String originalName, String extension) {
        if (originalName == null || originalName.isBlank()) {
            return "image-" + UUID.randomUUID() + extension;
        }
        String normalized = originalName.replace('\\', '/');
        int slash = normalized.lastIndexOf('/');
        String baseName = slash >= 0 ? normalized.substring(slash + 1) : normalized;
        int dot = baseName.lastIndexOf('.');
        String stem = dot >= 0 ? baseName.substring(0, dot) : baseName;
        String safeStem = stem.replaceAll("[^A-Za-z0-9_-]", "_");
        if (safeStem.isBlank()) safeStem = "image";
        return safeStem.substring(0, Math.min(safeStem.length(), 100)) + extension;
    }

    private void validateProfileFilename(String fileName) {
        if (fileName == null || fileName.contains("..") || fileName.contains("/")
            || fileName.contains("\\") || !fileName.matches("[A-Za-z0-9._-]{1,180}")) {
            throw new BadRequestException("Invalid profile photo file name.");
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

    private void requireProfileMediaAccess(StudentProfile profile) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        boolean privileged = authentication.getAuthorities().stream().anyMatch(authority ->
            authority.getAuthority().equals("ROLE_ADMIN")
                || authority.getAuthority().equals("ROLE_COORDINATOR")
        );
        boolean owner = authentication.getPrincipal() instanceof UserPrincipal principal
            && profile.getUser().getId().equals(principal.getId());
        if (privileged || owner || profile.getProfileVisibility() == ProfileVisibility.PUBLIC) return;
        boolean connectedViewer = false;
        if (profile.getProfileVisibility() == ProfileVisibility.CONNECTIONS
            && authentication.getPrincipal() instanceof UserPrincipal principal) {
            StudentProfile viewer = studentProfileRepository.findByUserId(principal.getId()).orElse(null);
            connectedViewer = viewer != null
                && studentConnectionRepository.existsConnectionBetween(viewer.getId(), profile.getId());
        }
        if (!connectedViewer) {
            throw new com.college.placement.exception.UnauthorizedException(
                "You cannot access this student's profile photo."
            );
        }
    }

    private Path getRoot() {
        try {
            return Paths.get(storageDirectory).toAbsolutePath().normalize();
        } catch (RuntimeException ex) {
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Legacy media storage configuration is invalid."
            );
        }
    }

    private Path getLegacyPath(String storageKey) throws IOException {
        Path root = getRoot();
        Path file = root.resolve(storageKey).normalize();
        if (!file.startsWith(root) || !Files.isRegularFile(file)) {
            throw new IOException("Legacy media file is missing or outside the configured directory.");
        }
        return file;
    }

    private void markDeleted(MediaAsset asset) {
        asset.setDeletedAt(LocalDateTime.now());
        asset.setUploadStatus("DELETED");
        asset.setUpdatedAt(LocalDateTime.now());
        mediaAssetRepository.save(asset);
    }

    private CommunityVisibility toCommunityVisibility(ProfileVisibility visibility) {
        return CommunityVisibility.valueOf(visibility.name());
    }

    private record ValidatedImage(byte[] bytes, String mimeType, String extension) {
    }
}
