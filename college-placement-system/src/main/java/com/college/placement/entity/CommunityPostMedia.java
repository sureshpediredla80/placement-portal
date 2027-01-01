package com.college.placement.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "community_post_media", indexes = {
    @Index(name = "idx_post_media_post", columnList = "post_id,sort_order")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class CommunityPostMedia {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "post_id", nullable = false)
    private CommunityPost post;

    @Column(nullable = false, length = 20)
    private String mediaType;

    @Column(name = "storage_key", nullable = false, length = 255)
    private String storageKey;

    @Column(name = "public_url", length = 255)
    private String publicUrl;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "mime_type", nullable = false, length = 100)
    private String mimeType;

    @Column(name = "file_size", nullable = false)
    private Long fileSize;

    @Column(name = "sort_order", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Builder.Default
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "storage_provider", nullable = false, length = 20)
    @Builder.Default
    private String storageProvider = "CLOUDINARY";

    @Column(name = "object_key", length = 500)
    private String objectKey;

    @Column(name = "upload_status", nullable = false, length = 20)
    @Builder.Default
    private String uploadStatus = "UPLOADED";

    @Column(name = "media_category", nullable = false, length = 30)
    @Builder.Default
    private String mediaCategory = "POST_IMAGE";

    @Column(name = "owner_student_id")
    private Long ownerStudentId;

    @Column(name = "visibility", nullable = false, length = 20)
    @Builder.Default
    private String visibility = "PUBLIC";

    @Column(name = "thumbnail_key", length = 500)
    private String thumbnailKey;

    @Column(name = "processed_key", length = 500)
    private String processedKey;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}
