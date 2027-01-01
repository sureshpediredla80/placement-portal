import { useCallback, useEffect, useState } from "react";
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
  Link,
  Stack,
  Typography,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import SignalCellularAltRoundedIcon from "@mui/icons-material/SignalCellularAltRounded";
import { useNavigate, useParams } from "react-router-dom";
import AppSnackbar from "../../../components/common/AppSnackbar";
import CreateTopicDialog from "../components/CreateTopicDialog";
import { deleteTopic, getTopicById } from "../api/topicApi";

const LearningDetailsPage = ({
  canManage = false,
  listPath,
  sectionLabel = "LEARNING LIBRARY",
}) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [learningItem, setLearningItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const loadLearningItem = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getTopicById(id);
      setLearningItem(data);
    } catch (loadError) {
      setError(
        loadError.response?.data?.message ||
          loadError.message ||
          "Unable to load this learning resource."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const timeoutId = window.setTimeout(loadLearningItem, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadLearningItem]);

  const handleUpdateSuccess = async (message) => {
    setEditOpen(false);
    setSnackbar({ open: true, message, severity: "success" });
    await loadLearningItem();
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${learningItem.title}"?`)) return;

    try {
      await deleteTopic(learningItem.id);
      navigate(listPath, { replace: true });
    } catch (deleteError) {
      setSnackbar({
        open: true,
        message:
          deleteError.response?.data?.message ||
          "Unable to delete this learning resource.",
        severity: "error",
      });
    }
  };

  const createdDate = learningItem?.createdAt
    ? new Date(learningItem.createdAt).toLocaleDateString()
    : "Not available";

  return (
    <Box className="anits-page" sx={{ maxWidth: 1200, mx: "auto" }}>
      <Button
        startIcon={<ArrowBackRoundedIcon />}
        onClick={() => navigate(listPath)}
        sx={{ mb: 2, borderRadius: 99, px: 2 }}
      >
        Back to {sectionLabel}
      </Button>

      {loading && <LinearProgress sx={{ mb: 2, borderRadius: 99 }} />}
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && learningItem && (
        <>
          <Box
            sx={{
              position: "relative",
              overflow: "hidden",
              mb: 3,
              p: { xs: 3, md: 5 },
              borderRadius: { xs: "24px 12px 24px 12px", md: "36px 16px 36px 16px" },
              color: "common.white",
              background:
                "linear-gradient(120deg, #063e3a 0%, #087b6d 64%, #169b85 100%)",
              boxShadow: "0 22px 56px rgba(7, 82, 73, .2)",
              "&::after": {
                content: '""',
                position: "absolute",
                width: 260,
                height: 260,
                right: { xs: -140, md: -70 },
                top: { xs: -145, md: -95 },
                border: "1px solid rgba(255,255,255,.18)",
                borderRadius: "50%",
                boxShadow: "0 0 0 34px rgba(255,255,255,.04), 0 0 0 70px rgba(255,255,255,.035)",
                pointerEvents: "none",
              },
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", sm: "flex-start" }}
              spacing={2}
              sx={{ position: "relative", zIndex: 1 }}
            >
              <Box sx={{ maxWidth: 760 }}>
                <Typography
                  variant="overline"
                  sx={{ color: "rgba(255,255,255,.72)", letterSpacing: ".15em" }}
                >
                  {sectionLabel}
                </Typography>
                <Typography
                  variant="h3"
                  component="h1"
                  sx={{
                    mt: 0.5,
                    fontSize: { xs: "2rem", md: "2.8rem" },
                    fontWeight: 800,
                    lineHeight: 1.12,
                    overflowWrap: "anywhere",
                  }}
                >
                  {learningItem.title}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 2 }}>
                  {learningItem.category && (
                    <Chip
                      icon={<CategoryOutlinedIcon />}
                      label={learningItem.category}
                      sx={{ color: "white", bgcolor: "rgba(255,255,255,.13)" }}
                    />
                  )}
                  {learningItem.difficultyLevel && (
                    <Chip
                      icon={<SignalCellularAltRoundedIcon />}
                      label={learningItem.difficultyLevel}
                      sx={{ color: "white", bgcolor: "rgba(255,255,255,.13)" }}
                    />
                  )}
                  <Chip
                    icon={<PublicOutlinedIcon />}
                    label={learningItem.isGlobal ? "Available campus-wide" : "Branch learning"}
                    sx={{ color: "white", bgcolor: "rgba(255,255,255,.13)" }}
                  />
                </Stack>
              </Box>
              {canManage && (
                <Stack direction={{ xs: "row", sm: "column" }} spacing={1}>
                  <Button
                    variant="contained"
                    color="inherit"
                    startIcon={<EditOutlinedIcon />}
                    onClick={() => setEditOpen(true)}
                    sx={{ color: "primary.dark", borderRadius: 99, whiteSpace: "nowrap" }}
                  >
                    Edit resource
                  </Button>
                  <Button
                    variant="outlined"
                    color="inherit"
                    startIcon={<DeleteOutlineRoundedIcon />}
                    onClick={handleDelete}
                    sx={{ borderRadius: 99, whiteSpace: "nowrap" }}
                  >
                    Delete
                  </Button>
                </Stack>
              )}
            </Stack>
          </Box>

          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, md: 8 }}>
              <Card
                className="anits-card"
                sx={{ height: "100%", borderRadius: "24px 12px 24px 12px" }}
              >
                <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2 }}>
                    <AutoStoriesOutlinedIcon color="primary" />
                    <Typography variant="h5" component="h2" fontWeight={750}>
                      Learning overview
                    </Typography>
                  </Stack>
                  <Divider sx={{ mb: 2.5 }} />
                  <Typography
                    variant="body1"
                    sx={{ whiteSpace: "pre-wrap", lineHeight: 1.85, color: "text.secondary" }}
                  >
                    {learningItem.description || "No overview has been added yet."}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, md: 4 }}>
              <Card
                className="anits-card"
                sx={{ height: "100%", borderRadius: "12px 24px 12px 24px" }}
              >
                <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                  <Typography variant="h6" component="h2" fontWeight={750}>
                    Learning details
                  </Typography>
                  <Stack spacing={2.25} sx={{ mt: 2.5 }}>
                    <Stack direction="row" spacing={1.25} alignItems="flex-start">
                      <CategoryOutlinedIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">CATEGORY</Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {learningItem.category || "Not specified"}
                        </Typography>
                      </Box>
                    </Stack>
                    <Stack direction="row" spacing={1.25} alignItems="flex-start">
                      <PublicOutlinedIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">AVAILABILITY</Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {learningItem.isGlobal ? "Campus-wide" : "Selected branches"}
                        </Typography>
                      </Box>
                    </Stack>
                    <Stack direction="row" spacing={1.25} alignItems="flex-start">
                      <PersonOutlineRoundedIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">CREATED BY</Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {learningItem.createdBy?.fullName || "Placement team"}
                        </Typography>
                      </Box>
                    </Stack>
                    <Stack direction="row" spacing={1.25} alignItems="flex-start">
                      <CalendarMonthOutlinedIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="caption" color="text.secondary">ADDED</Typography>
                        <Typography variant="body2" fontWeight={650}>{createdDate}</Typography>
                      </Box>
                    </Stack>
                  </Stack>
                  {!learningItem.isGlobal && (
                    <Box sx={{ mt: 2.5 }}>
                      <Typography variant="caption" color="text.secondary">APPLICABLE BRANCHES</Typography>
                      <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                        {learningItem.applicableBranches?.length ? (
                          learningItem.applicableBranches.map((branch) => (
                            <Chip key={branch.id} size="small" label={branch.code || branch.name} />
                          ))
                        ) : (
                          <Typography variant="body2" color="text.secondary">No branches assigned</Typography>
                        )}
                      </Stack>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>

            <Grid size={12}>
              <Card
                className="anits-card"
                sx={{ borderRadius: "24px 12px 24px 12px" }}
              >
                <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                  <Typography variant="h6" component="h2" fontWeight={750}>
                    Curated resources
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                    Continue learning with these links selected for this subject.
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {learningItem.resourceLinks?.length ? (
                      learningItem.resourceLinks.map((resource, index) => (
                        <Button
                          key={`${resource}-${index}`}
                          component={Link}
                          href={resource}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="outlined"
                          endIcon={<OpenInNewRoundedIcon />}
                          sx={{ borderRadius: 99, textTransform: "none" }}
                        >
                          Learning resource {index + 1}
                        </Button>
                      ))
                    ) : (
                      <Typography variant="body2" color="text.secondary">
                        No external resources have been added yet.
                      </Typography>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </>
      )}

      {canManage && learningItem && (
        <CreateTopicDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          onSuccess={handleUpdateSuccess}
          onError={(message) =>
            setSnackbar({ open: true, message, severity: "error" })
          }
          topic={learningItem}
        />
      )}
      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
      />
    </Box>
  );
};

export default LearningDetailsPage;
