import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Grid,
  LinearProgress,
  Link,
  Stack,
  Typography,
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import GitHubIcon from "@mui/icons-material/GitHub";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import MailOutlinedIcon from "@mui/icons-material/MailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import axiosInstance from "../../../services/axiosInstance";
import { getMyCertificates } from "../../certificates/api/certificateApi";
import AppLoader from "../../../components/common/AppLoader";
import AppSnackbar from "../../../components/common/AppSnackbar";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";
import MotionAvatar from "../../../components/motion/MotionAvatar";
import UpdateProfileDialog from "../components/UpdateProfileDialog";
import StudentPageHeader from "../components/StudentPageHeader";
import maleAvatar from "../../../assets/avatars/male.png";
import femaleAvatar from "../../../assets/avatars/female.png";
import otherAvatar from "../../../assets/avatars/other.png";
import { ENV } from "../../../config/env";

const formatEnum = (value) => value ? String(value).replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase()) : "Not provided";
const MotionTypography = motion.create(Typography);

const Detail = ({ label, value }) => (
  <Box sx={{ py: 1 }}>
    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: "0.04em" }}>
      {label}
    </Typography>
    <Typography variant="body2" sx={{ mt: 0.35, fontWeight: 650, wordBreak: "break-word" }}>
      {value || "Not provided"}
    </Typography>
  </Box>
);

