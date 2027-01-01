package com.college.placement.dto.request;

import com.college.placement.entity.CommunityReportTargetType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityReportRequest {
    @NotNull
    private CommunityReportTargetType targetType;
    @NotNull
    private Long targetId;
    @NotBlank
    @Size(max = 80)
    private String reason;
    @Size(max = 1000)
    private String details;
}
