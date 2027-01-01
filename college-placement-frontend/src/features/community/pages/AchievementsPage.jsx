import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, LinearProgress, Stack, TextField, Typography
} from "@mui/material";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import {
  createAchievement, deleteAchievement, getMyAchievements, updateAchievement,
  uploadAchievementImage
} from "../api/communityApi";
import AuthenticatedMedia from "../../../components/common/AuthenticatedMedia";
import StudentPageHeader from "../../students/components/StudentPageHeader";
import DirectionAwareCard from "../../../components/motion/DirectionAwareCard";
import SpringButton from "../../../components/motion/SpringButton";

const empty = {
  title: "", description: "", category: "TECHNICAL", achievementDate: "",
  issuingOrganization: "", credentialUrl: "", mediaUrl: "", mediaKey: "", visibility: "PUBLIC"
};

const MotionTypography = motion.create(Typography);

const AchievementsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageFileName, setImageFileName] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getMyAchievements(0, 50);
      setItems(data.content || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load achievements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(load, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(empty);
    setImageFileName("");
    setOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "TECHNICAL",
      achievementDate: item.achievementDate || "",
      issuingOrganization: item.issuingOrganization || "",
      credentialUrl: item.credentialUrl || "",
      mediaUrl: item.mediaUrl || "",
      mediaKey: "",
      visibility: item.visibility || "PUBLIC",
    });
    setImageFileName("");
    setOpen(true);
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const uploaded = await uploadAchievementImage(file);
      setForm((current) => ({ ...current, mediaKey: uploaded.mediaKey, mediaUrl: "" }));
      setImageFileName(uploaded.fileName);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to upload achievement image.");
    } finally {
      setUploadingImage(false);
      event.target.value = "";
    }
  };

  const save = async () => {
    if (!form.title.trim() || !form.description.trim() || !form.achievementDate || uploadingImage) return;
    try {
      const payload = { ...form, title: form.title.trim(), description: form.description.trim() };
      if (editing) await updateAchievement(editing.id, payload);
      else await createAchievement(payload);
      setOpen(false);
      setNotice(editing ? "Achievement updated." : "Achievement added.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save achievement.");
    }
  };

  const remove = async (id) => {
    try {
      await deleteAchievement(id);
      setItems((current) => current.filter((item) => item.id !== id));
      setNotice("Achievement deleted.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete achievement.");
    }
  };

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="ACHIEVEMENT PORTFOLIO"
        title="My achievements"
        subtitle="Showcase internships, projects, awards and academic milestones."
        action={<SpringButton variant="contained" onClick={openCreate}>Add achievement</SpringButton>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
      {loading ? <LinearProgress /> : items.length === 0 ? (
        <Card className="anits-card"><CardContent>
          <Typography color="text.secondary">No achievements added yet.</Typography>
        </CardContent></Card>
      ) : (
        <Grid container spacing={2} className="anits-stagger">
          {items.map((item) => (
            <Grid size={{ xs: 12, md: 6 }} key={item.id}>
              <DirectionAwareCard className="anits-card" sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <EmojiEventsOutlinedIcon color="primary" />
                    <Box sx={{ flex: 1 }}>
                      <MotionTypography variant="h6" layoutId={`achievement-title-${item.id}`}>
                        {item.title}
                      </MotionTypography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{item.description}</Typography>
                      {item.mediaUrl && (
                        <AuthenticatedMedia src={item.mediaUrl}>
                          {(imageUrl) => imageUrl ? (
                            <Box
                              component="img"
                              src={imageUrl}
                              alt={`${item.title} achievement`}
                              sx={{ display: "block", width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 2, mt: 1.5 }}
                            />
                          ) : null}
                        </AuthenticatedMedia>
                      )}
                      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                        <Chip size="small" label={item.category} />
                        <Chip size="small" label={item.visibility} variant="outlined" />
                      </Stack>
                      <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                        {item.achievementDate}{item.issuingOrganization ? ` • ${item.issuingOrganization}` : ""}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                        <Button size="small" onClick={() => openEdit(item)}>Edit</Button>
                        <Button size="small" color="error" onClick={() => remove(item.id)}>Delete</Button>
                      </Stack>
                    </Box>
                  </Stack>
                </CardContent>
              </DirectionAwareCard>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>
          {editing ? "Edit achievement" : "Add achievement"}
          {editing && (
            <MotionTypography
              component="div"
              variant="subtitle2"
              layoutId={`achievement-title-${editing.id}`}
              sx={{ mt: 0.5, color: "text.secondary" }}
            >
              {editing.title}
            </MotionTypography>
          )}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField required label="Title" inputProps={{ maxLength: 150 }} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <TextField required label="Description" multiline minRows={3} inputProps={{ maxLength: 2000 }} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <TextField select label="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} SelectProps={{ native: true }}>
              {["TECHNICAL","ACADEMIC","HACKATHON","COMPETITION","INTERNSHIP","PROJECT","CERTIFICATION","AWARD","OTHER"].map((value) => <option key={value} value={value}>{value}</option>)}
            </TextField>
            <TextField type="date" label="Achievement date" value={form.achievementDate} onChange={(event) => setForm({ ...form, achievementDate: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Issuing organization" inputProps={{ maxLength: 150 }} value={form.issuingOrganization} onChange={(event) => setForm({ ...form, issuingOrganization: event.target.value })} />
            <TextField label="Credential URL" inputProps={{ maxLength: 255 }} value={form.credentialUrl} onChange={(event) => setForm({ ...form, credentialUrl: event.target.value })} />
            <Button component="label" variant="outlined" disabled={uploadingImage}>
              {uploadingImage ? "Uploading image..." : "Upload achievement image"}
              <input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} />
            </Button>
            {imageFileName && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Chip label={imageFileName} onDelete={() => {
                  setForm((current) => ({ ...current, mediaKey: "", mediaUrl: "" }));
                  setImageFileName("");
                }} />
              </Stack>
            )}
            {form.mediaUrl && !imageFileName && (
              <Stack spacing={1}>
                <AuthenticatedMedia src={form.mediaUrl}>
                  {(imageUrl) => imageUrl ? (
                    <Box
                      component="img"
                      src={imageUrl}
                      alt="Current achievement image"
                      sx={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 2 }}
                    />
                  ) : null}
                </AuthenticatedMedia>
                <Button size="small" onClick={() => setForm((current) => ({ ...current, mediaUrl: "" }))}>
                  Remove current image
                </Button>
              </Stack>
            )}
            <TextField select label="Visibility" value={form.visibility} onChange={(event) => setForm({ ...form, visibility: event.target.value })} SelectProps={{ native: true }}>
              <option value="PUBLIC">Public</option>
              <option value="CONNECTIONS">Connections</option>
              <option value="PRIVATE">Private</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <SpringButton
            variant="contained"
            onClick={save}
            disabled={uploadingImage || !form.title.trim() || !form.description.trim() || !form.achievementDate}
          >
            Save
          </SpringButton>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AchievementsPage;
