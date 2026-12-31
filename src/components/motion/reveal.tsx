"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useMotionTransition } from "./use-motion-transition";

const tags = { div: motion.div, li: motion.li, p: motion.p };

interface RevealProps extends HTMLMotionProps<"div"> {
  as?: keyof typeof tags;
  delay?: number;
  /** How far below its place it starts, in pixels. */
  y?: number;
}

/** Fades its children up once, as they scroll into view. */
export function Reveal({ as = "div", delay = 0, y = 24, ...rest }: RevealProps) {
  const transition = useMotionTransition({ duration: 0.8, delay });
  // The three tags accept the same props here; TypeScript can't tell.
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={transition}
      {...rest}
    />
  );
}
