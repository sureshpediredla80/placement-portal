package com.college.placement.repository;
import com.college.placement.entity.Branch;
import com.college.placement.entity.ApplicationStatus;
import com.college.placement.entity.PlacementApplication;
import com.college.placement.dto.response.ApplicationStatusCountResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.Optional;
@Repository
public interface PlacementApplicationRepository extends JpaRepository<PlacementApplication, Long> {
    Page<PlacementApplication> findByStatus(ApplicationStatus status, Pageable pageable);
    Page<PlacementApplication> findByStudentId(Long studentId, Pageable pageable);
    Page<PlacementApplication> findByCompanyId(Long companyId, Pageable pageable);
    Page<PlacementApplication> findByCompanyIdAndStatus(Long companyId, ApplicationStatus status, Pageable pageable);
    @Query(
        value = """
            SELECT pa
            FROM PlacementApplication pa
            JOIN FETCH pa.student s
            JOIN FETCH s.user
            JOIN FETCH pa.company
            WHERE (:status IS NULL OR pa.status = :status)
              AND (:year IS NULL OR (s.year = :year AND s.graduated = false))
              AND (:graduationYear IS NULL OR s.graduationYear = :graduationYear)
            """,
        countQuery = """
            SELECT COUNT(pa)
            FROM PlacementApplication pa
            JOIN pa.student s
            WHERE (:status IS NULL OR pa.status = :status)
              AND (:year IS NULL OR (s.year = :year AND s.graduated = false))
              AND (:graduationYear IS NULL OR s.graduationYear = :graduationYear)
            """
    )
    Page<PlacementApplication> findApplicationsForCohort(
        @Param("status") ApplicationStatus status,
        @Param("year") Integer year,
        @Param("graduationYear") Integer graduationYear,
        Pageable pageable
    );

    @Query("""
        SELECT new com.college.placement.dto.response.ApplicationStatusCountResponse(pa.status, COUNT(pa))
        FROM PlacementApplication pa
        GROUP BY pa.status
        """)
    List<ApplicationStatusCountResponse> countApplicationsByStatus();

    List<PlacementApplication> findByCompanyId(Long companyId);
    Optional<PlacementApplication> findByStudentIdAndCompanyId(Long studentId, Long companyId);
    boolean existsByStudentIdAndCompanyId(Long studentId, Long companyId);
    List<PlacementApplication> findByStudentIdAndStatus(
            Long studentId,
            ApplicationStatus status
    );
    // Get recruitment statistics for a company (grouped by status)
    @Query("SELECT p.status, COUNT(p) FROM PlacementApplication p WHERE p.company.id = :companyId GROUP BY p.status")
    List<Object[]> getApplicationStatsForCompany(@Param("companyId") Long companyId);


    // ============================================================
// DASHBOARD STATISTICS
// ============================================================

    @Query("""
       SELECT COUNT(pa)
       FROM PlacementApplication pa
       WHERE pa.student.branch = :branch
       """)
    long countApplicationsByBranch(
            @Param("branch") Branch branch
    );

    @Query("""
       SELECT COUNT(pa)
       FROM PlacementApplication pa
       WHERE pa.student.branch = :branch
       AND pa.status = :status
       """)
    long countApplicationsByBranchAndStatus(
            @Param("branch") Branch branch,
            @Param("status") ApplicationStatus status
    );


    @Query("""
SELECT pa
FROM PlacementApplication pa
JOIN pa.student s
JOIN s.user u
WHERE pa.company.id = :companyId
AND LOWER(u.email) IN :emails
""")
    List<PlacementApplication> findSelectedApplicationsByEmails(
            @Param("companyId") Long companyId,
            @Param("emails") List<String> emails
    );



    @Query("""
SELECT MAX(c.maximumPackage)
FROM PlacementApplication pa
JOIN pa.company c
WHERE pa.student.id = :studentId
AND pa.status = com.college.placement.entity.ApplicationStatus.SELECTED
""")
    Optional<BigDecimal> findHighestSelectedPackage(
            @Param("studentId") Long studentId
    );
    @Query("""
SELECT COUNT(pa) > 0
FROM PlacementApplication pa
WHERE pa.student.id = :studentId
AND pa.status = com.college.placement.entity.ApplicationStatus.SELECTED
""")
    boolean isAlreadyPlaced(
            @Param("studentId") Long studentId
    );





}