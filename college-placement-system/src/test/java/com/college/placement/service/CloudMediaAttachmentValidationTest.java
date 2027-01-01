package com.college.placement.service;

import com.college.placement.config.CloudinaryProperties;
import com.college.placement.exception.BadRequestException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CloudMediaAttachmentValidationTest {
    private CloudMediaAttachmentService attachmentService;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        attachmentService = new CloudMediaAttachmentService(
            null,
            null,
            null,
            new CloudinaryProperties()
        );
        ReflectionTestUtils.setField(attachmentService, "maxFileSizeBytes", 1024L);
    }

    @Test
    void rejectsExecutableContentDisguisedAsPdfBeforeStorageAccess() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "certificate.pdf",
            "application/pdf",
            new byte[] {0x4d, 0x5a, 0x00, 0x01}
        );

        assertThrows(BadRequestException.class, () -> attachmentService.uploadCertificate(file));
    }

    @Test
    void rejectsUnapprovedFileExtensions() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "payload.exe",
            "application/pdf",
            "%PDF-1.7".getBytes(java.nio.charset.StandardCharsets.US_ASCII)
        );

        assertThrows(BadRequestException.class, () -> attachmentService.uploadNotice(file));
    }

    @Test
    void rejectsOversizedAttachmentsBeforeAuthenticationOrStorageAccess() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "notice.pdf",
            "application/pdf",
            new byte[1025]
        );

        assertThrows(BadRequestException.class, () -> attachmentService.uploadNotice(file));
    }

    @Test
    void acceptsAWellFormedPdfBeforeRequiringAuthentication() {
        MockMultipartFile file = new MockMultipartFile(
            "file",
            "notice.pdf",
            "application/pdf",
            "%PDF-1.7".getBytes(java.nio.charset.StandardCharsets.US_ASCII)
        );

        ResponseStatusException exception = assertThrows(
            ResponseStatusException.class,
            () -> attachmentService.uploadNotice(file)
        );
        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }
}
