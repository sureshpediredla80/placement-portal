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
import {
  SchoolOutlined,
  AssignmentOutlined,
  BusinessOutlined,
  EventOutlined,
  CardMembershipOutlined,
  CampaignOutlined,
  ArrowForward,
  GroupsOutlined,
  AddCircleOutlineOutlined,
} from "@mui/icons-material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { getCoordinatorDashboard } from "../api/dashboardApi";
import { getUpcomingSessions } from "../../coordinators/api/coordinatorApi";
import useNews from "../../news/hooks/useNews";
import CoordinatorPageHeader from "../../coordinators/components/CoordinatorPageHeader";
import CoordinatorMetricCard from "../../coordinators/components/CoordinatorMetricCard";
import { ROUTES } from "../../../constants/routes";

const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { news, loading: newsLoading } = useNews(0, 4);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [dashboardData, sessionData] = await Promise.all([
          getCoordinatorDashboard(),
          getUpcomingSessions(0, 4),
        ]);
        if (active) {
          setDashboard(dashboardData);
          setSessions(sessionData.content || []);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Unable to load the placement coordinator dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  const studentStats = dashboard?.studentStatistics || {};
  const applicationStats = dashboard?.applicationStatistics || {};
  const companyStats = dashboard?.companyStatistics || {};
  const sessionStats = dashboard?.sessionStatistics || {};
  const topicStats = dashboard?.topicStatistics || {};
  const chartData = [
    { name: "Applied", value: applicationStats.appliedApplications || 0 },
    { name: "Selected", value: applicationStats.selectedApplications || 0 },
    { name: "Rejected", value: applicationStats.rejectedApplications || 0 },
  ];
  const placed = studentStats.selectedStudents || 0;
  const total = studentStats.totalStudents || 0;
  const placementProgress = total > 0 ? Math.round((placed / total) * 100) : 0;

  return (
    <Box className="anits-page">
      <CoordinatorPageHeader
        eyebrow="PLACEMENT OPERATIONS"
        title="Placement Coordinator workspace"
        subtitle={`Branch: ${dashboard?.branchName || "Loading branch information"}`}
        action={
          <Button variant="contained" startIcon={<AddCircleOutlineOutlined />} onClick={() => navigate(ROUTES.COORDINATOR_COMPANIES)}>
            Create placement drive
          </Button>
        }
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? <LinearProgress sx={{ mb: 3 }} /> : (
        <>
          <Grid container spacing={2.5} className="anits-stagger" sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <CoordinatorMetricCard icon={<SchoolOutlined />} label="REGISTERED STUDENTS" value={total} helper={`${studentStats.eligibleStudents || 0} currently eligible`} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <CoordinatorMetricCard icon={<GroupsOutlined />} label="PLACED STUDENTS" value={placed} helper={`${Math.max(total - placed, 0)} not yet placed`} color="success.main" progress={placementProgress} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <CoordinatorMetricCard icon={<BusinessOutlined />} label="ACTIVE DRIVES" value={companyStats.activeDrives || 0} helper={`${companyStats.upcomingDrives || 0} upcoming`} color="secondary.main" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
              <CoordinatorMetricCard icon={<AssignmentOutlined />} label="APPLICATIONS" value={applicationStats.totalApplications || 0} helper={`${applicationStats.selectedApplications || 0} selected`} color="info.main" />
            </Grid>
          </Grid>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card className="anits-card" sx={{ mb: 2.5 }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                    <Box>
                      <Typography variant="h6">Application status distribution</Typography>
                      <Typography variant="body2" color="text.secondary">Existing application lifecycle statuses</Typography>
                    </Box>
                  </Stack>
                  {applicationStats.totalApplications > 0 ? (
                    <Box sx={{ width: "100%", height: 280 }}>
                      <ResponsiveContainer>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#087B6D" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
                      No application data is currently available.
                    </Typography>
                  )}
                </CardContent>
              </Card>

              <Card className="anits-card">
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Box>
                      <Typography variant="h6">Upcoming activities</Typography>
                      <Typography variant="body2" color="text.secondary">Placement sessions and institutional operations</Typography>
                    </Box>
                    <Button size="small" endIcon={<ArrowForward />} onClick={() => navigate(ROUTES.COORDINATOR_SESSIONS)}>View sessions</Button>
                  </Stack>
                  {sessions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>No upcoming sessions are scheduled.</Typography>
                  ) : (
                    <Box className="anits-stagger">
                      {sessions.map((session) => (
                        <Box key={session.id} sx={{ p: 1.5, mb: 1, border: "1px solid", borderColor: "divider", borderRadius: 2.5 }}>
                          <Typography variant="subtitle2">{session.title}</Typography>
                          <Typography variant="caption" color="text.secondary">
                            {session.sessionDate ? new Date(session.sessionDate).toLocaleString() : "Date not available"} • {session.speakerName || "Speaker not specified"}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, lg: 4 }}>
              <Card className="anits-card" sx={{ mb: 2.5 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1.5 }}>Quick actions</Typography>
                  <Stack spacing={1} className="anits-stagger">
                    {[
                      [<BusinessOutlined />, "Manage companies", ROUTES.COORDINATOR_COMPANIES],
                      [<SchoolOutlined />, "View students", ROUTES.COORDINATOR_STUDENTS],
                      [<AssignmentOutlined />, "Review applications", ROUTES.COORDINATOR_APPLICATIONS],
                      [<CardMembershipOutlined />, "Review certificates", ROUTES.COORDINATOR_CERTIFICATES],
                      [<EventOutlined />, "Schedule session", ROUTES.COORDINATOR_SESSIONS],
                      [<CampaignOutlined />, "Publish announcement", ROUTES.COORDINATOR_NEWS],
                    ].map(([icon, label, route]) => (
                      <Button key={label} variant="outlined" startIcon={icon} onClick={() => navigate(route)} sx={{ justifyContent: "flex-start" }}>{label}</Button>
                    ))}
                  </Stack>
                </CardContent>
              </Card>

              <Card className="anits-card" sx={{ mb: 2.5 }}>
                <CardContent>
                  <Typography variant="h6">Coverage summary</Typography>
                  <Stack spacing={1.25} sx={{ mt: 1.5 }}>
                    <Typography variant="body2"><strong>{companyStats.totalCompanies || 0}</strong> total companies</Typography>
                    <Typography variant="body2"><strong>{sessionStats.upcomingSessions || 0}</strong> upcoming sessions</Typography>
                    <Typography variant="body2"><strong>{topicStats.totalTopics || 0}</strong> learning resources</Typography>
                    <Typography variant="body2"><strong>{topicStats.branchTopics || 0}</strong> branch learning resources</Typography>
                  </Stack>
                </CardContent>
              </Card>

              <Card className="anits-card">
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 1.5 }}>Recent announcements</Typography>
                  {newsLoading ? <LinearProgress /> : news.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">No announcements available.</Typography>
                  ) : news.slice(0, 4).map((item) => (
                    <Button
                      key={item.id}
                      fullWidth
                      size="small"
                      onClick={() => navigate(ROUTES.COORDINATOR_NEWS)}
                      sx={{ justifyContent: "flex-start", px: 0, textAlign: "left" }}
                    >
                      {item.title}
                    </Button>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default CoordinatorDashboard;
