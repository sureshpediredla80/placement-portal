import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Grid,
  LinearProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import AppSnackbar from "../../../components/common/AppSnackbar";
import AppEmptyState from "../../../components/common/AppEmptyState";
import AppPagination from "../../../components/common/AppPagination";
import {
  getSessionById,
  getSessions,
  getUpcomingSessions,
  getSessionsByDateRange,
} from "../../coordinators/api/coordinatorApi";
import SessionCard from "../../coordinators/components/SessionCard";
import SessionDetailsDialog from "../../coordinators/components/SessionDetailsDialog";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentSessionsPage = () => {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(6);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [filter, setFilter] = useState("ALL");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const showSnackbar = (message, severity) => setSnackbar({ open: true, message, severity });

  const loadSessions = async () => {
    setLoading(true);
    try {
      const data = filter === "UPCOMING"
        ? await getUpcomingSessions(page, size)
        : await getSessions(page, size);
      setSessions(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch {
      showSnackbar("Failed to load sessions.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (filter === "ALL" || filter === "UPCOMING") {
      const timeoutId = window.setTimeout(loadSessions, 0);
      return () => window.clearTimeout(timeoutId);
    }
  }, [filter, page, size]);

  const handleDateRangeSearch = async () => {
    if (!startDate || !endDate) {
      showSnackbar("Please select a start and end date.", "warning");
      return;
    }
    setLoading(true);
    try {
      const data = await getSessionsByDateRange(startDate, endDate, 0, size);
      setPage(0);
      setSessions(data.content || []);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch {
      showSnackbar("Failed to fetch sessions.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (sessionId) => {
    try {
      const data = await getSessionById(sessionId);
      setSelectedSession(data);
      setDetailsOpen(true);
    } catch {
      showSnackbar("Failed to load session details.", "error");
    }
  };

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="PLACEMENT CALENDAR"
        title="Training & placement sessions"
        subtitle="Review upcoming workshops, webinars and placement preparation sessions."
        chips={[{ label: `${totalElements} sessions` }]}
      />
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "flex-start" }}
        spacing={1.5}
        sx={{ mb: 2.5 }}
      >
        <ToggleButtonGroup exclusive value={filter} onChange={(event, value) => {
          if (value) {
            setFilter(value);
            setPage(0);
          }
        }}>
          <ToggleButton value="ALL">All sessions</ToggleButton>
          <ToggleButton value="UPCOMING">Upcoming</ToggleButton>
          <ToggleButton value="DATE_RANGE">Date range</ToggleButton>
        </ToggleButtonGroup>
        {filter === "DATE_RANGE" && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: "100%", md: "auto" } }}>
            <TextField type="datetime-local" label="Start date" value={startDate} onChange={(event) => setStartDate(event.target.value)} size="small" slotProps={{ inputLabel: { shrink: true } }} />
            <TextField type="datetime-local" label="End date" value={endDate} onChange={(event) => setEndDate(event.target.value)} size="small" slotProps={{ inputLabel: { shrink: true } }} />
            <Button variant="contained" onClick={handleDateRangeSearch}>Apply</Button>
          </Stack>
        )}
      </Stack>

      {loading ? (
        <LinearProgress sx={{ my: 3, borderRadius: 99 }} />
      ) : sessions.length === 0 ? (
        <AppEmptyState icon={<EventAvailableOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />} message="No placement sessions match this view." />
      ) : (
        <Grid container spacing={2}>
          {sessions.map((session) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={session.id}>
              <SessionCard session={session} onViewDetails={() => handleViewDetails(session.id)} />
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
      <SessionDetailsDialog open={detailsOpen} onClose={() => setDetailsOpen(false)} session={selectedSession} />
      <AppSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} />
    </Box>
  );
};

export default StudentSessionsPage;
