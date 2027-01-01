import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Box, Toolbar, useMediaQuery, useTheme, Container } from "@mui/material";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Sidebar, { DRAWER_WIDTH } from "./Sidebar";
import Navbar from "./Navbar";

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar
        mobileOpen={sidebarOpen}
        onOpen={() => setSidebarOpen(true)}
        onClose={() => setSidebarOpen(false)}
      />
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
        <Box sx={{ position: "relative" }}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: reducedMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reducedMotion ? 0 : -4 }}
              transition={{ duration: reducedMotion ? 0.08 : 0.16, ease: [0.22, 0.61, 0.36, 1] }}
              style={{ width: "100%" }}
            >
              <Container
                maxWidth={false}
                disableGutters
                sx={{
                  px: { xs: 2, sm: 3, lg: 4 },
                  py: { xs: 2, sm: 3 },
                  maxWidth: 1504,
                  mx: "auto",
                }}
              >
                <Outlet />
              </Container>
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};

export default MainLayout;
