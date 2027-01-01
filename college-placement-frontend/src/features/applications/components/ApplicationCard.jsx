import { Avatar, Box, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import WorkOutlineIcon from "@mui/icons-material/WorkOutlineOutlined";
import EventOutlinedIcon from "@mui/icons-material/EventOutlined";

const ApplicationCard = ({ application }) => {
  const status = application.status || "APPLIED";
  const color = status === "SELECTED" ? "success" : status === "REJECTED" ? "error" : "primary";
  return (
    <Card className="anits-card" sx={{ height: "100%" }}>
      <Box sx={{ height: 4, bgcolor: `${color}.main` }} />
      <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar variant="rounded" sx={{ bgcolor: "primary.main", borderRadius: 2.5 }}>
              {application.companyName?.[0]?.toUpperCase() || "C"}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" noWrap sx={{ fontSize: "1.05rem" }}>{application.companyName}</Typography>
              <Typography variant="body2" color="text.secondary" noWrap>{application.roleOffered}</Typography>
            </Box>
          </Stack>
          <Chip size="small" label={status} color={color} variant={status === "APPLIED" ? "outlined" : "filled"} />
        </Stack>

        <Stack spacing={1.25} sx={{ mt: 2.5 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <WorkOutlineIcon fontSize="small" color="action" />
            <Typography variant="body2">
              <strong>{application.packageOffered ? `${(application.packageOffered / 100000).toFixed(1)} LPA` : "Package N/A"}</strong>
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <EventOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              Applied {application.applicationDate ? new Date(application.applicationDate).toLocaleDateString() : "—"}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <EventOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" color="text.secondary">
              Drive {application.driveDate ? new Date(application.driveDate).toLocaleDateString() : "—"}
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ApplicationCard;
