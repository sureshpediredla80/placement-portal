import { useNavigate, useLocation } from "react-router-dom";
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Box,
  Typography,
  Divider,
  useMediaQuery,
  useTheme,
  Avatar,
  Stack,
  Chip,
} from "@mui/material";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import EmojiEventsOutlinedIcon from "@mui/icons-material/EmojiEventsOutlined";
import ForumOutlinedIcon from "@mui/icons-material/ForumOutlined";
import {
  Dashboard,
  People,
  School,
  Business,
  Assignment,
  CardMembership,
  MenuBook,
  EventNote,
  Newspaper,
  AccountTree,
  Psychology,
  AdminPanelSettings,
} from "@mui/icons-material";
import TopicIcon from "@mui/icons-material/Topic";
import { ROLES } from "../constants/roles";
import { ROUTES } from "../constants/routes";
import { useAuthContext } from "../hooks/useAuthContext";
import { getInitials } from "../utils/helpers";

const DRAWER_WIDTH = 248;

const MENUS = {
  [ROLES.ADMIN]: [
    { label: "Dashboard", icon: <Dashboard />, path: ROUTES.ADMIN_DASHBOARD },
    { label: "Users", icon: <AdminPanelSettings />, path: ROUTES.ADMIN_USERS },
    { label: "Students", icon: <School />, path: ROUTES.ADMIN_STUDENTS },
    { label: "Coordinators", icon: <People />, path: ROUTES.ADMIN_COORDINATORS },
    { label: "Company Drives", icon: <Business />, path: ROUTES.ADMIN_COMPANIES },
    { label: "Applications", icon: <Assignment />, path: ROUTES.ADMIN_APPLICATIONS },
    { label: "Certificates", icon: <CardMembership />, path: ROUTES.ADMIN_CERTIFICATES },
    { label: "Topics", icon: <MenuBook />, path: ROUTES.ADMIN_TOPICS },
    { label: "Sessions", icon: <EventNote />, path: ROUTES.ADMIN_SESSIONS },
    { label: "Notice Board", icon: <Newspaper />, path: ROUTES.ADMIN_NEWS },
    { label: "Branches", icon: <AccountTree />, path: ROUTES.ADMIN_BRANCHES },
    { label: "Skills", icon: <Psychology />, path: ROUTES.ADMIN_SKILLS },
    { label: "Placement Analytics", icon: <Assignment />, path: ROUTES.ADMIN_ANALYTICS },
    { label: "Community Moderation", icon: <AdminPanelSettings />, path: ROUTES.ADMIN_MODERATION },
    { label: "System Activity", icon: <EventNote />, path: ROUTES.ADMIN_ACTIVITY },
    { label: "System Settings", icon: <AccountTree />, path: ROUTES.ADMIN_SETTINGS },
  ],
  [ROLES.COORDINATOR]: [
    { label: "Dashboard", icon: <Dashboard />, path: ROUTES.COORDINATOR_DASHBOARD },
    { label: "Campus Community", icon: <ForumOutlinedIcon />, path: ROUTES.COORDINATOR_COMMUNITY },
    { label: "Students", icon: <School />, path: ROUTES.COORDINATOR_STUDENTS },
    { label: "Topics", icon: <TopicIcon />, path: ROUTES.COORDINATOR_TOPICS },
    { label: "Company Drives", icon: <Business />, path: ROUTES.COORDINATOR_COMPANIES },
    { label: "Applications", icon: <Assignment />, path: ROUTES.COORDINATOR_APPLICATIONS },
    { label: "Certificates", icon: <CardMembership />, path: ROUTES.COORDINATOR_CERTIFICATES },
    { label: "Sessions", icon: <EventNote />, path: ROUTES.COORDINATOR_SESSIONS },
    { label: "Notice Board", icon: <Newspaper />, path: ROUTES.COORDINATOR_NEWS },
  ],
  [ROLES.STUDENT]: [
    { label: "Dashboard", icon: <Dashboard />, path: ROUTES.STUDENT_DASHBOARD },
    { label: "Community", icon: <ForumOutlinedIcon />, path: ROUTES.STUDENT_COMMUNITY },
    { label: "Achievements", icon: <EmojiEventsOutlinedIcon />, path: ROUTES.STUDENT_ACHIEVEMENTS },
    { label: "Network", icon: <GroupsOutlinedIcon />, path: ROUTES.STUDENT_NETWORK },
    { label: "Company Drives", icon: <Business />, path: ROUTES.STUDENT_COMPANIES },
    { label: "Topics", icon: <TopicIcon />, path: ROUTES.STUDENT_TOPICS },
    { label: "Applications", icon: <Assignment />, path: ROUTES.STUDENT_APPLICATIONS },
    { label: "Certificates", icon: <CardMembership />, path: ROUTES.STUDENT_CERTIFICATES },
    { label: "Sessions", icon: <EventNote />, path: ROUTES.STUDENT_SESSIONS },
    { label: "Notice Board", icon: <Newspaper />, path: ROUTES.STUDENT_NEWS },
    { label: "AI Resume Studio", icon: <DescriptionOutlinedIcon />, path: ROUTES.STUDENT_RESUME },
  ],
};

