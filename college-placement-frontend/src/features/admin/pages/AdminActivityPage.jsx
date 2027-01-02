import { Alert, Box, Paper, Stack, Typography } from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AdminPageHeader from "../components/AdminPageHeader";
import AdminSystemOperations from "../components/AdminSystemOperations";

const AdminActivityPage = () => {
  return (
    <Box className="anits-page" sx={{ maxWidth: 1440, mx: "auto" }}>
      <AdminPageHeader
        eyebrow="SYSTEM ACTIVITY"
        title="System activity"
        subtitle="Run account and academic workflows from one administrative workspace, and review the system audit records currently available."
      />

      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 3,
          borderRadius: 3,
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <InfoOutlinedIcon color="primary" sx={{ mt: 0.2 }} />
          <Box>
            <Typography fontWeight={750}>Administrative operations</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
              User provisioning, student lifecycle controls, and rate-limit auditing are grouped below.
              These actions retain their existing confirmation flows and permissions.
            </Typography>
          </Box>
        </Stack>
      </Paper>

      <AdminSystemOperations />

      <Alert severity="info" sx={{ mt: 3, borderRadius: 2.5 }}>
        General administrative audit history is not currently persisted. Rate-limit events are available
        under Security and audit.
      </Alert>
    </Box>
  );
};

export default AdminActivityPage;
