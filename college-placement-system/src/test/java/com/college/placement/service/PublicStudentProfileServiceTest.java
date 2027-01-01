package com.college.placement.service;

import com.college.placement.entity.Branch;
import com.college.placement.entity.ProfileVisibility;
import com.college.placement.entity.Role;
import com.college.placement.entity.StudentProfile;
import com.college.placement.entity.User;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PublicStudentProfileServiceTest {

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void deniesConnectionsOnlyProfileToUnconnectedStudent() {
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        PublicStudentProfileService service = new PublicStudentProfileService(profiles, connections);
        authenticateStudent(100L);
        when(profiles.findById(30L)).thenReturn(Optional.of(profile(30L, ProfileVisibility.CONNECTIONS)));
        when(profiles.findByUserId(100L)).thenReturn(Optional.of(StudentProfile.builder().id(20L).build()));
        when(connections.existsConnectionBetween(20L, 30L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> service.getPublicProfile(30L));
    }

    @Test
    void allowsAcceptedConnectionToViewSafeProfessionalProfile() {
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        StudentConnectionRepository connections = mock(StudentConnectionRepository.class);
        PublicStudentProfileService service = new PublicStudentProfileService(profiles, connections);
        authenticateStudent(100L);
        when(profiles.findById(30L)).thenReturn(Optional.of(profile(30L, ProfileVisibility.CONNECTIONS)));
        when(profiles.findByUserId(100L)).thenReturn(Optional.of(StudentProfile.builder().id(20L).build()));
        when(connections.existsConnectionBetween(20L, 30L)).thenReturn(true);

        var response = service.getPublicProfile(30L);

        assertEquals(30L, response.getId());
        assertEquals("Student 30", response.getFullName());
        assertEquals("Computer Science", response.getBranch().getName());
        assertEquals("student30@example.com", response.getPersonalEmail());
        assertEquals("https://linkedin.com/in/student30", response.getLinkedinLink());
        assertEquals("https://example.com/student30-resume.pdf", response.getResumeUrl());
        assertEquals("https://student30.example.com", response.getPortfolioLink());
    }

    @Test
    void omitsContactDetailsFromStudentDiscoveryResults() {
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        PublicStudentProfileService service = new PublicStudentProfileService(
            profiles,
            mock(StudentConnectionRepository.class)
        );
        StudentProfile publicProfile = profile(30L, ProfileVisibility.PUBLIC);
        var pageable = PageRequest.of(0, 12);
        when(profiles.discoverStudents(null, null, null, null, pageable))
            .thenReturn(new PageImpl<>(List.of(publicProfile)));

        var response = service.discover(null, null, null, null, pageable).getContent().get(0);

        assertNull(response.getPersonalEmail());
        assertNull(response.getResumeUrl());
        assertNull(response.getPortfolioLink());
    }

    @Test
    void passesGraduationYearFilterToDiscoveryRepository() {
        StudentProfileRepository profiles = mock(StudentProfileRepository.class);
        PublicStudentProfileService service = new PublicStudentProfileService(
            profiles,
            mock(StudentConnectionRepository.class)
        );
        var pageable = PageRequest.of(0, 12);
        when(profiles.discoverStudents("Asha", 2L, null, 2028, pageable))
            .thenReturn(new PageImpl<>(List.of()));

        service.discover(" Asha ", 2L, null, 2028, pageable);

        verify(profiles).discoverStudents("Asha", 2L, null, 2028, pageable);
    }

    private StudentProfile profile(Long profileId, ProfileVisibility visibility) {
        User user = User.builder()
            .id(profileId + 100)
            .fullName("Student " + profileId)
            .email("student" + profileId + "@example.com")
            .password("password")
            .role(Role.ROLE_STUDENT)
            .isActive(true)
            .build();
        Branch branch = Branch.builder()
            .id(1L)
            .name("Computer Science")
            .code("CSE")
            .department("Engineering")
            .build();
        return StudentProfile.builder()
            .id(profileId)
            .user(user)
            .branch(branch)
            .profileVisibility(visibility)
            .personalEmail("student" + profileId + "@example.com")
            .linkedinLink("https://linkedin.com/in/student" + profileId)
            .resumeUrl("https://example.com/student" + profileId + "-resume.pdf")
            .portfolioLink("https://student" + profileId + ".example.com")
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