const Sidebar = ({ mobileOpen, onClose }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const role = user?.role;
  const menuItems = MENUS[role] || [];

  const isSelected = (path) => pathname === path || (pathname.startsWith(path + "/") && path !== "/");

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar sx={{ px: 2.25, minHeight: "76px !important" }}>
        <Stack direction="row" alignItems="center" spacing={1.25}>
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 2.5,
              display: "grid",
              placeItems: "center",
              bgcolor: "primary.main",
              color: "white",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              boxShadow: "0 8px 18px rgba(23,105,170,.22)",
            }}
          >
            AN
          </Box>
          <Box>
            <Typography variant="subtitle1" sx={{ lineHeight: 1.1, color: "text.primary" }}>
              ANITS
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 650 }}>
              Placement Portal
            </Typography>
          </Box>
        </Stack>
      </Toolbar>
      <Divider />
      <List sx={{ flex: 1, py: 1.25, px: 1.25 }}>
        {menuItems.map((item) => {
          const selected = isSelected(item.path);
          return (
            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() => {
                navigate(item.path);
                if (!isDesktop) onClose?.();
              }}
              aria-current={selected ? "page" : undefined}
              sx={{
                minHeight: 44,
                mb: 0.35,
                px: 1.25,
                borderRadius: 2,
                border: "1px solid transparent",
                transition: "all 180ms ease",
                "& .MuiListItemIcon-root": { color: "text.secondary", transition: "color 180ms ease" },
                "&:hover": {
                  bgcolor: "rgba(23,105,170,.055)",
                  transform: "translateX(2px)",
                  "& .MuiListItemIcon-root": { color: "primary.main" },
                },
                "&.Mui-selected": {
                  bgcolor: "rgba(23,105,170,.105)",
                  borderColor: "rgba(23,105,170,.10)",
                  color: "primary.dark",
                  "& .MuiListItemIcon-root": { color: "primary.main" },
                  "&:hover": { bgcolor: "rgba(23,105,170,.14)" },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 38, "& svg": { fontSize: 20 } }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: "0.875rem", fontWeight: selected ? 750 : 600 }}
              />
            </ListItemButton>
          );
        })}
      </List>
      <Divider />
      <Box sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Avatar sx={{ width: 36, height: 36, bgcolor: "primary.main", fontSize: "0.78rem", fontWeight: 800 }}>
            {getInitials(user?.name || user?.username || "U")}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
              {user?.name || user?.username || "User"}
            </Typography>
            <Chip
              size="small"
              label={role?.replace("ROLE_", "") || "Portal"}
              sx={{ height: 20, mt: 0.25, bgcolor: "rgba(23,105,170,.08)", color: "primary.dark", fontSize: "0.68rem" }}
            />
          </Box>
        </Stack>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isDesktop ? "permanent" : "temporary"}
      open={isDesktop ? true : mobileOpen}
      onClose={onClose}
      ModalProps={{ keepMounted: true }}
      sx={{
        width: isDesktop ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: DRAWER_WIDTH,
          boxSizing: "border-box",
          borderRight: "1px solid",
          borderColor: "divider",
          background: "rgba(255,255,255,.96)",
          backdropFilter: "blur(18px)",
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
};

export { DRAWER_WIDTH };
export default Sidebar;
