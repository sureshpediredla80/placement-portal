package com.college.placement.service;

import com.college.placement.entity.ConnectionRequestStatus;
import com.college.placement.entity.Role;
import com.college.placement.entity.StudentConnectionRequest;
import com.college.placement.entity.StudentProfile;
import com.college.placement.entity.User;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentConnectionRequestRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class StudentConnectionServiceTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void resendsRequestAfterPreviousRequestWasCancelled() {
        StudentConnectionRequestRepository requests = mock(StudentConnectionRequestRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        NotificationService notifications = mock(NotificationService.class);
        StudentConnectionService service = new StudentConnectionService(
            requests,
            connections,
            profiles,
            new CommunityConnectionDomainService(),
            notifications
        );

        StudentProfile sender = profile(10L, 100L, "Sender");
        StudentProfile receiver = profile(20L, 200L, "Receiver");
        StudentConnectionRequest previous = StudentConnectionRequest.builder()
            .id(5L)
            .sender(sender)
            .receiver(receiver)
            .status(ConnectionRequestStatus.CANCELLED)
            .createdAt(LocalDateTime.now().minusDays(1))
            .respondedAt(LocalDateTime.now().minusHours(1))
            .build();

        authenticateStudent(100L);
        when(profiles.findByUserId(100L)).thenReturn(Optional.of(sender));
        when(profiles.findById(20L)).thenReturn(Optional.of(receiver));
        when(requests.findBySenderIdAndReceiverId(20L, 10L)).thenReturn(Optional.empty());
        when(requests.findBySenderIdAndReceiverId(10L, 20L)).thenReturn(Optional.of(previous));
        when(connections.findByStudentAIdAndStudentBId(10L, 20L)).thenReturn(Optional.empty());
        when(requests.save(previous)).thenReturn(previous);

        service.sendRequest(20L);

        assertEquals(ConnectionRequestStatus.PENDING, previous.getStatus());
        assertNull(previous.getRespondedAt());
        verify(requests).save(previous);
        verify(notifications).createNotification(
            any(),
            any(),
            any(),
            any(),
            any()
        );
    }

    private StudentProfile profile(Long profileId, Long userId, String name) {
        User user = User.builder()
            .id(userId)
            .fullName(name)
            .email(name.toLowerCase() + "@example.com")
            .password("password")
            .role(Role.ROLE_STUDENT)
            .isActive(true)
            .build();
        return StudentProfile.builder()
            .id(profileId)
            .user(user)
            .build();
    }

    private void authenticateStudent(Long userId) {
        UserPrincipal principal = new UserPrincipal(
            userId,
            "student@example.com",
            "password",
            List.of(new SimpleGrantedAuthority("ROLE_STUDENT")),
            true
        );
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }
}
