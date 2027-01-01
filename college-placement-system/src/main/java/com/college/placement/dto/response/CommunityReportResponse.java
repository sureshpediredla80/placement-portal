package com.college.placement.dto.response;

import com.college.placement.entity.CommunityReportStatus;
import com.college.placement.entity.CommunityReportTargetType;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityReportResponse {
    private Long id;
    private Long reporterStudentId;
    private String reporterName;
    private CommunityReportTargetType targetType;
    private Long targetId;
    private String reason;
    private String details;
    private CommunityReportStatus status;
    private LocalDateTime createdAt;
}
