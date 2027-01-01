import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Box, Toolbar, useMediaQuery, useTheme, Container } from "@mui/material";
import Sidebar, { DRAWER_WIDTH } from "./Sidebar";
import Navbar from "./Navbar";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: "100vh",
          ml: isDesktop ? `${DRAWER_WIDTH}px` : 0,
          transition: "margin-left 260ms ease",
        }}
      >
        <Navbar onMenuClick={() => setSidebarOpen(true)} />
        <Toolbar sx={{ minHeight: { xs: 64, sm: 72 } }} />
        <Container
          key={location.pathname}
          maxWidth={false}
          disableGutters
          sx={{
            px: { xs: 2, sm: 3, lg: 4 },
            py: { xs: 2, sm: 3 },
            maxWidth: 1504,
            mx: "auto",
            animation: "anits-page-enter 420ms cubic-bezier(.22,.61,.36,1) both",
          }}
        >
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
};

export default MainLayout;
