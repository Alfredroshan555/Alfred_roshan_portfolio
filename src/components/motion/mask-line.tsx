"use client";

import { useRef, type ReactNode } from "react";
import { motion, useInView } from "framer-motion";
import { useMotionTransition } from "./use-motion-transition";

interface MaskLineProps {
  children: ReactNode;
  /** Sequences several lines. */
  delay?: number;
  /** Waits until the line scrolls into view. */
  inView?: boolean;
}

/**
 * Slides a line of text up from behind a mask. Visibility is watched on the
 * outer mask, never the moving text: the text starts clipped, and the browser
 * won't report a clipped element as in view.
 */
export function MaskLine({ children, delay = 0, inView = false }: MaskLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-40px" });
  const transition = useMotionTransition({ duration: 0.9, delay });
  const show = !inView || seen;
  return (
    // The padding is room for descenders, so the mask doesn't clip g, y and p.
    <span ref={ref} className="-mb-[0.08em] block overflow-hidden pb-[0.08em]">
      <motion.span
        className="inline-block will-change-transform"
        initial={{ y: "105%" }}
        animate={show ? { y: "0%" } : undefined}
        transition={transition}
      >
        {children}
      </motion.span>
    </span>
  );
}
