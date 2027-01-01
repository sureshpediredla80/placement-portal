package com.college.placement.dto.response;

import com.college.placement.entity.ConnectionRequestStatus;
import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionRequestResponse {
    private Long id;
    private Long senderStudentId;
    private String senderName;
    private String senderHeadline;
    private String senderPhotoUrl;
    private Long receiverStudentId;
    private String receiverName;
    private ConnectionRequestStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime respondedAt;
}
