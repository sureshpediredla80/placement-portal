import { useState } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
    Alert,
    Box,
    Checkbox,
    FormControlLabel,
    IconButton,
    InputAdornment,
    Link,
    Typography,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useAuthContext } from "../../../hooks/useAuthContext";
import { ROUTES } from "../../../constants/routes";
import { ROLES } from "../../../constants/roles";
import { loginUser } from "../../../services/authService";
import AppFormField from "../../../components/common/AppFormField";
import SpringButton from "../../../components/motion/SpringButton";

const portals = [
    {
        key: "student",
        label: "Student",
        role: ROLES.STUDENT,
        emailLabel: "Student Email",
        emailPlaceholder: "Enter your registered student email",
        route: ROUTES.STUDENT_DASHBOARD,
    },
    {
        key: "coordinator",
        label: "Placement Coordinator",
        role: ROLES.COORDINATOR,
        emailLabel: "Placement Coordinator Email",
        emailPlaceholder: "Enter your placement coordinator email",
        route: ROUTES.COORDINATOR_DASHBOARD,
    },
    {
        key: "admin",
        label: "Administrator",
        role: ROLES.ADMIN,
        emailLabel: "Administrator Email",
        emailPlaceholder: "Enter your administrator email",
        route: ROUTES.ADMIN_DASHBOARD,
    },
];

const schema = yup.object({
    email: yup.string().email("Enter a valid email").required("Email is required"),
    password: yup
        .string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
});

const getPortal = (key) => portals.find((portal) => portal.key === key) ?? portals[0];

const LoginCredentialsForm = ({ initialPortal = "student", embedded = false }) => {
    const { login } = useAuthContext();
    const navigate = useNavigate();
    const [selectedPortal, setSelectedPortal] = useState(() => getPortal(initialPortal));
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const {
        control,
        handleSubmit,
        formState: { isValid },
    } = useForm({
        resolver: yupResolver(schema),
        mode: "onChange",
        defaultValues: { email: "", password: "" },
    });

    const onSubmit = async (data) => {
        setError("");
        setIsLoading(true);

        try {
            const response = await loginUser(data);
            const accountPortal = portals.find((portal) => portal.role === response.user?.role);

            if (!accountPortal) {
                setError("We couldn't verify your account role. Please contact support.");
                return;
            }

            if (accountPortal.role !== selectedPortal.role) {
                setError(`These credentials belong to the ${accountPortal.label} portal. Select that portal to continue.`);
                return;
            }

            login(response.accessToken, response.refreshToken, response.user);
            navigate(accountPortal.route, { replace: true });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Invalid email or password",
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box>
            {!embedded && (
                <Box sx={{ textAlign: "center", mb: 3 }}>
                    <Typography variant="h4" sx={{ mb: 1 }}>
                        Welcome back
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                        Sign in to continue your placement journey.
                    </Typography>
                </Box>
            )}

            <Box
                role="group"
                aria-label="Choose your portal"
                sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: 0.75,
                    mb: 2.5,
                    p: 0.6,
                    bgcolor: "rgba(7,10,15,0.72)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 1.5,
                }}
            >
                {portals.map((portal) => {
                    const isSelected = portal.key === selectedPortal.key;
                    return (
                        <Box
                            key={portal.key}
                            component="button"
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => {
                                setSelectedPortal(portal);
                                setError("");
                            }}
                            sx={{
                                minWidth: 0,
                                minHeight: 38,
                                px: 0.5,
                                border: 0,
                                borderRadius: 1,
                                color: isSelected ? "#0B0E14" : "#9CA3AF",
                                bgcolor: isSelected ? "#D4A017" : "transparent",
                                fontFamily: '"JetBrains Mono", monospace',
                                fontSize: { xs: "0.54rem", sm: "0.65rem" },
                                fontWeight: isSelected ? 700 : 500,
                                letterSpacing: "0.02em",
                                textTransform: "uppercase",
                                whiteSpace: "normal",
                                lineHeight: 1.2,
                                cursor: "pointer",
                                transition: "background-color 160ms ease, color 160ms ease",
                                "&:hover": {
                                    color: isSelected ? "#0B0E14" : "#F3F4F6",
                                    bgcolor: isSelected ? "#EAB942" : "rgba(255,255,255,0.06)",
                                },
                            }}
                        >
                            {portal.label}
                        </Box>
                    );
                })}
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Box
                component="form"
                aria-label={`Sign in as ${selectedPortal.label}`}
                onSubmit={handleSubmit(onSubmit)}
                sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}
            >
                <AppFormField
                    control={control}
                    name="email"
                    label={selectedPortal.emailLabel}
                    placeholder={selectedPortal.emailPlaceholder}
                    type="email"
                    required
                />
                <AppFormField
                    control={control}
                    name="password"
                    label="Password"
                    type={showPassword ? "text" : "password"}
                    required
                    slotProps={{
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        edge="end"
                                        onClick={() => setShowPassword((previous) => !previous)}
                                        aria-label={showPassword ? "Hide password" : "Show password"}
                                    >
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        },
                    }}
                />

                <Box
                    sx={{
                        mt: 0.25,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 1,
                    }}
                >
                    <FormControlLabel
                        control={
                            <Checkbox
                                checked={rememberMe}
                                onChange={(event) => setRememberMe(event.target.checked)}
                                size="small"
                            />
                        }
                        label={<Typography variant="body2">Remember me</Typography>}
                        sx={{ mr: 0 }}
                    />
                    <Link
                        component={RouterLink}
                        to={ROUTES.FORGOT_PASSWORD}
                        variant="body2"
                        underline="hover"
                        sx={{ flexShrink: 0 }}
                    >
                        Forgot password?
                    </Link>
                </Box>

                <SpringButton
                    loading={isLoading}
                    loadingPosition="start"
                    variant="contained"
                    size="large"
                    fullWidth
                    type="submit"
                    disabled={!isValid || isLoading}
                    sx={{
                        minHeight: 50,
                        mt: 0.5,
                        fontWeight: 700,
                        fontSize: "0.92rem",
                        borderRadius: 1.25,
                    }}
                >
                    Sign in as {selectedPortal.label}
                </SpringButton>
            </Box>
        </Box>
    );
};

export default LoginCredentialsForm;
