import { Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import AdminPageHeader from "../components/AdminPageHeader";

const AdminSettingsPage = () => (
  <Box className="anits-page">
    <AdminPageHeader
      eyebrow="SYSTEM SETTINGS"
      title="Institutional configuration"
      subtitle="Read-only visibility of configuration areas supported by the current system."
    />
    <Card className="anits-card">
      <CardContent>
        <Typography variant="h6" sx={{ mb: 1.5 }}>Configuration status</Typography>
        <Stack spacing={1.5}>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography>Database migration strategy</Typography>
            <Chip size="small" label="Flyway with Hibernate update" variant="outlined" />
          </Stack>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography>Backend authentication</Typography>
            <Chip size="small" label="Spring Security with JWT" color="success" variant="outlined" />
          </Stack>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Typography>Community media storage</Typography>
            <Chip size="small" label="Local server filesystem" variant="outlined" />
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ pt: 1 }}>
            Runtime secrets and infrastructure settings are intentionally not displayed or editable in this interface.
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  </Box>
);

export default AdminSettingsPage;
