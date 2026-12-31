"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { NavLink } from "@/data/navigation";
import { cn } from "@/lib/cn";

interface PrimaryNavProps {
  links: NavLink[];
  activeId: string | null;
  /** On small screens the links are a menu, shown only while open. */
  open: boolean;
  onNavigate: () => void;
}

export function PrimaryNav({ links, activeId, open, onNavigate }: PrimaryNavProps) {
  return (
    <nav
      aria-label="Primary"
      className={cn(
        "absolute flex gap-0.5 border border-line bg-surface",
        "max-md:inset-x-4 max-md:top-16 max-md:animate-menu-in max-md:flex-col max-md:rounded-lg max-md:p-1.5 max-md:shadow-lg",
        "md:left-1/2 md:-translate-x-1/2 md:rounded-full md:p-1 md:shadow-sm",
        !open && "max-md:hidden",
      )}
    >
      {links.map(({ sectionId, label, href }) => {
        const active = sectionId === activeId;
        return (
          <Link
            key={sectionId}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "true" : undefined}
            className={cn(
              "relative font-medium transition-colors duration-150 hover:text-ink",
              "max-md:rounded-md max-md:px-3.5 max-md:py-3 max-md:text-16",
              "md:rounded-full md:px-3.5 md:py-1.5 md:text-14",
              active ? "text-ink" : "text-muted",
            )}
          >
            {active && (
              <motion.span
                className="absolute inset-0 rounded-full bg-surface-2"
                layoutId="nav-indicator"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <span className="relative z-1">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