const StudentProfilePage = () => {
  const [student, setStudent] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openUpdateDialog, setOpenUpdateDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const fetchProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const [profileRes, certificateRes] = await Promise.all([
        axiosInstance.get("/api/students/me"),
        getMyCertificates(0, 50),
      ]);
      setStudent(profileRes.data);
      setCertificates(certificateRes.content || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchProfile, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (loading) return <AppLoader message="Loading student profile..." />;
  if (error) return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;

  const avatarImage = student?.gender === "FEMALE" ? femaleAvatar : student?.gender === "OTHER" ? otherAvatar : maleAvatar;
  const headlineParts = [student?.branch?.name, student?.year ? `${student.year} Year` : null, student?.cgpa ? `${student.cgpa} CGPA` : null].filter(Boolean);
  const approvedCertificates = certificates.filter((item) => item.status === "APPROVED");
  const completedFields = [
    student?.githubLink,
    student?.linkedinLink,
    student?.resumeUrl,
    student?.portfolioLink,
    student?.whatsappNumber,
    student?.personalEmail,
    student?.cgpa,
    student?.branch?.name,
  ].filter(Boolean).length;
  const completion = Math.round((completedFields / 8) * 100);

  const showSnackbar = (message, severity) => setSnackbar({ open: true, message, severity });

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="PROFESSIONAL PROFILE"
        title="My Profile"
        subtitle="A clear, institutional view of your academic and placement profile."
        action={<Button variant="contained" startIcon={<EditOutlinedIcon />} onClick={() => setOpenUpdateDialog(true)}>Edit profile</Button>}
      />

      <Card className="anits-card" sx={{ mb: 2.5, overflow: "hidden" }}>
        <AuthenticatedMedia src={student?.coverImageUrl}>
          {(coverUrl) => (
            <Box
              sx={{
                height: { xs: 120, sm: 170 },
                backgroundImage: coverUrl ? `url("${coverUrl}")` : "linear-gradient(135deg, #07584F 0%, #087B6D 58%, #DDEFE9 58%, #F5F9F7 100%)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                position: "relative",
              }}
            >
              <Box sx={{ position: "absolute", right: { xs: 16, md: 32 }, top: 22, color: "rgba(255,255,255,.9)" }}>
                <SchoolOutlinedIcon sx={{ fontSize: { xs: 56, md: 84 } }} />
              </Box>
            </Box>
          )}
        </AuthenticatedMedia>
        <CardContent sx={{ px: { xs: 2, sm: 3.5 }, pb: 3.5 }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2.5} sx={{ mt: { xs: -7, sm: -5.5 } }}>
            <AuthenticatedMedia
              src={student?.profilePhotoUrl ? `${ENV.API_BASE_URL}${student.profilePhotoUrl}` : avatarImage}
            >
              {(imageUrl) => (
                <MotionAvatar
                  src={imageUrl}
                  alt={student?.user?.fullName}
                  layoutId={`student-avatar-${student.id}`}
                  sx={{
                    width: { xs: 112, sm: 128 },
                    height: { xs: 112, sm: 128 },
                    border: "5px solid white",
                    bgcolor: "white",
                    boxShadow: "0 12px 28px rgba(15,23,42,.16)",
                  }}
                />
              )}
            </AuthenticatedMedia>
            <Box sx={{ flex: 1, pt: { xs: 0, sm: 6.5 } }}>
              <MotionTypography
                variant="h4"
                layoutId={`student-name-${student.id}`}
                sx={{ fontSize: { xs: "1.65rem", sm: "2.15rem" } }}
              >
                {student?.user?.fullName || "Student"}
              </MotionTypography>
              <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 0.5 }}>
                {student?.professionalHeadline || headlineParts.join(" • ") || "ANITS Student"}
              </Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                <Chip size="small" label={student?.rollNumber || "Roll number"} color="primary" variant="outlined" />
                <Chip size="small" label={formatEnum(student?.placementStatus)} />
                <Chip size="small" label={student?.graduated ? "Graduated" : "Active student"} color={student?.graduated ? "success" : "default"} />
              </Stack>
            </Box>
          </Stack>

          <Grid container spacing={1.5} sx={{ mt: 2.5 }}>
            {student?.personalEmail && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip icon={<MailOutlinedIcon />} label={student.personalEmail} variant="outlined" />
              </Grid>
            )}
            {student?.whatsappNumber && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip icon={<PhoneOutlinedIcon />} label={student.whatsappNumber} variant="outlined" />
              </Grid>
            )}
            {student?.linkedinLink && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip component={Link} href={student.linkedinLink} target="_blank" rel="noreferrer" clickable icon={<LinkedInIcon />} label="LinkedIn" variant="outlined" />
              </Grid>
            )}
            {student?.githubLink && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip component={Link} href={student.githubLink} target="_blank" rel="noreferrer" clickable icon={<GitHubIcon />} label="GitHub" variant="outlined" />
              </Grid>
            )}
            {student?.resumeUrl && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip component={Link} href={student.resumeUrl} target="_blank" rel="noreferrer" clickable icon={<DescriptionOutlinedIcon />} label="Resume" variant="outlined" />
              </Grid>
            )}
            {student?.portfolioLink && (
              <Grid size={{ xs: 12, sm: "auto" }}>
                <Chip component={Link} href={student.portfolioLink} target="_blank" rel="noreferrer" clickable icon={<LanguageOutlinedIcon />} label="Portfolio" variant="outlined" />
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          {student?.about && (
            <Card className="anits-card" sx={{ mb: 2.5 }}>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 1 }}>About</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
                  {student.about}
                </Typography>
              </CardContent>
            </Card>
          )}
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>Academic profile</Typography>
              <Grid container spacing={{ xs: 1, sm: 3 }}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="BRANCH" value={student?.branch?.name} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="ACADEMIC YEAR" value={student?.year ? String(student.year) : null} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="GRADUATION YEAR" value={student?.graduationYear ? String(student.graduationYear) : null} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="CGPA" value={student?.cgpa ? String(student.cgpa) : null} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="SSC" value={student?.sscPercentage ? `${student.sscPercentage}%` : null} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="INTERMEDIATE" value={student?.intermediatePercentage ? `${student.intermediatePercentage}%` : null} /></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><Detail label="BACKLOGS" value={student?.backlogs != null ? String(student.backlogs) : null} /></Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Technical skills</Typography>
              {student?.skills?.length ? (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {student.skills.map((skill) => (
                    <Chip key={skill.id || skill.name} label={skill.name} sx={{ mb: 0.5, bgcolor: "rgba(8,123,109,.07)", color: "primary.dark" }} />
                  ))}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">No skills have been added to this profile.</Typography>
              )}
            </CardContent>
          </Card>

          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1.5 }}>Certifications</Typography>
              {certificates.length === 0 ? (
                <Typography variant="body2" color="text.secondary">No uploaded certificates yet.</Typography>
              ) : (
                <Stack spacing={1}>
                  {certificates.slice(0, 6).map((certificate) => (
                    <Box key={certificate.id} sx={{ p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 2.5 }}>
                      <Stack direction="row" justifyContent="space-between" spacing={1}>
                        <Typography variant="subtitle2">{certificate.title || certificate.certificateName || `Certificate ${certificate.id}`}</Typography>
                        <Chip size="small" label={formatEnum(certificate.status)} color={certificate.status === "APPROVED" ? "success" : certificate.status === "REJECTED" ? "error" : "default"} />
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
              {approvedCertificates.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1.5 }}>
                  {approvedCertificates.length} approved certificate{approvedCertificates.length === 1 ? "" : "s"}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card className="anits-card" sx={{ mb: 2.5 }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="h6">Profile strength</Typography>
                <Typography variant="h5" color="primary.main">{completion}%</Typography>
              </Stack>
              <LinearProgress variant="determinate" value={completion} sx={{ mt: 2, height: 8, borderRadius: 99 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                Add professional links and contact details to improve placement readiness.
              </Typography>
            </CardContent>
          </Card>
          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>Personal information</Typography>
              <Detail label="GENDER" value={formatEnum(student?.gender)} />
              <Detail label="DATE OF BIRTH" value={student?.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString() : null} />
              <Detail label="RESIDENCE" value={formatEnum(student?.residenceType)} />
              <Detail label="BLOOD GROUP" value={formatEnum(student?.bloodGroup)} />
              <Detail label="PARENT CONTACT" value={student?.parentContactNumber} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <UpdateProfileDialog
        open={openUpdateDialog}
        onClose={() => setOpenUpdateDialog(false)}
        student={student}
        onSuccess={fetchProfile}
        showSnackbar={showSnackbar}
      />
      <AppSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} />
    </Box>
  );
};

export default StudentProfilePage;
