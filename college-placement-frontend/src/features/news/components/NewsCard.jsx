import { useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  CircularProgress,
  Divider,
  IconButton,
  Stack,
  Typography,
} from "@mui/material";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import WorkOutlineRoundedIcon from "@mui/icons-material/WorkOutlineRounded";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import AuthenticatedAttachmentMedia from "../../../components/common/AuthenticatedAttachmentMedia";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

const CATEGORY_STYLES = {
  placement: {
    color: "success.dark",
    background: "rgba(46, 125, 50, .09)",
    icon: WorkOutlineRoundedIcon,
  },
  workshop: {
    color: "info.dark",
    background: "rgba(2, 136, 209, .09)",
    icon: SchoolOutlinedIcon,
  },
  exam: {
    color: "warning.dark",
    background: "rgba(237, 108, 2, .1)",
    icon: EventAvailableOutlinedIcon,
  },
  general: {
    color: "primary.main",
    background: "rgba(8, 123, 109, .08)",
    icon: CampaignOutlinedIcon,
  },
};

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "CC";

const NewsCard = ({ news, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const category = news.category?.trim() || "Uncategorized";
  const categoryStyle =
    CATEGORY_STYLES[category.toLowerCase()] || CATEGORY_STYLES.general;
  const CategoryIcon = categoryStyle.icon;
  const createdAt = dayjs(news.createdAt);
  const validDate = createdAt.isValid();
  const ageHours = validDate ? dayjs().diff(createdAt, "hour") : Infinity;
  const isNew = ageHours >= 0 && ageHours <= 48;
  const author = news.createdBy?.fullName?.trim() || "Author unavailable";

  return (
    <Card
      component="article"
      className="anits-card"
      sx={{
        position: "relative",
        height: "100%",
        overflow: "hidden",
        borderRadius: "26px 12px 26px 12px",
        border: "1px solid",
        borderColor: "divider",
        transition: "transform 220ms ease, box-shadow 220ms ease, border-color 220ms ease",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: "0 auto 0 0",
          width: 4,
          bgcolor: categoryStyle.color,
        },
        "&:hover": {
          transform: "translateY(-3px)",
          borderColor: "rgba(8,123,109,.28)",
          boxShadow: "0 18px 38px rgba(21, 70, 65, .11)",
        },
      }}
    >
      <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, pl: { xs: 2.75, sm: 3.25 } }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={1.5}
        >
          <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar
              variant="rounded"
              sx={{
                width: 46,
                height: 46,
                flex: "0 0 auto",
                borderRadius: "16px 6px 16px 6px",
                color: categoryStyle.color,
                bgcolor: categoryStyle.background,
              }}
            >
              <CategoryIcon />
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={0.75} alignItems="center" useFlexGap flexWrap="wrap">
                <Chip
                  size="small"
                  label={category}
                  sx={{
                    color: categoryStyle.color,
                    bgcolor: categoryStyle.background,
                    fontWeight: 750,
                    borderRadius: 1.5,
                  }}
                />
                {isNew && (
                  <Chip
                    size="small"
                    label="NEW"
                    color="error"
                    variant="outlined"
                    sx={{ fontWeight: 800, height: 23 }}
                  />
                )}
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.5 }}>
                OFFICIAL CAMPUS NOTICE
              </Typography>
            </Box>
          </Stack>
          {onDelete && (
            <IconButton
              aria-label={`Delete notice: ${news.title}`}
              onClick={() => onDelete(news.id)}
              color="error"
              size="small"
              sx={{ flex: "0 0 auto" }}
            >
              <DeleteOutlineRoundedIcon />
            </IconButton>
          )}
        </Stack>

        <Typography
          variant="h6"
          component="h2"
          sx={{ mt: 2.25, fontWeight: 780, lineHeight: 1.35, overflowWrap: "anywhere" }}
        >
          {news.title}
        </Typography>
        {expanded ? (
          <Collapse in timeout={220}>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1, lineHeight: 1.75, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
            >
              {news.description}
            </Typography>
          </Collapse>
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              mt: 1,
              lineHeight: 1.75,
              display: "-webkit-box",
              WebkitBoxOrient: "vertical",
              WebkitLineClamp: 3,
              overflow: "hidden",
              overflowWrap: "anywhere",
            }}
          >
            {news.description}
          </Typography>
        )}

        {news.media?.url && (
          <AuthenticatedAttachmentMedia src={news.media.url}>
            {({ url, loading, error }) => (
              <Box sx={{ mt: 2 }}>
                <Typography variant="overline" color="text.secondary" fontWeight={800}>
                  ATTACHED MEDIA
                </Typography>
                {loading && (
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 2 }}>
                    <CircularProgress size={18} />
                    <Typography variant="caption" color="text.secondary">Loading attachment…</Typography>
                  </Stack>
                )}
                {error && <Alert severity="error" sx={{ mt: 0.75 }}>{error}</Alert>}
                {url && news.media.contentType?.startsWith("image/") && (
                  <Box
                    component="img"
                    src={url}
                    alt={news.media.fileName || `Media attached to ${news.title}`}
                    loading="lazy"
                    sx={{
                      display: "block",
                      width: "100%",
                      maxHeight: 280,
                      objectFit: "contain",
                      mt: 0.75,
                      borderRadius: "18px 7px 18px 7px",
                      bgcolor: "rgba(8,123,109,.045)",
                    }}
                  />
                )}
                {url && news.media.contentType?.startsWith("video/") && (
                  <Box
                    component="video"
                    src={url}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={news.media.fileName || `Video attached to ${news.title}`}
                    sx={{
                      display: "block",
                      width: "100%",
                      maxHeight: 300,
                      mt: 0.75,
                      borderRadius: "18px 7px 18px 7px",
                      bgcolor: "common.black",
                    }}
                  />
                )}
                {url && news.media.contentType === "application/pdf" && (
                  <Button
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    startIcon={<InsertDriveFileOutlinedIcon />}
                    variant="outlined"
                    sx={{ mt: 0.75, maxWidth: "100%", textTransform: "none", borderRadius: 2 }}
                  >
                    Open {news.media.fileName || "PDF attachment"}
                  </Button>
                )}
              </Box>
            )}
          </AuthenticatedAttachmentMedia>
        )}

        <Divider sx={{ my: 1.75 }} />
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Stack direction="row" spacing={0.75} alignItems="center" sx={{ minWidth: 0 }}>
            <Avatar sx={{ width: 28, height: 28, bgcolor: "primary.main", fontSize: 11, fontWeight: 800 }}>
              {getInitials(author)}
            </Avatar>
            <Typography variant="caption" color="text.secondary" noWrap>
              {author} · {validDate ? `${createdAt.format("D MMM YYYY")} · ${createdAt.fromNow()}` : "date unavailable"}
            </Typography>
          </Stack>
          <Button
            size="small"
            endIcon={<ArrowDownwardRoundedIcon sx={{ transform: expanded ? "rotate(180deg)" : "none", transition: "transform 180ms ease" }} />}
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
            sx={{ flex: "0 0 auto", borderRadius: 99, fontWeight: 700, textTransform: "none" }}
          >
            {expanded ? "Show less" : "Read full notice"}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default NewsCard;
