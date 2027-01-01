import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog,
  DialogActions, DialogContent, DialogTitle, Grid, LinearProgress,
  Stack, TextField, Typography
} from "@mui/material";
import ReportOutlinedIcon from "@mui/icons-material/ReportOutlined";
import {
  getPublicAchievements, getPublicStudentProfile, getStudentPosts, reportCommunityContent
} from "../api/communityApi";
import { ENV } from "../../../config/env";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";

const PublicStudentProfilePage = () => {
  const { studentId } = useParams();
  const [profile, setProfile] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [interactionError, setInteractionError] = useState("");
  const [notice, setNotice] = useState("");
  const [reportAchievementId, setReportAchievementId] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const [profileData, achievementsData, postsData] = await Promise.all([
          getPublicStudentProfile(studentId),
          getPublicAchievements(studentId, 0, 12),
          getStudentPosts(studentId, 0, 12),
        ]);
        if (active) {
          setProfile(profileData);
          setAchievements(achievementsData.content || []);
          setPosts(postsData.content || []);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || "Unable to load this public profile.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => { active = false; };
  }, [studentId]);

  const reportAchievement = async () => {
    if (!reportAchievementId || !reportReason.trim()) return;
    setReporting(true);
    try {
      await reportCommunityContent({
        targetType: "ACHIEVEMENT",
        targetId: reportAchievementId,
        reason: reportReason.trim(),
        details: "",
      });
      setInteractionError("");
      setNotice("Report sent to the campus moderation team.");
      setReportAchievementId(null);
      setReportReason("");
    } catch (err) {
      setInteractionError(err.response?.data?.message || "Unable to submit the report.");
    } finally {
      setReporting(false);
    }
  };

  if (loading) return <LinearProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!profile) return null;

  return (
    <Box className="anits-page">
      {interactionError && <Alert severity="error" sx={{ mb: 2 }}>{interactionError}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
      <Card className="anits-card" sx={{ overflow: "hidden", mb: 2.5 }}>
        <Box
          sx={{
            height: 150,
            backgroundImage: profile.coverImageUrl ? `url(${profile.coverImageUrl})` : "linear-gradient(135deg, #0D4C7A, #1769AA)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <CardContent>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} sx={{ mt: -7 }}>
            <AuthenticatedMedia src={profile.profilePhotoUrl ? `${ENV.API_BASE_URL}${profile.profilePhotoUrl}` : undefined}>
              {(imageUrl) => (
                <Avatar src={imageUrl} sx={{ width: 112, height: 112, border: "5px solid white" }}>
                  {profile.fullName?.[0]}
                </Avatar>
              )}
            </AuthenticatedMedia>
            <Box sx={{ pt: { xs: 0, sm: 5.5 } }}>
              <Typography variant="h4">{profile.fullName}</Typography>
              <Typography color="text.secondary">
                {profile.professionalHeadline || [
                  profile.branch?.name || "ANITS",
                  profile.year ? `Academic year ${profile.year}` : null,
                  profile.graduationYear ? `Class of ${profile.graduationYear}` : null,
                ].filter(Boolean).join(" • ")}
              </Typography>
            </Box>
          </Stack>
          {profile.about && <Typography sx={{ mt: 2, whiteSpace: "pre-wrap" }}>{profile.about}</Typography>}
        </CardContent>
      </Card>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Card className="anits-card" sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6">Recent public activity</Typography>
              {posts.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  No public posts yet.
                </Typography>
              ) : posts.map((post) => (
                <Box key={post.id} sx={{ mt: 1.5, borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}>
                  <Stack direction="row" justifyContent="space-between" spacing={1}>
                    <Chip size="small" label={post.category} />
                    <Typography variant="caption" color="text.secondary">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </Typography>
                  </Stack>
                  <Typography variant="body2" sx={{ mt: 1, whiteSpace: "pre-wrap" }}>{post.content}</Typography>
                  {post.media?.length > 0 && (
                    <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                      {post.media.map((media) => (
                        <AuthenticatedMedia key={media.id} src={`${ENV.API_BASE_URL}${media.mediaUrl}`}>
                          {(imageUrl) => (
                            <Box
                              component="img"
                              src={imageUrl}
                              alt={media.fileName || "Student post image"}
                              sx={{
                                width: { xs: "100%", sm: 180 },
                                height: 140,
                                objectFit: "cover",
                                borderRadius: 2,
                              }}
                            />
                          )}
                        </AuthenticatedMedia>
                      ))}
                    </Stack>
                  )}
                </Box>
              ))}
            </CardContent>
          </Card>
          <Card className="anits-card" sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6">Achievements</Typography>
              {achievements.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>No public achievements yet.</Typography>
              ) : achievements.map((item) => (
                <Box key={item.id} sx={{ mt: 1.5, borderTop: "1px solid", borderColor: "divider", pt: 1.5 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>{item.title}</Typography>
                  <Typography variant="body2" color="text.secondary">{item.description}</Typography>
                  <Chip size="small" label={item.category} sx={{ mt: 1 }} />
                  <Button
                    size="small"
                    startIcon={<ReportOutlinedIcon />}
                    sx={{ mt: 1, ml: 1 }}
                    onClick={() => {
                      setReportAchievementId(item.id);
                      setReportReason("");
                    }}
                  >
                    Report
                  </Button>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card className="anits-card">
            <CardContent>
              <Typography variant="h6">Skills</Typography>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                {(profile.skills || []).map((skill) => <Chip key={skill.id} size="small" label={skill.name} />)}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Dialog
        open={reportAchievementId !== null}
        onClose={() => !reporting && setReportAchievementId(null)}
        fullWidth
        maxWidth="sm"
        aria-labelledby="achievement-report-title"
      >
        <DialogTitle id="achievement-report-title">Report achievement</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            Tell the campus moderation team why this achievement should be reviewed.
          </Typography>
          <TextField
            autoFocus
            fullWidth
            required
            multiline
            minRows={3}
            label="Reason"
            value={reportReason}
            inputProps={{ maxLength: 80 }}
            helperText={`${reportReason.length}/80 characters`}
            onChange={(event) => setReportReason(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportAchievementId(null)} disabled={reporting}>Cancel</Button>
          <Button
            onClick={reportAchievement}
            disabled={reporting || !reportReason.trim()}
            variant="contained"
          >
            {reporting ? "Submitting..." : "Submit report"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PublicStudentProfilePage;
