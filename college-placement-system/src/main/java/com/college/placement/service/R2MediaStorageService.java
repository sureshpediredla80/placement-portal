package com.college.placement.service;

import com.college.placement.config.R2Properties;
import com.college.placement.exception.BadRequestException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class R2MediaStorageService {
    private final R2Properties properties;
    private final java.util.Optional<S3Client> s3Client;
    private final java.util.Optional<S3Presigner> s3Presigner;

    public boolean isConfigured() {
        return properties.isConfigured() && s3Client.isPresent();
    }

    public void delete(String objectKey) {
        if (!isConfigured()) return;
        s3Client.orElseThrow().deleteObject(DeleteObjectRequest.builder()
            .bucket(properties.getBucketName())
            .key(objectKey)
            .build());
    }

    public String createSignedGetUrl(String objectKey, Duration duration) {
        if (!isConfigured()) {
            throw new BadRequestException("Cloudflare R2 is not configured.");
        }
        S3Presigner presigner = s3Presigner.orElseThrow();
        GetObjectPresignRequest request = GetObjectPresignRequest.builder()
            .signatureDuration(duration)
            .getObjectRequest(builder -> builder
                .bucket(properties.getBucketName())
                .key(objectKey)
                .build())
            .build();
        return presigner.presignGetObject(request).url().toString();
    }

}
