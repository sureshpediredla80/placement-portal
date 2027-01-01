import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import WorkOutlineIcon from "@mui/icons-material/WorkOutlineOutlined";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import AppSnackbar from "../../../components/common/AppSnackbar";
import MotionAvatar from "../../../components/motion/MotionAvatar";
import SpringButton from "../../../components/motion/SpringButton";
import { getCompanyById } from "../api/companyApi";
import { applyToCompany } from "../../applications/api/applicationApi";

const Detail = ({ icon, label, value }) => (
  <Stack direction="row" spacing={1.5} alignItems="flex-start">
    <Box sx={{ color: "primary.main", mt: 0.15 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: "0.04em" }}>{label}</Typography>
      <Typography variant="body2" sx={{ mt: 0.25, fontWeight: 650 }}>{value || "N/A"}</Typography>
    </Box>
  </Stack>
);

const StudentCompanyDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    let active = true;
    const fetchCompany = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await getCompanyById(id);
        if (active) setCompany(data);
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Failed to load company details.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCompany();
    return () => { active = false; };
  }, [id]);

  const handleApply = async () => {
    setApplying(true);
    try {
      await applyToCompany(company.id);
      setApplied(true);
      setSnackbar({ open: true, message: "Application submitted successfully.", severity: "success" });
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.message || err.message || "Failed to apply.", severity: "error" });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <Box className="anits-page" aria-busy="true">
        <Card className="anits-card">
          <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
            <Stack direction="row" spacing={2} alignItems="center">
              <MotionAvatar
                variant="rounded"
                layoutId={`company-avatar-${id}`}
                sx={{ width: 64, height: 64, bgcolor: "primary.main", fontWeight: 800, borderRadius: 3 }}
              >
                C
              </MotionAvatar>
              <Box sx={{ flex: 1 }}>
                <Skeleton width="42%" height={38} />
                <Skeleton width="28%" height={28} />
              </Box>
            </Stack>
            <Skeleton sx={{ mt: 3 }} height={72} />
          </CardContent>
        </Card>
        <LinearProgress sx={{ mt: 2, borderRadius: 99 }} />
        <Typography role="status" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          Loading company details...
        </Typography>
      </Box>
    );
  }
  if (error) return <Alert severity="error" action={<Button onClick={() => navigate(-1)}>Go back</Button>}>{error}</Alert>;
  if (!company) return <Alert severity="warning">Company not found.</Alert>;

  const formatLpa = (value) => value ? `${(value / 100000).toFixed(1)} LPA` : "N/A";
  const packageRange = company.maximumPackage && company.maximumPackage !== company.minimumPackage
    ? `${formatLpa(company.minimumPackage)} - ${formatLpa(company.maximumPackage)}`
    : formatLpa(company.packageOffered || company.minimumPackage);

  return (
    <Box className="anits-page">
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2 }}>Back to drives</Button>
      <Card className="anits-card" sx={{ mb: 2.5, overflow: "hidden" }}>
        <Box sx={{ height: 5, bgcolor: "primary.main" }} />
        <CardContent sx={{ p: { xs: 2.5, md: 4 } }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" alignItems={{ xs: "stretch", md: "center" }} spacing={2}>
            <Stack direction="row" spacing={2} alignItems="center">
              <MotionAvatar
                variant="rounded"
                layoutId={`company-avatar-${company.id}`}
                sx={{ width: 64, height: 64, bgcolor: "primary.main", color: "primary.contrastText", fontWeight: 800, fontSize: 28, borderRadius: 3, flexShrink: 0 }}
              >
                {company.companyName?.[0]?.toUpperCase() || "C"}
              </MotionAvatar>
              <Box>
                <Typography variant="h4" sx={{ fontSize: { xs: "1.65rem", md: "2.15rem" } }}>{company.companyName}</Typography>
                <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 0.5 }}>{company.roleOffered}</Typography>
              </Box>
            </Stack>
            <SpringButton
              variant="contained"
              size="large"
              onClick={handleApply}
              disabled={applying || applied}
              sx={{ minWidth: { xs: "100%", md: 180 } }}
            >
              {applying ? "Submitting..." : applied ? "Applied" : "Apply now"}
            </SpringButton>
          </Stack>
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 2.5 }}>
            <Chip icon={<CurrencyRupeeIcon />} label={packageRange} color="success" variant="outlined" />
            {company.driveDate && <Chip icon={<EventOutlinedIcon />} label={`Drive ${new Date(company.driveDate).toLocaleDateString()}`} variant="outlined" />}
            {company.applyDeadline && <Chip icon={<EventOutlinedIcon />} label={`Apply by ${new Date(company.applyDeadline).toLocaleDateString()}`} variant="outlined" />}
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>About the role</Typography>
              <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: "pre-line" }}>
                {company.jobDescription || "No detailed job description is available."}
              </Typography>
              <Divider sx={{ my: 2.5 }} />
              <Typography variant="h6" sx={{ mb: 1.5 }}>Eligibility criteria</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}><Detail icon={<SchoolOutlinedIcon />} label="BRANCHES" value={company.branchEligibility || company.eligibleBranches?.join(", ") || "Check notice"} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><Detail icon={<SchoolOutlinedIcon />} label="MINIMUM CGPA" value={company.minimumCgpa ? String(company.minimumCgpa) : "N/A"} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><Detail icon={<SchoolOutlinedIcon />} label="BACKLOGS" value={company.allowedBacklogs != null ? String(company.allowedBacklogs) : "N/A"} /></Grid>
                <Grid size={{ xs: 12, sm: 6 }}><Detail icon={<SchoolOutlinedIcon />} label="YEAR" value={company.year || "N/A"} /></Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>Drive information</Typography>
              <Stack spacing={2}>
                <Detail icon={<WorkOutlineIcon />} label="ROLE" value={company.roleOffered} />
                <Detail icon={<CurrencyRupeeIcon />} label="PACKAGE" value={packageRange} />
                <Detail icon={<EventOutlinedIcon />} label="DRIVE DATE" value={company.driveDate ? new Date(company.driveDate).toLocaleString() : "Not scheduled"} />
                <Detail icon={<EventOutlinedIcon />} label="APPLICATION DEADLINE" value={company.applyDeadline ? new Date(company.applyDeadline).toLocaleString() : "Not specified"} />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <AppSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} />
    </Box>
  );
};

export default StudentCompanyDetailsPage;
