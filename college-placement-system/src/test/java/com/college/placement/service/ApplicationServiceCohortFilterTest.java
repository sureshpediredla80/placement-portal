package com.college.placement.service;

import com.college.placement.entity.ApplicationStatus;
import com.college.placement.exception.BadRequestException;
import com.college.placement.repository.ApplicationStatusHistoryRepository;
import com.college.placement.repository.CertificateRepository;
import com.college.placement.repository.CompanyRepository;
import com.college.placement.repository.PlacementApplicationRepository;
import com.college.placement.repository.StudentProfileRepository;
import com.college.placement.repository.UserRepository;
import com.college.placement.service.email.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class ApplicationServiceCohortFilterTest {
    private PlacementApplicationRepository applicationRepository;
    private ApplicationService applicationService;

    @BeforeEach
    void setUp() {
        applicationRepository = mock(PlacementApplicationRepository.class);
        applicationService = new ApplicationService(
            applicationRepository,
            mock(StudentProfileRepository.class),
            mock(CompanyRepository.class),
            mock(UserRepository.class),
            mock(ApplicationStatusHistoryRepository.class),
            mock(ExcelImportService.class),
            mock(EmailService.class),
            mock(CompanyEligibilityService.class),
            mock(CertificateRepository.class)
        );
    }

    @Test
    void requiresAcademicOrGraduationYearBeforeSearching() {
        var pageable = PageRequest.of(0, 25);

        assertThrows(
            BadRequestException.class,
            () -> applicationService.getAllApplications(null, null, null, pageable)
        );

        verifyNoInteractions(applicationRepository);
    }

    @Test
    void delegatesCohortStatusAndPaginationFiltersToRepository() {
        var pageable = PageRequest.of(0, 25);
        when(applicationRepository.findApplicationsForCohort(
            ApplicationStatus.REJECTED,
            4,
            2027,
            pageable
        )).thenReturn(Page.empty(pageable));

        var result = applicationService.getAllApplications(
            ApplicationStatus.REJECTED,
            4,
            2027,
            pageable
        );

        assertEquals(0, result.getTotalElements());
        verify(applicationRepository).findApplicationsForCohort(
            ApplicationStatus.REJECTED,
            4,
            2027,
            pageable
        );
    }

    @Test
    void rejectsOutOfRangeAcademicYearsBeforeQuerying() {
        var pageable = PageRequest.of(0, 25);

        assertThrows(
            BadRequestException.class,
            () -> applicationService.getAllApplications(ApplicationStatus.APPLIED, 5, null, pageable)
        );

        verifyNoInteractions(applicationRepository);
    }
}
