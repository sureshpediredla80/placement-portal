package com.college.placement.repository;

import com.college.placement.entity.ConnectionRequestStatus;
import com.college.placement.entity.StudentConnectionRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface StudentConnectionRequestRepository extends JpaRepository<StudentConnectionRequest, Long> {
    Optional<StudentConnectionRequest> findBySenderIdAndReceiverId(Long senderId, Long receiverId);
    Optional<StudentConnectionRequest> findBySenderIdAndReceiverIdAndStatus(
        Long senderId,
        Long receiverId,
        ConnectionRequestStatus status
    );
    Page<StudentConnectionRequest> findByReceiverIdAndStatus(
        Long receiverId,
        ConnectionRequestStatus status,
        Pageable pageable
    );
    Page<StudentConnectionRequest> findBySenderIdAndStatus(
        Long senderId,
        ConnectionRequestStatus status,
        Pageable pageable
    );
}
