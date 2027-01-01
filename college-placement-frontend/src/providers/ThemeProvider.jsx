import { createTheme, ThemeProvider as MuiThemeProvider, CssBaseline } from "@mui/material";
import { MotionConfig } from "framer-motion";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#087B6D",
      light: "#46A892",
      dark: "#07584F",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#D7952E",
      light: "#F0C36C",
      dark: "#9C6216",
    },
    success: { main: "#2E7D5B" },
    warning: { main: "#B87818" },
    error: { main: "#C84C4C" },
    info: { main: "#287A8B" },
    text: {
      primary: "#173536",
      secondary: "#607675",
      disabled: "#93A3A1",
    },
    divider: "rgba(26, 76, 72, 0.12)",
    background: {
      default: "#F3F8F6",
      paper: "#FFFFFF",
    },
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', sans-serif",
    h1: { fontWeight: 750, letterSpacing: "-0.035em" },
    h2: { fontWeight: 750, letterSpacing: "-0.03em" },
    h3: { fontWeight: 700, letterSpacing: "-0.025em" },
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.012em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontWeight: 650 },
    subtitle2: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 700, letterSpacing: "0" },
    body1: { lineHeight: 1.65 },
    body2: { lineHeight: 1.55 },
  },
  spacing: 8,
  shape: { borderRadius: 12 },
  shadows: [
    "none",
    "0 1px 2px rgba(20, 62, 58, 0.04)",
    "0 4px 12px rgba(20, 62, 58, 0.06)",
    "0 8px 24px rgba(20, 62, 58, 0.08)",
    "0 12px 32px rgba(20, 62, 58, 0.10)",
    ...Array(20).fill("0 16px 40px rgba(20, 62, 58, 0.12)")
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "*": { boxSizing: "border-box" },
        "html": { scrollBehavior: "smooth" },
        "body": { margin: 0, backgroundColor: "#F3F8F6" },
        "::selection": { backgroundColor: "#D1EAE3", color: "#173536" },
        ":focus-visible": { outline: "3px solid rgba(8, 123, 109, 0.30)", outlineOffset: "2px" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          minHeight: 40,
          transition: "transform 180ms cubic-bezier(.2,.75,.25,1), box-shadow 180ms ease, background-color 180ms ease",
          "&:hover": { transform: "translateY(-1px)" },
          "&:active:not(.Mui-disabled)": { transform: "scale(.985)" },
        },
        contained: { boxShadow: "0 6px 16px rgba(8, 123, 109, 0.18)" },
        outlined: { borderColor: "rgba(26, 76, 72, 0.20)" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: "transform 180ms ease, background-color 180ms ease",
          "&:hover": { transform: "translateY(-1px)" },
          "&:active:not(.Mui-disabled)": { transform: "scale(.94)" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: "1px solid rgba(26, 76, 72, 0.12)",
          backgroundColor: "rgba(255, 255, 255, 0.82)",
          backdropFilter: "blur(14px)",
          boxShadow: "0 8px 24px rgba(20, 62, 58, 0.055)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: "rgba(26, 76, 72, 0.12)" },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "rgba(255, 255, 255, 0.94)",
          backdropFilter: "blur(18px)",
          border: "1px solid rgba(255, 255, 255, 0.88)",
          borderRadius: 22,
          boxShadow: "0 24px 72px rgba(16, 52, 48, 0.22)",
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { padding: "24px 28px 12px", fontWeight: 750, letterSpacing: "-0.015em" },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: { padding: "12px 28px 20px" },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { gap: 8, padding: "16px 28px 24px" },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 700, borderRadius: 8 } },
    },
    MuiTextField: {
      defaultProps: { size: "small" },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "rgba(255, 255, 255, 0.82)",
          transition: "box-shadow 180ms ease, border-color 180ms ease, background-color 180ms ease",
          "& fieldset": { borderColor: "rgba(26, 76, 72, 0.20)" },
          "&:hover fieldset": { borderColor: "rgba(8, 123, 109, 0.48)" },
          "&:hover": { boxShadow: "0 4px 12px rgba(20, 62, 58, 0.045)" },
          "&.Mui-focused": {
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 0 3px rgba(8, 123, 109, 0.10)",
          },
          "&.Mui-focused fieldset": { borderWidth: 1.5 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: "#607675", fontWeight: 500 },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { marginLeft: 2, lineHeight: 1.45 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-root": {
            backgroundColor: "#F4F8F6",
            color: "#526A68",
            fontSize: "0.75rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "rgba(26, 76, 72, 0.09)", paddingTop: 14, paddingBottom: 14 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { borderRadius: 8, backgroundColor: "#173536", fontSize: "0.75rem" },
      },
    },
  },
});

const ThemeProvider = ({ children }) => (
  <MuiThemeProvider theme={theme}>
    <CssBaseline />
    <MotionConfig reducedMotion="user">{children}</MotionConfig>
  </MuiThemeProvider>
);

export default ThemeProvider;
