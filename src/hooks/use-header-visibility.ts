"use client";

import { useEffect, useState } from "react";

const SHADOW_FROM = 8;
const HIDE_FROM = 240;
const MIN_MOVE = 6; // ignores jitter

/** Shadow once the page scrolls; hide on scroll down, reveal on scroll up. */
export const useHeaderVisibility = () => {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > SHADOW_FROM);
      if (Math.abs(y - lastY) > MIN_MOVE) {
        setHidden(y > lastY && y > HIDE_FROM);
        lastY = y;
      }
    };
    // The page may open already scrolled.
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return { scrolled, hidden };
};
