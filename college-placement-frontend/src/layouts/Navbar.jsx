import { useState, useEffect } from "react";

import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Badge,
  Tooltip,
  Divider,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Notifications,

  Logout,
  Person,
} from "@mui/icons-material";

import {
  getUnreadCount,
} from "../services/notificationService";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthContext } from "../hooks/useAuthContext";

import { getInitials } from "../utils/helpers";
import { ROUTES } from "../constants/routes";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);




  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);

  const handleProfile = () => {
    handleMenuClose();
    if (user?.role === "ROLE_ADMIN") {
      navigate(ROUTES.ADMIN_DASHBOARD); // or ADMIN_PROFILE if you have one
    } else if (user?.role === "ROLE_COORDINATOR") {
      navigate(ROUTES.COORDINATOR_PROFILE);
    } else {
      navigate(ROUTES.STUDENT_PROFILE);
    }
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
  };
  const loadNotifications = async () => {
    setNotificationLoading(true);
    try {
      const count = await getUnreadCount();
      setUnreadCount(count);
    } catch (err) {
      console.error(err);
    } finally {
      setNotificationLoading(false);
    }
  };
  useEffect(() => {
    const timeoutId = window.setTimeout(loadNotifications, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const handleNotificationOpen = () => {
    if (
        location.pathname === ROUTES.STUDENT_NOTIFICATIONS ||
        location.pathname === ROUTES.COORDINATOR_NOTIFICATIONS ||
        location.pathname === ROUTES.ADMIN_NOTIFICATIONS
    ) {
      navigate(-1);
      return;
    }

    if (user?.role === "ROLE_STUDENT") {
      navigate(ROUTES.STUDENT_NOTIFICATIONS);
    } else if (user?.role === "ROLE_COORDINATOR") {
      navigate(ROUTES.COORDINATOR_NOTIFICATIONS);
    } else if (user?.role === "ROLE_ADMIN") {
      navigate(ROUTES.ADMIN_NOTIFICATIONS);
    }
  };

  return (
      <AppBar
          position="fixed"
          elevation={0}
          sx={{
            bgcolor: "rgba(255,255,255,.88)",
            color: "text.primary",
            borderBottom: "1px solid",
            borderColor: "divider",
            backdropFilter: "blur(18px)",
            WebkitBackdropFilter: "blur(18px)",
            zIndex: (theme) => theme.zIndex.drawer + 1,
          }}
      >
        <Toolbar sx={{ minHeight: { xs: 64, sm: 72 }, px: { xs: 1.5, sm: 3 } }}>
          {/* Mobile hamburger */}
          <IconButton
              edge="start"
              onClick={onMenuClick}
              aria-label="Open navigation"
              sx={{
                mr: 1.25,
                display: { xs: "inline-flex", md: "none" },
              }}
          >
            <MenuIcon />
          </IconButton>

          {/* Page title spacer */}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography
              variant="subtitle1"
              noWrap
              sx={{ display: { xs: "none", sm: "block" }, fontSize: "0.95rem" }}
            >
              ANITS Placement Portal
            </Typography>
          </Box>

          {/* Notifications */}
          <Tooltip title="Notifications">
            <IconButton
                sx={{ mr: 1 }}
                onClick={handleNotificationOpen}
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            >
              <Badge
                  badgeContent={unreadCount}
                  color="error"
                  max={99}
                  invisible={notificationLoading && unreadCount === 0}
              >
                <Notifications />
              </Badge>
            </IconButton>
          </Tooltip>

          {/* User Avatar */}
          <Tooltip title="Account">
            <IconButton onClick={handleMenuOpen} aria-label="Open account menu" sx={{ p: 0.5 }}>
              <Avatar
                  sx={{
                    bgcolor: "primary.main",
                    width: 36,
                    height: 36,
                    fontSize: 14,
                    fontWeight: 700,
                  }}
              >
                {getInitials(user?.name || user?.username || "U")}
              </Avatar>
            </IconButton>
          </Tooltip>


          {/* Dropdown Menu */}
          <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              PaperProps={{ sx: { mt: 1, minWidth: 200 } }}
          >
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {user?.name || user?.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
            <Divider />
            <MenuItem onClick={handleProfile}>
              <Person fontSize="small" sx={{ mr: 1 }} />
              Profile
            </MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
              <Logout fontSize="small" sx={{ mr: 1 }} />
              Logout
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
  );
};

export default Navbar;