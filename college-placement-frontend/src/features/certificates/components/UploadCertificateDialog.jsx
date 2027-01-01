import { useState } from "react";
import { useForm } from "react-hook-form";
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    LinearProgress,
    Stack,
    Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import AppFormField from "../../../components/common/AppFormField";
import SpringButton from "../../../components/motion/SpringButton";
import { createCertificate, uploadCertificateMedia } from "../api/certificateApi";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FILES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
};

const UploadCertificateDialog = ({ open, onClose, onSuccess, showSnackbar }) => {
    const [file, setFile] = useState(null);
    const [fileError, setFileError] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);
    const {
        control,
        handleSubmit,
        reset,
        formState: { isSubmitting },
    } = useForm({
        defaultValues: {
            certificateName: "",
            certificateType: "",
            provider: "",
            issueDate: "",
            certificateUrl: "",
            skillNames: "",
        },
    });
    const today = new Date().toISOString().split("T")[0];

    const resetDialog = () => {
        reset();
        setFile(null);
        setFileError("");
        setUploadProgress(0);
    };

    const handleClose = () => {
        resetDialog();
        onClose();
    };

    const handleFileChange = (event) => {
        const selected = event.target.files?.[0] || null;
        event.target.value = "";
        setFileError("");
        if (!selected) return;

        const extension = `.${selected.name.split(".").pop()?.toLowerCase()}`;
        if (!ACCEPTED_FILES[selected.type]?.includes(extension)) {
            setFile(null);
            setFileError("Choose a JPEG, PNG, WebP, or PDF certificate.");
            return;
        }
        if (selected.size > MAX_FILE_SIZE) {
            setFile(null);
            setFileError("The certificate must be 5 MB or smaller.");
            return;
        }
        setFile(selected);
    };

    const onSubmit = async (data) => {
        const skills = data.skillNames.split(",").map((skill) => skill.trim()).filter(Boolean);
        if (skills.length === 0) {
            showSnackbar?.("Add at least one skill earned from this certificate.", "error");
            return;
        }
        if (!file && !data.certificateUrl?.trim()) {
            setFileError("Upload a certificate file or enter an existing certificate URL.");
            return;
        }

        try {
            let uploadedMedia;
            if (file) {
                uploadedMedia = await uploadCertificateMedia(file, setUploadProgress);
            }
            await createCertificate({
                certificateName: data.certificateName,
                certificateType: data.certificateType,
                provider: data.provider,
                issueDate: data.issueDate,
                certificateUrl: data.certificateUrl?.trim() || "",
                mediaAttachmentId: uploadedMedia?.mediaId,
                skillNames: skills,
            });

            resetDialog();
            if (onSuccess) await onSuccess();
            showSnackbar?.("Certificate uploaded successfully.", "success");
            onClose();
        } catch (error) {
            const message = error.response?.data?.message
                || "Certificate upload failed. Check the file and try again.";
            showSnackbar?.(message, "error");
        }
    };

    return (
        <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
            <DialogTitle sx={{ fontWeight: 800 }}>Add a verified achievement</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <AppFormField
                        control={control}
                        name="certificateName"
                        label="Certificate Name"
                        rules={{ required: "Certificate name is required" }}
                    />
                    <AppFormField control={control} name="certificateType" label="Certificate Type" />
                    <AppFormField control={control} name="provider" label="Provider" />
                    <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary", mb: -1 }}>
                        Issue Date
                    </Typography>
                    <AppFormField
                        control={control}
                        name="issueDate"
                        type="date"
                        rules={{
                            required: "Issue Date is required",
                            validate: (value) => value <= today || "Issue Date cannot be in the future",
                        }}
                        inputProps={{ max: today }}
                    />

                    <Box>
                        <Button
                            component="label"
                            variant="outlined"
                            startIcon={<UploadFileOutlinedIcon />}
                            disabled={isSubmitting}
                            sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
                        >
                            Choose certificate file
                            <input
                                hidden
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                                onChange={handleFileChange}
                            />
                        </Button>
                        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
                            JPEG, PNG, WebP, or PDF · max 5 MB. Or provide an existing certificate URL below.
                        </Typography>
                    </Box>
                    {file && (
                        <Chip
                            icon={<UploadFileOutlinedIcon />}
                            label={`${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB`}
                            onDelete={() => setFile(null)}
                            deleteIcon={<CloseRoundedIcon />}
                            disabled={isSubmitting}
                            variant="outlined"
                            sx={{ alignSelf: "flex-start", maxWidth: "100%" }}
                        />
                    )}
                    {fileError && <Alert severity="error">{fileError}</Alert>}
                    {isSubmitting && file && (
                        <Box>
                            <LinearProgress variant="determinate" value={uploadProgress} />
                            <Typography variant="caption" color="text.secondary">
                                Uploading certificate… {uploadProgress}%
                            </Typography>
                        </Box>
                    )}
                    <AppFormField control={control} name="certificateUrl" label="Certificate URL (optional)" />
                    <AppFormField
                        control={control}
                        name="skillNames"
                        label="Skills (comma separated)"
                        rules={{ required: "At least one skill is required" }}
                    />
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                <Button onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                <SpringButton
                    variant="contained"
                    disabled={isSubmitting}
                    onClick={handleSubmit(onSubmit)}
                >
                    {isSubmitting ? "Uploading…" : "Submit"}
                </SpringButton>
            </DialogActions>
        </Dialog>
    );
};

export default UploadCertificateDialog;
