import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { School, People, AdminPanelSettings, AccountTree, Business, Assignment, CardMembership } from "@mui/icons-material";
import AdminPageHeader from "../../admin/components/AdminPageHeader";
import AdminMetricCard from "../../admin/components/AdminMetricCard";
import { getAdminDashboard } from "../api/dashboardApi";
import { useAuthContext } from "../../../hooks/useAuthContext";
import { ROUTES } from "../../../constants/routes";

const AdminDashboard = () => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getAdminDashboard();
        if (active) setDashboard(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Unable to load administration overview.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const quickActions = [
    [<School />, "Manage students", ROUTES.ADMIN_STUDENTS],
    [<People />, "Manage placement coordinators", ROUTES.ADMIN_COORDINATORS],
    [<AccountTree />, "Manage branches", ROUTES.ADMIN_BRANCHES],
    [<Business />, "Manage company drives", ROUTES.ADMIN_COMPANIES],
    [<Assignment />, "View applications", ROUTES.ADMIN_APPLICATIONS],
    [<CardMembership />, "Review certificates", ROUTES.ADMIN_CERTIFICATES],
  ];

  return (
    <Box className="anits-page">
      <AdminPageHeader
        eyebrow="ADMINISTRATION"
        title={`Welcome${user?.name || user?.username ? `, ${user.name || user.username}` : ""}`}
        subtitle="Central institutional overview and administrative operations."
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <LinearProgress sx={{ mb: 3 }} />
      ) : (
        <>
          <Grid container spacing={2.5} className="anits-stagger" sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <AdminMetricCard icon={<People />} label="REGISTERED USERS" value={dashboard?.totalUsers ?? 0} helper="All system roles" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <AdminMetricCard icon={<School />} label="STUDENTS" value={dashboard?.totalStudents ?? 0} helper="Student accounts" color="success.main" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <AdminMetricCard icon={<People />} label="PLACEMENT COORDINATORS" value={dashboard?.totalCoordinators ?? 0} helper="Placement coordinators" color="secondary.main" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <AdminMetricCard icon={<AdminPanelSettings />} label="ADMINISTRATORS" value={dashboard?.totalAdmins ?? 0} helper="Admin accounts" color="info.main" />
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card className="anits-card">
                <CardContent>
                  <Typography variant="h6">Institutional operations</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                    Current account distribution is available from the existing administrator dashboard API.
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {[
                      ["Students", dashboard?.totalStudents ?? 0],
                      ["Placement Coordinators", dashboard?.totalCoordinators ?? 0],
                      ["Administrators", dashboard?.totalAdmins ?? 0],
                    ].map(([label, value]) => (
                      <Card key={label} variant="outlined" sx={{ minWidth: { xs: "100%", sm: 180 }, flex: 1, borderRadius: 2.5 }}>
                        <CardContent>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>{label.toUpperCase()}</Typography>
                          <Typography variant="h5" sx={{ mt: 0.75 }}>{value}</Typography>
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Card className="anits-card">
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1.5 }}>Quick actions</Typography>
                  <Stack spacing={1} className="anits-stagger">
                    {quickActions.map(([icon, label, route]) => (
                      <Button
                        key={label}
                        variant="outlined"
                        startIcon={icon}
                        onClick={() => navigate(route)}
                        sx={{ justifyContent: "flex-start" }}
                      >
                        {label}
                      </Button>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default AdminDashboard;
