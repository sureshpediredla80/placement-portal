import { useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    ArrowForwardRounded,
    KeyboardArrowDownRounded,
} from "@mui/icons-material";
import { Box, Button, Container, Stack, Typography } from "@mui/material";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import BrandLockup from "../components/common/BrandLockup";
import CinematicPlacementScene from "../components/landing/CinematicPlacementScene";
import PortalLoginDialog from "../features/auth/components/PortalLoginDialog";

const chapters = [
    { id: "scene-1", number: "01", title: "The Scattered Search" },
    { id: "scene-2", number: "02", title: "One Connected Platform" },
    { id: "scene-3", number: "03", title: "Career Opportunities" },
    { id: "scene-4", number: "04", title: "Your Profile" },
    { id: "scene-5", number: "05", title: "Application Journey" },
    { id: "scene-6", number: "06", title: "The Next Chapter" },
];

const MotionBox = motion.create(Box);

const ChapterPanel = ({ chapter, align = "left", reducedMotion, children }) => (
    <MotionBox
        initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: reducedMotion ? 0 : 0.55, ease: [0.22, 0.61, 0.36, 1] }}
        sx={{
            width: "100%",
            maxWidth: chapter.number === "06" ? 860 : 590,
            ml: align === "center" || align === "right" ? "auto" : 0,
            mr: align === "center" ? "auto" : 0,
            p: { xs: 2.5, sm: 4, md: 4.5 },
            textAlign: align === "center" ? "center" : "left",
            color: "#F3F4F6",
            background: "rgba(15,20,29,0.88)",
            border: "1px solid rgba(255,255,255,0.10)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            borderRadius: 1.5,
        }}
    >
        <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: "center", justifyContent: align === "center" ? "center" : "flex-start", mb: 2 }}
        >
            {align === "center" && <Box sx={{ width: 40, height: 2, bgcolor: "#D4A017" }} />}
            <Typography
                variant="overline"
                sx={{
                    color: "#D4A017",
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: "0.68rem",
                    fontWeight: 500,
                    letterSpacing: "0.18em",
                    lineHeight: 1.5,
                }}
            >
                CHAPTER {chapter.number}
            </Typography>
            {align !== "center" && <Box sx={{ width: 40, height: 2, bgcolor: "#D4A017" }} />}
            {align === "center" && <Box sx={{ width: 40, height: 2, bgcolor: "#D4A017" }} />}
        </Stack>
        {children}
    </MotionBox>
);

