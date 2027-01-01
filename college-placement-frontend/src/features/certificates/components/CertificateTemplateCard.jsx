import { useState } from "react";
import {
    Alert,
    Avatar,
    Box,
    Button,
    CardContent,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    Stack,
    Typography,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import WorkspacePremiumOutlinedIcon from "@mui/icons-material/WorkspacePremiumOutlined";
import AuthenticatedAttachmentMedia from "../../../components/common/AuthenticatedAttachmentMedia";
import DirectionAwareCard from "../../../components/motion/DirectionAwareCard";

const statusStyles = {
    APPROVED: { color: "success.dark", background: "rgba(46,125,50,.10)" },
    REJECTED: { color: "error.dark", background: "rgba(211,47,47,.09)" },
    PENDING: { color: "warning.dark", background: "rgba(237,108,2,.10)" },
};

const CertificateTemplateCard = ({
    certificate,
    onDelete,
    onApprove,
    onReject,
    showActions = false,
    showDelete = false,
}) => {
    const [openDeleteOverlay, setOpenDeleteOverlay] = useState(false);
    const statusStyle = statusStyles[certificate.status] || statusStyles.PENDING;
    const certificateDate = certificate.issueDate
        ? new Date(certificate.issueDate).toLocaleDateString()
        : "Date not provided";

    const renderCertificateMedia = (mediaState) => {
        const { url, loading, error } = mediaState;
        const file = certificate.media;
        const isImage = file?.contentType?.startsWith("image/");
        const isPdf = file?.contentType === "application/pdf";

        return (
            <Stack spacing={1.25}>
                <Box
                    sx={{
                        minHeight: 112,
                        overflow: "hidden",
                        borderRadius: "20px 8px 20px 8px",
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "rgba(8,123,109,.045)",
                    }}
                >
                    {loading ? (
                        <Box sx={{ minHeight: 112, display: "grid", placeItems: "center" }}>
                            <Typography variant="body2" color="text.secondary">Loading certificate file…</Typography>
                        </Box>
                    ) : error ? (
                        <Alert severity="error" sx={{ m: 1 }}>{error}</Alert>
                    ) : isImage && url ? (
                        <Box
                            component="img"
                            src={url}
                            alt={`Preview of ${file.fileName}`}
                            sx={{ display: "block", width: "100%", maxHeight: 210, objectFit: "contain", bgcolor: "background.paper" }}
                        />
                    ) : (
                        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ p: 2.25, minHeight: 112 }}>
                            <Avatar sx={{ bgcolor: "rgba(8,123,109,.12)", color: "primary.main" }}>
                                <InsertDriveFileOutlinedIcon />
                            </Avatar>
                            <Box sx={{ minWidth: 0 }}>
                                <Typography fontWeight={750} noWrap>{file?.fileName || "Certificate attachment"}</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {isPdf ? "PDF certificate" : file?.contentType || "Attached file"}
                                </Typography>
                            </Box>
                        </Stack>
                    )}
                </Box>
                <Button
                    variant="contained"
                    startIcon={<VisibilityOutlinedIcon />}
                    href={url || undefined}
                    target={url ? "_blank" : undefined}
                    rel={url ? "noopener noreferrer" : undefined}
                    disabled={!url}
                    fullWidth
                    sx={{ minHeight: 46, borderRadius: 2.5, textTransform: "none", fontWeight: 750 }}
                >
                    View Certificate
                </Button>
            </Stack>
        );
    };

    return (
        <DirectionAwareCard
            component="article"
            className="anits-card"
            sx={{
                width: "100%",
                height: "100%",
                borderRadius: "30px 12px 30px 12px",
                border: "1px solid",
                borderColor: "rgba(17,94,89,.16)",
                background: "linear-gradient(145deg, rgba(255,255,255,.97), rgba(242,249,247,.92))",
                boxShadow: "0 12px 32px rgba(21,70,65,.08)",
                transition: "transform 220ms ease, box-shadow 220ms ease",
                "&:hover": { transform: "translateY(-3px)", boxShadow: "0 20px 42px rgba(21,70,65,.14)" },
            }}
        >
            <CardContent sx={{ p: { xs: 2.25, sm: 2.75 }, display: "flex", flexDirection: "column", gap: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.25}>
                    <Stack direction="row" spacing={1.4} alignItems="center" sx={{ minWidth: 0 }}>
                        <Avatar
                            variant="rounded"
                            sx={{ width: 48, height: 48, borderRadius: "17px 6px 17px 6px", bgcolor: "rgba(196,151,55,.15)", color: "#9a7427" }}
                        >
                            <WorkspacePremiumOutlinedIcon />
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="overline" color="primary.main" fontWeight={800} lineHeight={1.2}>
                                VERIFIED ACHIEVEMENT
                            </Typography>
                            <Typography variant="h6" component="h2" fontWeight={800} lineHeight={1.25} sx={{ overflowWrap: "anywhere" }}>
                                {certificate.certificateName}
                            </Typography>
                        </Box>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                        <Chip
                            size="small"
                            label={certificate.status}
                            sx={{ fontWeight: 800, borderRadius: 1.5, color: statusStyle.color, bgcolor: statusStyle.background }}
                        />
                        {showDelete && onDelete && (
                            <IconButton
                                aria-label={`Delete ${certificate.certificateName}`}
                                onClick={() => setOpenDeleteOverlay(true)}
                                color="error"
                                size="small"
                            >
                                <DeleteOutlineRoundedIcon />
                            </IconButton>
                        )}
                    </Stack>
                </Stack>

                <Divider />
                <Stack spacing={0.8}>
                    <Typography variant="body2" color="text.secondary">
                        <Box component="span" sx={{ fontWeight: 750, color: "text.primary" }}>Issued by </Box>
                        {certificate.provider || "Provider not provided"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        <Box component="span" sx={{ fontWeight: 750, color: "text.primary" }}>Credential </Box>
                        {certificate.certificateType || "Certificate"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        <Box component="span" sx={{ fontWeight: 750, color: "text.primary" }}>Issued </Box>
                        {certificateDate}
                    </Typography>
                </Stack>

                {certificate.skills?.length > 0 && (
                    <Box>
                        <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>Skills earned</Typography>
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                            {certificate.skills.map((skill) => (
                                <Chip key={skill.id} label={skill.name} size="small" variant="outlined" sx={{ borderRadius: 1.5 }} />
                            ))}
                        </Stack>
                    </Box>
                )}

                {certificate.media?.url ? (
                    <AuthenticatedAttachmentMedia src={certificate.media.url}>
                        {renderCertificateMedia}
                    </AuthenticatedAttachmentMedia>
                ) : (
                    <Button
                        variant="contained"
                        startIcon={<VisibilityOutlinedIcon />}
                        href={certificate.certificateUrl || undefined}
                        target={certificate.certificateUrl ? "_blank" : undefined}
                        rel={certificate.certificateUrl ? "noopener noreferrer" : undefined}
                        disabled={!certificate.certificateUrl}
                        fullWidth
                        sx={{ minHeight: 46, borderRadius: 2.5, textTransform: "none", fontWeight: 750 }}
                    >
                        View Certificate
                    </Button>
                )}

                {showActions && certificate.status === "PENDING" && (
                    <Stack direction="row" spacing={1.25}>
                        <Button
                            fullWidth
                            variant="outlined"
                            color="success"
                            startIcon={<CheckCircleIcon />}
                            onClick={() => onApprove?.(certificate.id)}
                            sx={{ borderRadius: 2, fontWeight: 750 }}
                        >
                            Approve
                        </Button>
                        <Button
                            fullWidth
                            variant="outlined"
                            color="error"
                            startIcon={<CancelIcon />}
                            onClick={() => onReject?.(certificate.id)}
                            sx={{ borderRadius: 2, fontWeight: 750 }}
                        >
                            Reject
                        </Button>
                    </Stack>
                )}
            </CardContent>

            <Dialog open={openDeleteOverlay} onClose={() => setOpenDeleteOverlay(false)}>
                <DialogTitle>Delete certificate?</DialogTitle>
                <DialogContent>
                    <Typography color="text.secondary">This action cannot be undone.</Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setOpenDeleteOverlay(false)}>Cancel</Button>
                    <Button
                        color="error"
                        variant="contained"
                        onClick={() => {
                            onDelete(certificate.id);
                            setOpenDeleteOverlay(false);
                        }}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </DirectionAwareCard>
    );
};

export default CertificateTemplateCard;
