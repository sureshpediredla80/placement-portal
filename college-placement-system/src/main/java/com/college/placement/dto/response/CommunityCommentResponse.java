package com.college.placement.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityCommentResponse {
    private Long id;
    private Long authorStudentId;
    private String authorName;
    private String authorPhotoUrl;
    private String content;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean ownedByViewer;
}
