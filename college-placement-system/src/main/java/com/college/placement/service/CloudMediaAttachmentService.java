package com.college.placement.service;

import com.college.placement.config.CloudinaryProperties;
import com.college.placement.dto.response.MediaAttachmentResponse;
import com.college.placement.dto.response.MediaAttachmentUploadResponse;
import com.college.placement.entity.Certificate;
import com.college.placement.entity.CloudMediaAttachment;
import com.college.placement.entity.News;
import com.college.placement.entity.User;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.CloudMediaAttachmentRepository;
import com.college.placement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CloudMediaAttachmentService {
    private static final Logger logger = LoggerFactory.getLogger(CloudMediaAttachmentService.class);
    private static final List<AllowedMedia> ALLOWED_MEDIA = List.of(
        new AllowedMedia("image/jpeg", ".jpg", "image"),
        new AllowedMedia("image/jpeg", ".jpeg", "image"),
        new AllowedMedia("image/png", ".png", "image"),
        new AllowedMedia("image/webp", ".webp", "image"),
        new AllowedMedia("application/pdf", ".pdf", "raw"),
        new AllowedMedia("video/mp4", ".mp4", "video"),
        new AllowedMedia("video/webm", ".webm", "video")
    );

    private final CloudMediaAttachmentRepository attachmentRepository;
    private final UserRepository userRepository;
    private final CloudinaryMediaStorageService cloudinaryMediaStorageService;
    private final CloudinaryProperties cloudinaryProperties;

    @Value("${community.media.max-file-size-bytes:5242880}")
    private long maxFileSizeBytes;

    @Value("${community.media.max-uploads-per-user-per-hour:20}")
    private long maxUploadsPerUserPerHour;

    @Transactional
    public MediaAttachmentUploadResponse uploadCertificate(MultipartFile file) {
        return upload(file, "CERTIFICATE", "anits/students/certificates");
    }

    @Transactional
    public MediaAttachmentUploadResponse uploadNotice(MultipartFile file) {
        return upload(file, "NOTICE", "anits/community/notices");
    }

    @Transactional
    public void attachCertificate(Long mediaId, Certificate certificate, Long studentUserId) {
        if (mediaId == null) return;
        CloudMediaAttachment attachment = findUnattachedUpload(mediaId, studentUserId, "CERTIFICATE");
        attachment.setCertificate(certificate);
        attachmentRepository.save(attachment);
    }

    @Transactional
    public void attachNotice(Long mediaId, News news, Long publisherUserId) {
        if (mediaId == null) return;
        CloudMediaAttachment attachment = findUnattachedUpload(mediaId, publisherUserId, "NOTICE");
        attachment.setNews(news);
        attachmentRepository.save(attachment);
    }

    @Transactional(readOnly = true)
    public MediaAttachmentResponse getCertificateMedia(Long certificateId) {
        return attachmentRepository.findByCertificate_Id(certificateId)
            .map(asset -> toResponse(asset, "/api/certificates/" + certificateId + "/media"))
            .orElse(null);
    }

    @Transactional(readOnly = true)
    public MediaAttachmentResponse getNoticeMedia(Long newsId) {
        return attachmentRepository.findByNews_Id(newsId)
            .map(asset -> toResponse(asset, "/api/news/" + newsId + "/media"))
            .orElse(null);
    }

    @Transactional(readOnly = true)
    public MediaContent loadCertificateMedia(Long certificateId) {
        CloudMediaAttachment attachment = attachmentRepository.findByCertificate_Id(certificateId)
            .orElseThrow(() -> new ResourceNotFoundException("Certificate attachment not found."));
        return load(attachment);
    }

    @Transactional(readOnly = true)
    public MediaContent loadNoticeMedia(Long newsId) {
        CloudMediaAttachment attachment = attachmentRepository.findByNews_Id(newsId)
            .orElseThrow(() -> new ResourceNotFoundException("Notice attachment not found."));
        return load(attachment);
    }

    @Transactional
    public void deleteCertificateMedia(Long certificateId) {
        attachmentRepository.findByCertificate_Id(certificateId).ifPresent(this::delete);
    }

    @Transactional
    public void deleteNoticeMedia(Long newsId) {
        attachmentRepository.findByNews_Id(newsId).ifPresent(this::delete);
    }

    @Transactional
    public void cleanupAbandonedUploads() {
        if (!cloudinaryProperties.isConfigured()) return;
        List<CloudMediaAttachment> abandoned = attachmentRepository
            .findByNewsIsNullAndCertificateIsNullAndCreatedAtBefore(LocalDateTime.now().minusHours(24));
        for (CloudMediaAttachment attachment : abandoned) {
            try {
                delete(attachment);
            } catch (ResponseStatusException ex) {
                logger.warn("Abandoned Cloudinary attachment cleanup failed for record {} ({}).",
                    attachment.getId(), ex.getStatusCode());
            }
        }
    }

    private MediaAttachmentUploadResponse upload(MultipartFile file, String category, String folder) {
        ValidatedMedia media = validate(file);
        User uploader = resolveCurrentUser();
        long recentUploads = attachmentRepository.countByUploader_IdAndCreatedAtAfter(
            uploader.getId(), LocalDateTime.now().minusHours(1));
        if (recentUploads >= maxUploadsPerUserPerHour) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "You have reached the hourly media upload limit.");
        }
        if (!cloudinaryProperties.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary media storage is not configured on the server.");
        }

        String publicId = UUID.randomUUID().toString();
        CloudinaryMediaStorageService.UploadResult stored = cloudinaryMediaStorageService.uploadAttachment(
            media.bytes(), folder, publicId, media.allowedMedia().resourceType(), media.allowedMedia().extension()
        );
        try {
            CloudMediaAttachment attachment = CloudMediaAttachment.builder()
                .uploader(uploader)
                .publicId(stored.getPublicId())
                .secureUrl(stored.getSecureUrl())
                .resourceType(media.allowedMedia().resourceType())
                .originalFilename(media.fileName())
                .contentType(media.allowedMedia().contentType())
                .fileSize(media.bytes().length)
                .mediaCategory(category)
                .visibility("AUTHENTICATED")
                .uploadStatus("UPLOADED")
                .build();
            CloudMediaAttachment saved = attachmentRepository.saveAndFlush(attachment);
            return MediaAttachmentUploadResponse.builder()
                .mediaId(saved.getId())
                .fileName(saved.getOriginalFilename())
                .contentType(saved.getContentType())
                .fileSize(saved.getFileSize())
                .build();
        } catch (RuntimeException ex) {
            cloudinaryMediaStorageService.delete(stored.getPublicId(), media.allowedMedia().resourceType());
            throw ex;
        }
    }

    private ValidatedMedia validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("A media file is required.");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new BadRequestException("Media exceeds the maximum allowed file size.");
        }
        String declaredType = file.getContentType();
        String originalName = sanitizeFilename(file.getOriginalFilename());
        String extension = extensionFrom(originalName);
        AllowedMedia allowed = ALLOWED_MEDIA.stream()
            .filter(candidate -> candidate.contentType().equalsIgnoreCase(declaredType)
                && candidate.extension().equals(extension))
            .findFirst()
            .orElseThrow(() -> new BadRequestException(
                "Supported media types are JPEG, PNG, WebP, PDF, MP4, and WebM."
            ));

        try {
            byte[] bytes = file.getBytes();
            if (!hasValidSignature(bytes, allowed)) {
                throw new BadRequestException("File content does not match its declared media type.");
            }
            return new ValidatedMedia(bytes, allowed, originalName);
        } catch (IOException ex) {
            throw new BadRequestException("Unable to validate the uploaded media file.");
        }
    }

    private boolean hasValidSignature(byte[] bytes, AllowedMedia media) {
        return switch (media.contentType()) {
            case "image/jpeg" -> bytes.length >= 3
                && (bytes[0] & 0xff) == 0xff && (bytes[1] & 0xff) == 0xd8 && (bytes[2] & 0xff) == 0xff;
            case "image/png" -> bytes.length >= 8
                && (bytes[0] & 0xff) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4e && bytes[3] == 0x47
                && bytes[4] == 0x0d && bytes[5] == 0x0a && bytes[6] == 0x1a && bytes[7] == 0x0a;
            case "image/webp" -> bytes.length >= 12
                && ascii(bytes, 0, 4).equals("RIFF") && ascii(bytes, 8, 4).equals("WEBP");
            case "application/pdf" -> bytes.length >= 5 && ascii(bytes, 0, 5).equals("%PDF-");
            case "video/mp4" -> bytes.length >= 12 && ascii(bytes, 4, 4).equals("ftyp");
            case "video/webm" -> bytes.length >= 4
                && (bytes[0] & 0xff) == 0x1a && (bytes[1] & 0xff) == 0x45
                && (bytes[2] & 0xff) == 0xdf && (bytes[3] & 0xff) == 0xa3;
            default -> false;
        };
    }

    private String ascii(byte[] bytes, int offset, int length) {
        return new String(bytes, offset, length, java.nio.charset.StandardCharsets.US_ASCII);
    }

    private String sanitizeFilename(String originalFilename) {
        if (originalFilename == null || originalFilename.isBlank()) {
            throw new BadRequestException("A valid filename is required.");
        }
        String name = originalFilename.replace('\\', '/');
        name = name.substring(name.lastIndexOf('/') + 1)
            .replaceAll("[^A-Za-z0-9._-]", "_");
        if (name.isBlank() || name.length() > 255 || name.equals(".") || name.equals("..")) {
            throw new BadRequestException("The filename is invalid.");
        }
        return name;
    }

    private String extensionFrom(String fileName) {
        int dot = fileName.lastIndexOf('.');
        return dot < 0 ? "" : fileName.substring(dot).toLowerCase(Locale.ROOT);
    }

    private CloudMediaAttachment findUnattachedUpload(Long mediaId, Long uploaderId, String category) {
        CloudMediaAttachment attachment = attachmentRepository.findByIdAndUploader_Id(mediaId, uploaderId)
            .orElseThrow(() -> new BadRequestException("The uploaded media is not owned by this account."));
        if (!category.equals(attachment.getMediaCategory())
            || attachment.getNews() != null
            || attachment.getCertificate() != null) {
            throw new BadRequestException("The uploaded media cannot be attached to this record.");
        }
        return attachment;
    }

    private MediaContent load(CloudMediaAttachment attachment) {
        Resource resource = cloudinaryMediaStorageService.download(
            attachment.getPublicId(), attachment.getResourceType());
        return new MediaContent(resource, attachment.getContentType(), attachment.getOriginalFilename());
    }

    private MediaAttachmentResponse toResponse(CloudMediaAttachment attachment, String url) {
        return MediaAttachmentResponse.builder()
            .id(attachment.getId())
            .url(url)
            .fileName(attachment.getOriginalFilename())
            .contentType(attachment.getContentType())
            .fileSize(attachment.getFileSize())
            .build();
    }

    private void delete(CloudMediaAttachment attachment) {
        cloudinaryMediaStorageService.delete(attachment.getPublicId(), attachment.getResourceType());
        attachmentRepository.delete(attachment);
    }

    private User resolveCurrentUser() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
            || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required.");
        }
        return userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Authenticated user was not found."));
    }

    private record AllowedMedia(String contentType, String extension, String resourceType) {}
    private record ValidatedMedia(byte[] bytes, AllowedMedia allowedMedia, String fileName) {}

    public record MediaContent(Resource resource, String contentType, String fileName) {}
}
