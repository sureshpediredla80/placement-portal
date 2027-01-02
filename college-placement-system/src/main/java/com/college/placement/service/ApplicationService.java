package com.college.placement.service;
import com.college.placement.service.email.EmailService;
import com.college.placement.dto.request.ApplicationRequest;
import com.college.placement.dto.response.ApplicationResponse;
import com.college.placement.dto.response.ApplicationStatusCountResponse;
import com.college.placement.entity.*;
import com.college.placement.repository.*;
import com.college.placement.exception.*;
import java.util.regex.Pattern;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.college.placement.repository.ApplicationStatusHistoryRepository;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.*;
import java.math.BigDecimal;
import java.util.Optional;
import com.college.placement.entity.ApplicationStatusHistory;

import java.util.stream.Collectors;
import com.college.placement.dto.response.BulkResultUploadResponse;
import com.college.placement.dto.response.PlacedStudentShowcaseResponse;
import com.college.placement.dto.response.PlacedCompanyOfferResponse;
import com.college.placement.dto.response.PlacedStudentCertificateResponse;
import com.college.placement.entity.CertificateStatus;
import org.springframework.web.multipart.MultipartFile;
import com.college.placement.entity.GenderEligibility;
import java.math.RoundingMode;
/**
 * Service class handling all business operations for student placement drive applications.
 * Enforces profile completion validation, drive eligibility criteria, unique applications,
 * status transition state machine rules, and role-based access security.
 */
@Service
@Slf4j
public class ApplicationService {
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile(
                    "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
            );
    private final PlacementApplicationRepository placementApplicationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final ApplicationStatusHistoryRepository historyRepository;
    private final ExcelImportService excelImportService;
    private final EmailService emailService;
    private final CompanyEligibilityService companyEligibilityService;
    private final CertificateRepository certificateRepository;

    public ApplicationService(PlacementApplicationRepository placementApplicationRepository,
                              StudentProfileRepository studentProfileRepository,
                              CompanyRepository companyRepository,
                              UserRepository userRepository,ApplicationStatusHistoryRepository historyRepository,
                              ExcelImportService excelImportService,
                              EmailService emailService,
                              CompanyEligibilityService companyEligibilityService,
                              CertificateRepository certificateRepository)
    {
        this.placementApplicationRepository = placementApplicationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.companyRepository = companyRepository;
        this.userRepository = userRepository;
        this.historyRepository = historyRepository;
        this.excelImportService = excelImportService;
        this.emailService = emailService;
        this.companyEligibilityService = companyEligibilityService;
        this.certificateRepository = certificateRepository;
    }


