import { Box, Stack, Typography } from "@mui/material";

const BrandLockup = ({ inverted = false, size = 44 }) => (
  <Stack direction="row" spacing={1.25} sx={{ minWidth: 0, alignItems: "center" }}>
    <Box
      component="img"
      src="/brand/campus-connect-mark.png"
      alt=""
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        objectFit: "cover",
        borderRadius: 2.5,
        backgroundColor: "#FFFFFF",
        boxShadow: "0 5px 16px rgba(7, 53, 49, 0.14)",
      }}
    />
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="subtitle1"
        noWrap
        sx={{
          color: inverted ? "#FFFFFF" : "text.primary",
          fontWeight: 800,
          lineHeight: 1.2,
          fontSize: { xs: "0.95rem", sm: "1rem" },
        }}
      >
        Campus Connect
      </Typography>
      <Typography
        variant="caption"
        noWrap
        sx={{
          display: { xs: "none", sm: "block" },
          color: inverted ? "rgba(255,255,255,0.72)" : "text.secondary",
          fontWeight: 600,
          letterSpacing: "0.025em",
        }}
      >
        Placement Management System
      </Typography>
    </Box>
  </Stack>
);

export default BrandLockup;
