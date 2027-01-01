package com.college.placement.repository;

import com.college.placement.entity.CommunityReport;
import com.college.placement.entity.CommunityReportStatus;
import com.college.placement.entity.CommunityReportTargetType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CommunityReportRepository extends JpaRepository<CommunityReport, Long> {
    Optional<CommunityReport> findByReporterIdAndTargetTypeAndTargetIdAndStatus(
        Long reporterId,
        CommunityReportTargetType targetType,
        Long targetId,
        CommunityReportStatus status
    );
    Page<CommunityReport> findByStatusOrderByCreatedAtDesc(
        CommunityReportStatus status,
        Pageable pageable
    );
}
