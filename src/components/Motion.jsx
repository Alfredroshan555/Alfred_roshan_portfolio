// Shared motion primitives. One easing curve and a few durations keep every
// animation on the site feeling like part of the same system.
import { useEffect, useRef, useState } from "react";
import {
  motion,
  animate,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1]; // ease-out-expo: fast start, soft landing

// Slides a line of text up from behind a mask. Pass `delay` to sequence lines.
// With `inView`, it waits until the line scrolls into view. Visibility is
// watched on the outer mask, never the moving text: the text starts clipped,
// and the browser won't report a clipped element as in view.
export const MaskLine = ({
  children,
  delay = 0,
  inView = false,
  className,
}) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const show = !inView || seen;
  return (
    <span ref={ref} className={`mask-line ${className || ""}`}>
      <motion.span
        className="mask-line-inner"
        initial={reduce ? false : { y: "105%" }}
        animate={show ? { y: "0%" } : undefined}
        transition={{ duration: 0.9, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
};

// A 1px rule that draws left-to-right when it scrolls into view. Like
// MaskLine, it watches a full-width wrapper, since a rule scaled to zero
// width has no area to intersect.
export const DrawRule = ({ delay = 0, className }) => {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  return (
    <span
      ref={ref}
      className={`draw-rule ${className || ""}`}
      aria-hidden="true"
    >
      <motion.span
        className="draw-rule-line"
        initial={reduce ? false : { scaleX: 0 }}
        animate={seen ? { scaleX: 1 } : undefined}
        transition={{ duration: 1, delay, ease: EASE }}
      />
    </span>
  );
};

// Counts up to `to` once it scrolls into view. Renders the final value for
// reduced-motion users and before hydration, so the number is never wrong.
export const CountUp = ({ to, suffix = "", duration = 1.4 }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration,
      ease: EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to, duration]);

  return (
    <span ref={ref} aria-label={`${to}${suffix}`}>
      {value}
      {suffix}
    </span>
  );
};

// Thin bar under the header that tracks reading progress.
export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });
  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX }}
      aria-hidden="true"
    />
  );
};
