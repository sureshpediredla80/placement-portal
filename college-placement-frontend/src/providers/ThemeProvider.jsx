import { createTheme, ThemeProvider as MuiThemeProvider, CssBaseline } from "@mui/material";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#1769AA",
      light: "#4D96C9",
      dark: "#0D4C7A",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#C58A2B",
      light: "#E3B56A",
      dark: "#8A5A13",
    },
    success: { main: "#2E7D62" },
    warning: { main: "#C58A2B" },
    error: { main: "#C84C4C" },
    info: { main: "#2D76B5" },
    text: {
      primary: "#172033",
      secondary: "#64748B",
      disabled: "#94A3B8",
    },
    divider: "#E5EAF1",
    background: {
      default: "#F4F7FB",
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
    "0 1px 2px rgba(15, 23, 42, 0.04)",
    "0 4px 12px rgba(15, 23, 42, 0.06)",
    "0 8px 24px rgba(15, 23, 42, 0.08)",
    "0 12px 32px rgba(15, 23, 42, 0.10)",
    ...Array(20).fill("0 16px 40px rgba(15, 23, 42, 0.12)")
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        "*": { boxSizing: "border-box" },
        "html": { scrollBehavior: "smooth" },
        "body": { margin: 0, backgroundColor: "#F4F7FB" },
        "::selection": { backgroundColor: "#CDE3F3", color: "#172033" },
        ":focus-visible": { outline: "3px solid rgba(23, 105, 170, 0.28)", outlineOffset: "2px" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          minHeight: 40,
          transition: "transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease",
          "&:hover": { transform: "translateY(-1px)" },
        },
        contained: { boxShadow: "0 6px 16px rgba(23, 105, 170, 0.18)" },
        outlined: { borderColor: "#D7DFE9" },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          transition: "transform 180ms ease, background-color 180ms ease",
          "&:hover": { transform: "translateY(-1px)" },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: "1px solid #E7ECF3",
          boxShadow: "0 8px 24px rgba(15, 23, 42, 0.055)",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
        outlined: { borderColor: "#E7ECF3" },
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 700, borderRadius: 8 } },
    },
    MuiTextField: {
      defaultProps: { size: "small" },
      styleOverrides: {
        root: {
          "& .MuiOutlinedInput-root": {
            borderRadius: 10,
            transition: "box-shadow 180ms ease, border-color 180ms ease",
            "&:hover": { boxShadow: "0 4px 12px rgba(15, 23, 42, 0.045)" },
            "&.Mui-focused": { boxShadow: "0 0 0 3px rgba(23, 105, 170, 0.10)" },
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          "& .MuiTableCell-root": {
            backgroundColor: "#F8FAFC",
            color: "#475569",
            fontSize: "0.75rem",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderColor: "#EDF1F6", paddingTop: 14, paddingBottom: 14 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { borderRadius: 8, backgroundColor: "#172033", fontSize: "0.75rem" },
      },
    },
  },
});

const ThemeProvider = ({ children }) => (
  <MuiThemeProvider theme={theme}>
    <CssBaseline />
    {children}
  </MuiThemeProvider>
);

export default ThemeProvider;
