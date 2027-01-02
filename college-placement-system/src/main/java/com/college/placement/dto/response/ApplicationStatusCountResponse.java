package com.college.placement.dto.response;

import com.college.placement.entity.ApplicationStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ApplicationStatusCountResponse {
    private ApplicationStatus status;
    private Long count;
}
