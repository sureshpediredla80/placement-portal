package com.college.placement.dto.response;

import lombok.*;
import java.util.Set;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublicStudentProfileResponse {
    private Long id;
    private String fullName;
    private BranchResponse branch;
    private Integer year;
    private Integer graduationYear;
    private String professionalHeadline;
    private String about;
    private String profilePhotoUrl;
    private String coverImageUrl;
    private String githubLink;
    private String linkedinLink;
    private String personalEmail;
    private String resumeUrl;
    private String portfolioLink;
    private Set<SkillResponse> skills;
}
