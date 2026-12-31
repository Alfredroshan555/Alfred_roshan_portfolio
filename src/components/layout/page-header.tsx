import type { ReactNode } from "react";
import { MaskLine } from "@/components/motion/mask-line";

export const pageTitleClass =
  "text-[clamp(34px,4.8vw,54px)] leading-[1.08] tracking-[-0.035em] text-balance";

interface PageHeaderProps {
  title: string;
  intro: string;
  /** Goes under the text, such as buttons. */
  children?: ReactNode;
}

export function PageHeader({ title, intro, children }: PageHeaderProps) {
  return (
    <header className="mb-14">
      <h1 className={pageTitleClass}>
        <MaskLine>{title}</MaskLine>
      </h1>
      <p className="mt-4 max-w-[52ch] text-18">{intro}</p>
      {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}
