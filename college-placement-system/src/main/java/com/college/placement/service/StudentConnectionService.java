package com.college.placement.service;

import com.college.placement.dto.response.ConnectionRequestResponse;
import com.college.placement.dto.response.ConnectionResponse;
import com.college.placement.entity.*;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.*;
import com.college.placement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class StudentConnectionService {
    private final StudentConnectionRequestRepository requestRepository;
    private final StudentConnectionRepository connectionRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CommunityConnectionDomainService domainService;
    private final NotificationService notificationService;

    @Transactional
    public ConnectionRequestResponse sendRequest(Long receiverStudentId) {
        StudentProfile sender = getCurrentStudent();
        domainService.validateDistinctStudents(sender.getId(), receiverStudentId);
        StudentProfile receiver = studentProfileRepository.findById(receiverStudentId)
            .filter(profile -> profile.getUser().getIsActive())
            .filter(profile -> profile.getProfileVisibility() == ProfileVisibility.PUBLIC)
            .orElseThrow(() -> new ResourceNotFoundException("Student not found."));

        var reverseRequest = requestRepository.findBySenderIdAndReceiverId(receiverStudentId, sender.getId());
        if (reverseRequest.isPresent()
            && (reverseRequest.get().getStatus() == ConnectionRequestStatus.PENDING
                || reverseRequest.get().getStatus() == ConnectionRequestStatus.ACCEPTED)) {
            throw new BadRequestException("The other student already sent you a request.");
        }
        var previousRequest = requestRepository.findBySenderIdAndReceiverId(sender.getId(), receiverStudentId);
        if (previousRequest.isPresent()
            && (previousRequest.get().getStatus() == ConnectionRequestStatus.PENDING
                || previousRequest.get().getStatus() == ConnectionRequestStatus.ACCEPTED)) {
            throw new BadRequestException("A connection request already exists between these students.");
        }
        long[] pair = domainService.getCanonicalPair(sender.getId(), receiverStudentId);
        if (connectionRepository.findByStudentAIdAndStudentBId(pair[0], pair[1]).isPresent()) {
            throw new BadRequestException("You are already connected.");
        }

        StudentConnectionRequest request = previousRequest.orElseGet(() -> StudentConnectionRequest.builder()
            .sender(sender)
            .receiver(receiver)
            .build());
        request.setStatus(ConnectionRequestStatus.PENDING);
        request.setCreatedAt(LocalDateTime.now());
        request.setRespondedAt(null);
        StudentConnectionRequest saved = requestRepository.save(request);
        notificationService.createNotification(
            "Connection request",
            sender.getUser().getFullName() + " sent you a connection request.",
            NotificationType.CONNECTION_REQUEST,
            saved.getId(),
            receiver.getUser()
        );
        return mapRequest(saved);
    }

    @Transactional
    public ConnectionRequestResponse acceptRequest(Long requestId) {
        StudentProfile receiver = getCurrentStudent();
        StudentConnectionRequest request = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection request not found."));
        if (!request.getReceiver().getId().equals(receiver.getId())) {
            throw new com.college.placement.exception.UnauthorizedException("Only the receiver can accept this request.");
        }
        if (request.getStatus() != ConnectionRequestStatus.PENDING) {
            throw new BadRequestException("This request is no longer pending.");
        }
        request.setStatus(ConnectionRequestStatus.ACCEPTED);
        request.setRespondedAt(LocalDateTime.now());
        requestRepository.save(request);

        long[] pair = domainService.getCanonicalPair(
            request.getSender().getId(),
            request.getReceiver().getId()
        );
        if (connectionRepository.findByStudentAIdAndStudentBId(pair[0], pair[1]).isEmpty()) {
            StudentConnection connection = StudentConnection.builder()
                .studentA(studentProfileRepository.findById(pair[0])
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found.")))
                .studentB(studentProfileRepository.findById(pair[1])
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found.")))
                .build();
            connectionRepository.save(connection);
        }
        notificationService.createNotification(
            "Connection accepted",
            receiver.getUser().getFullName() + " accepted your connection request.",
            NotificationType.CONNECTION_ACCEPTED,
            request.getId(),
            request.getSender().getUser()
        );
        return mapRequest(request);
    }

    @Transactional
    public ConnectionRequestResponse rejectRequest(Long requestId) {
        StudentProfile receiver = getCurrentStudent();
        StudentConnectionRequest request = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection request not found."));
        if (!request.getReceiver().getId().equals(receiver.getId())) {
            throw new com.college.placement.exception.UnauthorizedException("Only the receiver can reject this request.");
        }
        if (request.getStatus() != ConnectionRequestStatus.PENDING) {
            throw new BadRequestException("This request is no longer pending.");
        }
        request.setStatus(ConnectionRequestStatus.REJECTED);
        request.setRespondedAt(LocalDateTime.now());
        return mapRequest(requestRepository.save(request));
    }

    @Transactional
    public void cancelRequest(Long requestId) {
        StudentProfile sender = getCurrentStudent();
        StudentConnectionRequest request = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection request not found."));
        if (!request.getSender().getId().equals(sender.getId())) {
            throw new com.college.placement.exception.UnauthorizedException("Only the sender can cancel this request.");
        }
        if (request.getStatus() != ConnectionRequestStatus.PENDING) {
            throw new BadRequestException("This request is no longer pending.");
        }
        request.setStatus(ConnectionRequestStatus.CANCELLED);
        request.setRespondedAt(LocalDateTime.now());
        requestRepository.save(request);
    }

    @Transactional
    public void removeConnection(Long connectionId) {
        StudentProfile student = getCurrentStudent();
        StudentConnection connection = connectionRepository.findById(connectionId)
            .orElseThrow(() -> new ResourceNotFoundException("Connection not found."));
        if (!connection.getStudentA().getId().equals(student.getId())
            && !connection.getStudentB().getId().equals(student.getId())) {
            throw new com.college.placement.exception.UnauthorizedException("This connection does not belong to you.");
        }
        connectionRepository.delete(connection);
    }

    @Transactional(readOnly = true)
    public Page<ConnectionRequestResponse> incoming(Pageable pageable) {
        StudentProfile student = getCurrentStudent();
        return requestRepository.findByReceiverIdAndStatus(
            student.getId(), ConnectionRequestStatus.PENDING, pageable
        ).map(this::mapRequest);
    }

    @Transactional(readOnly = true)
    public Page<ConnectionRequestResponse> outgoing(Pageable pageable) {
        StudentProfile student = getCurrentStudent();
        return requestRepository.findBySenderIdAndStatus(
            student.getId(), ConnectionRequestStatus.PENDING, pageable
        ).map(this::mapRequest);
    }

    @Transactional(readOnly = true)
    public Page<ConnectionResponse> connections(Pageable pageable) {
        StudentProfile student = getCurrentStudent();
        return connectionRepository.findConnectionsForStudent(student.getId(), pageable)
            .map(connection -> mapConnection(connection, student.getId()));
    }

    @Transactional(readOnly = true)
    public com.college.placement.dto.response.ConnectionStatusResponse getStatus(Long otherStudentId) {
        StudentProfile student = getCurrentStudent();
        domainService.validateDistinctStudents(student.getId(), otherStudentId);

        long[] pair = domainService.getCanonicalPair(student.getId(), otherStudentId);
        if (connectionRepository.findByStudentAIdAndStudentBId(pair[0], pair[1]).isPresent()) {
            return com.college.placement.dto.response.ConnectionStatusResponse.builder()
                .status("CONNECTED")
                .build();
        }
        var sent = requestRepository.findBySenderIdAndReceiverIdAndStatus(
            student.getId(), otherStudentId, ConnectionRequestStatus.PENDING);
        if (sent.isPresent()) {
            return com.college.placement.dto.response.ConnectionStatusResponse.builder()
                .status("REQUEST_SENT")
                .requestId(sent.get().getId())
                .build();
        }
        var received = requestRepository.findBySenderIdAndReceiverIdAndStatus(
            otherStudentId, student.getId(), ConnectionRequestStatus.PENDING);
        if (received.isPresent()) {
            return com.college.placement.dto.response.ConnectionStatusResponse.builder()
                .status("REQUEST_RECEIVED")
                .requestId(received.get().getId())
                .build();
        }
        return com.college.placement.dto.response.ConnectionStatusResponse.builder()
            .status("NONE")
            .build();
    }

    private StudentProfile getCurrentStudent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new com.college.placement.exception.UnauthorizedException("Authentication required.");
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found."));
    }

    private ConnectionRequestResponse mapRequest(StudentConnectionRequest request) {
        StudentProfile sender = request.getSender();
        StudentProfile receiver = request.getReceiver();
        return ConnectionRequestResponse.builder()
            .id(request.getId())
            .senderStudentId(sender.getId())
            .senderName(sender.getUser().getFullName())
            .senderHeadline(sender.getProfessionalHeadline())
            .senderPhotoUrl(sender.getProfilePhotoUrl())
            .receiverStudentId(receiver.getId())
            .receiverName(receiver.getUser().getFullName())
            .status(request.getStatus())
            .createdAt(request.getCreatedAt())
            .respondedAt(request.getRespondedAt())
            .build();
    }

    private ConnectionResponse mapConnection(StudentConnection connection, Long currentStudentId) {
        StudentProfile other = connection.getStudentA().getId().equals(currentStudentId)
            ? connection.getStudentB()
            : connection.getStudentA();
        return ConnectionResponse.builder()
            .id(connection.getId())
            .studentId(other.getId())
            .fullName(other.getUser().getFullName())
            .headline(other.getProfessionalHeadline())
            .photoUrl(other.getProfilePhotoUrl())
            .branchId(other.getBranch() == null ? null : other.getBranch().getId())
            .branchName(other.getBranch() == null ? null : other.getBranch().getName())
            .year(other.getYear())
            .graduationYear(other.getGraduationYear())
            .connectedAt(connection.getConnectedAt())
            .build();
    }
}
