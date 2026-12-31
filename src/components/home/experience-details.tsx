"use client";

import { motion, type Variants } from "framer-motion";
import { useMotionTransition } from "@/components/motion/use-motion-transition";
import { Tag } from "@/components/ui/tag";
import type { Job } from "@/data/experience";

const list: Variants = {
  open: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
  closed: {},
};

/** The body of an open job. Its height and lines animate in and out. */
export function ExperienceDetails({ id, job }: { id: string; job: Job }) {
  const height = useMotionTransition({ duration: 0.5 });
  const line: Variants = {
    open: {
      opacity: 1,
      y: 0,
      transition: useMotionTransition({ duration: 0.5 }),
    },
    closed: { opacity: 0, y: 8 },
  };
  return (
    <motion.div
      id={id}
      className="overflow-hidden"
      initial={{ height: 0 }}
      animate={{ height: "auto" }}
      exit={{ height: 0 }}
      transition={height}
    >
      <motion.div
        className="pb-6 pl-4 md:pl-11"
        variants={list}
        initial="closed"
        animate="open"
        exit="closed"
      >
        <motion.span
          variants={line}
          className="mb-3 block text-13 text-subtle md:hidden"
        >
          {job.period}
        </motion.span>
        <ul className="flex list-disc flex-col gap-2 pl-4.5 text-15 marker:text-subtle">
          {job.desc.map((point) => (
            <motion.li key={point} variants={line}>
              {point}
            </motion.li>
          ))}
        </ul>
        <motion.div variants={line} className="mt-4.5 flex flex-wrap gap-1.5">
          {job.tech.map((name) => (
            <Tag key={name}>{name}</Tag>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
