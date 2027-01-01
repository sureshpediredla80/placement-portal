package com.college.placement.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "cloud_media_attachments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(of = "id")
public class CloudMediaAttachment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploader_id", nullable = false)
    private User uploader;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "news_id", unique = true)
    private News news;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "certificate_id", unique = true)
    private Certificate certificate;

    @Column(name = "public_id", nullable = false, unique = true, length = 512)
    private String publicId;

    @Column(name = "secure_url", nullable = false, length = 1500)
    private String secureUrl;

    @Column(name = "resource_type", nullable = false, length = 10)
    private String resourceType;

    @Column(name = "original_filename", nullable = false, length = 255)
    private String originalFilename;

    @Column(name = "content_type", nullable = false, length = 100)
    private String contentType;

    @Column(name = "file_size", nullable = false)
    private long fileSize;

    @Column(name = "media_category", nullable = false, length = 30)
    private String mediaCategory;

    @Column(name = "visibility", nullable = false, length = 20)
    private String visibility;

    @Column(name = "upload_status", nullable = false, length = 20)
    private String uploadStatus;

    @Builder.Default
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
