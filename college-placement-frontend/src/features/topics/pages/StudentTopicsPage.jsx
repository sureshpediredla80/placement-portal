import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Grid,
  LinearProgress,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import AppSnackbar from "../../../components/common/AppSnackbar";
import AppEmptyState from "../../../components/common/AppEmptyState";
import AppPagination from "../../../components/common/AppPagination";
import { getTopics, getTopicById, getGlobalTopics, getTopicsByBranch } from "../api/topicApi";
import TopicCard from "../components/TopicCard";
import TopicDetailsDialog from "../components/TopicDetailsDialog";
import { getBranches } from "../../branches/api/branchApi";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentTopicsPage = () => {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(6);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [openDetailsDialog, setOpenDetailsDialog] = useState(false);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  useEffect(() => {
    getBranches().then(setBranches).catch(() => setBranches([]));
  }, []);

  useEffect(() => {
    let active = true;
    const fetchTopics = async () => {
      setLoading(true);
      setError("");
      try {
        let data;
        if (activeTab === "global") data = await getGlobalTopics(page, size);
        else if (activeTab === "branch" && selectedBranch) data = await getTopicsByBranch(selectedBranch, page, size);
        else data = await getTopics(page, size);
        if (active) {
          setTopics(data.content || []);
          setTotalPages(data.totalPages || 0);
          setTotalElements(data.totalElements || 0);
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message || "Failed to load learning topics.");
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchTopics();
    return () => { active = false; };
  }, [activeTab, selectedBranch, page, size]);

  const handleViewDetails = async (topicId) => {
    try {
      setSelectedTopic(await getTopicById(topicId));
      setOpenDetailsDialog(true);
    } catch {
      setSnackbar({ open: true, message: "Failed to load topic details.", severity: "error" });
    }
  };

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="LEARNING & PREPARATION"
        title="Placement learning topics"
        subtitle="Explore global and branch-specific preparation material."
        chips={[{ label: `${totalElements} topics` }]}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} alignItems={{ xs: "stretch", md: "center" }} sx={{ mb: 2.5 }}>
        <ToggleButtonGroup exclusive value={activeTab} onChange={(event, value) => {
          if (value) {
            setActiveTab(value);
            setPage(0);
          }
        }} sx={{ alignSelf: "flex-start" }}>
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="global">Global</ToggleButton>
          <ToggleButton value="branch">Branch</ToggleButton>
        </ToggleButtonGroup>
        {activeTab === "branch" && (
          <TextField
            select
            size="small"
            label="Academic branch"
            value={selectedBranch}
            onChange={(event) => {
              setSelectedBranch(event.target.value);
              setPage(0);
            }}
            sx={{ minWidth: { xs: "100%", md: 230 } }}
          >
            {branches.map((branch) => (
              <MenuItem key={branch.id} value={branch.id}>{branch.name}</MenuItem>
            ))}
          </TextField>
        )}
      </Stack>

      {loading ? (
        <LinearProgress sx={{ my: 3, borderRadius: 99 }} />
      ) : topics.length === 0 ? (
        <AppEmptyState icon={<MenuBookOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />} message="No learning topics are available for this view." />
      ) : (
        <Grid container spacing={2}>
          {topics.map((topic) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={topic.id}>
              <TopicCard topic={topic} onViewDetails={handleViewDetails} />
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
      <TopicDetailsDialog open={openDetailsDialog} onClose={() => setOpenDetailsDialog(false)} topic={selectedTopic} />
      <AppSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} />
    </Box>
  );
};

export default StudentTopicsPage;
