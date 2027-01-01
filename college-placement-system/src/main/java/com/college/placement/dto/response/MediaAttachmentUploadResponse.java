package com.college.placement.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MediaAttachmentUploadResponse {
    private Long mediaId;
    private String fileName;
    private String contentType;
    private long fileSize;
}
