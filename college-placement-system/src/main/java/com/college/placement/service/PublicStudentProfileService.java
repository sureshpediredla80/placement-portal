package com.college.placement.service;

import com.college.placement.dto.response.*;
import com.college.placement.entity.*;
import com.college.placement.exception.ResourceNotFoundException;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PublicStudentProfileService {
    private final StudentProfileRepository studentProfileRepository;
    private final StudentConnectionRepository studentConnectionRepository;

    @Transactional(readOnly = true)
    public PublicStudentProfileResponse getPublicProfile(Long studentId) {
        StudentProfile profile = studentProfileRepository.findById(studentId)
            .filter(value -> value.getUser().getIsActive())
            .orElseThrow(() -> new ResourceNotFoundException("Public student profile not found."));
        Long viewerStudentId = getCurrentStudentId();
        boolean owner = viewerStudentId != null && viewerStudentId.equals(profile.getId());
        boolean connected = viewerStudentId != null
            && studentConnectionRepository.existsConnectionBetween(viewerStudentId, profile.getId());
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.PRIVATE) {
            throw new ResourceNotFoundException("Public student profile not found.");
        }
        if (!owner && profile.getProfileVisibility() == ProfileVisibility.CONNECTIONS && !connected) {
            throw new ResourceNotFoundException("Public student profile not found.");
        }
        return map(profile, true);
    }

    @Transactional(readOnly = true)
    public Page<PublicStudentProfileResponse> discover(
        String name,
        Long branchId,
        Integer year,
        Integer graduationYear,
        Pageable pageable
    ) {
        String normalizedName = name == null || name.isBlank() ? null : name.trim();
        return studentProfileRepository
            .discoverStudents(normalizedName, branchId, year, graduationYear, pageable)
            .map(profile -> map(profile, false));
    }

    private PublicStudentProfileResponse map(StudentProfile profile, boolean includeContactLinks) {
        return PublicStudentProfileResponse.builder()
            .id(profile.getId())
            .fullName(profile.getUser().getFullName())
            .branch(BranchResponse.builder()
                .id(profile.getBranch().getId())
                .name(profile.getBranch().getName())
                .code(profile.getBranch().getCode())
                .department(profile.getBranch().getDepartment())
                .build())
            .year(profile.getYear())
                .graduationYear(profile.getGraduationYear())
            .professionalHeadline(profile.getProfessionalHeadline())
            .about(profile.getAbout())
            .profilePhotoUrl(profile.getProfilePhotoUrl())
            .coverImageUrl(profile.getCoverImageUrl())
            .githubLink(profile.getGithubLink())
            .linkedinLink(profile.getLinkedinLink())
            .personalEmail(includeContactLinks ? profile.getPersonalEmail() : null)
            .resumeUrl(includeContactLinks ? profile.getResumeUrl() : null)
            .portfolioLink(includeContactLinks ? profile.getPortfolioLink() : null)
            .skills(profile.getSkills().stream()
                .map(skill -> SkillResponse.builder()
                    .id(skill.getId())
                    .name(skill.getName())
                    .description(skill.getDescription())
                    .build())
                .collect(Collectors.toSet()))
            .build();
    }

    private Long getCurrentStudentId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            return null;
        }
        return studentProfileRepository.findByUserId(principal.getId())
            .map(StudentProfile::getId)
            .orElse(null);
    }
}
