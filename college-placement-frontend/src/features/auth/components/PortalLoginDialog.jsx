import { Dialog, IconButton, Stack, ThemeProvider, Typography } from "@mui/material";
import CloseRounded from "@mui/icons-material/CloseRounded";
import BrandLockup from "../../../components/common/BrandLockup";
import authTheme from "../authTheme";
import LoginCredentialsForm from "./LoginCredentialsForm";

const PortalLoginDialog = ({ open, initialPortal = "student", onClose }) => (
    <ThemeProvider theme={authTheme}>
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="xs"
            aria-label="Campus Connect portal sign in"
            sx={{
                "& .MuiDialog-container": { px: { xs: 1, sm: 2 } },
                "& .MuiDialog-paper": {
                    position: "relative",
                    m: 0,
                    p: { xs: 2.5, sm: 3.5 },
                    overflow: "visible",
                    color: "#F3F4F6",
                    bgcolor: "rgba(20,25,35,0.98)",
                    backgroundImage: "none",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 2,
                    boxShadow: "0 28px 88px rgba(0,0,0,0.6)",
                    backdropFilter: "blur(18px)",
                },
                "& .MuiBackdrop-root": {
                    bgcolor: "rgba(5,8,12,0.82)",
                    backdropFilter: "blur(6px)",
                },
            }}
        >
            <Stack
                component="header"
                direction="row"
                spacing={1.5}
                sx={{ alignItems: "center", mb: 2.5, pr: 4 }}
            >
                <BrandLockup inverted size={48} />
            </Stack>
            <IconButton
                onClick={onClose}
                aria-label="Close portal sign in"
                sx={{
                    position: "absolute",
                    top: 14,
                    right: 14,
                    color: "#9CA3AF",
                    "&:hover": { color: "#F3F4F6", bgcolor: "rgba(255,255,255,0.08)" },
                }}
            >
                <CloseRounded />
            </IconButton>
            <LoginCredentialsForm key={initialPortal} initialPortal={initialPortal} embedded />
            <Typography
                component="p"
                sx={{
                    mt: 2,
                    color: "#9CA3AF",
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: "0.58rem",
                    lineHeight: 1.6,
                    textAlign: "center",
                }}
            >
                Sign in with your registered account. Your account role determines access.
            </Typography>
        </Dialog>
    </ThemeProvider>
);

export default PortalLoginDialog;
