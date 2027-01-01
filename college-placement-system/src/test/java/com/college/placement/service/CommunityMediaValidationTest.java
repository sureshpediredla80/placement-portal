package com.college.placement.service;

import com.college.placement.config.CloudinaryProperties;
import com.college.placement.entity.CommunityPost;
import com.college.placement.exception.BadRequestException;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.MediaAssetRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CommunityMediaValidationTest {
    private CommunityMediaService mediaService;
    private MediaAssetRepository mediaAssetRepository;

    @BeforeEach
    void setUp() {
        mediaAssetRepository = mock(MediaAssetRepository.class);
        mediaService = new CommunityMediaService(
            mock(StudentProfileRepository.class),
            mediaAssetRepository,
            mock(CommunityPostMediaRepository.class),
            mock(StudentConnectionRepository.class),
            new CloudinaryProperties(),
            mock(CloudinaryMediaStorageService.class),
            mock(R2MediaStorageService.class)
        );
        ReflectionTestUtils.setField(mediaService, "maxFileSizeBytes", 1024L);
        ReflectionTestUtils.setField(
            mediaService,
            "allowedMimeTypes",
            List.of("image/jpeg", "image/png", "image/webp")
        );
    }

    @Test
    void rejectsImageContentThatDoesNotMatchDeclaredMimeType() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "photo.png",
            "image/png",
            new byte[] {(byte) 0xff, (byte) 0xd8, (byte) 0xff, 0x00}
        );

        assertThrows(BadRequestException.class, () -> mediaService.upload(file));
    }

    @Test
    void refusesToAttachMediaWhenTheCurrentStudentDoesNotOwnIt() {
        when(mediaAssetRepository.findByObjectKeyAndOwner_IdAndDeletedAtIsNull("media-id", 42L))
            .thenReturn(Optional.empty());

        assertThrows(
            BadRequestException.class,
            () -> mediaService.attachOwnedTempMedia(42L, "media-id", mock(CommunityPost.class))
        );
    }

    @Test
    void rejectsExecutableNamedFileEvenWhenDeclaredAsAnImage() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "payload.exe",
            "image/jpeg",
            new byte[] {(byte) 0xff, (byte) 0xd8, (byte) 0xff, 0x00}
        );

        assertThrows(BadRequestException.class, () -> mediaService.upload(file));
    }

    @Test
    void rejectsOversizedImagesBeforeStorageAccess() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "large.jpg",
            "image/jpeg",
            new byte[1025]
        );

        assertThrows(BadRequestException.class, () -> mediaService.upload(file));
    }

    @Test
    void buildsSignedAuthenticatedCloudinaryDeliveryUrls() {
        CloudinaryProperties properties = new CloudinaryProperties();
        properties.setCloudName("demo");
        properties.setApiKey("test-api-key");
        properties.setApiSecret("test-api-secret");

        String url = new CloudinaryMediaStorageService(properties)
            .createDeliveryUrl("anits/students/profiles/1/profile-image");

        assertTrue(url.startsWith("https://res.cloudinary.com/demo/image/authenticated/"));
        assertTrue(url.contains("q_auto"));
        assertFalse(url.contains("test-api-secret"));
    }

    @Test
    void reportsOnlyNamesOfMissingCloudinaryEnvironmentVariables() {
        CloudinaryProperties properties = new CloudinaryProperties();
        properties.setCloudName("demo");
        properties.setApiKey("test-api-key");

        assertEquals(
            List.of("CLOUDINARY_API_SECRET"),
            properties.getMissingEnvironmentVariables()
        );
    }
}
