import { useState } from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    LinearProgress,
    Typography,
} from "@mui/material";
import CampaignOutlinedIcon from "@mui/icons-material/CampaignOutlined";
import { Formik } from "formik";
import NewsForm from "../forms/NewsForm";
import { newsSchema } from "../validations/newsSchema";
import { createNews, uploadNewsMedia } from "../api/newsApi";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_FILES = {
    "image/jpeg": [".jpg", ".jpeg"],
    "image/png": [".png"],
    "image/webp": [".webp"],
    "application/pdf": [".pdf"],
    "video/mp4": [".mp4"],
    "video/webm": [".webm"],
};

const CreateNewsDialog = ({ open, onClose, onSuccess, onError }) => {
    const [mediaFile, setMediaFile] = useState(null);
    const [fileError, setFileError] = useState("");
    const [uploadProgress, setUploadProgress] = useState(0);
    const initialValues = { title: "", description: "", category: "" };

    const handleClose = () => {
        setMediaFile(null);
        setFileError("");
        setUploadProgress(0);
        onClose();
    };

    const handleFileChange = (event) => {
        const selected = event.target.files?.[0] || null;
        event.target.value = "";
        setFileError("");
        if (!selected) return;

        const extension = `.${selected.name.split(".").pop()?.toLowerCase()}`;
        if (!ACCEPTED_FILES[selected.type]?.includes(extension)) {
            setMediaFile(null);
            setFileError("Choose a JPEG, PNG, WebP, PDF, MP4, or WebM file.");
            return;
        }
        if (selected.size > MAX_FILE_SIZE) {
            setMediaFile(null);
            setFileError("The attachment must be 5 MB or smaller.");
            return;
        }
        setMediaFile(selected);
    };

    const handleSubmit = async (values, { resetForm, setSubmitting }) => {
        try {
            const uploadedMedia = mediaFile
                ? await uploadNewsMedia(mediaFile, setUploadProgress)
                : null;
            await createNews({
                ...values,
                mediaAttachmentId: uploadedMedia?.mediaId,
            });
            resetForm();
            handleClose();
            await onSuccess?.();
        } catch (error) {
            onError?.(error);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{ sx: { borderRadius: "26px 12px 26px 12px" } }}
        >
            <DialogTitle sx={{ pb: 1, fontWeight: 800 }}>Publish a campus notice</DialogTitle>
            <Formik
                initialValues={initialValues}
                validationSchema={newsSchema}
                onSubmit={handleSubmit}
            >
                {({
                    values,
                    errors,
                    touched,
                    handleChange,
                    handleSubmit: submitForm,
                    isSubmitting,
                }) => (
                    <form onSubmit={submitForm}>
                        <DialogContent sx={{ pt: 1 }}>
                            <NewsForm
                                values={values}
                                errors={errors}
                                touched={touched}
                                handleChange={handleChange}
                                mediaFile={mediaFile}
                                fileError={fileError}
                                onFileChange={handleFileChange}
                                onRemoveFile={() => setMediaFile(null)}
                                isSubmitting={isSubmitting}
                            />
                            {isSubmitting && mediaFile && (
                                <>
                                    <LinearProgress
                                        variant="determinate"
                                        value={uploadProgress}
                                        sx={{ mt: 2 }}
                                    />
                                    <Typography variant="caption" color="text.secondary">
                                        Uploading attachment… {uploadProgress}%
                                    </Typography>
                                </>
                            )}
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 2.5 }}>
                            <Button onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                            <Button
                                type="submit"
                                variant="contained"
                                startIcon={<CampaignOutlinedIcon />}
                                disabled={isSubmitting || Boolean(fileError)}
                                sx={{ borderRadius: 99, px: 2.25 }}
                            >
                                {isSubmitting ? "Publishing…" : "Publish notice"}
                            </Button>
                        </DialogActions>
                    </form>
                )}
            </Formik>
        </Dialog>
    );
};

export default CreateNewsDialog;
