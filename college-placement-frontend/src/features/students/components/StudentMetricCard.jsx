import { Card, CardContent, Stack, Box, Typography, LinearProgress } from "@mui/material";

const StudentMetricCard = ({ icon, label, value, helper, color = "primary.main", progress }) => (
  <Card
    className="anits-card"
    sx={{
      height: "100%",
      borderTop: "3px solid",
      borderTopColor: color,
      animationDelay: "80ms",
    }}
  >
    <CardContent sx={{ p: { xs: 2, sm: 2.5 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800, letterSpacing: "0.06em" }}>
            {label}
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.75, fontSize: { xs: "1.75rem", md: "2.15rem" } }}>
            {value}
          </Typography>
          {helper && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {helper}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: 2.5,
            display: "grid",
            placeItems: "center",
            bgcolor: `${color}12`,
            color,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
      </Stack>
      {typeof progress === "number" && (
        <LinearProgress
          variant="determinate"
          value={progress}
          sx={{ mt: 2, height: 6, borderRadius: 99, bgcolor: "grey.100", "& .MuiLinearProgress-bar": { borderRadius: 99 } }}
        />
      )}
    </CardContent>
  </Card>
);

export default StudentMetricCard;
