package com.college.placement.repository;

import com.college.placement.entity.CommunityPostLike;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CommunityPostLikeRepository extends JpaRepository<CommunityPostLike, Long> {
    Optional<CommunityPostLike> findByPostIdAndStudentId(Long postId, Long studentProfileId);
    boolean existsByPostIdAndStudentId(Long postId, Long studentProfileId);
    long countByPostId(Long postId);
}
