import { createTheme } from "@mui/material";

const authTheme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: "#D4A017",
            light: "#EAB942",
            dark: "#9B7416",
            contrastText: "#0B0E14",
        },
        secondary: { main: "#2E5485" },
        background: { default: "#0B0E14", paper: "#141923" },
        text: { primary: "#F3F4F6", secondary: "#9CA3AF" },
        divider: "rgba(255,255,255,0.12)",
    },
    typography: {
        fontFamily: '"Inter", "Segoe UI", sans-serif',
        h4: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
        h5: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700 },
        button: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 700, textTransform: "none" },
    },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { borderRadius: 10, minHeight: 44 },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    backgroundColor: "rgba(7,10,15,0.68)",
                    "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.16)" },
                    "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(234,185,66,0.6)" },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#D4A017" },
                },
            },
        },
        MuiInputLabel: {
            styleOverrides: {
                root: { color: "#9CA3AF", "&.Mui-focused": { color: "#EAB942" } },
            },
        },
        MuiCheckbox: {
            styleOverrides: {
                root: { color: "#9CA3AF", "&.Mui-checked": { color: "#D4A017" } },
            },
        },
    },
});

export default authTheme;