const LandingPage = () => {
    const systemPrefersReducedMotion = useReducedMotion();
    const [reducedMotion, setReducedMotion] = useState(Boolean(systemPrefersReducedMotion));
    const [sceneReady, setSceneReady] = useState(false);
    const [sceneFallback, setSceneFallback] = useState(false);
    const [loginDialogOpen, setLoginDialogOpen] = useState(false);
    const [initialPortal, setInitialPortal] = useState("student");
    const storyRef = useRef(null);
    const progressRef = useRef(null);
    const chapterCodeRef = useRef(null);
    const chapterTitleRef = useRef(null);
    const sceneDotRefs = useRef([]);

    const handleSceneReady = useCallback(() => setSceneReady(true), []);
    const handleSceneFallback = useCallback(() => {
        setSceneFallback(true);
        setSceneReady(true);
    }, []);
    const openPortal = (portal) => {
        setInitialPortal(portal);
        setLoginDialogOpen(true);
    };

    useEffect(() => {
        const fallbackTimer = window.setTimeout(() => setSceneReady(true), 3000);
        return () => window.clearTimeout(fallbackTimer);
    }, []);

    const jumpToChapter = useCallback((event, id) => {
        event?.preventDefault();
        document.getElementById(id)?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
        });
    }, [reducedMotion]);

    return (
        <Box
            className="campus-story"
            sx={{
                position: "relative",
                minHeight: "100vh",
                overflow: "clip",
                color: "#F3F4F6",
                bgcolor: "#0B0E14",
                isolation: "isolate",
                fontFamily: '"Inter", sans-serif',
                "& .campus-display": { fontFamily: '"Plus Jakarta Sans", sans-serif' },
                "& .campus-mono": { fontFamily: '"JetBrains Mono", monospace' },
                "& a:focus-visible, & button:focus-visible": {
                    outline: "2px solid #D4A017",
                    outlineOffset: 3,
                },
            }}
        >
            <CinematicPlacementScene
                storyRef={storyRef}
                reducedMotion={reducedMotion}
                progressRef={progressRef}
                chapterCodeRef={chapterCodeRef}
                chapterTitleRef={chapterTitleRef}
                sceneDotRefs={sceneDotRefs}
                isFallback={sceneFallback}
                onReady={handleSceneReady}
                onFallback={handleSceneFallback}
            />
            <Box
                aria-hidden="true"
                sx={{
                    position: "fixed",
                    inset: 0,
                    zIndex: 1,
                    pointerEvents: "none",
                    background:
                        "radial-gradient(ellipse at center, rgba(11,14,20,0.08) 0%, rgba(11,14,20,0.62) 85%, rgba(11,14,20,0.88) 100%), linear-gradient(to bottom, rgba(11,14,20,0.55) 0%, transparent 18%, transparent 80%, rgba(11,14,20,0.78) 100%)",
                }}
            />

            <AnimatePresence>
                {!sceneReady && (
                    <MotionBox
                        key="campus-preloader"
                        role="status"
                        aria-live="polite"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }}
                        sx={{
                            position: "fixed",
                            inset: 0,
                            zIndex: 50,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 3,
                            px: 3,
                            bgcolor: "#0B0E14",
                        }}
                    >
                        <BrandLockup inverted size={72} />
                        <Box sx={{ width: 224 }}>
                            <Box sx={{ height: 2, overflow: "hidden", bgcolor: "#232B3B" }}>
                                <Box
                                    sx={{
                                        width: "100%",
                                        height: "100%",
                                        bgcolor: "#D4A017",
                                        transformOrigin: "left",
                                        animation: "campus-load 1.5s ease-in-out infinite",
                                        "@keyframes campus-load": {
                                            "0%": { transform: "scaleX(0.08)" },
                                            "65%": { transform: "scaleX(0.82)" },
                                            "100%": { transform: "scaleX(1)" },
                                        },
                                    }}
                                />
                            </Box>
                            <Typography
                                sx={{
                                    mt: 1.5,
                                    color: "#9CA3AF",
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: "0.64rem",
                                    letterSpacing: "0.14em",
                                    textAlign: "center",
                                    textTransform: "uppercase",
                                }}
                            >
                                Preparing the placement journey
                            </Typography>
                        </Box>
                    </MotionBox>
                )}
            </AnimatePresence>

            <Box
                component="header"
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    right: 0,
                    zIndex: 40,
                    borderBottom: "1px solid rgba(255,255,255,0.07)",
                    bgcolor: "rgba(11,14,20,0.78)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                }}
            >
                <Container
                    maxWidth="xl"
                    sx={{
                        minHeight: 68,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: { xs: 1, sm: 2 },
                    }}
                >
                    <Box
                        component={RouterLink}
                        to="/"
                        aria-label="Campus Connect home"
                        sx={{ textDecoration: "none", flexShrink: 0, "& img": { transition: "transform 180ms ease" }, "&:hover img": { transform: "scale(1.04)" } }}
                    >
                        <BrandLockup inverted size={{ xs: 38, sm: 44 }} />
                    </Box>
                    <Box
                        component="nav"
                        aria-label="Story chapters"
                        sx={{
                            display: { xs: "none", lg: "flex" },
                            alignItems: "center",
                            gap: 2.1,
                        }}
                    >
                        {chapters.map((chapter) => (
                            <Box
                                key={chapter.id}
                                component="a"
                                href={`#${chapter.id}`}
                                onClick={(event) => jumpToChapter(event, chapter.id)}
                                sx={{
                                    color: "#9CA3AF",
                                    textDecoration: "none",
                                    fontFamily: '"JetBrains Mono", monospace',
                                    fontSize: "0.65rem",
                                    letterSpacing: "0.08em",
                                    textTransform: "uppercase",
                                    whiteSpace: "nowrap",
                                    transition: "color 160ms ease",
                                    "&:hover": { color: "#F3F4F6" },
                                }}
                            >
                                {chapter.number} {chapter.title.split(" ")[0]}
                            </Box>
                        ))}
                    </Box>
                    <Stack direction="row" spacing={{ xs: 0.5, sm: 1.25 }} sx={{ alignItems: "center", flexShrink: 0 }}>
                        <Button
                            onClick={() => setReducedMotion((previous) => !previous)}
                            aria-pressed={reducedMotion}
                            title={reducedMotion ? "Enable ambient motion" : "Reduce motion"}
                            sx={{
                                display: { xs: "none", sm: "inline-flex" },
                                color: reducedMotion ? "#D4A017" : "#9CA3AF",
                                border: "1px solid rgba(255,255,255,0.12)",
                                borderRadius: 1,
                                px: 1.25,
                                py: 0.6,
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: "0.63rem",
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                "&:hover": { color: "#F3F4F6", borderColor: "rgba(255,255,255,0.28)", bgcolor: "rgba(255,255,255,0.04)" },
                            }}
                        >
                            <Box
                                component="span"
                                aria-hidden="true"
                                sx={{
                                    width: 6,
                                    height: 6,
                                    mr: 0.8,
                                    borderRadius: "50%",
                                    bgcolor: reducedMotion ? "#D4A017" : "#6FCF97",
                                }}
                            />
                            {reducedMotion ? "Reduced" : "Motion"}
                        </Button>
                        <Button
                            onClick={() => openPortal("student")}
                            variant="contained"
                            endIcon={<ArrowForwardRounded />}
                            sx={{
                                minHeight: 40,
                                px: { xs: 1.25, sm: 2 },
                                color: "#0B0E14",
                                bgcolor: "#D4A017",
                                borderRadius: 1,
                                fontFamily: '"Plus Jakarta Sans", sans-serif',
                                fontWeight: 700,
                                fontSize: { xs: "0.75rem", sm: "0.85rem" },
                                textTransform: "none",
                                "&:hover": { bgcolor: "#EAB942" },
                            }}
                        >
                            Portal Login
                        </Button>
                    </Stack>
                </Container>
            </Box>

            <Box
                component="aside"
                aria-label="Scene navigation"
                sx={{
                    position: "fixed",
                    zIndex: 30,
                    right: { md: 3, xl: 5 },
                    top: "50%",
                    display: { xs: "none", md: "flex" },
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1.6,
                    transform: "translateY(-50%)",
                }}
            >
                {chapters.map((chapter, index) => (
                    <Box
                        key={chapter.id}
                        component="button"
                        ref={(element) => { sceneDotRefs.current[index] = element; }}
                        type="button"
                        title={`${chapter.number} — ${chapter.title}`}
                        aria-label={`Go to chapter ${chapter.number}: ${chapter.title}`}
                        aria-current={index === 0 ? "step" : "false"}
                        onClick={(event) => jumpToChapter(event, chapter.id)}
                        sx={{
                            width: 7,
                            height: 7,
                            minWidth: 7,
                            p: 0,
                            border: 0,
                            borderRadius: 5,
                            bgcolor: index === 0 ? "#D4A017" : "rgba(255,255,255,0.34)",
                            cursor: "pointer",
                            transition: "height 260ms ease, background-color 260ms ease",
                            "&.active": { height: 22, bgcolor: "#D4A017" },
                            "&:hover": { bgcolor: "#EAB942" },
                        }}
                    />
                ))}
            </Box>

            <Box
                component="main"
                id="story-container"
                ref={storyRef}
                sx={{ position: "relative", zIndex: 2 }}
            >
                <Box
                    component="section"
                    id="scene-1"
                    data-scene-label={chapters[0].title}
                    sx={storySectionStyles("flex-start")}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[0]} reducedMotion={reducedMotion}>
                            <Typography
                                component="h1"
                                className="campus-display"
                                sx={chapterHeadingStyles({ xs: "2rem", sm: "2.8rem", md: "3.25rem" })}
                            >
                                Campus placements shouldn&apos;t live in scattered threads.
                            </Typography>
                            <Typography sx={bodyTextStyles}>
                                Drive details, eligibility criteria, and important dates can easily be scattered across messages and spreadsheets. Campus Connect gives students one reliable place to begin their placement journey.
                            </Typography>
                            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.25}>
                                <Button
                                    component="a"
                                    href="#scene-2"
                                    onClick={(event) => jumpToChapter(event, "scene-2")}
                                    variant="contained"
                                    endIcon={<ArrowForwardRounded />}
                                    sx={goldButtonStyles}
                                >
                                    See the transformation
                                </Button>
                                <Button
                                    onClick={() => openPortal("student")}
                                    sx={outlineButtonStyles}
                                >
                                    Student sign in
                                </Button>
                            </Stack>
                        </ChapterPanel>
                    </Container>
                </Box>

                <Box
                    component="section"
                    id="scene-2"
                    data-scene-label={chapters[1].title}
                    sx={storySectionStyles("flex-end")}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[1]} align="right" reducedMotion={reducedMotion}>
                            <Typography component="h2" className="campus-display" sx={chapterHeadingStyles()}>
                                Every notice, profile, and drive—brought into order.
                            </Typography>
                            <Typography sx={bodyTextStyles}>
                                Campus Connect brings Training &amp; Placement Cell notices, student profiles, and company timelines into one institutional workspace.
                            </Typography>
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                                    gap: { xs: 1, sm: 2 },
                                    pt: 2.5,
                                    borderTop: "1px solid rgba(255,255,255,0.1)",
                                }}
                            >
                                {[
                                    ["Verified", "Cell notices"],
                                    ["Connected", "Student profiles"],
                                    ["Tracked", "Drive timelines"],
                                ].map(([value, label]) => (
                                    <Box key={label}>
                                        <Typography className="campus-display" sx={{ color: "#F3F4F6", fontWeight: 700, fontSize: { xs: "0.95rem", sm: "1.2rem" } }}>
                                            {value}
                                        </Typography>
                                        <Typography sx={metaTextStyles}>{label}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </ChapterPanel>
                    </Container>
                </Box>

                <Box
                    component="section"
                    id="scene-3"
                    data-scene-label={chapters[2].title}
                    sx={storySectionStyles("flex-start")}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[2]} reducedMotion={reducedMotion}>
                            <Typography component="h2" className="campus-display" sx={chapterHeadingStyles()}>
                                Direct access to recruitment drive details.
                            </Typography>
                            <Typography sx={bodyTextStyles}>
                                Review each opportunity with its role information, eligibility requirements, and key dates together—so you know what to consider before applying.
                            </Typography>
                            <Stack spacing={0} sx={{ borderTop: "1px solid rgba(255,255,255,0.1)", pt: 1 }}>
                                {[
                                    ["Role overview", "Responsibilities and opportunity details"],
                                    ["Eligibility", "Requirements published for the drive"],
                                    ["Drive timeline", "Important dates and next steps"],
                                ].map(([title, detail], index) => (
                                    <Box
                                        key={title}
                                        sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 2,
                                            py: 1.4,
                                            borderBottom: index < 2 ? "1px solid rgba(255,255,255,0.06)" : 0,
                                        }}
                                    >
                                        <Box>
                                            <Typography className="campus-display" sx={{ color: "#F3F4F6", fontWeight: 600, fontSize: "0.9rem" }}>
                                                {title}
                                            </Typography>
                                            <Typography sx={metaTextStyles}>{detail}</Typography>
                                        </Box>
                                        <Typography className="campus-mono" sx={{ color: "#D4A017", fontSize: "0.68rem", whiteSpace: "nowrap" }}>
                                            {`0${index + 1}`}
                                        </Typography>
                                    </Box>
                                ))}
                            </Stack>
                        </ChapterPanel>
                    </Container>
                </Box>

                <Box
                    component="section"
                    id="scene-4"
                    data-scene-label={chapters[3].title}
                    sx={storySectionStyles("flex-end")}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[3]} align="right" reducedMotion={reducedMotion}>
                            <Typography component="h2" className="campus-display" sx={chapterHeadingStyles()}>
                                Understand how your profile aligns with drive criteria.
                            </Typography>
                            <Typography sx={bodyTextStyles}>
                                Keep your academic information and skills in view alongside the requirements shared for each opportunity, helping you make informed application decisions.
                            </Typography>
                            <Stack
                                spacing={1.35}
                                sx={{
                                    p: { xs: 1.5, sm: 2 },
                                    bgcolor: "rgba(11,14,20,0.8)",
                                    border: "1px solid rgba(255,255,255,0.1)",
                                    borderRadius: 1,
                                }}
                            >
                                {[
                                    ["Academic profile", "Your recorded academic information"],
                                    ["Skills & experience", "The strengths in your profile"],
                                    ["Drive criteria", "Requirements shared for the role"],
                                ].map(([label, value]) => (
                                    <Box key={label} sx={{ display: "flex", justifyContent: "space-between", gap: 2, alignItems: "baseline" }}>
                                        <Typography className="campus-mono" sx={{ color: "#9CA3AF", fontSize: { xs: "0.58rem", sm: "0.68rem" } }}>
                                            {label}
                                        </Typography>
                                        <Typography sx={{ color: "#F3F4F6", fontSize: { xs: "0.68rem", sm: "0.78rem" }, textAlign: "right" }}>
                                            {value}
                                        </Typography>
                                    </Box>
                                ))}
                            </Stack>
                        </ChapterPanel>
                    </Container>
                </Box>

                <Box
                    component="section"
                    id="scene-5"
                    data-scene-label={chapters[4].title}
                    sx={storySectionStyles("flex-start")}
                >
                    <Container maxWidth="xl" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[4]} reducedMotion={reducedMotion}>
                            <Typography component="h2" className="campus-display" sx={chapterHeadingStyles()}>
                                Follow each milestone from application to decision.
                            </Typography>
                            <Typography sx={bodyTextStyles}>
                                Keep application progress and recruitment stages together, with a clearer view of what has happened and what comes next.
                            </Typography>
                            <Box
                                sx={{
                                    display: "grid",
                                    gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(4, minmax(0, 1fr))" },
                                    gap: 1,
                                    pt: 2,
                                    borderTop: "1px solid rgba(255,255,255,0.1)",
                                }}
                            >
                                {["Applied", "Shortlisted", "Interview", "Decision"].map((stage, index) => (
                                    <Box
                                        key={stage}
                                        sx={{
                                            minHeight: 72,
                                            p: 1.4,
                                            bgcolor: index === 3 ? "rgba(30,58,95,0.55)" : "rgba(11,14,20,0.72)",
                                            border: `1px solid ${index === 3 ? "rgba(212,160,23,0.56)" : "rgba(255,255,255,0.1)"}`,
                                            borderRadius: 1,
                                        }}
                                    >
                                        <Typography className="campus-mono" sx={{ mb: 0.8, color: "#D4A017", fontSize: "0.68rem" }}>
                                            0{index + 1}
                                        </Typography>
                                        <Typography className="campus-display" sx={{ color: "#F3F4F6", fontWeight: index === 3 ? 700 : 500, fontSize: "0.8rem" }}>
                                            {stage}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </ChapterPanel>
                    </Container>
                </Box>

                <Box
                    component="section"
                    id="scene-6"
                    data-scene-label={chapters[5].title}
                    sx={storySectionStyles("center")}
                >
                    <Container maxWidth="md" sx={{ pointerEvents: "none" }}>
                        <ChapterPanel chapter={chapters[5]} align="center" reducedMotion={reducedMotion}>
                            <Typography
                                component="h2"
                                className="campus-display"
                                sx={chapterHeadingStyles({ xs: "2rem", sm: "2.75rem", md: "3.35rem" })}
                            >
                                Step confidently into your next chapter.
                            </Typography>
                            <Typography sx={{ ...bodyTextStyles, maxWidth: 650, mx: "auto", mb: 3.5 }}>
                                Campus Connect brings students, placement coordinators, and administrators together in one dependable platform for the ANITS placement journey.
                            </Typography>
                            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} sx={{ justifyContent: "center", mb: 4, pointerEvents: "auto" }}>
                                <Button
                                    onClick={() => openPortal("student")}
                                    variant="contained"
                                    sx={goldButtonStyles}
                                >
                                    Student Login
                                </Button>
                                <Button
                                    onClick={() => openPortal("coordinator")}
                                    sx={{
                                        ...outlineButtonStyles,
                                        bgcolor: "rgba(30,58,95,0.72)",
                                        borderColor: "rgba(255,255,255,0.18)",
                                        "&:hover": {
                                            borderColor: "rgba(255,255,255,0.4)",
                                            bgcolor: "rgba(46,84,133,0.88)",
                                        },
                                    }}
                                >
                                    Placement Coordinator Login
                                </Button>
                                <Button
                                    onClick={() => openPortal("admin")}
                                    sx={outlineButtonStyles}
                                >
                                    Admin Portal
                                </Button>
                                <Button
                                    component="a"
                                    href="#scene-1"
                                    onClick={(event) => jumpToChapter(event, "scene-1")}
                                    endIcon={<KeyboardArrowDownRounded sx={{ transform: "rotate(180deg)" }} />}
                                    sx={outlineButtonStyles}
                                >
                                    Explore again
                                </Button>
                            </Stack>
                            <Stack
                                component="footer"
                                direction={{ xs: "column", sm: "row" }}
                                spacing={1}
                                sx={{
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    pt: 2.5,
                                    borderTop: "1px solid rgba(255,255,255,0.1)",
                                    color: "#9CA3AF",
                                }}
                            >
                                <Typography sx={metaTextStyles}>© Campus Connect · ANITS Placement Management System</Typography>
                                <Typography sx={metaTextStyles}>Visakhapatnam, Andhra Pradesh</Typography>
                            </Stack>
                        </ChapterPanel>
                    </Container>
                </Box>
            </Box>

            <Box
                aria-hidden="true"
                sx={{
                    position: "fixed",
                    left: 0,
                    right: 0,
                    bottom: 0,
                    zIndex: 39,
                    pointerEvents: "none",
                }}
            >
                <Container
                    maxWidth="xl"
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        pb: 1.25,
                        color: "#9CA3AF",
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: "0.62rem",
                        letterSpacing: "0.12em",
                        textTransform: "uppercase",
                    }}
                >
                    <Stack direction="row" spacing={1.5} sx={{ minWidth: 0, alignItems: "center" }}>
                        <Typography ref={chapterCodeRef} sx={{ color: "#D4A017", font: "inherit", flexShrink: 0 }}>
                            01 / 06
                        </Typography>
                        <Box sx={{ height: 12, width: "1px", bgcolor: "rgba(255,255,255,0.2)" }} />
                        <Typography
                            ref={chapterTitleRef}
                            sx={{ color: "rgba(243,244,246,0.9)", font: "inherit", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                        >
                            {chapters[0].title}
                        </Typography>
                    </Stack>
                    <Typography sx={{ display: { xs: "none", sm: "block" }, color: "inherit", font: "inherit", flexShrink: 0 }}>
                        Scroll to explore ↓
                    </Typography>
                </Container>
                <Box sx={{ height: 2, bgcolor: "rgba(255,255,255,0.07)" }}>
                    <Box ref={progressRef} sx={{ width: "0%", height: "100%", bgcolor: "#D4A017" }} />
                </Box>
            </Box>

            {sceneFallback && (
                <Typography
                    role="status"
                    sx={{
                        position: "fixed",
                        zIndex: 35,
                        bottom: { xs: 42, sm: 46 },
                        right: { xs: 2, sm: 3 },
                        color: "rgba(243,244,246,0.58)",
                        fontFamily: '"JetBrains Mono", monospace',
                        fontSize: "0.58rem",
                    }}
                >
                    3D visuals unavailable · story mode active
                </Typography>
            )}
            <PortalLoginDialog
                open={loginDialogOpen}
                initialPortal={initialPortal}
                onClose={() => setLoginDialogOpen(false)}
            />
        </Box>
    );
};

