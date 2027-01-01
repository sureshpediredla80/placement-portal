package com.college.placement.service;

import com.college.placement.config.CloudinaryProperties;
import com.college.placement.entity.CommunityPost;
import com.college.placement.entity.MediaAsset;
import com.college.placement.entity.ProfileVisibility;
import com.college.placement.entity.Role;
import com.college.placement.entity.StudentProfile;
import com.college.placement.entity.User;
import com.college.placement.exception.BadRequestException;
import com.college.placement.exception.UnauthorizedException;
import com.college.placement.repository.CommunityPostMediaRepository;
import com.college.placement.repository.MediaAssetRepository;
import com.college.placement.repository.StudentConnectionRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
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
    private StudentProfileRepository studentProfileRepository;
    private StudentConnectionRepository studentConnectionRepository;

    @BeforeEach
    void setUp() {
        mediaAssetRepository = mock(MediaAssetRepository.class);
        studentProfileRepository = mock(StudentProfileRepository.class);
        studentConnectionRepository = mock(StudentConnectionRepository.class);
        mediaService = new CommunityMediaService(
            studentProfileRepository,
            mediaAssetRepository,
            mock(CommunityPostMediaRepository.class),
            studentConnectionRepository,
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

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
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
    void refusesToAttachAchievementImageWithoutVerifiedOwnership() {
        when(mediaAssetRepository.findByObjectKeyAndOwner_IdAndDeletedAtIsNull("achievement-image", 42L))
            .thenReturn(Optional.empty());

        assertThrows(
            BadRequestException.class,
            () -> mediaService.attachOwnedAchievementImage(
                42L,
                "achievement-image",
                com.college.placement.entity.StudentAchievement.builder().id(9L).build()
            )
        );
    }

    @Test
    void deniesPrivateProfileCoverToUnconnectedStudent() {
        StudentProfile owner = profile(30L, 300L, ProfileVisibility.PRIVATE);
        authenticate(200L);
        when(studentProfileRepository.findById(30L)).thenReturn(Optional.of(owner));
        when(studentProfileRepository.findByUserId(200L))
            .thenReturn(Optional.of(StudentProfile.builder().id(20L).build()));
        when(studentConnectionRepository.existsConnectionBetween(20L, 30L)).thenReturn(false);

        assertThrows(UnauthorizedException.class, () -> mediaService.requireCurrentProfileCover(30L, 7L));
    }

    @Test
    void servesCurrentCoverOnlyWhenOwnedByThatProfile() {
        StudentProfile owner = profile(30L, 300L, ProfileVisibility.PRIVATE);
        owner.setCoverImageUrl("/api/community/media/profile/30/cover/7");
        MediaAsset asset = MediaAsset.builder()
            .id(7L)
            .profile(owner)
            .mediaCategory("COVER_PHOTO")
            .storageProvider("CLOUDINARY")
            .objectKey("anits/students/covers/30/cover")
            .build();
        authenticate(300L);
        when(studentProfileRepository.findById(30L)).thenReturn(Optional.of(owner));
        when(mediaAssetRepository.findById(7L)).thenReturn(Optional.of(asset));

        assertEquals(asset, mediaService.requireCurrentProfileCover(30L, 7L));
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

    private StudentProfile profile(Long profileId, Long userId, ProfileVisibility visibility) {
        User user = User.builder()
            .id(userId)
            .fullName("Student " + profileId)
            .email("student" + profileId + "@example.com")
            .password("password")
            .role(Role.ROLE_STUDENT)
            .isActive(true)
            .build();
        return StudentProfile.builder()
            .id(profileId)
            .user(user)
            .profileVisibility(visibility)
            .build();
    }

    private void authenticate(Long userId) {
        UserPrincipal principal = new UserPrincipal(
            userId,
            "student@example.com",
            "password",
            List.of(new SimpleGrantedAuthority("ROLE_STUDENT")),
            true
        );
        SecurityContextHolder.getContext().setAuthentication(
            new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }
}
