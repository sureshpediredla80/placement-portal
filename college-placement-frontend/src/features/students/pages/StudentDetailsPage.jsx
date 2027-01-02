import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import ContactMailOutlinedIcon from "@mui/icons-material/ContactMailOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PsychologyAltOutlinedIcon from "@mui/icons-material/PsychologyAltOutlined";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import maleAvatar from "../../../assets/avatars/male.png";
import femaleAvatar from "../../../assets/avatars/female.png";
import otherAvatar from "../../../assets/avatars/other.png";
import StudentApplicationsDialog from "../../coordinators/components/StudentApplicationsDialog";
import UpdateStudentDialog from "../../coordinators/components/UpdateStudentDialog";
import { getStudentDetails } from "../../coordinators/api/coordinatorApi";

const formatEnum = (value) =>
  value
    ? value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (character) => character.toUpperCase())
    : "Not provided";

const displayValue = (value) =>
  value === null || value === undefined || value === "" ? "Not provided" : value;

const formatPercentage = (value) =>
  value === null || value === undefined || value === "" ? "Not provided" : `${value}%`;

const statusColor = (status) => {
  if (status === "SELECTED") return "success";
  if (status === "REJECTED") return "error";
  return "primary";
};

const InfoField = ({ label, value }) => (
  <Box
    sx={{
      minWidth: 0,
      p: 2,
      borderRadius: 2.5,
      bgcolor: "action.hover",
      border: "1px solid",
      borderColor: "divider",
    }}
  >
    <Typography
      variant="caption"
      color="text.secondary"
      sx={{ display: "block", mb: 0.6, fontWeight: 700, letterSpacing: 0.35 }}
    >
      {label}
    </Typography>
    <Typography sx={{ fontWeight: 650, overflowWrap: "anywhere" }}>
      {displayValue(value)}
    </Typography>
  </Box>
);

const InfoSection = ({ icon, title, subtitle, children }) => (
  <Paper
    component="section"
    variant="outlined"
    sx={{
      p: { xs: 2, sm: 3 },
      borderRadius: 3,
      borderColor: "divider",
      bgcolor: "background.paper",
      boxShadow: "0 10px 30px rgba(16, 24, 40, 0.045)",
    }}
  >
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
      <Avatar
        sx={{
          width: 42,
          height: 42,
          bgcolor: "primary.main",
          color: "primary.contrastText",
        }}
      >
        {icon}
      </Avatar>
      <Box>
        <Typography variant="h6" fontWeight={750} lineHeight={1.2}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
    </Stack>
    {children}
  </Paper>
);

const DetailGrid = ({ children }) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 210px), 1fr))",
      gap: 1.5,
    }}
  >
    {children}
  </Box>
);

const ExternalLinkCard = ({ title, href, description }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      minWidth: 0,
      height: "100%",
      borderRadius: 2.5,
      transition: "border-color 180ms ease, transform 180ms ease, box-shadow 180ms ease",
      "&:hover": {
        transform: "translateY(-2px)",
        borderColor: "primary.main",
        boxShadow: "0 8px 20px rgba(16, 24, 40, 0.08)",
      },
    }}
  >
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1.5}>
      <Box sx={{ minWidth: 0 }}>
        <Typography fontWeight={700}>{title}</Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.35, overflowWrap: "anywhere" }}
        >
          {href ? description : "Not added"}
        </Typography>
      </Box>
      {href && (
        <Button
          component="a"
          href={href}
          target="_blank"
          rel="noreferrer"
          size="small"
          variant="outlined"
          sx={{ flexShrink: 0, textTransform: "none", borderRadius: 2 }}
        >
          Open
        </Button>
      )}
    </Stack>
  </Paper>
);