const storySectionStyles = (justifyContent) => ({
    position: "relative",
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    justifyContent,
    width: "100%",
    minHeight: { xs: "115svh", md: "115vh" },
    py: { xs: 12, md: 14 },
    pointerEvents: "none",
    scrollMarginTop: 76,
});

const chapterHeadingStyles = (fontSize = { xs: "1.9rem", sm: "2.35rem", md: "2.65rem" }) => ({
    mt: 0,
    mb: 2,
    color: "#F3F4F6",
    fontSize,
    fontWeight: 700,
    lineHeight: 1.14,
    letterSpacing: "-0.035em",
});

const bodyTextStyles = {
    mb: 3,
    color: "#9CA3AF",
    fontSize: { xs: "0.88rem", sm: "0.98rem" },
    lineHeight: 1.75,
};

const metaTextStyles = {
    mt: 0.5,
    color: "#9CA3AF",
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: { xs: "0.55rem", sm: "0.62rem" },
    letterSpacing: "0.04em",
    lineHeight: 1.6,
};

const goldButtonStyles = {
    minHeight: 44,
    px: { xs: 1.75, sm: 2.5 },
    color: "#0B0E14",
    bgcolor: "#D4A017",
    borderRadius: 1,
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontWeight: 700,
    fontSize: "0.82rem",
    textTransform: "none",
    whiteSpace: "nowrap",
    pointerEvents: "auto",
    "&:hover": { bgcolor: "#EAB942" },
};

const outlineButtonStyles = {
    minHeight: 44,
    px: { xs: 1.75, sm: 2.5 },
    color: "#F3F4F6",
    border: "1px solid rgba(255,255,255,0.18)",
    borderRadius: 1,
    fontFamily: '"Plus Jakarta Sans", sans-serif',
    fontWeight: 600,
    fontSize: "0.82rem",
    textTransform: "none",
    pointerEvents: "auto",
    "&:hover": { borderColor: "rgba(255,255,255,0.4)", bgcolor: "rgba(255,255,255,0.05)" },
};

export default LandingPage;
