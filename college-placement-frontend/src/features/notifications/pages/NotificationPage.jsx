import { useEffect, useState } from "react";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import { getNotifications, markAsRead } from "../../../services/notificationService";
import AppPagination from "../../../components/common/AppPagination";
import AppEmptyState from "../../../components/common/AppEmptyState";
import StudentPageHeader from "../../students/components/StudentPageHeader";
import AnimatedStateIcon from "../../../components/motion/AnimatedStateIcon";

const NotificationPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const loadNotifications = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getNotifications(page, size);
      setNotifications(response.content || []);
      setTotalPages(response.totalPages || 0);
      setTotalElements(response.totalElements || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(loadNotifications, 0);
    return () => window.clearTimeout(timeoutId);
  }, [page, size]);

  const handleNotificationClick = async (notification) => {
    if (notification.isRead) return;
    try {
      await markAsRead(notification.id);
      await loadNotifications();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update notification.");
    }
  };

  return (
    <Box className="anits-page">
      <StudentPageHeader
        eyebrow="UPDATES"
        title="Notifications"
        subtitle="Placement and campus updates that require your attention."
        chips={[{ label: `${totalElements} notifications` }]}
      />
      {error && <Typography variant="body2" color="error" sx={{ mb: 2 }}>{error}</Typography>}
      {loading ? (
        <LinearProgress sx={{ my: 3, borderRadius: 99 }} />
      ) : notifications.length === 0 ? (
        <AppEmptyState icon={<NotificationsNoneOutlinedIcon sx={{ fontSize: 56, color: "primary.main" }} />} message="No notifications found." />
      ) : (
        <Stack spacing={1.25} className="anits-stagger">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className="anits-card"
              onClick={() => handleNotificationClick(notification)}
              onKeyDown={(event) => {
                if (!notification.isRead && (event.key === "Enter" || event.key === " ")) {
                  event.preventDefault();
                  handleNotificationClick(notification);
                }
              }}
              role={notification.isRead ? undefined : "button"}
              tabIndex={notification.isRead ? undefined : 0}
              aria-label={notification.isRead ? undefined : `Mark ${notification.title} as read`}
              sx={{
                cursor: notification.isRead ? "default" : "pointer",
                borderLeft: "4px solid",
                borderLeftColor: notification.isRead ? "divider" : "primary.main",
                bgcolor: notification.isRead ? "background.paper" : "rgba(8,123,109,.045)",
              }}
            >
              <CardContent sx={{ py: 1.75, "&:last-child": { pb: 1.75 } }}>
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <Avatar sx={{ width: 40, height: 40, bgcolor: notification.isRead ? "grey.200" : "primary.main", color: notification.isRead ? "text.secondary" : "white" }}>
                    <AnimatedStateIcon
                      state={notification.isRead ? "read" : "unread"}
                      icon={notification.isRead
                        ? <CheckCircleOutlineRoundedIcon fontSize="small" />
                        : <NotificationsNoneOutlinedIcon fontSize="small" />}
                    />
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Stack direction="row" justifyContent="space-between" spacing={1}>
                      <Typography variant="subtitle1">{notification.title}</Typography>
                      {!notification.isRead && <Chip size="small" label="New" color="primary" />}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {notification.message}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                      {notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ""}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
      <AppPagination
        page={page + 1}
        totalPages={totalPages}
        totalElements={totalElements}
        size={size}
        onPageChange={(newPage) => setPage(newPage - 1)}
        onSizeChange={(newSize) => { setSize(newSize); setPage(0); }}
      />
    </Box>
  );
};

export default NotificationPage;
