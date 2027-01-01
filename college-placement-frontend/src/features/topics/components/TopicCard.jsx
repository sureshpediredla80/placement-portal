import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";
import ArrowOutwardRoundedIcon from "@mui/icons-material/ArrowOutwardRounded";
import AutoStoriesOutlinedIcon from "@mui/icons-material/AutoStoriesOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import SignalCellularAltRoundedIcon from "@mui/icons-material/SignalCellularAltRounded";

const TopicCard = ({ topic, onViewDetails }) => {
  const createdDate = topic.createdAt ? new Date(topic.createdAt) : null;
  const createdLabel =
    createdDate && !Number.isNaN(createdDate.getTime())
      ? createdDate.toLocaleDateString()
      : "Recently added";

  return (
    <Card
      className="anits-card"
      sx={{
        height: "100%",
        overflow: "hidden",
        borderRadius: "28px 12px 28px 12px",
        transition: "transform 220ms ease, box-shadow 220ms ease",
        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 18px 38px rgba(7, 82, 73, .13)",
        },
      }}
    >
      <CardActionArea
        onClick={() => onViewDetails(topic.id)}
        aria-label={`Open learning resource: ${topic.title}`}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
          "& .MuiCardActionArea-focusHighlight": { opacity: 0 },
          "&:focus-visible": { outline: "3px solid", outlineColor: "primary.main", outlineOffset: -3 },
        }}
      >
        <Box
          sx={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 112,
            px: 2.5,
            py: 2,
            overflow: "hidden",
            bgcolor: "rgba(8,123,109,.075)",
            "&::after": {
              content: '""',
              position: "absolute",
              width: 130,
              height: 130,
              right: -48,
              top: -65,
              border: "1px solid rgba(8,123,109,.14)",
              borderRadius: "50%",
              boxShadow: "0 0 0 18px rgba(8,123,109,.035)",
            },
          }}
        >
          <Box
            sx={{
              width: 56,
              height: 56,
              display: "grid",
              placeItems: "center",
              borderRadius: "18px 8px 18px 8px",
              bgcolor: "primary.main",
              color: "common.white",
              boxShadow: "0 9px 20px rgba(8,123,109,.2)",
            }}
          >
            <AutoStoriesOutlinedIcon />
          </Box>
          <Stack direction="row" spacing={0.75} alignItems="center">
            {topic.isGlobal && (
              <Chip size="small" label="Campus-wide" color="primary" variant="outlined" />
            )}
            {topic.category && (
              <Chip
                size="small"
                label={topic.category}
                sx={{ maxWidth: 132, bgcolor: "background.paper" }}
              />
            )}
          </Stack>
        </Box>

        <CardContent sx={{ flex: 1, display: "flex", flexDirection: "column", p: 2.5 }}>
          <Typography
            variant="h6"
            component="h2"
            sx={{ fontWeight: 780, lineHeight: 1.3, overflowWrap: "anywhere" }}
          >
            {topic.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1,
              lineHeight: 1.65,
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 2,
              overflow: "hidden",
            }}
          >
            {topic.description || "Explore this subject and build skills for your career journey."}
          </Typography>

          <Stack
            direction="row"
            justifyContent="space-between"
            spacing={1}
            sx={{ mt: 2.25, mb: 2 }}
          >
            <Stack direction="row" spacing={0.75} alignItems="center">
              <SignalCellularAltRoundedIcon fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">
                {topic.difficultyLevel || "All levels"}
              </Typography>
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center">
              <CalendarMonthOutlinedIcon fontSize="small" color="action" />
              <Typography variant="caption" color="text.secondary">{createdLabel}</Typography>
            </Stack>
          </Stack>

          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              mt: "auto",
              pt: 1.5,
              borderTop: "1px solid",
              borderColor: "divider",
              color: "primary.main",
              fontWeight: 750,
            }}
          >
            <Typography variant="body2" fontWeight={750}>Explore learning resource</Typography>
            <ArrowOutwardRoundedIcon fontSize="small" />
          </Stack>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

export default TopicCard;
