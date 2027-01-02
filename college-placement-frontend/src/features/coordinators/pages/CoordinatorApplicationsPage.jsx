import CoordinatorPageHeader from "../components/CoordinatorPageHeader";
import ApplicationsReviewPage from "../../applications/components/ApplicationsReviewPage";

const CoordinatorApplicationsPage = () => (
  <ApplicationsReviewPage
    header={
      <CoordinatorPageHeader
        eyebrow="APPLICATION OPERATIONS"
        title="Placement applications"
        subtitle="Review applications across all branches by academic or graduation-year cohort."
      />
    }
  />
);

export default CoordinatorApplicationsPage;
