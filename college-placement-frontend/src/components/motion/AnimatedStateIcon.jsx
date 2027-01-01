import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const AnimatedStateIcon = ({ state, icon }) => {
  const reducedMotion = useReducedMotion();

  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        width: 22,
        height: 22,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={{ opacity: 0, scale: reducedMotion ? 1 : 0.78, rotate: reducedMotion ? 0 : -10 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          exit={{ opacity: 0, scale: reducedMotion ? 1 : 0.78, rotate: reducedMotion ? 0 : 10 }}
          transition={{ duration: reducedMotion ? 0.01 : 0.16, ease: "easeOut" }}
          style={{ display: "inline-flex" }}
        >
          {icon}
        </motion.span>
      </AnimatePresence>
    </span>
  );
};

export default AnimatedStateIcon;
