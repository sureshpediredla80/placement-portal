import { useEffect, useState } from "react";
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, Grid, LinearProgress, Stack, TextField, Typography
} from "@mui/material";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import {
  createAchievement, deleteAchievement, getMyAchievements, updateAchievement
} from "../api/communityApi";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const empty = {
  title: "", description: "", category: "TECHNICAL", achievementDate: "",
  issuingOrganization: "", credentialUrl: "", mediaUrl: "", visibility: "PUBLIC"
};

const AchievementsPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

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
      visibility: item.visibility || "PUBLIC",
    });
    setOpen(true);
  };

  const save = async () => {
    try {
      if (editing) await updateAchievement(editing.id, form);
      else await createAchievement(form);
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
        action={<Button variant="contained" onClick={openCreate}>Add achievement</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice("")}>{notice}</Alert>}
      {loading ? <LinearProgress /> : items.length === 0 ? (
        <Card className="anits-card"><CardContent>
          <Typography color="text.secondary">No achievements added yet.</Typography>
        </CardContent></Card>
      ) : (
        <Grid container spacing={2}>
          {items.map((item) => (
            <Grid size={{ xs: 12, md: 6 }} key={item.id}>
              <Card className="anits-card" sx={{ height: "100%" }}>
                <CardContent>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <EmojiEventsOutlinedIcon color="primary" />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6">{item.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{item.description}</Typography>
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
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Edit achievement" : "Add achievement"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField label="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <TextField label="Description" multiline minRows={3} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <TextField select label="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} SelectProps={{ native: true }}>
              {["TECHNICAL","ACADEMIC","HACKATHON","COMPETITION","INTERNSHIP","PROJECT","CERTIFICATION","AWARD","OTHER"].map((value) => <option key={value} value={value}>{value}</option>)}
            </TextField>
            <TextField type="date" label="Achievement date" value={form.achievementDate} onChange={(event) => setForm({ ...form, achievementDate: event.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField label="Issuing organization" value={form.issuingOrganization} onChange={(event) => setForm({ ...form, issuingOrganization: event.target.value })} />
            <TextField label="Credential URL" value={form.credentialUrl} onChange={(event) => setForm({ ...form, credentialUrl: event.target.value })} />
            <TextField select label="Visibility" value={form.visibility} onChange={(event) => setForm({ ...form, visibility: event.target.value })} SelectProps={{ native: true }}>
              <option value="PUBLIC">Public</option>
              <option value="CONNECTIONS">Connections</option>
              <option value="PRIVATE">Private</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={save}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AchievementsPage;
