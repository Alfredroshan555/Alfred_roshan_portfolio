"use client";

import { useId } from "react";
import { AnimatePresence } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { Reveal } from "@/components/motion/reveal";
import type { Job } from "@/data/experience";
import { cn } from "@/lib/cn";
import { twoDigits } from "@/lib/two-digits";
import { ExperienceDetails } from "./experience-details";

interface ExperienceItemProps {
  job: Job;
  index: number;
  open: boolean;
  onToggle: () => void;
}

const isCurrent = (job: Job) => /present/i.test(job.period);

export function ExperienceItem({ job, index, open, onToggle }: ExperienceItemProps) {
  const detailsId = useId();
  return (
    <Reveal
      as="li"
      delay={index * 0.06}
      y={16}
      className={cn(
        // The left accent grows in when a role is open.
        "relative border-b border-line before:absolute before:-inset-y-px before:left-0 before:w-0.5 before:origin-top before:bg-ink before:transition-transform before:duration-500 before:ease-out-expo",
        !open && "before:scale-y-0",
      )}
    >
      <button
        type="button"
        className={cn(
          "group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-5.5 text-left text-ink transition-[padding] duration-450 ease-out-expo hover:pl-4",
          open && "pl-4",
        )}
        aria-expanded={open}
        aria-controls={open ? detailsId : undefined}
        onClick={onToggle}
      >
        <span className="font-mono text-12 text-subtle">
          {twoDigits(index + 1)}
        </span>
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-17 font-semibold tracking-[-0.01em]">
            {job.role}
          </span>
          <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-14 text-muted">
            {job.company} · {job.location}
            {isCurrent(job) && (
              <span className="inline-flex items-center gap-1.5 text-13 text-subtle before:size-1.5 before:rounded-full before:bg-success">
                Current role
              </span>
            )}
          </span>
        </span>
        <span className="flex items-center gap-4 text-muted">
          <span className="hidden text-14 tabular-nums md:inline">
            {job.period}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-grid size-8 place-items-center rounded-full border transition duration-450 ease-out-expo",
              open
                ? "rotate-45 border-ink bg-ink text-bg"
                : "border-line-strong text-ink group-hover:border-ink",
            )}
          >
            <FiPlus />
          </span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && <ExperienceDetails key="details" id={detailsId} job={job} />}
      </AnimatePresence>
    </Reveal>
  );
}
