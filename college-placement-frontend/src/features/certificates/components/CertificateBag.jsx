import { Box, Typography } from "@mui/material";
import {
    animate,
    motion,
    useMotionValue,
    useTransform,
    useAnimation,
    useReducedMotion,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import SpringButton from "../../../components/motion/SpringButton";

import bagImage from "../assets/certificate-bag.png";
import zipperHandle from "../assets/zipper-handle.png";

const ZIPPER_END = 230;
const getBagWidth = () => typeof window === "undefined"
    ? 320
    : Math.min(320, Math.max(0, window.innerWidth - 48));

const CertificateBag = ({ onOpen }) => {
    const [bagWidth, setBagWidth] = useState(getBagWidth);
    const bagScale = bagWidth / 320;
    const zipperEnd = ZIPPER_END * bagScale;
    const zipperX = useMotionValue(0);
    const progress = useTransform(
        zipperX,
        [0, zipperEnd],
        ["0%", "100%"]
    );
    const glow = useTransform(
        zipperX,
        [0, zipperEnd],
        [
            "0 0 0px rgba(255,193,7,0)",
            "0 0 28px rgba(255,193,7,.5)",
        ]
    );
    const controls = useAnimation();
    const reducedMotion = useReducedMotion();
    const unlockingRef = useRef(false);
    const timerRef = useRef(null);
    const [unlocking, setUnlocking] = useState(false);

    useEffect(() => {
        const updateBagWidth = () => {
            const nextWidth = getBagWidth();
            const currentEnd = ZIPPER_END * (bagWidth / 320);
            const nextEnd = ZIPPER_END * (nextWidth / 320);
            const currentProgress = currentEnd ? zipperX.get() / currentEnd : 0;
            zipperX.set(Math.max(0, Math.min(nextEnd, currentProgress * nextEnd)));
            setBagWidth(nextWidth);
        };
        window.addEventListener("resize", updateBagWidth);
        return () => window.removeEventListener("resize", updateBagWidth);
    }, [bagWidth, zipperX]);

    const finishUnlock = useCallback(async () => {
        if (unlockingRef.current) return;
        unlockingRef.current = true;
        setUnlocking(true);

        if (reducedMotion) {
            onOpen();
            return;
        }

        await controls.start({
            x: [-5, 5, -4, 4, 0],
            transition: { type: "spring", stiffness: 360, damping: 18 },
        });
        timerRef.current = window.setTimeout(onOpen, 350);
    }, [controls, onOpen, reducedMotion]);

    useEffect(() => {
        controls.start({
            scale: 1,
            opacity: 1,
            transition: { duration: reducedMotion ? 0.01 : 0.5 },
        });
        return () => {
            if (timerRef.current !== null) window.clearTimeout(timerRef.current);
            controls.stop();
        };
    }, [controls, reducedMotion]);

    const settleZipper = (_, info) => {
        if (unlockingRef.current) return;
        const current = Math.max(0, Math.min(zipperEnd, zipperX.get()));
        const projected = current + info.velocity.x * 0.14;
        const unlockPoint = zipperEnd * 0.956;
        const shouldUnlock = current >= unlockPoint
            || (current >= zipperEnd * 0.74 && info.velocity.x > 500 && projected >= unlockPoint);
        const target = shouldUnlock
            ? zipperEnd
            : Math.max(0, Math.min(zipperEnd * 0.952, projected));

        animate(zipperX, target, {
            type: "spring",
            stiffness: 390,
            damping: 34,
            onComplete: shouldUnlock ? finishUnlock : undefined,
        });
    };

    const openWithButton = () => {
        if (unlockingRef.current) return;
        if (reducedMotion) {
            zipperX.set(zipperEnd);
            void finishUnlock();
            return;
        }
        animate(zipperX, zipperEnd, {
            type: "spring",
            stiffness: 320,
            damping: 30,
            onComplete: finishUnlock,
        });
    };

    return (

        <Box
            sx={{
                minHeight: { xs: "68vh", sm: "78vh" },
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexDirection: "column",
            }}
        >
            <Box
                sx={{
                    position: "relative",
                    width: bagWidth,
                    maxWidth: "100%",
                }}
            >
            <motion.img

                src={bagImage}

                alt="Certificate Bag"

                initial={{
                    scale: 0.8,
                    opacity: 0,
                }}

                animate={controls}

                whileHover={!reducedMotion ? {
                    scale: 1.05,
                    rotate: -2,
                } : undefined}

                transition={{
                    duration: 0.5,
                }}


                style={{
                    width: "100%",
                    userSelect: "none",
                    boxShadow: glow,
                    borderRadius: 18,
                }}

            />
                <Box
                    sx={{
                        position: "absolute",
                        left: 44 * bagScale,
                        top: 113 * bagScale,
                        width: 232 * bagScale,
                        height: 8 * bagScale,
                        borderRadius: 10,
                        background: "#d8d8d8",
                        overflow: "hidden",
                    }}
                >

                    <motion.div
                        style={{
                            width: progress,
                            height: "100%",
                            background:
                                "linear-gradient(90deg,#FFD54F,#FFB300)",
                        }}
                    />

                </Box>
                <motion.div
                    drag="x"
                    aria-hidden="true"
                    dragConstraints={{
                        left: 0,
                        right: zipperEnd,
                    }}
                    dragElastic={0.04}
                    dragMomentum={false}
                    onDragEnd={settleZipper}
                    style={{
                        x: zipperX,
                        position: "absolute",
                        top: 92 * bagScale,
                        left: 28 * bagScale,
                        width: 34 * bagScale,
                        height: 52 * bagScale,

                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        cursor: "grab",
                        boxShadow:
                         "none",
                    }}
                    whileHover={!reducedMotion ? {
                        scale: 1.08,
                        y: -2,
                    } : undefined}
                    whileTap={!reducedMotion ? {
                        scale: 1.18,
                        cursor: "grabbing",
                    } : undefined}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                >
                    <motion.img

                        src={zipperHandle}

                        alt=""

                        draggable={false}

                        style={{

                            width: 30 * bagScale,

                            userSelect: "none",

                            pointerEvents: "none",


                        }}

                    />


                </motion.div>
                {unlocking && (

                    <motion.div

                        initial={{
                            opacity: 0,
                            scale: 0.8,
                        }}

                        animate={{
                            opacity: 1,
                            scale: 1,
                        }}

                        transition={{
                            duration: 0.3,
                        }}

                        style={{

                            position: "absolute",

                            inset: 0,

                            display: "flex",

                            justifyContent: "center",

                            alignItems: "center",

                            background: "rgba(255,215,64,.18)",

                            backdropFilter: "blur(3px)",

                            borderRadius: 18,

                        }}

                    >

                        <Box textAlign="center">

                            <Typography
                                variant="h3"
                            >
                                🔓
                            </Typography>

                            <Typography
                                variant="h6"
                                fontWeight={700}
                                color="white"
                            >
                                UNLOCKED
                            </Typography>

                        </Box>

                    </motion.div>

                )}

</Box>
            <Typography mt={4} variant="h4" fontWeight={700}>
                {unlocking ? "Opening..." : "My Certificates"}
            </Typography>

            <Typography
                mt={1}
                color="text.secondary"
            >
                {unlocking
                    ? "Preparing your certificates..."
                    : "Drag the zipper or choose the button to open your certificates"}
            </Typography>
            <SpringButton
                variant="outlined"
                onClick={openWithButton}
                disabled={unlocking}
                sx={{ mt: 2 }}
            >
                Open certificates
            </SpringButton>

        </Box>

    );

};

export default CertificateBag;