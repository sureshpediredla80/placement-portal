import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { LayoutGroup } from "framer-motion";
import { ROUTES } from "../constants/routes";
import { ROLES } from "../constants/roles";
import AppLoader from "../components/common/AppLoader";
import LoginPage from "../features/auth/pages/LoginPage";

// Layouts
import AuthLayout from "../layouts/AuthLayout";
import MainLayout from "../layouts/MainLayout";
import ProtectedRoute from "../layouts/ProtectedRoute";
import StudentApplicationsPage from "../features/applications/pages/StudentApplicationsPage.jsx";
import PlacedStudentProfilePage from "../features/dashboard/pages/PlacedStudentProfilePage.jsx";


// ─── Lazy Imports ─────────────────────────────────────────────────────────

// Auth
//const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const LandingPage = lazy(() => import("../pages/LandingPage"));
const ForgotPasswordPage = lazy(() => import("../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../features/auth/pages/ResetPasswordPage"));
// Admin
const AdminDashboard = lazy(() => import("../features/dashboard/pages/AdminDashboard"));
const CoordinatorDashboard = lazy(() => import("../features/dashboard/pages/CoordinatorDashboard"));
const StudentDashboard = lazy(() => import("../features/dashboard/pages/StudentDashboard"));
const StudentProfilePage = lazy(() => import("../features/students/pages/StudentProfilePage"));
const StudentDetailsPage = lazy(() => import("../features/students/pages/StudentDetailsPage"));
const StudentCompaniesPage = lazy(() => import("../features/companies/pages/StudentCompaniesPage"));
const StudentCompanyDetailsPage = lazy(() => import("../features/companies/pages/StudentCompanyDetailsPage"));
const StudentCertificatesPage = lazy(() => import("../features/certificates/pages/StudentCertificatesPage"));
const StudentSessionsPage = lazy(() => import("../features/sessions/pages/StudentSessionsPage"));


const CoordinatorProfilePage = lazy(() => import("../features/coordinators/pages/CoordinatorProfilePage"));
const CoordinatorStudentsPage = lazy(() => import("../features/coordinators/pages/CoordinatorStudentsPage"));
const CoordinatorCompaniesPage = lazy(() => import("../features/coordinators/pages/CoordinatorCompaniesPage"));
const CoordinatorCompanyDetailsPage = lazy(() => import("../features/coordinators/pages/CoordinatoreCompanyDetails.jsx"));
const CoordinatorApplicationsPage = lazy(() => import("../features/coordinators/pages/CoordinatorApplicationsPage"));
const CoordinatorCompanyApplicationsPage  = lazy(() => import("../features/coordinators/pages/CoordinatorCompanyApplicationsPage"));
const CoordinatorCertificatesPage  = lazy(() => import("../features/coordinators/pages/CoordinatorCertificatesPage"));
const CoordinatorSessionsPage = lazy(() => import("../features/coordinators/pages/CoordinatorSessionsPage"));
const CoordinatorTopicsPage = lazy(() => import("../features/topics/pages/CoordinatorTopicsPage"));
const StudentTopicsPage = lazy(() => import("../features/topics/pages/StudentTopicsPage"));
const LearningDetailsPage = lazy(() => import("../features/topics/pages/LearningDetailsPage"));
const CoordinatorNewsPage = lazy(() => import("../features/news/pages/CoordinatorNewsPage"));
const StudentNewsPages = lazy(() => import("../features/news/pages/StudentNewsPages.jsx"));
const ResumeBuilderPage = lazy(() => import("../features/resume/page/ResumeBuilderPage"));
//admin
const AdminCompaniesPage = lazy(() => import("../features/admin/pages/AdminCompaniesPage"));
const AdminCompanyDetailsPage = lazy(() => import("../features/admin/pages/AdminCompanyDetailsPage"));
const AdminCompanyApplicationsPage  = lazy(() => import("../features/admin/pages/AdminCompanyApplicationsPage"));
const AdminApplicationsPage = lazy(() => import("../features/admin/pages/AdminApplicationsPage"));
const AdminCertificatesPage  = lazy(() => import("../features/admin/pages/AdminCertificatesPage"));
const AdminSessionsPage = lazy(() => import("../features/admin/pages/AdminSessionsPage"));
const AdminTopicsPage = lazy(() => import("../features/admin/pages/AdminTopicsPage"));
const AdminNewsPage = lazy(() => import("../features/admin/pages/AdminNewsPage"));
const AdminStudentsPage = lazy(() => import("../features/admin/pages/AdminStudentsPage"));
const AdminCoordinatorsPage = lazy(() => import("../features/admin/pages/AdminCoordinatorsPage"));
const AdminUsersPage = lazy(() => import("../features/admin/pages/AdminUsersPage"));
const AdminBranchesPage = lazy(() => import("../features/admin/pages/AdminBranchesPage"));
const AdminRateLimitAuditPage = lazy(() =>
    import("../features/admin/pages/AdminRateLimitAuditPage")
);
const NotificationPage = lazy(() =>
    import("../features/notifications/pages/NotificationPage")
);
const AdminAnalyticsPage = lazy(() => import("../features/admin/pages/AdminAnalyticsPage"));
const AdminModerationPage = lazy(() => import("../features/admin/pages/AdminModerationPage"));
const AdminActivityPage = lazy(() => import("../features/admin/pages/AdminActivityPage"));
const AdminSettingsPage = lazy(() => import("../features/admin/pages/AdminSettingsPage"));
const CoordinatorCommunityPage = lazy(() =>
    import("../features/community/pages/CoordinatorCommunityPage")
);
const CommunityFeedPage = lazy(() =>
    import("../features/community/pages/CommunityFeedPage")
);
const AchievementsPage = lazy(() =>
    import("../features/community/pages/AchievementsPage")
);
const StudentNetworkPage = lazy(() =>
    import("../features/community/pages/StudentNetworkPage")
);
const PublicStudentProfilePage = lazy(() =>
    import("../features/community/pages/PublicStudentProfilePage")
);



