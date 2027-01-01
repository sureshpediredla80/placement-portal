package com.college.placement.service;

import com.college.placement.entity.CommunityContentStatus;
import com.college.placement.entity.CommunityVisibility;
import com.college.placement.entity.ProfileVisibility;
import com.college.placement.entity.Role;
import com.college.placement.entity.StudentAchievement;
import com.college.placement.entity.StudentProfile;
import com.college.placement.entity.User;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.StudentAchievementRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StudentAchievementMediaAccessTest {
    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void deniesPrivateAchievementImageToUnconnectedStudent() {
        StudentAchievementRepository achievements = mock(StudentAchievementRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentAchievementService service = new StudentAchievementService(
            achievements,
            connections,
            profiles,
            mock(CommunityOwnershipGuard.class),
            mock(CommunityMediaService.class)
        );
        StudentProfile owner = profile(30L, 300L);
        authenticate(200L);
        when(achievements.findById(7L)).thenReturn(Optional.of(achievement(owner, CommunityVisibility.PRIVATE)));
        when(profiles.findByUserId(200L)).thenReturn(Optional.of(StudentProfile.builder().id(20L).build()));
        when(connections.existsConnectionBetween(20L, 30L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> service.requireAchievementAccess(7L));
    }

    @Test
    void permitsConnectionsOnlyAchievementImageForAcceptedConnection() {
        StudentAchievementRepository achievements = mock(StudentAchievementRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentAchievementService service = new StudentAchievementService(
            achievements,
            connections,
            profiles,
            mock(CommunityOwnershipGuard.class),
            mock(CommunityMediaService.class)
        );
        StudentProfile owner = profile(30L, 300L);
        authenticate(200L);
        when(achievements.findById(7L)).thenReturn(Optional.of(achievement(owner, CommunityVisibility.CONNECTIONS)));
        when(profiles.findByUserId(200L)).thenReturn(Optional.of(StudentProfile.builder().id(20L).build()));
        when(connections.existsConnectionBetween(20L, 30L)).thenReturn(true);

        assertDoesNotThrow(() -> service.requireAchievementAccess(7L));
    }

    private StudentAchievement achievement(StudentProfile owner, CommunityVisibility visibility) {
        return StudentAchievement.builder()
            .id(7L)
            .student(owner)
            .visibility(visibility)
            .status(CommunityContentStatus.ACTIVE)
            .build();
    }

    private StudentProfile profile(Long id, Long userId) {
        User user = User.builder()
            .id(userId)
            .fullName("Student " + id)
            .email("student" + id + "@example.com")
            .password("password")
            .role(Role.ROLE_STUDENT)
            .isActive(true)
            .build();
        return StudentProfile.builder()
            .id(id)
            .user(user)
            .profileVisibility(ProfileVisibility.PUBLIC)
            .build();
    }

    private void authenticate(Long userId) {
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
