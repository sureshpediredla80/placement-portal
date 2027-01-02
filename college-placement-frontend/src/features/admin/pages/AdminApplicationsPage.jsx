import AdminPageHeader from "../components/AdminPageHeader";
import ApplicationsReviewPage from "../../applications/components/ApplicationsReviewPage";

const AdminApplicationsPage = () => (
  <ApplicationsReviewPage
    header={
      <AdminPageHeader
        eyebrow="PLACEMENT OPERATIONS"
        title="Applications oversight"
        subtitle="Review applications across all branches by academic or graduation-year cohort."
      />
    }
  />
);

export default AdminApplicationsPage;
