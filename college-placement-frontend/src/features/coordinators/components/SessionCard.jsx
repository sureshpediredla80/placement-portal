import {
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";

const SessionCard = ({ session, onViewDetails, onDelete }) => {
  const sessionDate = session.sessionDate ? new Date(session.sessionDate) : null;
  const validDate = sessionDate && !Number.isNaN(sessionDate.getTime());
  const dateDay = validDate ? sessionDate.toLocaleDateString(undefined, { day: "2-digit" }) : "--";
  const dateMonth = validDate ? sessionDate.toLocaleDateString(undefined, { month: "short" }) : "DATE";
  const dateLabel = validDate
    ? sessionDate.toLocaleString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Schedule to be announced";

  return (
    <Card
      className="anits-card"
      sx={{
        height: "100%",
        overflow: "hidden",
        borderRadius: "22px 22px 22px 8px",
        transition: "transform 220ms ease, box-shadow 220ms ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 18px 38px rgba(21, 70, 95, .13)",
        },
      }}
    >
      <Box
        sx={{
          minHeight: 118,
          px: 2.5,
          py: 2,
          display: "flex",
          alignItems: "center",
          gap: 2,
          color: "common.white",
          bgcolor: "#173c54",
          backgroundImage: "linear-gradient(115deg, #173c54 0%, #21617a 100%)",
        }}
      >
        <Box
          aria-label={validDate ? `${dateMonth} ${dateDay}` : "Date to be announced"}
          sx={{
            flex: "0 0 66px",
            textAlign: "center",
            py: 1,
            borderRadius: "16px 6px 16px 6px",
            bgcolor: "rgba(255,255,255,.13)",
            border: "1px solid rgba(255,255,255,.18)",
          }}
        >
          <Typography variant="caption" sx={{ display: "block", fontWeight: 750, letterSpacing: ".1em" }}>
            {dateMonth.toUpperCase()}
          </Typography>
          <Typography variant="h5" sx={{ fontWeight: 850, lineHeight: 1.1 }}>
            {dateDay}
          </Typography>
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="overline" sx={{ color: "rgba(255,255,255,.72)", letterSpacing: ".13em" }}>
            CAMPUS SESSION
          </Typography>
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: 780,
              lineHeight: 1.25,
              overflowWrap: "anywhere",
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 2,
              overflow: "hidden",
            }}
          >
            {session.title}
          </Typography>
        </Box>
        {onDelete && (
          <IconButton
            aria-label="Delete session"
            color="inherit"
            onClick={() => onDelete(session.id)}
            sx={{ alignSelf: "flex-start", ml: -1 }}
          >
            <DeleteOutlineRoundedIcon />
          </IconButton>
        )}
      </Box>

      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <CalendarMonthOutlinedIcon fontSize="small" color="primary" />
            <Typography variant="body2" color="text.secondary">{dateLabel}</Typography>
          </Stack>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <PersonOutlineRoundedIcon fontSize="small" color="primary" />
            <Typography variant="body2" sx={{ fontWeight: 650 }}>
              {session.speakerName || "Speaker to be announced"}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1.25} alignItems="center">
            <BusinessOutlinedIcon fontSize="small" color="primary" />
            <Typography variant="body2" color="text.secondary">
              {session.speakerOrganization || "Organization not specified"}
            </Typography>
          </Stack>
          <Button
            variant="text"
            fullWidth
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={onViewDetails}
            sx={{
              mt: 0.5,
              justifyContent: "space-between",
              borderTop: "1px solid",
              borderColor: "divider",
              borderRadius: 0,
              pt: 1.5,
              fontWeight: 750,
              textTransform: "none",
            }}
          >
            View session details
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default SessionCard;
