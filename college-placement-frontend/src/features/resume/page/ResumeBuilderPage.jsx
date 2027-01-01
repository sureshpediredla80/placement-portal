import { useState } from "react";
import { Box } from "@mui/material";

import ResumeLanding from "../components/ResumeLanding";
import ResumeChat from "../components/ResumeChat";
import ResumePreview from "../preview/ResumePreview.jsx";

const ResumeBuilderPage = () => {
    const [step, setStep] = useState("landing");
    const [mode, setMode] = useState("");

    const handleModeSelect = (selectedMode) => {
        setMode(selectedMode);
        setStep("chat");
    };

    if (step === "landing") {
        return (
            <ResumeLanding
                onSelect={handleModeSelect}
            />
        );
    }

    if (step === "chat") {
        return (
            <Box className="anits-page">
                <ResumeChat
                    mode={mode}
                    onComplete={() => setStep("preview")}
                />
            </Box>
        );
    }

    return (
        <Box className="anits-page">
            <ResumePreview />
        </Box>
    );
};

export default ResumeBuilderPage;