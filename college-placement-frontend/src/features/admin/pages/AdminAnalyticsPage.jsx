import { useEffect, useState } from "react";
import { Alert, Box, Card, CardContent, Grid, LinearProgress, Typography } from "@mui/material";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from "recharts";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminMetricCard from "../components/AdminMetricCard";
import { getAdminDashboard } from "../../dashboard/api/dashboardApi";
import { getAllCompanies, getApplicationStatusCounts } from "../../coordinators/api/coordinatorApi";

const COLORS = ["#087B6D", "#2E7D5B", "#C84C4C", "#D7952E"];

const AdminAnalyticsPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [applicationCounts, setApplicationCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [adminData, companyData, statusCounts] = await Promise.all([
          getAdminDashboard(),
          getAllCompanies(0, 100),
          getApplicationStatusCounts(),
        ]);
        const statuses = ["APPLIED", "SELECTED", "REJECTED"];
        if (!active) return;
        setDashboard(adminData);
        setCompanies(companyData.content || []);
        const countsByStatus = new Map(statusCounts.map(({ status, count }) => [status, count]));
        setApplicationCounts(statuses.map((status) => ({
          name: status,
          value: countsByStatus.get(status) || 0,
        })));
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Unable to load placement analytics.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, []);

  return (
    <Box className="anits-page">
      <AdminPageHeader
        eyebrow="PLACEMENT ANALYTICS"
        title="Institutional placement reports"
        subtitle="Use actual account, company and application data already available in ANITS."
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? <LinearProgress /> : (
        <>
          <Grid container spacing={2.5} className="anits-stagger" sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AdminMetricCard label="STUDENTS" value={dashboard?.totalStudents ?? 0} helper="Registered student accounts" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AdminMetricCard label="PLACEMENT COORDINATORS" value={dashboard?.totalCoordinators ?? 0} helper="Placement coordinators" color="success.main" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AdminMetricCard label="COMPANIES" value={companies.length} helper="Loaded company records" color="secondary.main" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <AdminMetricCard label="APPLICATION RECORDS" value={applicationCounts.reduce((sum, item) => sum + item.value, 0)} helper="Known status records" color="info.main" />
            </Grid>
          </Grid>
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 8 }}>
              <Card className="anits-card">
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>Application status distribution</Typography>
                  {applicationCounts.every((item) => item.value === 0) ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
                      No application records are currently available.
                    </Typography>
                  ) : (
                    <Box sx={{ width: "100%", height: 320 }}>
                      <ResponsiveContainer>
                        <BarChart data={applicationCounts}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} />
                          <XAxis dataKey="name" />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Bar dataKey="value" fill="#087B6D" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
            <Grid size={{ xs: 12, lg: 4 }}>
              <Card className="anits-card">
                <CardContent>
                  <Typography variant="h6" sx={{ mb: 2 }}>Status overview</Typography>
                  {applicationCounts.every((item) => item.value === 0) ? (
                    <Typography variant="body2" color="text.secondary">No status data available.</Typography>
                  ) : (
                    <Box sx={{ width: "100%", height: 320 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={applicationCounts} dataKey="value" nameKey="name" innerRadius={58} outerRadius={95}>
                            {applicationCounts.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default AdminAnalyticsPage;