const ComingSoon = ({ title }) => (
    <div style={{ padding: 32, textAlign: "center" }}>
      <h2>{title} — Coming Soon</h2>
    </div>
);

// ─── Routes ───────────────────────────────────────────────────────────────
const AppRoutes = () => (
    <Suspense fallback={<AppLoader />}>
      <LayoutGroup id="campus-connect">
      <Routes>
        {/* Default redirect */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />}/>
        </Route>

        {/* ── Admin Routes ── */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboard />} />
            <Route path={ROUTES.ADMIN_USERS} element={<AdminUsersPage/>} />
            <Route path={ROUTES.ADMIN_STUDENTS} element={<AdminStudentsPage />}>
              <Route path=":studentId" element={<StudentDetailsPage />} />
            </Route>
            <Route path={ROUTES.ADMIN_COORDINATORS} element={<AdminCoordinatorsPage/>} />
            <Route path={ROUTES.ADMIN_COMPANIES} element={<AdminCompaniesPage/>} />
            <Route path={ROUTES. ADMIN_COMPANY_DETAILS} element={<AdminCompanyDetailsPage />}/>
            <Route path={ROUTES.ADMIN_COMPANY_APPLICATIONS} element={<AdminCompanyApplicationsPage />}/>
            <Route path={ROUTES.ADMIN_APPLICATIONS} element={<AdminApplicationsPage/>} />
            <Route path={ROUTES.ADMIN_CERTIFICATES} element={<AdminCertificatesPage/>} />
            <Route path={ROUTES.ADMIN_TOPICS} element={<AdminTopicsPage/>} />
            <Route path={ROUTES.ADMIN_TOPIC_DETAILS} element={<LearningDetailsPage canManage listPath={ROUTES.ADMIN_TOPICS} sectionLabel="LEARNING OVERSIGHT" />} />
            <Route path={ROUTES.ADMIN_SESSIONS} element={<AdminSessionsPage/>} />
            <Route path={ROUTES.ADMIN_NEWS} element={<AdminNewsPage />} />
            <Route path={ROUTES.ADMIN_BRANCHES} element={<AdminBranchesPage />} />
            <Route path={ROUTES.ADMIN_SKILLS} element={<ComingSoon title="Skills" />} />
            <Route
                path={ROUTES.ADMIN_NOTIFICATIONS}
                element={<NotificationPage />}
            />
            <Route
                path={ROUTES.ADMIN_RATE_LIMIT_AUDIT}
                element={<AdminRateLimitAuditPage />}
            />
            <Route path={ROUTES.ADMIN_ANALYTICS} element={<AdminAnalyticsPage />} />
            <Route path={ROUTES.ADMIN_MODERATION} element={<AdminModerationPage />} />
            <Route path={ROUTES.ADMIN_ACTIVITY} element={<AdminActivityPage />} />
            <Route path={ROUTES.ADMIN_SETTINGS} element={<AdminSettingsPage />} />
          </Route>
        </Route>

        {/* ── Coordinator Routes ── */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.COORDINATOR]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.COORDINATOR_DASHBOARD} element={<CoordinatorDashboard />} />
            <Route path={ROUTES.COORDINATOR_COMPANIES} element={<CoordinatorCompaniesPage />} />
            <Route path={ROUTES.COORDINATOR_CERTIFICATES} element={<CoordinatorCertificatesPage/>} />
            <Route path={ROUTES.COORDINATOR_SESSIONS} element={<CoordinatorSessionsPage />} />
            <Route path={ROUTES.COORDINATOR_NEWS} element={< CoordinatorNewsPage/>} />
            <Route
                path={ROUTES.COORDINATOR_NOTIFICATIONS}
                element={<NotificationPage />}
            />
            <Route path={ROUTES.COORDINATOR_PROFILE} element={<CoordinatorProfilePage />}/>
            <Route path={ROUTES.COORDINATOR_STUDENTS} element={<CoordinatorStudentsPage />}>
              <Route path=":studentId" element={<StudentDetailsPage />} />
            </Route>
            <Route path={ROUTES. COORDINATOR_COMPANY_DETAILS} element={<CoordinatorCompanyDetailsPage />}/>
            <Route path={ROUTES.COORDINATOR_APPLICATIONS} element={<CoordinatorApplicationsPage />}/>
            <Route path={ROUTES.COORDINATOR_COMPANY_APPLICATIONS} element={<CoordinatorCompanyApplicationsPage />}/>
            <Route path={ROUTES.COORDINATOR_TOPICS} element={<CoordinatorTopicsPage />} />
            <Route path={ROUTES.COORDINATOR_TOPIC_DETAILS} element={<LearningDetailsPage canManage listPath={ROUTES.COORDINATOR_TOPICS} sectionLabel="LEARNING PROGRAMS" />} />
            <Route path={ROUTES.COORDINATOR_COMMUNITY} element={<CoordinatorCommunityPage />} />
          </Route>
        </Route>

        {/* ── Student Routes ── */}
        <Route element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]} />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.STUDENT_DASHBOARD} element={<StudentDashboard />} />
            <Route path={ROUTES.STUDENT_PROFILE} element={<StudentProfilePage />}/>
            <Route path={ROUTES.STUDENT_COMPANIES} element={<StudentCompaniesPage />}/>
            <Route path={ROUTES.STUDENT_APPLICATIONS} element={<StudentApplicationsPage />}/>
            <Route path={ROUTES.STUDENT_CERTIFICATES} element={<StudentCertificatesPage />}/>
            <Route path={ROUTES.STUDENT_SESSIONS} element={< StudentSessionsPage/>} />
            <Route path={ROUTES.STUDENT_NEWS} element={<StudentNewsPages />} />
            <Route
                path={ROUTES.STUDENT_NOTIFICATIONS}
                element={<NotificationPage />}
            />
            <Route path={ROUTES.STUDENT_PLACED_PROFILE} element={<PlacedStudentProfilePage />} />
            <Route path={ROUTES.STUDENT_COMPANY_DETAILS} element={<StudentCompanyDetailsPage />}/>
            <Route path={ROUTES.STUDENT_TOPICS} element={<StudentTopicsPage />} />
            <Route path={ROUTES.STUDENT_TOPIC_DETAILS} element={<LearningDetailsPage listPath={ROUTES.STUDENT_TOPICS} sectionLabel="CAREER LEARNING" />} />
            <Route path={ROUTES.STUDENT_RESUME} element={<ResumeBuilderPage/>} />
            <Route path={ROUTES.STUDENT_COMMUNITY} element={<CommunityFeedPage />} />
            <Route path={ROUTES.STUDENT_ACHIEVEMENTS} element={<AchievementsPage />} />
            <Route path={ROUTES.STUDENT_NETWORK} element={<StudentNetworkPage />} />
            <Route path={ROUTES.STUDENT_PUBLIC_PROFILE} element={<PublicStudentProfilePage />} />
          </Route>
        </Route>

        {/* 404 fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </LayoutGroup>
    </Suspense>
);

export default AppRoutes;