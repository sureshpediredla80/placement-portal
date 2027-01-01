import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import {
  WorkOutlineOutlined,
  AssignmentOutlined,
  EventOutlined,
  NotificationsNoneOutlined,
  ArrowForward,
  SchoolOutlined,
  DescriptionOutlined,
  CardMembershipOutlined,
} from "@mui/icons-material";
import axiosInstance from "../../../services/axiosInstance";
import { getEligibleCompanies } from "../../companies/api/companyApi";
import { getMyApplications } from "../../applications/api/applicationApi";
import { getUpcomingSessions } from "../../coordinators/api/coordinatorApi";
import { getNotifications } from "../../../services/notificationService";
import useNews from "../../news/hooks/useNews";
import StudentPageHeader from "../../students/components/StudentPageHeader";
import StudentMetricCard from "../../students/components/StudentMetricCard";
import { ROUTES } from "../../../constants/routes";

const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { dateStyle: "medium" }) : "Not scheduled";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [eligible, setEligible] = useState([]);
  const [applications, setApplications] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { news, loading: newsLoading } = useNews(0, 4);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [profileRes, companyRes, applicationRes, sessionRes, notificationRes] = await Promise.all([
          axiosInstance.get("/api/students/me"),
          getEligibleCompanies(0, 6),
          getMyApplications(0, 20),
          getUpcomingSessions(0, 4),
          getNotifications(0, 5),
        ]);
        if (!active) return;
        setProfile(profileRes.data);
        setEligible(companyRes.content || []);
        setApplications(applicationRes.content || []);
        setSessions(sessionRes.content || []);
        setNotifications(notificationRes.content || []);
      } catch (err) {
        if (active) setError(err.message || "Some dashboard information could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const completedFields = [
    profile?.githubLink,
    profile?.linkedinLink,
    profile?.resumeUrl,
    profile?.whatsappNumber,
    profile?.personalEmail,
    profile?.cgpa,
    profile?.branch?.name,
  ].filter(Boolean).length;
  const profileCompletion = Math.round((completedFields / 7) * 100);
  const selectedCount = applications.filter((item) => item.status === "SELECTED").length;
  const appliedCount = applications.length;

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="STUDENT WORKSPACE"
        title={`Welcome${profile?.user?.fullName ? `, ${profile.user.fullName.split(" ")[0]}` : ""}`}
        subtitle="Track opportunities, applications and campus placement readiness."
        action={
          <Button variant="contained" endIcon={<ArrowForward />} onClick={() => navigate(ROUTES.STUDENT_COMPANIES)}>
            Explore drives
          </Button>
        }
      />

      {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError("")}>{error}</Alert>}

      <Grid container spacing={2.5} className="anits-stagger" sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StudentMetricCard icon={<WorkOutlineOutlined />} label="ELIGIBLE DRIVES" value={eligible.length} helper="Based on current eligibility" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StudentMetricCard icon={<AssignmentOutlined />} label="APPLICATIONS" value={appliedCount} helper={`${selectedCount} selected`} color="success.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StudentMetricCard icon={<EventOutlined />} label="UPCOMING SESSIONS" value={sessions.length} helper="This placement calendar" color="secondary.main" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StudentMetricCard icon={<NotificationsNoneOutlined />} label="NOTIFICATIONS" value={notifications.filter((item) => !item.isRead).length} helper="Unread updates" color="info.main" />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} spacing={2}>
                <Box>
                  <Typography variant="h6">Placement readiness</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Profile and career profile completion
                  </Typography>
                </Box>
                <Typography variant="h5" color="primary.main">{profileCompletion}%</Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={profileCompletion}
                sx={{ mt: 2, height: 8, borderRadius: 99, bgcolor: "grey.100", "& .MuiLinearProgress-bar": { borderRadius: 99 } }}
              />
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mt: 2 }}>
                <Button size="small" startIcon={<DescriptionOutlined />} onClick={() => navigate(ROUTES.STUDENT_RESUME)}>Open resume studio</Button>
                <Button size="small" startIcon={<SchoolOutlined />} onClick={() => navigate(ROUTES.STUDENT_PROFILE)}>Complete profile</Button>
              </Stack>
            </CardContent>
          </Card>

          <Card className="anits-card">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Box>
                  <Typography variant="h6">Eligible opportunities</Typography>
                  <Typography variant="body2" color="text.secondary">Companies matching your current profile</Typography>
                </Box>
                <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate(ROUTES.STUDENT_COMPANIES)}>View all</Button>
              </Stack>
              {loading ? <LinearProgress sx={{ my: 3 }} /> : eligible.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: "center" }}>
                  No eligible opportunities are currently available.
                </Typography>
              ) : (
                <List disablePadding className="anits-stagger">
                  {eligible.slice(0, 5).map((company) => (
                    <ListItemButton
                      key={company.id}
                      onClick={() => navigate(`/student/companies/${company.id}`)}
                      sx={{ px: 1.25, py: 1.25, mb: 0.75, borderRadius: 2, border: "1px solid", borderColor: "divider" }}
                    >
                      <Avatar sx={{ mr: 1.5, bgcolor: "primary.main" }}>{company.companyName?.[0] || "C"}</Avatar>
                      <ListItemText
                        primary={company.companyName}
                        secondary={company.roleOffered}
                        primaryTypographyProps={{ fontWeight: 700 }}
                      />
                      <Chip
                        size="small"
                        label={company.packageOffered ? `${(company.packageOffered / 100000).toFixed(1)} LPA` : "Package N/A"}
                        color="success"
                        variant="outlined"
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Quick access</Typography>
              <Stack spacing={1}>
                {[
                  [<AssignmentOutlined />, "My applications", ROUTES.STUDENT_APPLICATIONS],
                  [<CardMembershipOutlined />, "Certificates", ROUTES.STUDENT_CERTIFICATES],
                  [<EventOutlined />, "Placement sessions", ROUTES.STUDENT_SESSIONS],
                  [<DescriptionOutlined />, "Resume studio", ROUTES.STUDENT_RESUME],
                ].map(([icon, label, route]) => (
                  <Button key={label} variant="outlined" startIcon={icon} onClick={() => navigate(route)} sx={{ justifyContent: "flex-start", bgcolor: "background.paper" }}>
                    {label}
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Latest announcements</Typography>
              {newsLoading ? <LinearProgress /> : news.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No announcements available.</Typography>
              ) : (
                <List disablePadding>
                  {news.slice(0, 4).map((item) => (
                    <ListItemButton key={item.id} onClick={() => navigate(ROUTES.STUDENT_NEWS)} sx={{ px: 0, alignItems: "flex-start" }}>
                      <ListItemText
                        primary={item.title}
                        secondary={item.category}
                        primaryTypographyProps={{ fontWeight: 700, noWrap: true }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {sessions.length > 0 && (
        <Card className="anits-card" sx={{ mt: 2.5 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 1.5 }}>Upcoming placement sessions</Typography>
            <Grid container spacing={1.5} className="anits-stagger">
              {sessions.slice(0, 4).map((session) => (
                <Grid size={{ xs: 12, sm: 6, lg: 3 }} key={session.id}>
                  <Box sx={{ p: 2, height: "100%", border: "1px solid", borderColor: "divider", borderRadius: 2.5 }}>
                    <Typography variant="subtitle2">{session.title}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
                      {formatDate(session.sessionDate)}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default StudentDashboard;
