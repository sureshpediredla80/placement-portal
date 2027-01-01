import { Box, CircularProgress, Typography } from "@mui/material";

/**
 * AppLoader — full-screen centered loading spinner.
 * @param {string} message - optional loading message
 */
const AppLoader = ({ message = "Loading..." }) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "min(320px, 50vh)",
        gap: 2,
        px: 3,
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          display: "grid",
          placeItems: "center",
          borderRadius: "50%",
          bgcolor: "rgba(23, 105, 170, 0.055)",
          border: "1px solid",
          borderColor: "primary.100",
          animation: "anits-loader-pulse 1.8s ease-in-out infinite",
          "@keyframes anits-loader-pulse": {
            "0%, 100%": { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(23,105,170,.12)" },
            "50%": { transform: "scale(1.04)", boxShadow: "0 0 0 10px rgba(23,105,170,0)" },
          },
        }}
      >
        <CircularProgress size={42} thickness={3.5} />
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650 }}>
        {message}
      </Typography>
    </Box>
  );
};

export default AppLoader;
