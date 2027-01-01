package com.college.placement.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "r2")
public class R2Properties {
    private String accountId;
    private String accessKeyId;
    private String secretAccessKey;
    private String bucketName;
    private String endpoint;
    private String publicMediaDomain;
    private String region = "auto";
    private boolean enabled;

    public boolean isConfigured() {
        return enabled
            && accessKeyId != null && !accessKeyId.isBlank()
            && secretAccessKey != null && !secretAccessKey.isBlank()
            && bucketName != null && !bucketName.isBlank()
            && endpoint != null && !endpoint.isBlank();
    }
}
