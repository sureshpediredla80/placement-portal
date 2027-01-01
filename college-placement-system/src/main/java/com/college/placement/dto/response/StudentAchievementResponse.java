package com.college.placement.dto.response;

import com.college.placement.entity.AchievementCategory;
import com.college.placement.entity.CommunityVisibility;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentAchievementResponse {
    private Long id;
    private Long studentId;
    private String title;
    private String description;
    private AchievementCategory category;
    private LocalDate achievementDate;
    private String issuingOrganization;
    private String credentialUrl;
    private String mediaUrl;
    private CommunityVisibility visibility;
    private LocalDateTime createdAt;
}
