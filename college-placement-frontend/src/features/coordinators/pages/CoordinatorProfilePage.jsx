import { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import PersonOutlineIcon from "@mui/icons-material/PersonOutlineOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import CoordinatorPageHeader from "../components/CoordinatorPageHeader";
import { getMyCoordinatorProfile } from "../api/coordinatorApi";

const Detail = ({ label, value }) => (
  <Box sx={{ py: 1 }}>
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: "0.04em" }}>{label}</Typography>
    <Typography variant="body2" sx={{ mt: 0.35, fontWeight: 650 }}>{value || "Not provided"}</Typography>
  </Box>
);

const CoordinatorProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        setProfile(await getMyCoordinatorProfile());
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Unable to load the placement coordinator profile.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  if (loading) return <LinearProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <Box className="anits-page">
      <CoordinatorPageHeader
        eyebrow="PLACEMENT COORDINATOR ACCOUNT"
        title="My profile"
        subtitle="Placement operations and departmental information."
      />
      <Card className="anits-card" sx={{ mb: 2.5, overflow: "hidden" }}>
        <Box sx={{ height: 140, background: "linear-gradient(135deg, #07584F 0%, #087B6D 70%, #DDEFE9 70%)" }} />
        <CardContent sx={{ px: { xs: 2.5, sm: 3.5 } }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: -7 }}>
            <Avatar sx={{ width: 112, height: 112, border: "5px solid white", bgcolor: "primary.main", fontSize: 38, fontWeight: 800 }}>
              {profile?.user?.fullName?.[0]?.toUpperCase() || "C"}
            </Avatar>
            <Box sx={{ pt: { xs: 0, sm: 6 } }}>
              <Typography variant="h4">{profile?.user?.fullName || "Placement Coordinator"}</Typography>
              <Typography variant="subtitle1" color="text.secondary">{profile?.department || "Placement Coordination"}</Typography>
              <Chip size="small" label="Placement Coordinator" color="primary" sx={{ mt: 1.25 }} />
            </Box>
          </Stack>
        </CardContent>
      </Card>
      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card className="anits-card">
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <PersonOutlineIcon color="primary" />
                <Typography variant="h6">Account information</Typography>
              </Stack>
              <Detail label="FULL NAME" value={profile?.user?.fullName} />
              <Detail label="EMAIL" value={profile?.user?.email} />
              <Detail
                label="ROLE"
                value={profile?.user?.role === "ROLE_COORDINATOR"
                  ? "Placement Coordinator"
                  : profile?.user?.role?.replace("ROLE_", "")}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card className="anits-card">
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <SchoolOutlinedIcon color="primary" />
                <Typography variant="h6">Department information</Typography>
              </Stack>
              <Detail label="DEPARTMENT" value={profile?.department} />
              <Detail label="DESIGNATION" value={profile?.designation} />
              <Detail label="EMPLOYEE ID" value={profile?.employeeId} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CoordinatorProfilePage;
