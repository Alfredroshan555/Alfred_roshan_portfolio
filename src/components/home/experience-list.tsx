"use client";

import { useState } from "react";
import type { Job } from "@/data/experience";
import { ExperienceItem } from "./experience-item";

/** Jobs as an accordion, one open at a time, starting with the latest. */
export function ExperienceList({ jobs }: { jobs: Job[] }) {
  const [openId, setOpenId] = useState(jobs[0]?.id ?? null);
  return (
    <ul className="border-t border-line">
      {jobs.map((job, index) => (
        <ExperienceItem
          key={job.id}
          job={job}
          index={index}
          open={job.id === openId}
          onToggle={() => setOpenId(job.id === openId ? null : job.id)}
        />
      ))}
    </ul>
  );
}
