"use client";

import { useEffect, useState } from "react";

// A thin band just above the middle of the screen.
const MIDDLE_OF_SCREEN = "-45% 0px -50% 0px";

/**
 * The id of the section in the middle of the screen, or null. `page` is the
 * current path: sections are looked up again when it changes. Keep `ids`
 * stable between renders.
 */
export const useActiveSection = (ids: readonly string[], page: string) => {
  const [seen, setSeen] = useState<{ page: string; id: string } | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setSeen({ page, id: entry.target.id });
      },
      { rootMargin: MIDDLE_OF_SCREEN },
    );
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids, page]);

  return seen?.page === page ? seen.id : null;
};
