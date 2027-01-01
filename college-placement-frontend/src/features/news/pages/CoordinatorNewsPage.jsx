import { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import AppSnackbar from "../../../components/common/AppSnackbar";
import { deleteNews } from "../api/newsApi";
import CreateNewsDialog from "../components/CreateNewsDialog";
import NoticeBoardFeed from "../components/NoticeBoardFeed";
import useNews from "../hooks/useNews";
import CoordinatorPageHeader from "../../coordinators/components/CoordinatorPageHeader";

const CoordinatorNewsPage = () => {
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const { news, loading, error, fetchNews } = useNews(0, 50);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedNewsId, setSelectedNewsId] = useState(null);

  const handleConfirmDelete = async () => {
    try {
      await deleteNews(selectedNewsId);
      await fetchNews();
      setSnackbar({
        open: true,
        message: "Notice removed from the board.",
        severity: "success",
      });
      setDeleteDialogOpen(false);
      setSelectedNewsId(null);
    } catch (deleteError) {
      console.error(deleteError);
      setSnackbar({
        open: true,
        message:
          deleteError.response?.data?.message ||
          "Unable to remove this notice.",
        severity: "error",
      });
    }
  };

  const handleCreateSuccess = async () => {
    await fetchNews();
    setSnackbar({
      open: true,
      message: "Campus notice published successfully.",
      severity: "success",
    });
  };

  return (
    <Box className="anits-page">
      <CoordinatorPageHeader
        eyebrow="CAMPUS COMMUNICATIONS"
        title="Campus Notice Board"
        subtitle="Publish timely placement updates and official campus announcements."
        chips={[{ label: `${news.length} official notices`, color: "primary" }]}
        action={
          <Button
            variant="contained"
            startIcon={<AddCircleOutlineRoundedIcon />}
            onClick={() => setOpenCreateDialog(true)}
            sx={{ borderRadius: 99, px: 2.25, py: 1.1 }}
          >
            Publish a notice
          </Button>
        }
      />

      <NoticeBoardFeed
        news={news}
        loading={loading}
        error={error}
        onDelete={(id) => {
          setSelectedNewsId(id);
          setDeleteDialogOpen(true);
        }}
      />

      <CreateNewsDialog
        open={openCreateDialog}
        onClose={() => setOpenCreateDialog(false)}
        onSuccess={handleCreateSuccess}
        onError={(createError) =>
          setSnackbar({
            open: true,
            message:
              createError?.response?.data?.message ||
              createError?.message ||
              "Unable to publish the notice. Please try again.",
            severity: "error",
          })
        }
      />

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{ sx: { borderRadius: "24px 10px 24px 10px" } }}
      >
        <DialogTitle>Remove campus notice?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This notice will be removed from the board for all users.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDeleteDialogOpen(false)}>Keep notice</Button>
          <Button color="error" variant="contained" onClick={handleConfirmDelete}>
            Remove notice
          </Button>
        </DialogActions>
      </Dialog>

      <AppSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
      />
    </Box>
  );
};

export default CoordinatorNewsPage;
