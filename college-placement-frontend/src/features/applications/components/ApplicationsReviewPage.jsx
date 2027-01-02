import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ApplicationDetailsDialog from "../../coordinators/components/ApplicationDetailsDialog";
import { getApplicationById, getApplications } from "../../coordinators/api/coordinatorApi";

const statuses = [
  { value: "ALL", label: "All statuses" },
  { value: "APPLIED", label: "Applied" },
  { value: "SELECTED", label: "Selected" },
  { value: "REJECTED", label: "Rejected" },
];

const headerStyle = {
  fontWeight: 700,
  bgcolor: "primary.main",
  color: "white",
  fontSize: "0.85rem",
  borderBottom: "none",
  whiteSpace: "nowrap",
};

const ApplicationsReviewPage = ({ header }) => {
  const [filters, setFilters] = useState({ year: "", graduationYear: "" });
  const [appliedFilters, setAppliedFilters] = useState(null);
  const [filterError, setFilterError] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(25);
  const [totalElements, setTotalElements] = useState(0);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!appliedFilters) return undefined;

    let active = true;
    const fetchApplications = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getApplications(status, page, size, appliedFilters);
        if (active) {
          setApplications(response.content || []);
          setTotalElements(response.totalElements || 0);
        }
      } catch (fetchError) {
        if (active) {
          setApplications([]);
          setTotalElements(0);
          setError(fetchError.response?.data?.message || fetchError.message || "Unable to load applications.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchApplications();
    return () => {
      active = false;
    };
  }, [appliedFilters, status, page, size, refreshKey]);

  const applyFilters = () => {
    const year = filters.year === "" ? null : Number(filters.year);
    const graduationYear = filters.graduationYear === "" ? null : Number(filters.graduationYear);

    if (year === null && graduationYear === null) {
      setFilterError("Choose an academic year or graduation year to search.");
      return;
    }
    if (graduationYear !== null && (!Number.isInteger(graduationYear) || graduationYear < 1900 || graduationYear > 2200)) {
      setFilterError("Enter a graduation year between 1900 and 2200.");
      return;
    }

    setFilterError("");
    setPage(0);
    setAppliedFilters({ year, graduationYear });
  };

  const resetFilters = () => {
    setFilters({ year: "", graduationYear: "" });
    setAppliedFilters(null);
    setFilterError("");
    setError("");
    setLoading(false);
    setApplications([]);
    setTotalElements(0);
    setPage(0);
  };

  const handleViewApplication = async (applicationId) => {
    setError("");
    try {
      const response = await getApplicationById(applicationId);
      setSelectedApplication(response);
      setDialogOpen(true);
    } catch (fetchError) {
      setError(fetchError.response?.data?.message || fetchError.message || "Unable to load application details.");
    }
  };

  return (
    <Box className="anits-page">
      {header}

      <Card className="anits-card" sx={{ mb: 2.5 }}>
        <CardContent>
          <Typography variant="h5" fontWeight={750} sx={{ mb: 2 }}>
            Find applications by student cohort
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Search across all branches. Choose an academic year, graduation year, or both to narrow the results.
            Academic-year searches include current students only.
          </Typography>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "flex-start" }}>
            <FormControl size="small" sx={{ minWidth: { xs: "100%", sm: 210 } }}>
              <InputLabel id="application-year-label">Academic year</InputLabel>
              <Select
                labelId="application-year-label"
                id="application-year"
                value={filters.year}
                label="Academic year"
                onChange={(event) => setFilters((previous) => ({ ...previous, year: event.target.value }))}
              >
                <MenuItem value="">Any academic year</MenuItem>
                {[1, 2, 3, 4].map((year) => (
                  <MenuItem key={year} value={year}>Year {year}</MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              id="application-graduation-year"
              label="Graduation year"
              type="number"
              size="small"
              sx={{ minWidth: { xs: "100%", sm: 220 } }}
              slotProps={{ htmlInput: { min: 1900, max: 2200, step: 1 } }}
              value={filters.graduationYear}
              onChange={(event) => setFilters((previous) => ({ ...previous, graduationYear: event.target.value }))}
            />

            <Stack direction="row" spacing={1}>
              <Button variant="contained" onClick={applyFilters} disabled={loading}>
                Apply filters
              </Button>
              <Button variant="text" onClick={resetFilters} disabled={loading && !appliedFilters}>
                Reset
              </Button>
            </Stack>
          </Stack>
          {filterError && <Alert severity="warning" sx={{ mt: 1.5 }}>{filterError}</Alert>}
        </CardContent>
      </Card>

      {appliedFilters && (
        <Card className="anits-card">
          <CardContent sx={{ pb: 1 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", md: "center" }}
              spacing={1.5}
            >
              <Box>
                <Typography variant="h5" fontWeight={750}>Applications</Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                  {appliedFilters.year !== null && (
                    <Chip size="small" label={`Current Year ${appliedFilters.year}`} color="primary" variant="outlined" />
                  )}
                  {appliedFilters.graduationYear !== null && (
                    <Chip size="small" label={`Graduation ${appliedFilters.graduationYear}`} color="primary" variant="outlined" />
                  )}
                  <Chip size="small" label={`${totalElements} applications`} />
                </Stack>
              </Box>
              <ToggleButtonGroup
                exclusive
                size="small"
                value={status}
                aria-label="Filter applications by status"
                onChange={(event, value) => {
                  if (value !== null) {
                    setStatus(value);
                    setPage(0);
                  }
                }}
                sx={{
                  flexWrap: "wrap",
                  "& .MuiToggleButton-root": { px: { xs: 1, sm: 1.5 }, textTransform: "none" },
                  "& .Mui-selected": {
                    bgcolor: "primary.main !important",
                    color: "white !important",
                  },
                }}
              >
                {statuses.map((item) => (
                  <ToggleButton key={item.value} value={item.value}>{item.label}</ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Stack>
          </CardContent>

          {loading && <LinearProgress />}
          {error && <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>}
          {!loading && !error && applications.length === 0 && (
            <Alert severity="info" sx={{ m: 2 }}>
              No applications match this cohort and status.
            </Alert>
          )}

          {applications.length > 0 && (
            <TableContainer sx={{ maxHeight: 620, overflowX: "auto" }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    {["Student", "Roll number", "Year", "Graduation", "Company", "Role", "Package", "Status", "Actions"].map((label) => (
                      <TableCell key={label} sx={headerStyle}>{label}</TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {applications.map((application) => (
                    <TableRow key={application.id} hover>
                      <TableCell>{application.fullName || "—"}</TableCell>
                      <TableCell>{application.rollNumber || "—"}</TableCell>
                      <TableCell>{application.year ?? "—"}</TableCell>
                      <TableCell>{application.graduationYear ?? "—"}</TableCell>
                      <TableCell>{application.companyName || "—"}</TableCell>
                      <TableCell>{application.roleOffered || "—"}</TableCell>
                      <TableCell>
                        {application.packageOffered != null
                          ? `₹${(application.packageOffered / 100000).toFixed(1)} LPA`
                          : "Not announced"}
                      </TableCell>
                      <TableCell>
                        <Chip label={application.status} color="primary" size="small" />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          color="primary"
                          aria-label={`View application for ${application.fullName || "student"}`}
                          onClick={() => handleViewApplication(application.id)}
                        >
                          <VisibilityIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          <TablePagination
            component="div"
            count={totalElements}
            page={page}
            rowsPerPage={size}
            rowsPerPageOptions={[25, 50, 100]}
            onPageChange={(event, nextPage) => setPage(nextPage)}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
          />
        </Card>
      )}

      {!appliedFilters && !filterError && !error && (
        <Alert severity="info">
          Select an academic year or graduation year to load applications across all branches.
        </Alert>
      )}
      {error && !appliedFilters && <Alert severity="error">{error}</Alert>}
      {loading && !appliedFilters && <CircularProgress size={24} />}

      <ApplicationDetailsDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        application={selectedApplication}
        onStatusUpdated={() => setRefreshKey((previous) => previous + 1)}
      />
    </Box>
  );
};

export default ApplicationsReviewPage;
