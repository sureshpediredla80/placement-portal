package com.college.placement.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityPostMediaResponse {
    private Long id;
    private String fileName;
    private String mimeType;
    private Long fileSize;
    private Integer sortOrder;
    private String mediaUrl;
}
