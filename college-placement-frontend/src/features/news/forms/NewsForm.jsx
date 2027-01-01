import {
    Alert,
    Box,
    Button,
    Chip,
    TextField,
    Stack,
    InputAdornment,
    Typography,
} from "@mui/material";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import LabelOutlinedIcon from "@mui/icons-material/LabelOutlined";
import TitleOutlinedIcon from "@mui/icons-material/TitleOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

const NewsForm = ({
                      values,
                      errors,
                      touched,
                      handleChange,
                      mediaFile,
                      fileError,
                      onFileChange,
                      onRemoveFile,
                      isSubmitting,
                  }) => {

    return (
        <Stack spacing={2}>

            <TextField
                label="Notice headline"
                name="title"
                value={values.title}
                onChange={
                    handleChange
                }
                error={
                    touched.title &&
                    Boolean(
                        errors.title
                    )
                }
                helperText={
                    touched.title &&
                    errors.title
                }
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <TitleOutlinedIcon color="action" />
                        </InputAdornment>
                    ),
                }}
                fullWidth
            />

            <TextField
                label="Notice details"
                name="description"
                value={
                    values.description
                }
                onChange={
                    handleChange
                }
                error={
                    touched.description &&
                    Boolean(
                        errors.description
                    )
                }
                helperText={
                    touched.description &&
                    errors.description
                }
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1.5 }}>
                            <ArticleOutlinedIcon color="action" />
                        </InputAdornment>
                    ),
                }}
                multiline
                rows={4}
                fullWidth
            />

            <TextField
                label="Notice category"
                name="category"
                value={
                    values.category
                }
                onChange={
                    handleChange
                }
                error={
                    touched.category &&
                    Boolean(
                        errors.category
                    )
                }
                helperText={
                    touched.category &&
                    errors.category
                }
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <LabelOutlinedIcon color="action" />
                        </InputAdornment>
                    ),
                }}
                fullWidth
            />

            <Box>
                <Button
                    component="label"
                    variant="outlined"
                    startIcon={<AttachFileOutlinedIcon />}
                    disabled={isSubmitting}
                    sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
                >
                    Add one attachment
                    <input
                        hidden
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp,.pdf,.mp4,.webm,image/jpeg,image/png,image/webp,application/pdf,video/mp4,video/webm"
                        onChange={onFileChange}
                    />
                </Button>
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.75 }}>
                    JPEG, PNG, WebP, PDF, MP4, or WebM · max 5 MB · one file per notice
                </Typography>
                {mediaFile && (
                    <Chip
                        icon={<AttachFileOutlinedIcon />}
                        label={`${mediaFile.name} · ${(mediaFile.size / (1024 * 1024)).toFixed(2)} MB`}
                        onDelete={onRemoveFile}
                        deleteIcon={<CloseRoundedIcon />}
                        disabled={isSubmitting}
                        variant="outlined"
                        sx={{ mt: 1, maxWidth: "100%" }}
                    />
                )}
                {fileError && <Alert severity="error" sx={{ mt: 1 }}>{fileError}</Alert>}
            </Box>

        </Stack>
    );
};

export default NewsForm;