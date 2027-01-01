import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link as RouterLink, Outlet, useLocation } from "react-router-dom";
import {
    ArrowBackRounded,
    CheckCircleOutlineRounded,
    NorthEastRounded,
} from "@mui/icons-material";
import {
    Box,
    Button,
    Container,
    CssBaseline,
    Paper,
    Stack,
    ThemeProvider,
    Typography,
} from "@mui/material";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/jetbrains-mono/400.css";
import BrandLockup from "../components/common/BrandLockup";
import authTheme from "../features/auth/authTheme";

const platformFeatures = [
    "Placement notices and recruitment drives",
    "Student profiles and career progress",
    "Applications, sessions, and learning",
];

const AuthLayout = () => {
    const location = useLocation();
    const reducedMotion = useReducedMotion();

    return (
        <ThemeProvider theme={authTheme}>
            <CssBaseline />
            <Box
                className="campus-auth"
                sx={{
                    minHeight: "100vh",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                    color: "#F3F4F6",
                    bgcolor: "#0B0E14",
                    background:
                        "radial-gradient(ellipse at 13% 12%, rgba(30,58,95,0.3), transparent 36rem), radial-gradient(ellipse at 88% 90%, rgba(212,160,23,0.09), transparent 30rem), #0B0E14",
                    "&::before": {
                        content: '""',
                        position: "absolute",
                        inset: 0,
                        pointerEvents: "none",
                        opacity: 0.2,
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                        backgroundSize: "72px 72px",
                        maskImage: "linear-gradient(to bottom, black, transparent 75%)",
                    },
                    "& a:focus-visible, & button:focus-visible": {
                        outline: "2px solid #D4A017",
                        outlineOffset: 3,
                    },
                }}
            >
                <Box
                    aria-hidden="true"
                    sx={{
                        position: "absolute",
                        width: { xs: 250, md: 430 },
                        height: { xs: 250, md: 430 },
                        top: { xs: -150, md: -220 },
                        right: { xs: -130, md: "7%" },
                        border: "1px solid rgba(212,160,23,0.12)",
                        borderRadius: "50%",
                        boxShadow: "0 0 0 32px rgba(212,160,23,0.018), 0 0 0 72px rgba(212,160,23,0.014)",
                        pointerEvents: "none",
                    }}
                />
                <Container
                    maxWidth="xl"
                    sx={{
                        position: "relative",
                        zIndex: 1,
                        display: "flex",
                        flexDirection: "column",
                        flex: 1,
                        px: { xs: 2, sm: 3, lg: 5 },
                        py: { xs: 2, sm: 2.5 },
                    }}
                >
                    <Box
                        component="header"
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            minHeight: 48,
                        }}
                    >
                        <BrandLockup inverted size={{ xs: 40, sm: 46 }} />
                        <Button
                            component={RouterLink}
                            to="/"
                            startIcon={<ArrowBackRounded />}
                            sx={{
                                color: "#9CA3AF",
                                fontSize: "0.78rem",
                                "&:hover": { color: "#F3F4F6", bgcolor: "rgba(255,255,255,0.05)" },
                            }}
                        >
                            Back to home
                        </Button>
                    </Box>

                    <Box
                        component="main"
                        sx={{
                            display: "grid",
                            gridTemplateColumns: { xs: "minmax(0,1fr)", lg: "minmax(0,1fr) minmax(400px, 480px)" },
                            alignItems: "center",
                            gap: { xs: 3, lg: 8 },
                            flex: 1,
                            py: { xs: 3, md: 5 },
                        }}
                    >
                        <Box
                            sx={{
                                display: { xs: "none", lg: "flex" },
                                flexDirection: "column",
                                maxWidth: 620,
                                py: 5,
                            }}
                        >
                            <Typography
                                variant="overline"
                                sx={{
                                    mb: 1.5,
                                    color: "#D4A017",
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: "0.68rem",
                                    letterSpacing: "0.18em",
                                }}
                            >
                                YOUR CAMPUS. YOUR CAREER.
                            </Typography>
                            <Typography
                                variant="h2"
                                sx={{
                                    maxWidth: 600,
                                    mb: 2.5,
                                    color: "#F3F4F6",
                                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                                    fontSize: { lg: "3.25rem", xl: "3.8rem" },
                                    fontWeight: 700,
                                    lineHeight: 1.1,
                                    letterSpacing: "-0.04em",
                                }}
                            >
                                Make every step toward your future count.
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    maxWidth: 510,
                                    mb: 3.5,
                                    color: "#9CA3AF",
                                    fontSize: "1.05rem",
                                    fontWeight: 400,
                                    lineHeight: 1.75,
                                }}
                            >
                                One connected place for learning, campus opportunities, and your placement progress.
                            </Typography>
                            <Stack spacing={1.6}>
                                {platformFeatures.map((feature) => (
                                    <Stack key={feature} direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                                        <CheckCircleOutlineRounded sx={{ color: "#D4A017", fontSize: 19 }} />
                                        <Typography sx={{ color: "rgba(243,244,246,0.86)", fontSize: "0.92rem", fontWeight: 500 }}>
                                            {feature}
                                        </Typography>
                                    </Stack>
                                ))}
                            </Stack>
                            <Stack
                                direction="row"
                                spacing={1}
                                sx={{
                                    mt: 5,
                                    pt: 2.5,
                                    borderTop: "1px solid rgba(255,255,255,0.1)",
                                    alignItems: "center",
                                }}
                            >
                                <Box sx={{ width: 28, height: 1, bgcolor: "#D4A017" }} />
                                <Typography
                                    sx={{
                                        color: "#9CA3AF",
                                        fontFamily: '"JetBrains Mono", monospace',
                                        fontSize: "0.62rem",
                                        letterSpacing: "0.14em",
                                        textTransform: "uppercase",
                                    }}
                                >
                                    Campus Connect · ANITS
                                </Typography>
                                <NorthEastRounded sx={{ color: "#D4A017", fontSize: 15 }} />
                            </Stack>
                        </Box>

                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={location.pathname}
                                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                                transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 0.61, 0.36, 1] }}
                                style={{ width: "100%" }}
                            >
                                <Paper
                                    elevation={0}
                                    className="campus-auth-panel"
                                    sx={{
                                        width: "100%",
                                        maxWidth: 480,
                                        mx: "auto",
                                        p: { xs: 2.5, sm: 4.25 },
                                        borderRadius: { xs: 2.5, sm: 3 },
                                        color: "#F3F4F6",
                                        bgcolor: "rgba(20,25,35,0.94)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        boxShadow: "0 28px 88px rgba(0,0,0,0.46)",
                                        backdropFilter: "blur(16px)",
                                        "& .MuiTypography-colorTextSecondary": { color: "#9CA3AF" },
                                        "& .MuiLink-root": { color: "#EAB942" },
                                        "& .MuiInputBase-input": { color: "#F3F4F6" },
                                        "& .MuiInputBase-input::placeholder": { color: "rgba(243,244,246,0.42)", opacity: 1 },
                                    }}
                                >
                                    <Outlet />
                                </Paper>
                            </motion.div>
                        </AnimatePresence>
                    </Box>

                    <Typography
                        component="footer"
                        variant="caption"
                        sx={{
                            pt: 1,
                            color: "rgba(156,163,175,0.76)",
                            textAlign: "center",
                            fontFamily: '"JetBrains Mono", monospace',
                            fontSize: "0.62rem",
                            letterSpacing: "0.08em",
                        }}
                    >
                        © Campus Connect · ANITS Placement Management System
                    </Typography>
                </Container>
            </Box>
        </ThemeProvider>
    );
};

export default AuthLayout;
