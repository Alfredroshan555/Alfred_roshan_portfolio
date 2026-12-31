"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useMotionTransition } from "./use-motion-transition";

const tags = {
  div: motion.div,
  dl: motion.dl,
  figcaption: motion.figcaption,
  p: motion.p,
};

interface FadeInProps extends HTMLMotionProps<"div"> {
  as?: keyof typeof tags;
  delay?: number;
  duration?: number;
  /** How far below its place it starts, in pixels. */
  y?: number;
}

/** Fades its children in when the page opens. */
export function FadeIn({
  as = "div",
  delay = 0,
  duration = 0.8,
  y = 12,
  ...rest
}: FadeInProps) {
  const transition = useMotionTransition({ duration, delay });
  // The tags accept the same props here; TypeScript can't tell.
  const Tag = tags[as] as typeof motion.div;
  return (
    <Tag
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      {...rest}
    />
  );
}