const StudentDetailsPage = () => {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openApplications, setOpenApplications] = useState(false);
  const [openUpdateDialog, setOpenUpdateDialog] = useState(false);

  const refreshStudent = useCallback(async () => {
    const response = await getStudentDetails(studentId);
    setStudent(response);
    setError("");
  }, [studentId]);

  useEffect(() => {
    let active = true;

    const loadStudent = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await getStudentDetails(studentId);
        if (active) setStudent(response);
      } catch (fetchError) {
        if (active) {
          setStudent(null);
          setError(
            fetchError.response?.data?.message ||
              fetchError.message ||
              "Unable to load this student profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (studentId) loadStudent();

    return () => {
      active = false;
    };
  }, [studentId]);

  const goBack = () => navigate("..");
  const avatarImage =
    student?.gender === "FEMALE"
      ? femaleAvatar
      : student?.gender === "OTHER"
        ? otherAvatar
        : maleAvatar;

  return (
    <Box className="anits-page" sx={{ maxWidth: 1280, mx: "auto" }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            onClick={goBack}
            startIcon={<ArrowBackRoundedIcon />}
            sx={{ minWidth: 0, textTransform: "none", fontWeight: 700 }}
          >
            Student directory
          </Button>
          <Box sx={{ display: { xs: "none", sm: "block" }, width: "1px", height: 24, bgcolor: "divider" }} />
          <Box sx={{ display: { xs: "none", sm: "block" } }}>
            <Typography variant="overline" color="text.secondary" fontWeight={700} lineHeight={1}>
              STUDENT PROFILE
            </Typography>
            <Typography variant="h5" fontWeight={800} sx={{ mt: 0.35 }}>
              Student details
            </Typography>
          </Box>
        </Stack>

        {student && (
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              variant="outlined"
              startIcon={<HistoryOutlinedIcon />}
              onClick={() => setOpenApplications(true)}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2.5 }}
            >
              Application history
            </Button>
            <Button
              variant="contained"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setOpenUpdateDialog(true)}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: 2.5 }}
            >
              Modify student
            </Button>
          </Stack>
        )}
      </Stack>

      {loading && (
        <Stack spacing={2.5}>
          <Skeleton variant="rounded" height={210} sx={{ borderRadius: 3 }} />
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} variant="rounded" height={190} sx={{ borderRadius: 3 }} />
          ))}
          <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
            <CircularProgress size={24} />
          </Box>
        </Stack>
      )}

      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => {
                setLoading(true);
                refreshStudent()
                  .catch((fetchError) => {
                    setError(
                      fetchError.response?.data?.message ||
                        fetchError.message ||
                        "Unable to load this student profile."
                    );
                  })
                  .finally(() => setLoading(false));
              }}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && student && (
        <Stack spacing={2.5}>
          <Paper
            component="section"
            sx={{
              position: "relative",
              overflow: "hidden",
              p: { xs: 2.5, sm: 3.5 },
              borderRadius: 3.5,
              color: "primary.contrastText",
              bgcolor: "primary.dark",
              boxShadow: "0 16px 36px rgba(16, 24, 40, 0.16)",
              "&::after": {
                content: '""',
                position: "absolute",
                width: 260,
                height: 260,
                right: -90,
                top: -150,
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,.12)",
                boxShadow: "0 0 0 28px rgba(255,255,255,.035), 0 0 0 58px rgba(255,255,255,.025)",
                pointerEvents: "none",
              },
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              alignItems={{ xs: "center", sm: "center" }}
              spacing={2.5}
            >
              <Avatar
                src={student.profilePhotoUrl || avatarImage}
                alt={`${student.user?.fullName || "Student"} profile`}
                sx={{
                  width: 96,
                  height: 96,
                  border: "3px solid rgba(255,255,255,.88)",
                  boxShadow: "0 8px 20px rgba(0,0,0,.18)",
                }}
              />
              <Box sx={{ flex: 1, minWidth: 0, textAlign: { xs: "center", sm: "left" } }}>
                <Typography variant="h4" fontWeight={850} sx={{ overflowWrap: "anywhere" }}>
                  {displayValue(student.user?.fullName)}
                </Typography>
                <Typography sx={{ mt: 0.5, opacity: 0.82, fontWeight: 600 }}>
                  {displayValue(student.rollNumber)}
                </Typography>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  flexWrap="wrap"
                  justifyContent={{ xs: "center", sm: "flex-start" }}
                  sx={{ mt: 1.75 }}
                >
                  <Chip
                    icon={<SchoolOutlinedIcon />}
                    label={`${student.branch?.code || student.branch?.name || "Branch not provided"} · ${student.year ? `${student.year} Year` : "Year not provided"}`}
                    size="small"
                    sx={{ color: "inherit", bgcolor: "rgba(255,255,255,.13)" }}
                  />
                  <Chip
                    label={`CGPA ${displayValue(student.cgpa)}`}
                    size="small"
                    sx={{ color: "inherit", bgcolor: "rgba(255,255,255,.13)" }}
                  />
                  {student.graduationYear && (
                    <Chip
                      label={`Graduation ${student.graduationYear}`}
                      size="small"
                      sx={{ color: "inherit", bgcolor: "rgba(255,255,255,.13)" }}
                    />
                  )}
                </Stack>
              </Box>
              <Chip
                label={formatEnum(student.placementStatus)}
                color={statusColor(student.placementStatus)}
                sx={{
                  fontWeight: 750,
                  bgcolor: "background.paper",
                  "& .MuiChip-label": { px: 1.5 },
                }}
              />
            </Stack>
          </Paper>

          {(student.professionalHeadline || student.about) && (
            <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
              <Typography variant="overline" color="text.secondary" fontWeight={750}>
                PROFESSIONAL HEADLINE
              </Typography>
              <Typography variant="h6" fontWeight={700} sx={{ mt: 0.4 }}>
                {student.professionalHeadline || "Professional summary"}
              </Typography>
              {student.about && (
                <Typography color="text.secondary" sx={{ mt: 1, whiteSpace: "pre-wrap" }}>
                  {student.about}
                </Typography>
              )}
            </Paper>
          )}

          <InfoSection title="Personal information" subtitle="Identity and personal profile details" icon={<PersonOutlineRoundedIcon />}>
            <DetailGrid>
              <InfoField label="Full name" value={student.user?.fullName} />
              <InfoField label="College email" value={student.user?.email} />
              <InfoField label="Personal email" value={student.personalEmail} />
              <InfoField label="Gender" value={formatEnum(student.gender)} />
              <InfoField label="Date of birth" value={student.dateOfBirth} />
              <InfoField label="Blood group" value={formatEnum(student.bloodGroup)} />
            </DetailGrid>
          </InfoSection>

          <InfoSection title="Academic information" subtitle="Course progress and academic record" icon={<SchoolOutlinedIcon />}>
            <DetailGrid>
              <InfoField label="Roll number" value={student.rollNumber} />
              <InfoField label="Branch" value={student.branch?.name} />
              <InfoField label="Academic year" value={student.year ? `${student.year} Year` : null} />
              <InfoField label="Graduation year" value={student.graduationYear} />
              <InfoField label="CGPA" value={student.cgpa} />
              <InfoField label="SSC percentage" value={formatPercentage(student.sscPercentage)} />
              <InfoField label="Intermediate percentage" value={formatPercentage(student.intermediatePercentage)} />
              <InfoField label="Diploma percentage" value={formatPercentage(student.diplomaPercentage)} />
              <InfoField label="Backlogs" value={student.backlogs} />
              <InfoField
                label="First attempt in all semesters"
                value={student.firstAttemptInAllSemesters === null || student.firstAttemptInAllSemesters === undefined
                  ? null
                  : student.firstAttemptInAllSemesters ? "Yes" : "No"}
              />
              <InfoField label="Admission type" value={formatEnum(student.admissionType)} />
              <InfoField label="Entrance exam" value={formatEnum(student.entranceExam)} />
              <InfoField label="Entrance rank" value={student.entranceRank} />
              <InfoField
                label="Graduated"
                value={student.graduated === null || student.graduated === undefined
                  ? null
                  : student.graduated ? "Yes" : "No"}
              />
            </DetailGrid>
          </InfoSection>

          <InfoSection title="Contact and address" subtitle="Student and guardian contact information" icon={<ContactMailOutlinedIcon />}>
            <DetailGrid>
              <InfoField label="WhatsApp number" value={student.whatsappNumber} />
              <InfoField label="Personal email" value={student.personalEmail} />
              <InfoField label="Parent contact" value={student.parentContactNumber} />
              <InfoField label="Parent email" value={student.parentEmail} />
              <InfoField label="Residence type" value={formatEnum(student.residenceType)} />
              <InfoField label="Residential address" value={student.residentialAddress} />
            </DetailGrid>
          </InfoSection>

          <InfoSection title="Identity details" subtitle="Government-issued identifiers on record" icon={<BadgeOutlinedIcon />}>
            <DetailGrid>
              <InfoField label="Aadhaar number" value={student.aadhaarNumber} />
              <InfoField label="PAN number" value={student.panNumber} />
            </DetailGrid>
          </InfoSection>

          <InfoSection title="Skills" subtitle="Skills listed on the student profile" icon={<PsychologyAltOutlinedIcon />}>
            {student.skills?.length ? (
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {student.skills.map((skill) => (
                  <Chip
                    key={skill.id}
                    label={skill.name}
                    color="primary"
                    variant="outlined"
                    sx={{ borderRadius: 2, fontWeight: 650 }}
                  />
                ))}
              </Stack>
            ) : (
              <Typography color="text.secondary">No skills have been added to this profile.</Typography>
            )}
          </InfoSection>

          <InfoSection title="Professional links" subtitle="Portfolio, profiles and resume" icon={<LinkOutlinedIcon />}>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
                gap: 1.5,
              }}
            >
              <ExternalLinkCard title="GitHub" href={student.githubLink} description="Open GitHub profile" />
              <ExternalLinkCard title="LinkedIn" href={student.linkedinLink} description="Open LinkedIn profile" />
              <ExternalLinkCard title="Portfolio" href={student.portfolioLink} description="Open portfolio" />
              <ExternalLinkCard title="Resume" href={student.resumeUrl} description="View uploaded resume" />
            </Box>
          </InfoSection>
        </Stack>
      )}

      <StudentApplicationsDialog
        open={openApplications}
        onClose={() => setOpenApplications(false)}
        studentId={student?.id}
      />
      <UpdateStudentDialog
        open={openUpdateDialog}
        onClose={() => setOpenUpdateDialog(false)}
        student={student}
        onSuccess={refreshStudent}
      />
    </Box>
  );
};

export default StudentDetailsPage;
