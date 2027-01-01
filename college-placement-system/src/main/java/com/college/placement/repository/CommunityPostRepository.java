package com.college.placement.repository;

import com.college.placement.entity.CommunityPost;
import com.college.placement.entity.CommunityContentStatus;
import com.college.placement.entity.CommunityVisibility;
import com.college.placement.entity.StudentConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.college.placement.entity.StudentProfile;

public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    Page<CommunityPost> findByStatusOrderByCreatedAtDesc(
        CommunityContentStatus status,
        Pageable pageable
    );
    Page<CommunityPost> findByAuthorAndStatusOrderByCreatedAtDesc(
        StudentProfile author,
        CommunityContentStatus status,
        Pageable pageable
    );

    @Query("""
        SELECT p FROM CommunityPost p
        WHERE p.status = :status
        AND (
            p.visibility = com.college.placement.entity.CommunityVisibility.PUBLIC
            OR p.author.id = :viewerStudentId
            OR (
                p.visibility = com.college.placement.entity.CommunityVisibility.CONNECTIONS
                AND EXISTS (
                    SELECT c.id FROM StudentConnection c
                    WHERE (c.studentA.id = :viewerStudentId AND c.studentB.id = p.author.id)
                       OR (c.studentB.id = :viewerStudentId AND c.studentA.id = p.author.id)
                )
            )
        )
        ORDER BY p.createdAt DESC
        """)
    Page<CommunityPost> findVisibleFeed(
        @Param("status") CommunityContentStatus status,
        @Param("viewerStudentId") Long viewerStudentId,
        Pageable pageable
    );

    @Query("""
        SELECT p FROM CommunityPost p
        WHERE p.author.id = :authorStudentId
        AND p.status = :status
        AND (
            p.visibility = :publicVisibility
            OR p.author.id = :viewerStudentId
            OR (
                p.visibility = :connectionsVisibility
                AND EXISTS (
                    SELECT c.id FROM StudentConnection c
                    WHERE (c.studentA.id = :viewerStudentId AND c.studentB.id = p.author.id)
                       OR (c.studentB.id = :viewerStudentId AND c.studentA.id = p.author.id)
                )
            )
        )
        ORDER BY p.createdAt DESC
        """)
    Page<CommunityPost> findVisiblePostsByAuthor(
        @Param("authorStudentId") Long authorStudentId,
        @Param("status") CommunityContentStatus status,
        @Param("viewerStudentId") Long viewerStudentId,
        @Param("publicVisibility") CommunityVisibility publicVisibility,
        @Param("connectionsVisibility") CommunityVisibility connectionsVisibility,
        Pageable pageable
    );
}
