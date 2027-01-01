package com.college.placement.service;

import com.college.placement.entity.Notification;
import com.college.placement.entity.User;
import com.college.placement.exception.UnauthorizedException;
import com.college.placement.repository.NotificationRepository;
import com.college.placement.repository.UserRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class NotificationServiceTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void rejectsMarkReadForAnotherUsersNotification() {
        NotificationRepository notificationRepository = mock(NotificationRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        NotificationService service = new NotificationService(notificationRepository, userRepository);

        User recipient = new User();
        recipient.setId(22L);
        Notification notification = Notification.builder()
            .id(5L)
            .recipient(recipient)
            .isRead(false)
            .build();

        when(notificationRepository.findById(5L)).thenReturn(Optional.of(notification));

        UserPrincipal principal = new UserPrincipal(
            11L,
            "student@example.com",
            "password",
            List.of(new SimpleGrantedAuthority("ROLE_STUDENT")),
            true
        );
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );

        assertThrows(UnauthorizedException.class, () -> service.markAsRead(5L));
    }
}
