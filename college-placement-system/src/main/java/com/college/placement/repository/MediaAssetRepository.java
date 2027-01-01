package com.college.placement.repository;

import com.college.placement.entity.MediaAsset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.time.LocalDateTime;
import java.util.Optional;

public interface MediaAssetRepository extends JpaRepository<MediaAsset, Long> {
    Optional<MediaAsset> findByObjectKeyAndOwner_IdAndDeletedAtIsNull(String objectKey, Long ownerId);

    Optional<MediaAsset> findByOwner_IdAndMediaCategoryAndOriginalFilenameAndDeletedAtIsNull(
        Long ownerId,
        String mediaCategory,
        String originalFilename
    );

    List<MediaAsset> findByOwner_IdAndMediaCategoryAndDeletedAtIsNull(Long ownerId, String mediaCategory);

    List<MediaAsset> findByAchievement_IdAndMediaCategoryAndDeletedAtIsNull(
        Long achievementId,
        String mediaCategory
    );

    List<MediaAsset> findByMediaCategoryAndStorageProvider(String mediaCategory, String storageProvider);

    long countByOwner_IdAndCreatedAtAfterAndDeletedAtIsNull(Long ownerId, LocalDateTime createdAt);

    List<MediaAsset> findByPostIsNullAndProfileIsNullAndAchievementIsNullAndCreatedAtBeforeAndDeletedAtIsNull(
        LocalDateTime createdAt
    );

    List<MediaAsset> findByMediaCategoryAndStorageProviderAndDeletedAtIsNull(
        String mediaCategory,
        String storageProvider
    );
}
