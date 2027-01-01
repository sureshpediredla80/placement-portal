package com.college.placement.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionResponse {
    private Long id;
    private Long studentId;
    private String fullName;
    private String headline;
    private String photoUrl;
    private Long branchId;
    private String branchName;
    private Integer year;
    private Integer graduationYear;
    private LocalDateTime connectedAt;
}
