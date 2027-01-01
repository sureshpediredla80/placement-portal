package com.college.placement.repository;

import com.college.placement.entity.StudentConnection;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface StudentConnectionRepository extends JpaRepository<StudentConnection, Long> {
    Optional<StudentConnection> findByStudentAIdAndStudentBId(Long studentAId, Long studentBId);

    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END
        FROM StudentConnection c
        WHERE (c.studentA.id = :firstStudentId AND c.studentB.id = :secondStudentId)
           OR (c.studentA.id = :secondStudentId AND c.studentB.id = :firstStudentId)
        """)
    boolean existsConnectionBetween(
        @Param("firstStudentId") Long firstStudentId,
        @Param("secondStudentId") Long secondStudentId
    );

    @Query("""
        SELECT c FROM StudentConnection c
        WHERE c.studentA.id = :studentId OR c.studentB.id = :studentId
        """)
    Page<StudentConnection> findConnectionsForStudent(
        @Param("studentId") Long studentId,
        Pageable pageable
    );
}
