package com.college.placement.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MediaAttachmentResponse {
    private Long id;
    private String url;
    private String fileName;
    private String contentType;
    private long fileSize;
}
