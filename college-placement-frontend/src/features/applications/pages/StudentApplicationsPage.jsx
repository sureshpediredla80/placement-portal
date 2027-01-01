import { useEffect, useState } from "react";
import { Alert, Box, Grid, LinearProgress, Stack, ToggleButton, ToggleButtonGroup } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { getMyApplications } from "../api/applicationApi";
import ApplicationCard from "../components/ApplicationCard";
import AppSearch from "../../../components/common/AppSearch";
import AppPagination from "../../../components/common/AppPagination";
import AppEmptyState from "../../../components/common/AppEmptyState";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentApplicationsPage = () => {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(12);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    const fetchApplications = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getMyApplications(page, size);
        if (active) {
          setApplications(response.content || []);
          setTotalPages(response.totalPages || 0);
          setTotalElements(response.totalElements || 0);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Failed to load applications.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchApplications();
    return () => { active = false; };
  }, [page, size]);

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = filter === "all" || app.status === filter;
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || `${app.companyName} ${app.roleOffered}`.toLowerCase().includes(needle);
    return matchesStatus && matchesSearch;
  });

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="APPLICATION TRACKER"
        title="My applications"
        subtitle="Monitor company applications and placement outcomes."
        chips={[{ label: `${totalElements} total applications` }]}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <ToggleButtonGroup exclusive value={filter} onChange={(event, value) => value && setFilter(value)}>
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="APPLIED">Applied</ToggleButton>
          <ToggleButton value="SELECTED">Selected</ToggleButton>
          <ToggleButton value="REJECTED">Rejected</ToggleButton>
        </ToggleButtonGroup>
        <AppSearch value={search} onChange={setSearch} placeholder="Search company or role" sx={{ width: { xs: "100%", md: 300 } }} />
      </Stack>

      {loading ? (
        <LinearProgress sx={{ mb: 2, borderRadius: 99 }} />
      ) : filteredApplications.length === 0 ? (
        <AppEmptyState icon={<SearchIcon sx={{ fontSize: 56 }} />} message="No applications match this view." />
      ) : (
        <Grid container spacing={2}>
          {filteredApplications.map((application) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={application.id}>
              <ApplicationCard application={application} />
            </Grid>
          ))}
        </Grid>
      )}
      <AppPagination
        page={page + 1}
        totalPages={totalPages}
        totalElements={totalElements}
        size={size}
        onPageChange={(newPage) => setPage(newPage - 1)}
        onSizeChange={(newSize) => { setSize(newSize); setPage(0); }}
      />
    </Box>
  );
};

export default StudentApplicationsPage;
