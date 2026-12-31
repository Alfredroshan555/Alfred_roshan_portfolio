"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { useMotionTransition } from "./use-motion-transition";

/**
 * A 1px rule across the top of its parent that draws left to right when it
 * scrolls into view. Like MaskLine, it watches a full-width wrapper, since a
 * rule scaled to zero width has no area to intersect.
 */
export function DrawRule({ delay = 0 }: { delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-80px" });
  const transition = useMotionTransition({ duration: 1, delay });
  return (
    <span
      ref={ref}
      className="absolute inset-x-0 top-0 block h-px"
      aria-hidden="true"
    >
      <motion.span
        className="absolute inset-0 origin-left bg-ink"
        initial={{ scaleX: 0 }}
        animate={seen ? { scaleX: 1 } : undefined}
        transition={transition}
      />
    </span>
  );
}
