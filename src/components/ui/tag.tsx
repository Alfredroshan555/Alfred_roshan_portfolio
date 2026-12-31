import type { ReactNode } from "react";

export const tagClass =
  "inline-block rounded-full border border-line bg-surface-2 px-2.5 py-[3px] font-mono text-12 text-muted";

export function Tag({ children }: { children: ReactNode }) {
  return <span className={tagClass}>{children}</span>;
}
