import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Chip, LinearProgress, Stack, Typography } from "@mui/material";
import AppPagination from "../../../components/common/AppPagination";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  getCommunityReports,
  resolveCommunityReport,
  restoreCommunityPost,
  restoreCommunityComment,
  restoreCommunityAchievement,
} from "../api/adminApi";

const AdminModerationPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCommunityReports(page, size);
      setReports(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to load moderation reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(load, 0);
    return () => window.clearTimeout(timeoutId);
  }, [page]);

  const resolve = async (reportId, hideTarget) => {
    await resolveCommunityReport(reportId, hideTarget);
    await load();
  };

  const restore = async (report) => {
    if (report.targetType === "POST") await restoreCommunityPost(report.targetId);
    if (report.targetType === "COMMENT") await restoreCommunityComment(report.targetId);
    if (report.targetType === "ACHIEVEMENT") await restoreCommunityAchievement(report.targetId);
    await load();
  };

  return (
    <Box className="anits-page">
      <AdminPageHeader
        eyebrow="COMMUNITY SAFETY"
        title="Content moderation"
        subtitle="Review reported posts, comments and achievements using existing moderation APIs."
        chips={[{ label: `${totalElements} open reports` }]}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? <LinearProgress /> : reports.length === 0 ? (
        <Card className="anits-card"><CardContent><Typography color="text.secondary">No open community reports.</Typography></CardContent></Card>
      ) : (
        <Stack spacing={1.5}>
          {reports.map((report) => (
            <Card className="anits-card" key={report.id}>
              <CardContent>
                <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1.5}>
                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                      <Chip size="small" label={report.targetType} color="primary" variant="outlined" />
                      <Chip size="small" label={report.status} />
                    </Stack>
                    <Typography variant="h6">{report.reason}</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {report.details || "No additional report details provided."}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                      Reporter: {report.reporterName || "Authorized student"} • Target ID: {report.targetId} • {report.createdAt ? new Date(report.createdAt).toLocaleString() : ""}
                    </Typography>
                  </Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignSelf: "flex-start" }}>
                    <Button variant="outlined" color="error" onClick={() => resolve(report.id, true)}>Hide and resolve</Button>
                    <Button variant="outlined" onClick={() => restore(report)}>Restore</Button>
                    <Button variant="contained" onClick={() => resolve(report.id, false)}>Dismiss</Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
      <AppPagination page={page + 1} totalPages={totalPages} totalElements={totalElements} size={size} onPageChange={(newPage) => setPage(newPage - 1)} />
    </Box>
  );
};

export default AdminModerationPage;
