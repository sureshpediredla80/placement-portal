package com.college.placement.repository;

import com.college.placement.entity.CommunityComment;
import com.college.placement.entity.CommunityContentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CommunityCommentRepository extends JpaRepository<CommunityComment, Long> {
    Page<CommunityComment> findByPostIdAndStatusOrderByCreatedAtAsc(
        Long postId,
        CommunityContentStatus status,
        Pageable pageable
    );
    long countByPostIdAndStatus(Long postId, CommunityContentStatus status);
}
