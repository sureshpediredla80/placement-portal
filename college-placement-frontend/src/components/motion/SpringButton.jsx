import Button from "@mui/material/Button";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const MotionButton = motion.create(Button);
const spring = { type: "spring", stiffness: 420, damping: 28, mass: 0.4 };

const SpringButton = ({
  magnetic = false,
  disabled = false,
  loading = false,
  onPointerMove,
  onPointerLeave,
  style,
  whileTap,
  transition,
  ...props
}) => {
  const reducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);
  const canAnimate = !reducedMotion && !disabled && !loading;

  const handlePointerMove = (event) => {
    onPointerMove?.(event);
    if (!magnetic || !canAnimate || event.pointerType !== "mouse") {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    rawX.set((event.clientX - bounds.left - bounds.width / 2) * 0.12);
    rawY.set((event.clientY - bounds.top - bounds.height / 2) * 0.12);
  };

  const handlePointerLeave = (event) => {
    rawX.set(0);
    rawY.set(0);
    onPointerLeave?.(event);
  };

  return (
    <MotionButton
      {...props}
      disabled={disabled}
      loading={loading}
      style={magnetic ? { ...style, x, y } : style}
      onPointerMove={magnetic ? handlePointerMove : onPointerMove}
      onPointerLeave={magnetic ? handlePointerLeave : onPointerLeave}
      whileTap={canAnimate ? (whileTap || { scale: 0.975 }) : undefined}
      transition={transition || spring}
    />
  );
};

export default SpringButton;
