"use client";

import { createContext, use, useRef, type ComponentProps } from "react";
import {
  motion,
  motionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type HTMLMotionProps,
  type MotionValue,
} from "framer-motion";

const ScrollProgressContext = createContext<MotionValue<number>>(motionValue(0));

/** A section whose layers move as it scrolls off the top of the screen. */
export function ParallaxSection({ children, ...rest }: ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  return (
    <section {...rest} ref={ref}>
      <ScrollProgressContext value={scrollYProgress}>
        {children}
      </ScrollProgressContext>
    </section>
  );
}

interface ParallaxFigureProps extends HTMLMotionProps<"figure"> {
  /** How far it lags behind the page by the end, in pixels. */
  distance: number;
}

/** Drifts slower than the page for a little depth. */
export function ParallaxFigure({ distance, ...rest }: ParallaxFigureProps) {
  const progress = use(ScrollProgressContext);
  const reduce = useReducedMotion();
  const y = useTransform(progress, [0, 1], [0, reduce ? 0 : distance]);
  return <motion.figure {...rest} style={{ y }} />;
}
