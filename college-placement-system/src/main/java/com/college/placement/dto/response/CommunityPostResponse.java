package com.college.placement.dto.response;

import com.college.placement.entity.CommunityPostCategory;
import com.college.placement.entity.CommunityVisibility;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityPostResponse {
    private Long id;
    private Long authorStudentId;
    private String authorName;
    private String authorPhotoUrl;
    private String authorHeadline;
    private String content;
    private CommunityPostCategory category;
    private CommunityVisibility visibility;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private long likeCount;
    private long commentCount;
    private boolean likedByViewer;
    private boolean ownedByViewer;
    private List<CommunityPostMediaResponse> media;
}
