import { useEffect, useState } from "react";
import { Alert, Box, Button, Grid, LinearProgress } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import AppSnackbar from "../../../components/common/AppSnackbar";
import AppEmptyState from "../../../components/common/AppEmptyState";
import AppPagination from "../../../components/common/AppPagination";
import { getMyCertificates, deleteCertificate } from "../api/certificateApi";
import UploadCertificateDialog from "../components/UploadCertificateDialog";
import CertificateTemplateCard from "../components/CertificateTemplateCard";
import StudentPageHeader from "../../students/components/StudentPageHeader";

const StudentCertificatesPage = () => {
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(6);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });

  const fetchCertificates = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getMyCertificates(page, size);
      setCertificates(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load certificates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(fetchCertificates, 0);
    return () => window.clearTimeout(timeoutId);
  }, [page, size]);

  const handleDeleteCertificate = async (certificateId) => {
    try {
      await deleteCertificate(certificateId);
      setSnackbar({ open: true, message: "Certificate deleted successfully.", severity: "success" });
      await fetchCertificates();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.message || err.message || "Failed to delete certificate.", severity: "error" });
    }
  };

  const showSnackbar = (message, severity) => setSnackbar({ open: true, message, severity });

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="CREDENTIALS"
        title="Certificates"
        subtitle="Upload, review and manage your placement and professional certificates."
        chips={[{ label: `${totalElements} certificates` }]}
        action={
          <Button variant="contained" startIcon={<CloudUploadOutlinedIcon />} onClick={() => setOpenUploadDialog(true)}>
            Upload certificate
          </Button>
        }
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading ? (
        <LinearProgress sx={{ my: 3, borderRadius: 99 }} />
      ) : certificates.length === 0 ? (
        <AppEmptyState
          icon={<CloudUploadOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />}
          message="No certificates uploaded yet."
          action={<Button variant="contained" startIcon={<CloudUploadOutlinedIcon />} onClick={() => setOpenUploadDialog(true)}>Upload certificate</Button>}
        />
      ) : (
        <Grid container spacing={2} className="anits-stagger">
          {certificates.map((certificate) => (
            <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={certificate.id}>
              <CertificateTemplateCard certificate={certificate} onDelete={handleDeleteCertificate} showDelete />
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
      <UploadCertificateDialog
        open={openUploadDialog}
        onClose={() => setOpenUploadDialog(false)}
        onSuccess={async () => {
          setOpenUploadDialog(false);
          if (page === 0) await fetchCertificates();
          else setPage(0);
        }}
        showSnackbar={showSnackbar}
      />
      <AppSnackbar open={snackbar.open} message={snackbar.message} severity={snackbar.severity} onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))} />
    </Box>
  );
};

export default StudentCertificatesPage;
