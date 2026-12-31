"use client";

import { useReducedMotion, type Transition } from "framer-motion";

// One easing curve keeps every animation feeling like part of the same system:
// fast start, soft landing.
export const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * The given transition, or an instant one for people who prefer less motion.
 * Only the transition may depend on that setting: the server doesn't know it,
 * so a different starting style would not match the server's HTML.
 */
export const useMotionTransition = (transition: Transition): Transition => {
  const reduce = useReducedMotion();
  return reduce ? { duration: 0 } : { ease: EASE, ...transition };
};
