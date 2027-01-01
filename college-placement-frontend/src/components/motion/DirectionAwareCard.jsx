import Card from "@mui/material/Card";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const MotionCard = motion.create(Card);
const spring = { type: "spring", stiffness: 300, damping: 30, mass: 0.45 };

const DirectionAwareCard = ({
  onPointerMove,
  onPointerLeave,
  style,
  ...props
}) => {
  const reducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateY = useSpring(rawX, spring);
  const rotateX = useSpring(rawY, spring);

  const handlePointerMove = (event) => {
    onPointerMove?.(event);
    if (reducedMotion || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    rawX.set(horizontal * 1.25);
    rawY.set(vertical * -1.25);
  };

  const handlePointerLeave = (event) => {
    rawX.set(0);
    rawY.set(0);
    onPointerLeave?.(event);
  };

  return (
    <MotionCard
      {...props}
      style={reducedMotion ? style : {
        ...style,
        rotateX,
        rotateY,
        transformPerspective: 1000,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileHover={reducedMotion ? undefined : { y: -2 }}
      transition={spring}
    />
  );
};

export default DirectionAwareCard;
