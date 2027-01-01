package com.college.placement.dto.request;

import com.college.placement.entity.AchievementCategory;
import com.college.placement.entity.CommunityVisibility;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAchievementRequest {
    @NotBlank
    @Size(max = 150)
    private String title;

    @NotBlank
    @Size(max = 2000)
    private String description;

    @NotNull
    private AchievementCategory category;

    @NotNull
    private LocalDate achievementDate;

    @Size(max = 150)
    private String issuingOrganization;

    @Size(max = 255)
    private String credentialUrl;

    @Size(max = 255)
    private String mediaUrl;

    @Size(max = 500)
    private String mediaKey;

    private CommunityVisibility visibility;
}
