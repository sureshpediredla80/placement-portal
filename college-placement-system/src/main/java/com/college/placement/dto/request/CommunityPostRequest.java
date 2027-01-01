package com.college.placement.dto.request;

import com.college.placement.entity.CommunityPostCategory;
import com.college.placement.entity.CommunityVisibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommunityPostRequest {
    @NotBlank
    @Size(max = 3000)
    private String content;

    private CommunityPostCategory category;
    private CommunityVisibility visibility;

    @Size(max = 4)
    private List<String> mediaKeys = new ArrayList<>();
}
