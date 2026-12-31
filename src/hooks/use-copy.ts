"use client";

import { useEffect, useState } from "react";

const CONFIRMATION_MS = 1800;

/** Copies text, and reports `copied` for a moment afterwards. */
export const useCopy = () => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard access was refused. The text is on the page to copy by hand.
    }
  };

  return { copied, copy };
};
