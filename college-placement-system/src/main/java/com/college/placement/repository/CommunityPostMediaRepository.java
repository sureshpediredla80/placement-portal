package com.college.placement.repository;

import com.college.placement.entity.CommunityPostMedia;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CommunityPostMediaRepository extends JpaRepository<CommunityPostMedia, Long> {
    @EntityGraph(attributePaths = {"post", "post.author", "post.author.user"})
    List<CommunityPostMedia> findByStorageProvider(String storageProvider);

    @EntityGraph(attributePaths = {"post"})
    List<CommunityPostMedia> findByStorageProviderAndDeletedAtIsNull(String storageProvider);
}
