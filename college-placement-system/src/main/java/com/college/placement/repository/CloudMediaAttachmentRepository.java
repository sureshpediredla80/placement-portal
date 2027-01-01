package com.college.placement.repository;

import com.college.placement.entity.CloudMediaAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface CloudMediaAttachmentRepository extends JpaRepository<CloudMediaAttachment, Long> {
    Optional<CloudMediaAttachment> findByNews_Id(Long newsId);
    Optional<CloudMediaAttachment> findByCertificate_Id(Long certificateId);
    Optional<CloudMediaAttachment> findByIdAndUploader_Id(Long id, Long uploaderId);
    long countByUploader_IdAndCreatedAtAfter(Long uploaderId, LocalDateTime createdAt);
    List<CloudMediaAttachment> findByNewsIsNullAndCertificateIsNullAndCreatedAtBefore(LocalDateTime createdAt);
}
