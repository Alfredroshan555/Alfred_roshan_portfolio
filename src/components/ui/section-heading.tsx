import type { ReactNode } from "react";
import { MaskLine } from "@/components/motion/mask-line";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** A second line of the title, in a quieter colour. */
  titleEnd?: string;
  /** The text under the title. */
  children?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  titleEnd,
  children,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-160", className)}>
      <Reveal
        as="p"
        className="mb-5 inline-flex items-center gap-3 text-14 font-medium text-subtle before:h-px before:w-6 before:bg-current"
      >
        {eyebrow}
      </Reveal>
      <h2 className="text-[clamp(32px,4.2vw,48px)] leading-[1.05] tracking-[-0.035em]">
        <MaskLine inView>{title}</MaskLine>
        {titleEnd && (
          <MaskLine inView delay={0.08}>
            <span className="text-subtle">{titleEnd}</span>
          </MaskLine>
        )}
      </h2>
      {children && (
        <Reveal as="p" delay={0.12} className="mt-4">
          {children}
        </Reveal>
      )}
    </div>
  );
}
