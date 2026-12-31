"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useMotionTransition } from "./use-motion-transition";

interface ImageWipeProps {
  children: ReactNode;
  className?: string;
}

/** Uncovers an image from the bottom up while it settles into place. */
export function ImageWipe({ children, className }: ImageWipeProps) {
  const uncover = useMotionTransition({ duration: 1.2, delay: 0.2 });
  const settle = useMotionTransition({ duration: 1.6, delay: 0.2 });
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
      transition={uncover}
    >
      <motion.div
        className="size-full"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={settle}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
