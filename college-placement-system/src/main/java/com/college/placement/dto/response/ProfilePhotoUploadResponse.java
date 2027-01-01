package com.college.placement.dto.response;

import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfilePhotoUploadResponse {
    private String profilePhotoUrl;
    private String fileName;
    private String mimeType;
    private Long fileSize;
}
