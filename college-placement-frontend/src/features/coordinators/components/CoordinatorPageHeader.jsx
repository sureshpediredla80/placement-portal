import { Box, Typography, Stack, Chip } from "@mui/material";

const CoordinatorPageHeader = ({ eyebrow, title, subtitle, action, chips = [] }) => (
  <Box className="anits-page-header" sx={{ alignItems: "center" }}>
    <Box>
      {eyebrow && (
        <Typography variant="caption" sx={{ color: "primary.main", fontWeight: 800, letterSpacing: "0.11em" }}>
          {eyebrow}
        </Typography>
      )}
      <Typography variant="h4" sx={{ mt: eyebrow ? 0.5 : 0, fontSize: { xs: "1.75rem", md: "2.1rem" } }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, maxWidth: 760 }}>
          {subtitle}
        </Typography>
      )}
      {chips.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
          {chips.map((chip) => (
            <Chip key={chip.label} size="small" label={chip.label} color={chip.color || "default"} variant={chip.variant || "outlined"} />
          ))}
        </Stack>
      )}
    </Box>
    {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
  </Box>
);

export default CoordinatorPageHeader;
