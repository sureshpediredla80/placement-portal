import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    FormControlLabel,
    Checkbox,

    FormControl,
    InputLabel,
    Select,
    MenuItem,
    OutlinedInput,
    ListItemText,
} from "@mui/material";

import {
    useState,useEffect
} from "react";

import {
    createTopic,updateTopic,
} from "../api/topicApi.jsx";
import { getBranches } from "../../branches/api/branchApi";

const getInitialFormData = (topic) => ({
    title: topic?.title || "",
    description: topic?.description || "",
    category: topic?.category || "",
    isGlobal: topic ? topic.isGlobal : true,
    applicableBranchIds:
        topic?.applicableBranches?.map((branch) => branch.id) || [],
    difficultyLevel: topic?.difficultyLevel || "",
    resourceLinks: topic?.resourceLinks || [],
});

const CreateTopicDialogContent = ({
    open,
    onClose,
    onSuccess,
    onError,
    topic = null,
}) => {
    const [formData, setFormData] = useState(() => getInitialFormData(topic));
    const [branches, setBranches] = useState([]);
    const [resourceLinksInput, setResourceLinksInput] = useState(
        () => topic?.resourceLinks?.join("\n") || ""
    );
    const isEditMode = !!topic;

    const handleChange =
        (field, value) => {

            setFormData(
                (prev) => ({
                    ...prev,
                    [field]: value,
                })
            );
        };
    useEffect(() => {
        if (!open) return;

        const fetchBranches = async () => {
            try {
                const data = await getBranches();
                setBranches(data);
            } catch (error) {
                console.error(error);
            }
        };

        fetchBranches();
    }, [open]);

    const handleSubmit = async () => {
        try {

            const payload = {
                ...formData,
                resourceLinks: resourceLinksInput
                    .split("\n")
                    .map((link) => link.trim())
                    .filter((link) => link !== ""),
            };

            if (isEditMode) {

                await updateTopic(
                    topic.id,
                    payload
                );

            } else {

                await createTopic(
                    payload
                );

            }

            setFormData({
                title: "",
                description: "",
                category: "",
                isGlobal: true,
                applicableBranchIds: [],
                difficultyLevel: "",
                resourceLinks: [],
            });

            setResourceLinksInput("");
            onSuccess(
                isEditMode
                    ? "Learning resource updated successfully"
                    : "Learning resource created successfully"
            );

        } catch (error) {

            onError(
                error?.response?.data?.message ||
                "Unable to save this learning resource"
            );

        }
    };


    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>
                {isEditMode
                    ? "Update learning resource"
                    : "Create learning resource"}
            </DialogTitle>

            <DialogContent>

                <Grid
                    container
                    spacing={2}
                    sx={{ mt: 1 }}
                >

                    <Grid size={12}>
                        <TextField
                            fullWidth
                            label="Learning resource title"
                            value={
                                formData.title
                            }
                            onChange={(e) =>
                                handleChange(
                                    "title",
                                    e.target.value
                                )
                            }
                        />
                    </Grid>

                    <Grid size={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Learning overview"
                            value={
                                formData.description
                            }
                            onChange={(e) =>
                                handleChange(
                                    "description",
                                    e.target.value
                                )
                            }
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            fullWidth
                            label="Subject area"
                            value={
                                formData.category
                            }
                            onChange={(e) =>
                                handleChange(
                                    "category",
                                    e.target.value
                                )
                            }
                        />
                    </Grid>

                    <Grid size={6}>
                        <TextField
                            fullWidth
                            label="Recommended level"
                            value={
                                formData
                                    .difficultyLevel
                            }
                            onChange={(e) =>
                                handleChange(
                                    "difficultyLevel",
                                    e.target.value
                                )
                            }
                        />
                    </Grid>
                    <Grid size={12}>
                        <TextField
                            fullWidth
                            multiline
                            rows={4}
                            label="Curated resource links"
                            placeholder={`https://youtube.com/java
https://docs.oracle.com/java
https://roadmap.sh/java`}
                            value={resourceLinksInput}
                            onChange={(e) =>
                                setResourceLinksInput(
                                    e.target.value
                                )
                            }
                        />
                    </Grid>
                    {!formData.isGlobal && (
                        <Grid size={12}>
                            <FormControl fullWidth>

                                <InputLabel>Applicable branches</InputLabel>

                                <Select
                                    multiple
                                    value={formData.applicableBranchIds}
                                    onChange={(e) =>
                                        handleChange(
                                            "applicableBranchIds",
                                            e.target.value
                                        )
                                    }
                                    input={
                                        <OutlinedInput label="Applicable branches" />
                                    }
                                    renderValue={(selected) =>
                                        branches
                                            .filter((branch) =>
                                                selected.includes(branch.id)
                                            )
                                            .map((branch) => branch.name)
                                            .join(", ")
                                    }
                                >
                                    {branches.map((branch) => (
                                        <MenuItem
                                            key={branch.id}
                                            value={branch.id}
                                        >
                                            <Checkbox
                                                checked={formData.applicableBranchIds.includes(
                                                    branch.id
                                                )}
                                            />

                                            <ListItemText
                                                primary={branch.name}
                                            />
                                        </MenuItem>
                                    ))}
                                </Select>

                            </FormControl>
                        </Grid>
                    )}

                    <Grid size={12}>
                        <FormControlLabel
                            control={
                                <Checkbox
                                    checked={formData.isGlobal}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            isGlobal: e.target.checked,
                                            applicableBranchIds: e.target.checked
                                                ? []
                                                : prev.applicableBranchIds,
                                        }))
                                    }
                                />
                            }
                            label="Available campus-wide"
                        />
                    </Grid>

                </Grid>

            </DialogContent>

            <DialogActions>

                <Button
                    onClick={onClose}
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                >
                    {isEditMode
                        ? "Save changes"
                        : "Create resource"}
                </Button>

            </DialogActions>

        </Dialog>

    );
};

const CreateTopicDialog = (props) => (
    <CreateTopicDialogContent
        key={`${props.open ? "open" : "closed"}-${props.topic?.id || "new"}`}
        {...props}
    />
);

export default CreateTopicDialog;