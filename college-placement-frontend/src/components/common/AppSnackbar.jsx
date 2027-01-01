import { Snackbar, Alert } from "@mui/material";

const AppSnackbar = ({
                         open,
                         message,
                         severity = "success",
                         onClose,
                     }) => {
    return (
        <Snackbar
            open={open}
            autoHideDuration={4000}
            onClose={onClose}
            TransitionProps={{ timeout: 240 }}
            anchorOrigin={{
                vertical: "top",
                horizontal: "right",
            }}
        >
            <Alert
                onClose={onClose}
                severity={severity}
                variant="filled"
                elevation={8}
                sx={{
                    width: "100%",
                    minWidth: { xs: "auto", sm: 320 },
                    borderRadius: 2.5,
                    boxShadow: "0 14px 34px rgba(15,23,42,.18)",
                    backdropFilter: "blur(10px)",
                }}
            >
                {message}
            </Alert>
        </Snackbar>
    );
};

export default AppSnackbar;