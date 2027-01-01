import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AdminPageHeader from "../components/AdminPageHeader";
import { ROUTES } from "../../../constants/routes";

const AdminActivityPage = () => {
  const navigate = useNavigate();
  return (
    <Box className="anits-page">
      <AdminPageHeader
        eyebrow="SYSTEM ACTIVITY"
        title="Administrative and system visibility"
        subtitle="Existing rate-limit audit records are available. General administrative audit history is not currently persisted."
      />
      <Card className="anits-card">
        <CardContent>
          <Typography variant="h6">Available system activity</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, mb: 2 }}>
            Review blocked requests, client identifiers and endpoint activity through the existing rate-limit audit API.
          </Typography>
          <Button variant="contained" onClick={() => navigate(ROUTES.ADMIN_RATE_LIMIT_AUDIT)}>
            Open rate-limit audit
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default AdminActivityPage;
