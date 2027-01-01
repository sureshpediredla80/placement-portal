package com.college.placement.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import com.cloudinary.utils.ObjectUtils;
import com.college.placement.config.CloudinaryProperties;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.Set;
import java.util.LinkedHashMap;

@Service
@RequiredArgsConstructor
public class CloudinaryMediaStorageService {
    private static final Logger logger = LoggerFactory.getLogger(CloudinaryMediaStorageService.class);
    private static final HttpClient httpClient = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(5))
        .followRedirects(HttpClient.Redirect.NORMAL)
        .build();

    private final CloudinaryProperties properties;

    public UploadResult upload(byte[] bytes, String folder, String publicId, boolean overwrite) {
        Cloudinary cloudinary = getCloudinary();
        try {
            Map<?, ?> result = cloudinary.uploader().upload(bytes, ObjectUtils.asMap(
                "resource_type", "image",
                "type", "authenticated",
                "folder", folder,
                "public_id", publicId,
                "overwrite", overwrite,
                "unique_filename", false,
                "use_filename", false
            ));
            String storedPublicId = String.valueOf(result.get("public_id"));
            if (storedPublicId.isBlank() || "null".equals(storedPublicId)
                || (!publicId.equals(storedPublicId) && !(folder + "/" + publicId).equals(storedPublicId))) {
                if (!storedPublicId.isBlank() && !"null".equals(storedPublicId)) {
                    delete(storedPublicId);
                }
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Cloud storage returned an unexpected media identifier."
                );
            }
            int width = number(result.get("width"));
            int height = number(result.get("height"));
            if (width <= 0 || height <= 0
                || width > properties.getMaxImageDimension()
                || height > properties.getMaxImageDimension()
                || (long) width * height > properties.getMaxImagePixels()) {
                delete(storedPublicId);
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image dimensions exceed the allowed limits."
                );
            }
            return new UploadResult(
                storedPublicId,
                createDeliveryUrl(storedPublicId),
                number(result.get("bytes")),
                width,
                height
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (IOException | RuntimeException ex) {
            logger.error("Cloudinary image upload failed for category folder {} ({}).",
                folder, ex.getClass().getSimpleName());
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary image upload failed. Check service availability and free-plan usage limits."
            );
        }
    }

    public UploadResult uploadAttachment(
        byte[] bytes,
        String folder,
        String publicId,
        String resourceType,
        String extension
    ) {
        if ("image".equals(resourceType)) {
            return upload(bytes, folder, publicId, false);
        }
        if (!"video".equals(resourceType) && !"raw".equals(resourceType)) {
            throw new IllegalArgumentException("Unsupported Cloudinary resource type.");
        }

        String cloudinaryPublicId = "raw".equals(resourceType)
            ? publicId + "." + extension
            : publicId;
        try {
            Map<?, ?> result = getCloudinary().uploader().upload(bytes, ObjectUtils.asMap(
                "resource_type", resourceType,
                "type", "authenticated",
                "folder", folder,
                "public_id", cloudinaryPublicId,
                "overwrite", false,
                "unique_filename", false,
                "use_filename", false
            ));
            String storedPublicId = String.valueOf(result.get("public_id"));
            String expectedPublicId = folder + "/" + cloudinaryPublicId;
            if (!expectedPublicId.equals(storedPublicId)) {
                if (!storedPublicId.isBlank() && !"null".equals(storedPublicId)) {
                    delete(storedPublicId, resourceType);
                }
                throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Cloud storage returned an unexpected media identifier."
                );
            }
            return new UploadResult(
                storedPublicId,
                createDeliveryUrl(storedPublicId, resourceType),
                number(result.get("bytes")),
                number(result.get("width")),
                number(result.get("height"))
            );
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (IOException | RuntimeException ex) {
            logger.error("Cloudinary attachment upload failed for resource type {} ({}).",
                resourceType, ex.getClass().getSimpleName());
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary media upload failed. Check service availability and free-plan usage limits."
            );
        }
    }

    public void delete(String publicId) {
        delete(publicId, "image");
    }

    public void delete(String publicId, String resourceType) {
        if (publicId == null || publicId.isBlank()) {
            throw new IllegalArgumentException("A Cloudinary public ID is required.");
        }
        if (!Set.of("image", "video", "raw").contains(resourceType)) {
            throw new IllegalArgumentException("Unsupported Cloudinary resource type.");
        }
        try {
            Map<?, ?> result = getCloudinary().uploader().destroy(publicId, ObjectUtils.asMap(
                "resource_type", resourceType,
                "type", "authenticated",
                "invalidate", true
            ));
            Object status = result.get("result");
            if (!"ok".equals(status) && !"not found".equals(status)) {
                throw new IOException("Cloudinary did not confirm media deletion.");
            }
        } catch (IOException | RuntimeException ex) {
            logger.error("Cloudinary media deletion failed for resource type {} ({}).",
                resourceType, ex.getClass().getSimpleName());
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary media deletion failed. The media record was not changed."
            );
        }
    }

    public String createDeliveryUrl(String publicId) {
        return createDeliveryUrl(publicId, "image");
    }

    public String createDeliveryUrl(String publicId, String resourceType) {
        var url = getCloudinary().url()
            .resourceType(resourceType)
            .type("authenticated")
            .secure(true)
            .signed(true);
        if ("image".equals(resourceType)) {
            url.transformation(new Transformation().quality("auto"));
        }
        return url.generate(publicId);
    }

    public Resource download(String publicId) {
        return download(publicId, "image");
    }

    public Resource download(String publicId, String resourceType) {
        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(createDeliveryUrl(publicId, resourceType)))
                .timeout(Duration.ofSeconds(20))
                .GET()
                .build();
            HttpResponse<InputStream> response = httpClient.send(request, HttpResponse.BodyHandlers.ofInputStream());
            if (response.statusCode() == 404) {
                response.body().close();
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Media not found.");
            }
            if (response.statusCode() != 200) {
                response.body().close();
                throw new IOException("Cloudinary returned an unsuccessful media response.");
            }
            try (InputStream body = response.body()) {
                byte[] bytes = body.readNBytes(Math.toIntExact(properties.getMaxDeliveryBytes()) + 1);
                if (bytes.length == 0 || bytes.length > properties.getMaxDeliveryBytes()) {
                    throw new IOException("Cloudinary media exceeded the delivery size limit.");
                }
                return new ByteArrayResource(bytes);
            }
        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (IOException ex) {
            logger.error("Cloudinary media retrieval failed ({}).", ex.getClass().getSimpleName());
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary media retrieval failed."
            );
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary image retrieval was interrupted."
            );
        }
    }

    public Map<String, Object> getUsage() {
        try {
            Map<?, ?> response = getCloudinary().api().usage(ObjectUtils.emptyMap());
            Set<String> allowedFields = Set.of(
                "plan",
                "last_updated",
                "credits",
                "transformations",
                "bandwidth",
                "storage",
                "resources",
                "requests"
            );
            Map<String, Object> usage = new LinkedHashMap<>();
            response.forEach((key, value) -> {
                if (key instanceof String field && allowedFields.contains(field)) {
                    usage.put(field, value);
                }
            });
            return usage;
        } catch (Exception ex) {
            logger.error("Cloudinary usage lookup failed ({}).", ex.getClass().getSimpleName());
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary usage monitoring is currently unavailable."
            );
        }
    }

    private Cloudinary getCloudinary() {
        if (!properties.isConfigured()) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Cloudinary media storage is not configured on the server."
            );
        }
        return new Cloudinary(ObjectUtils.asMap(
            "cloud_name", properties.getCloudName(),
            "api_key", properties.getApiKey(),
            "api_secret", properties.getApiSecret(),
            "secure", true
        ));
    }

    private int number(Object value) {
        return value instanceof Number number ? number.intValue() : 0;
    }

    @Getter
    public static class UploadResult {
        private final String publicId;
        private final String secureUrl;
        private final long bytes;
        private final int width;
        private final int height;

        public UploadResult(String publicId, String secureUrl, long bytes, int width, int height) {
            this.publicId = publicId;
            this.secureUrl = secureUrl;
            this.bytes = bytes;
            this.width = width;
            this.height = height;
        }
    }
}
