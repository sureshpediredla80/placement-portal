package com.college.placement.repository;

import com.college.placement.entity.StudentAchievement;
import com.college.placement.entity.CommunityVisibility;
import com.college.placement.entity.CommunityContentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudentAchievementRepository extends JpaRepository<StudentAchievement, Long> {
    Page<StudentAchievement> findByStudentIdAndStatus(
        Long studentId,
        CommunityContentStatus status,
        Pageable pageable
    );
    Page<StudentAchievement> findByStudentIdAndVisibilityAndStatus(
        Long studentId,
        CommunityVisibility visibility,
        CommunityContentStatus status,
        Pageable pageable
    );

    @Query("""
        SELECT a FROM StudentAchievement a
        WHERE a.student.id = :studentId
        AND a.status = :status
        AND (
            a.visibility = :publicVisibility
            OR a.student.id = :viewerStudentId
            OR (
                a.visibility = :connectionsVisibility
                AND EXISTS (
                    SELECT c.id FROM StudentConnection c
                    WHERE (c.studentA.id = :viewerStudentId AND c.studentB.id = a.student.id)
                       OR (c.studentB.id = :viewerStudentId AND c.studentA.id = a.student.id)
                )
            )
        )
        ORDER BY a.achievementDate DESC
        """)
    Page<StudentAchievement> findVisibleAchievements(
        @Param("studentId") Long studentId,
        @Param("status") CommunityContentStatus status,
        @Param("viewerStudentId") Long viewerStudentId,
        @Param("publicVisibility") CommunityVisibility publicVisibility,
        @Param("connectionsVisibility") CommunityVisibility connectionsVisibility,
        Pageable pageable
    );
}
