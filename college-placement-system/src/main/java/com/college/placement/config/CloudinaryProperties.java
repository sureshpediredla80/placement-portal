package com.college.placement.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "cloudinary")
public class CloudinaryProperties {
    private String cloudName;
    private String apiKey;
    private String apiSecret;
    private int maxImageDimension = 8000;
    private long maxImagePixels = 24000000;
    private long maxDeliveryBytes = 10485760;

    public boolean isConfigured() {
        return hasText(cloudName) && hasText(apiKey) && hasText(apiSecret);
    }

    public List<String> getMissingEnvironmentVariables() {
        List<String> missing = new ArrayList<>();
        if (!hasText(cloudName)) missing.add("CLOUDINARY_CLOUD_NAME");
        if (!hasText(apiKey)) missing.add("CLOUDINARY_API_KEY");
        if (!hasText(apiSecret)) missing.add("CLOUDINARY_API_SECRET");
        return List.copyOf(missing);
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