    /**
     * Submits a job application for the currently authenticated student to a company drive.
     * Performs thorough validation checks on student profile completeness and eligibility.
     *
     * @param request the application request containing company drive ID
     * @return the mapped response of the submitted application
     * @throws BadRequestException if any eligibility, completeness, or uniqueness check fails
     * @throws ResourceNotFoundException if the student profile or company drive does not exist
     */
    @Transactional
    public ApplicationResponse applyToCompany(ApplicationRequest request) {
        if (request == null || request.getCompanyId() == null) {
            log.warn("Application creation failed: Company ID not specified in request.");
            throw new BadRequestException("Company ID must be specified.");
        }

        // 1. Resolve logged-in student
        String email = resolveCurrentUserEmail();
        log.info("Student {} is attempting to apply to company ID: {}", email, request.getCompanyId());

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        StudentProfile student = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + email));

        // 2. Fetch Company
        Company company = findCompanyById(request.getCompanyId());

        // 3. Perform complete eligibility and profile validation
        // 3. Perform complete eligibility and profile validation
        validateStudentProfileCompletion(student);

        CompanyEligibilityResult eligibilityResult =
                companyEligibilityService.checkEligibility(
                        student,
                        company
                );

        if (!eligibilityResult.isEligible()) {

            log.warn(
                    "Student {} is not eligible for company {}: {}",
                    student.getRollNumber(),
                    company.getCompanyName(),
                    eligibilityResult.getReason()
            );

            throw new BadRequestException(
                    eligibilityResult.getReason()
            );
        }

        if (placementApplicationRepository
                .existsByStudentIdAndCompanyId(
                        student.getId(),
                        company.getId())) {

            throw new BadRequestException(
                    "You have already applied to this company drive."
            );
        }


        // 4. Create and persist application
        PlacementApplication application = PlacementApplication.builder()
                .student(student)
                .company(company)
                .applicationDate(LocalDateTime.now())
                .status(ApplicationStatus.APPLIED)
                .build();

        // Update student placement status to APPLIED if not already selected/placed
        if (student.getPlacementStatus() == PlacementStatus.ELIGIBLE ||
                student.getPlacementStatus() == PlacementStatus.PREPARING ||
                student.getPlacementStatus() == PlacementStatus.NOT_PREPARED) {
            student.setPlacementStatus(PlacementStatus.APPLIED);
            studentProfileRepository.save(student);
        }

        PlacementApplication savedApplication = placementApplicationRepository.save(application);

        saveStatusHistory(
                savedApplication,
                ApplicationStatus.APPLIED);
        log.info("Application successfully submitted with ID: {} for student: {} and company: {}",
                savedApplication.getId(), student.getRollNumber(), company.getCompanyName());

        return mapToApplicationResponse(savedApplication);
    }

    /**
     * Fetches details of a specific application by its ID.
     *
     * @param applicationId the ID of the application
     * @return the mapped application response DTO
     * @throws ResourceNotFoundException if the application does not exist
     */
    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationById(Long applicationId) {
        log.info("Retrieving application with ID: {}", applicationId);
        PlacementApplication application = findApplicationById(applicationId);
        return mapToApplicationResponse(application);
    }

    /**
     * Retrieves all applications submitted by the currently logged-in student, with optional status filter.
     *
     * @param status optional status to filter by
     * @param pageable pagination details
     * @return a page of student's applications
     */
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getMyApplications(ApplicationStatus status, Pageable pageable) {
        String email = resolveCurrentUserEmail();
        log.info("Retrieving applications for logged-in student: {} with status filter: {}", email, status);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));

        StudentProfile student = studentProfileRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found for user: " + email));

        return getApplicationsByStudent(student.getId(), status, pageable);
    }

    /**
     * Retrieves a paginated list of applications for a specific company drive, with optional status filter.
     *
     * @param companyId the company ID
     * @param status optional status to filter by
     * @param pageable pagination details
     * @return a page of applications for the company drive
     */
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getApplicationsByCompany(Long companyId, ApplicationStatus status, Pageable pageable) {
        log.info("Retrieving applications for company ID: {} with status filter: {}", companyId, status);
        findCompanyById(companyId); // Verify company exists

        if (status == null) {
            return placementApplicationRepository.findByCompanyId(companyId, pageable)
                    .map(this::mapToApplicationResponse);
        } else {
            return placementApplicationRepository.findByCompanyIdAndStatus(companyId, status, pageable)
                    .map(this::mapToApplicationResponse);
        }
    }

    /**
     * Retrieves a paginated list of applications for a specific student, with optional status filter.
     * Uses in-memory sorting/pagination if status is provided since database repository does not expose student status filter.
     *
     * @param studentId the student ID
     * @param status optional status to filter by
     * @param pageable pagination details
     * @return a page of applications for the student
     */
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getApplicationsByStudent(Long studentId, ApplicationStatus status, Pageable pageable) {
        log.info("Retrieving applications for student ID: {} with status filter: {}", studentId, status);
        findStudentById(studentId); // Verify student exists

        if (status == null) {
            return placementApplicationRepository.findByStudentId(studentId, pageable)
                    .map(this::mapToApplicationResponse);
        }

        // Standard Repository fallback: Manual in-memory filter & page construction due to fixed repository interface constraints
        List<PlacementApplication> allApps = placementApplicationRepository.findByStudentId(studentId, Pageable.unpaged()).getContent();
        List<PlacementApplication> filteredApps = allApps.stream()
                .filter(app -> app.getStatus() == status)
                .collect(Collectors.toList());

        return getPaginatedResponse(filteredApps, pageable);
    }

    /**
     * Retrieves applications matching the requested academic-year and/or graduation-year cohort.
     *
     * @param status optional status to filter by
     * @param year optional current academic year; graduated students are excluded
     * @param graduationYear optional graduation year
     * @param pageable pagination details
     * @return a database-filtered page of applications
     */
    @Transactional(readOnly = true)
    public Page<ApplicationResponse> getAllApplications(
            ApplicationStatus status,
            Integer year,
            Integer graduationYear,
            Pageable pageable
    ) {
        if (year == null && graduationYear == null) {
            throw new BadRequestException("Select an academic year or graduation year to search applications.");
        }

        if (year != null && (year < 1 || year > 4)) {
            throw new BadRequestException("Academic year must be between 1 and 4.");
        }

        if (graduationYear != null && (graduationYear < 1900 || graduationYear > 2200)) {
            throw new BadRequestException("Graduation year must be between 1900 and 2200.");
        }

        log.info(
                "Retrieving applications for academic year {} and graduation year {} with status {}",
                year,
                graduationYear,
                status
        );
        return placementApplicationRepository
                .findApplicationsForCohort(status, year, graduationYear, pageable)
                .map(this::mapToApplicationResponse);
    }

    @Transactional(readOnly = true)
    public List<ApplicationStatusCountResponse> getApplicationStatusCounts() {
        return placementApplicationRepository.countApplicationsByStatus();
    }

    /**
     * Transitions application status to SHORTLISTED.
     * Allowed only from APPLIED status.
     *
     * @param applicationId the application ID
     * @return the updated application response
     * @throws BadRequestException if transition is invalid
     */


    /**
     * Rejects an application with specific coordinator remarks.
     * Allowed from APPLIED or SHORTLISTED statuses.
     *
     * @param applicationId the application ID
    //* @param remarks the rejection remarks
     * @return the updated application response
     * @throws BadRequestException if transition is invalid
     */
    @Transactional
    public ApplicationResponse rejectApplication(Long applicationId) {

        log.info("Rejecting application ID: {}", applicationId);

        PlacementApplication application = findApplicationById(applicationId);

        validateStatusTransition(
                application.getStatus(),
                ApplicationStatus.REJECTED);

        application.setStatus(ApplicationStatus.REJECTED);

        PlacementApplication savedApplication =
                placementApplicationRepository.save(application);


        saveStatusHistory(
                savedApplication,
                ApplicationStatus.REJECTED);

        log.info("Application ID: {} successfully REJECTED.", applicationId);

        return mapToApplicationResponse(savedApplication);
    }
    /**
     * Selects an application (Student gets placed).
     * Allowed only from SHORTLISTED status.
     *
     * @param applicationId the application ID
     * @return the updated application response
     * @throws BadRequestException if transition is invalid
     */
    @Transactional
    public ApplicationResponse selectApplication(Long applicationId) {
        log.info("Selecting application ID: {}", applicationId);
        PlacementApplication application = findApplicationById(applicationId);

        validateStatusTransition(application.getStatus(), ApplicationStatus.SELECTED);

        application.setStatus(ApplicationStatus.SELECTED);

        // Update student placement profile status to SELECTED (Placed)
        StudentProfile student = application.getStudent();
        student.setPlacementStatus(PlacementStatus.SELECTED);
        studentProfileRepository.save(student);

        PlacementApplication savedApplication = placementApplicationRepository.save(application);


        saveStatusHistory(
                savedApplication,
                ApplicationStatus.SELECTED);


        log.info("Application ID: {} successfully SELECTED. Student placed.", applicationId);

        return mapToApplicationResponse(savedApplication);
    }


    @Transactional
    public BulkResultUploadResponse bulkUploadResults(
            Long companyId,
            MultipartFile file) {

        log.info("Bulk result upload started for company {}", companyId);

        Company company = findCompanyById(companyId);
        String fileName = file.getOriginalFilename();

        if (fileName == null ||
                (!fileName.toLowerCase().endsWith(".xlsx")
                        && !fileName.toLowerCase().endsWith(".xls"))) {

            throw new BadRequestException(
                    "Only Excel (.xlsx or .xls) files are allowed."
            );
        }
        List<String> emails =
                excelImportService.extractEmails(file);

        emails = emails.stream()
                .map(String::trim)
                .map(String::toLowerCase)
                .distinct()
                .toList();
        for (String email : emails) {

            if (!EMAIL_PATTERN.matcher(email).matches()) {

                throw new BadRequestException(
                        "Invalid email found in Excel file: " + email
                );
            }
        }

        if (emails.isEmpty()) {
            throw new BadRequestException(
                    "No email addresses found in the uploaded Excel file."
            );
        }

        List<PlacementApplication> selectedApplications =
                placementApplicationRepository
                        .findSelectedApplicationsByEmails(
                                companyId,
                                emails
                        );

        List<PlacementApplication> allApplications =
                placementApplicationRepository
                        .findByCompanyId(companyId);
        List<PlacementApplication> applicationsToSave =
                new ArrayList<>();

        List<StudentProfile> studentsToSave =
                new ArrayList<>();
        List<ApplicationStatusHistory> historyToSave =
                new ArrayList<>();


        List<StudentProfile> selectedStudents = new ArrayList<>();
        List<StudentProfile> rejectedStudents = new ArrayList<>();

        Set<Long> selectedApplicationIds =
                new HashSet<>();

        List<String> notFoundEmails =
                new ArrayList<>();

        for (PlacementApplication application : selectedApplications) {

            selectedApplicationIds.add(
                    application.getId()
            );
        }
        Set<String> foundEmails =
                selectedApplications
                        .stream()
                        .map(app ->
                                app.getStudent()
                                        .getUser()
                                        .getEmail()
                                        .toLowerCase()
                        )
                        .collect(Collectors.toSet());

        for (String email : emails) {

            if (!foundEmails.contains(
                    email.toLowerCase())) {

                notFoundEmails.add(email);
            }
        }
        int selectedCount = 0;
        int rejectedCount = 0;
        int skippedCount = 0;

        for (PlacementApplication application : allApplications) {

            StudentProfile student = application.getStudent();

            /*
             * ============================================================
             * SELECTED
             * ============================================================
             */
            if (selectedApplicationIds.contains(application.getId())) {

                /*
                 * Already selected:
                 * Do not update again.
                 * Do not send another email.
                 */
                if (application.getStatus() == ApplicationStatus.SELECTED) {

                    skippedCount++;
                    selectedCount++;

                    continue;
                }

                application.setStatus(
                        ApplicationStatus.SELECTED
                );

                student.setPlacementStatus(
                        PlacementStatus.SELECTED
                );

                studentsToSave.add(student);

                applicationsToSave.add(application);

                historyToSave.add(
                        buildStatusHistory(
                                application,
                                ApplicationStatus.SELECTED
                        )
                );

                selectedStudents.add(student);

                selectedCount++;
            }

            /*
             * ============================================================
             * REJECTED
             * ============================================================
             */
            else {

                /*
                 * Already rejected:
                 * Do not update again.
                 * Do not send another email.
                 */
                if (application.getStatus() == ApplicationStatus.REJECTED) {

                    skippedCount++;
                    rejectedCount++;

                    continue;
                }

                application.setStatus(
                        ApplicationStatus.REJECTED
                );

                applicationsToSave.add(application);

                historyToSave.add(
                        buildStatusHistory(
                                application,
                                ApplicationStatus.REJECTED
                        )
                );

                rejectedStudents.add(student);

                rejectedCount++;
            }
        }


        studentProfileRepository.saveAll(studentsToSave);

        placementApplicationRepository.saveAll(applicationsToSave);
        historyRepository.saveAll(historyToSave);
        for (StudentProfile student : selectedStudents) {
            sendSelectionNotification(student, company);
        }

        for (StudentProfile student : rejectedStudents) {
            sendRejectionNotification(student, company);
        }
        return BulkResultUploadResponse.builder()
                .totalEmails(emails.size())
                .selectedCount(selectedCount)
                .rejectedCount(rejectedCount)
                .notFoundCount(notFoundEmails.size())
                .notFoundEmails(notFoundEmails)
                .build();
    }

    // ============================================================
    // PRIVATE HELPERS
    // ============================================================

    private PlacementApplication findApplicationById(Long id) {
        return placementApplicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with ID: " + id));
    }

    private StudentProfile findStudentById(Long id) {
        return studentProfileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student profile not found with ID: " + id));
    }

    private Company findCompanyById(Long id) {
        return companyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company drive not found with ID: " + id));
    }

    private void validateStudentProfileCompletion(StudentProfile student) {
        if (student == null) {
            throw new BadRequestException("Student profile cannot be null.");
        }
        if (student.getUser() == null || student.getUser().getFullName() == null || student.getUser().getFullName().trim().isEmpty()) {
            log.warn("Completion check failure: fullName is missing.");
            throw new BadRequestException("Student full name must be complete in profile.");
        }
        if (student.getRollNumber() == null || student.getRollNumber().trim().isEmpty()) {
            log.warn("Completion check failure: rollNumber is missing.");
            throw new BadRequestException("Student roll number must be complete in profile.");
        }
        if (student.getBranch() == null) {
            log.warn("Completion check failure: branch is missing.");
            throw new BadRequestException("Student academic branch must be complete in profile.");
        }
        if (student.getYear() == null) {
            log.warn("Completion check failure: year is missing.");
            throw new BadRequestException("Student academic year must be complete in profile.");
        }
        if (student.getCgpa() == null) {
            log.warn("Completion check failure: cgpa is missing.");
            throw new BadRequestException("Student CGPA must be complete in profile.");
        }
        if (student.getWhatsappNumber() == null || student.getWhatsappNumber().trim().isEmpty()) {
            log.warn("Completion check failure: phoneNumber (phone) is missing.");
            throw new BadRequestException("Student phone number must be complete in profile.");
        }
        if (student.getResumeUrl() == null || student.getResumeUrl().trim().isEmpty()) {
            log.warn("Completion check failure: resumeUrl is missing.");
            throw new BadRequestException("Student resume must be uploaded in profile.");
        }
    }





    private void validateStatusTransition(ApplicationStatus currentStatus, ApplicationStatus targetStatus) {
        if (currentStatus == targetStatus) {
            throw new BadRequestException("Application is already in status: " + targetStatus);
        }

        switch (targetStatus) {

            case REJECTED:
                if (currentStatus != ApplicationStatus.APPLIED) {
                    throw new BadRequestException(
                            "Allowed transition: APPLIED -> REJECTED.");
                }
                break;
            case SELECTED:
                if (currentStatus != ApplicationStatus.APPLIED) {
                    throw new BadRequestException(
                            "Allowed transition: APPLIED -> SELECTED.");
                }
                break;
            default:
                break;
        }

        // Terminal check validations
        if (currentStatus == ApplicationStatus.SELECTED) {
            throw new BadRequestException("Cannot modify status of a selected application.");
        }
        if (currentStatus == ApplicationStatus.REJECTED) {
            throw new BadRequestException("Cannot modify status of a rejected application.");
        }
    }

    private String resolveCurrentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("No authenticated user found. Please log in.");
        }
        return authentication.getName();
    }
    private User getCurrentUser() {

        String email = resolveCurrentUserEmail();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with email: " + email));
    }

    private void saveStatusHistory(
            PlacementApplication application,
            ApplicationStatus status) {

        ApplicationStatusHistory history =
                ApplicationStatusHistory.builder()
                        .application(application)
                        .status(status)
                        .updatedBy(getCurrentUser())
                        .updatedAt(LocalDateTime.now())
                        .build();

        historyRepository.save(history);
    }

    private ApplicationStatusHistory buildStatusHistory(
            PlacementApplication application,
            ApplicationStatus status) {

        return ApplicationStatusHistory.builder()
                .application(application)
                .status(status)
                .updatedBy(getCurrentUser())
                .updatedAt(LocalDateTime.now())
                .build();

    }


    private void sendSelectionNotification(
            StudentProfile student,
            Company company
    ) {

        if (student == null ||
                student.getUser() == null ||
                student.getUser().getEmail() == null ||
                student.getUser().getEmail().isBlank()) {

            log.warn(
                    "Selection email skipped because student email is unavailable."
            );

            return;
        }

        String email = student.getUser().getEmail();

        String studentName =
                student.getUser().getFullName();

        String companyName =
                company.getCompanyName();

        String roleOffered =
                company.getRoleOffered() != null
                        ? company.getRoleOffered()
                        : "Not specified";

        if (studentName == null || studentName.isBlank()) {
            studentName = "Student";
        }

        try {

            emailService.sendSelectionEmail(
                    email,
                    studentName,
                    companyName,
                    roleOffered
            );

        } catch (Exception e) {

            log.error(
                    "Failed to send selection email to {} for company {}",
                    email,
                    companyName,
                    e
            );
        }
    }

    private void sendRejectionNotification(
            StudentProfile student,
            Company company
    ) {

        if (student == null ||
                student.getUser() == null ||
                student.getUser().getEmail() == null ||
                student.getUser().getEmail().isBlank()) {

            log.warn(
                    "Rejection email skipped because student email is unavailable."
            );

            return;
        }

        String email = student.getUser().getEmail();

        String studentName =
                student.getUser().getFullName();

        String companyName =
                company.getCompanyName();

        String roleOffered =
                company.getRoleOffered() != null
                        ? company.getRoleOffered()
                        : "Not specified";

        if (studentName == null || studentName.isBlank()) {
            studentName = "Student";
        }

        try {

            emailService.sendRejectionEmail(
                    email,
                    studentName,
                    companyName,
                    roleOffered
            );

        } catch (Exception e) {

            log.error(
                    "Failed to send rejection email to {} for company {}",
                    email,
                    companyName,
                    e
            );
        }
    }






    private Page<ApplicationResponse> getPaginatedResponse(List<PlacementApplication> list, Pageable pageable) {
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), list.size());
        List<PlacementApplication> subList = (start <= list.size()) ? list.subList(start, end) : Collections.emptyList();

        List<ApplicationResponse> content = subList.stream()
                .map(this::mapToApplicationResponse)
                .collect(Collectors.toList());

        return new PageImpl<>(content, pageable, list.size());
    }

    // ============================================================
    // APPLICATION DTO MAPPING
    // ============================================================

    private ApplicationResponse mapToApplicationResponse(PlacementApplication application) {
        if (application == null) {
            return null;
        }

        StudentProfile student = application.getStudent();
        Company company = application.getCompany();

        return ApplicationResponse.builder()
                .id(application.getId())
                .applicationDate(application.getApplicationDate())
                .status(application.getStatus())
                // .remarks(remarksMap.get(application.getId()))
                .studentId(student != null ? student.getId() : null)
                .fullName(student != null && student.getUser() != null ? student.getUser().getFullName() : null)
                .rollNumber(student != null ? student.getRollNumber() : null)
                .year(student != null ? student.getYear() : null)
                .graduationYear(student != null ? student.getGraduationYear() : null)
                .companyId(company != null ? company.getId() : null)
                .companyName(company != null ? company.getCompanyName() : null)
                .roleOffered(company != null ? company.getRoleOffered() : null)
                .packageOffered(company != null ? company.getMinimumPackage() : null)
                .driveDate(company != null ? company.getDriveDate() : null)
                .build();
    }

    /**
     * Retrieves all selected/placed students grouped into rich showcase profiles.
     * Includes all company selection offers, verified student certifications, yearly placement filter,
     * and technical skill tags while protecting private PII.
     *
     * @param year optional placement year filter
     * @param pageable pagination parameters
     * @return Page of PlacedStudentShowcaseResponse
     */
    @Transactional(readOnly = true)
    public Page<PlacedStudentShowcaseResponse> getPlacedStudentsShowcase(Integer year, Pageable pageable) {
        log.info("Retrieving placed students showcase with year filter: {}", year);

        List<PlacementApplication> allSelectedApps = placementApplicationRepository
                .findAll()
                .stream()
                .filter(app -> app.getStatus() == ApplicationStatus.SELECTED && app.getStudent() != null)
                .collect(Collectors.toList());

        Map<Long, List<PlacementApplication>> studentAppsMap = allSelectedApps.stream()
                .collect(Collectors.groupingBy(app -> app.getStudent().getId()));

        List<PlacedStudentShowcaseResponse> showcaseList = new ArrayList<>();

        for (Map.Entry<Long, List<PlacementApplication>> entry : studentAppsMap.entrySet()) {
            List<PlacementApplication> studentApps = entry.getValue();
            if (studentApps.isEmpty()) continue;

            PlacementApplication firstApp = studentApps.get(0);
            StudentProfile student = firstApp.getStudent();
            if (student == null) continue;

            Integer studentPlacementYear = studentApps.stream()
                    .map(app -> app.getApplicationDate() != null ? app.getApplicationDate().getYear() : LocalDate.now().getYear())
                    .max(Comparator.naturalOrder())
                    .orElse(LocalDate.now().getYear());

            if (year != null && !year.equals(studentPlacementYear)) {
                continue;
            }

            List<PlacedCompanyOfferResponse> companyOffers = new ArrayList<>();
            BigDecimal highestPackageLpa = BigDecimal.ZERO;

            for (PlacementApplication app : studentApps) {
                Company company = app.getCompany();
                BigDecimal packageLpa = BigDecimal.ZERO;

                if (company != null && company.getMaximumPackage() != null) {
                    packageLpa = company.getMaximumPackage().divide(BigDecimal.valueOf(100_000), 2, RoundingMode.HALF_UP);
                } else if (company != null && company.getMinimumPackage() != null) {
                    packageLpa = company.getMinimumPackage().divide(BigDecimal.valueOf(100_000), 2, RoundingMode.HALF_UP);
                }

                if (packageLpa.compareTo(highestPackageLpa) > 0) {
                    highestPackageLpa = packageLpa;
                }

                companyOffers.add(PlacedCompanyOfferResponse.builder()
                        .companyId(company != null ? company.getId() : null)
                        .companyName(company != null ? company.getCompanyName() : "Company")
                        .roleOffered(company != null ? company.getRoleOffered() : null)
                        .packageOfferedLpa(packageLpa)
                        .selectionDate(app.getApplicationDate())
                        .build());
            }

            List<Certificate> approvedCertificates = certificateRepository.findByStudentIdAndStatus(student.getId(), CertificateStatus.APPROVED);
            List<PlacedStudentCertificateResponse> certificateResponses = approvedCertificates.stream()
                    .map(cert -> PlacedStudentCertificateResponse.builder()
                            .id(cert.getId())
                            .certificateName(cert.getCertificateName())
                            .certificateType(cert.getCertificateType())
                            .provider(cert.getProvider())
                            .issueDate(cert.getIssueDate())
                            .skillsLearned(cert.getSkillsLearned() != null ?
                                    cert.getSkillsLearned().stream().map(Skill::getName).collect(Collectors.toSet()) : Collections.emptySet())
                            .build())
                    .collect(Collectors.toList());

            Set<String> skillNames = student.getSkills() != null ?
                    student.getSkills().stream().map(Skill::getName).collect(Collectors.toSet()) : Collections.emptySet();

            showcaseList.add(PlacedStudentShowcaseResponse.builder()
                    .studentId(student.getId())
                    .studentName(student.getUser() != null ? student.getUser().getFullName() : "Placed Student")
                    .rollNumber(student.getRollNumber())
                    .branchName(student.getBranch() != null ? student.getBranch().getName() : null)
                    .academicYear(student.getYear())
                    .placementYear(studentPlacementYear)
                    .highestPackageLpa(highestPackageLpa)
                    .totalOffersCount(companyOffers.size())
                    .placedCompanies(companyOffers)
                    .certifications(certificateResponses)
                    .skills(skillNames)
                    .linkedinLink(student.getLinkedinLink())
                    .githubLink(student.getGithubLink())
                    .build());
        }

        showcaseList.sort(Comparator.comparing(PlacedStudentShowcaseResponse::getHighestPackageLpa, Comparator.nullsLast(Comparator.reverseOrder())));

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), showcaseList.size());
        List<PlacedStudentShowcaseResponse> pageContent = (start <= showcaseList.size()) ? showcaseList.subList(start, end) : Collections.emptyList();

        return new PageImpl<>(pageContent, pageable, showcaseList.size());
    }

    /**
     * Returns distinct available placement years for frontend tab filtering.
     *
     * @return List of available placement years sorted descending
     */
    @Transactional(readOnly = true)
    public List<Integer> getAvailablePlacementYears() {
        Set<Integer> years = placementApplicationRepository.findAll()
                .stream()
                .filter(app -> app.getStatus() == ApplicationStatus.SELECTED && app.getApplicationDate() != null)
                .map(app -> app.getApplicationDate().getYear())
                .collect(Collectors.toSet());

        if (years.isEmpty()) {
            years.add(LocalDate.now().getYear());
        }

        List<Integer> yearList = new ArrayList<>(years);
        yearList.sort(Comparator.reverseOrder());
        return yearList;
    }
}