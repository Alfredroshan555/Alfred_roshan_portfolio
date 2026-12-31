"use client";

import { FiCheck, FiCopy } from "react-icons/fi";
import { useCopy } from "@/hooks/use-copy";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={label}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-2.5 text-13 text-muted transition-colors duration-150 hover:border-ink hover:text-ink"
    >
      {copied ? <FiCheck /> : <FiCopy />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
