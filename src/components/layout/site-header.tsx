"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { navLinks } from "@/data/navigation";
import { useActiveSection } from "@/hooks/use-active-section";
import { useHeaderVisibility } from "@/hooks/use-header-visibility";
import { cn } from "@/lib/cn";
import { iconButtonClass } from "./icon-button-class";
import { PrimaryNav } from "./primary-nav";
import { ThemeToggle } from "./theme-toggle";

const sectionIds = navLinks.map((link) => link.sectionId);

const isBlogPage = (pathname: string) => /^\/blogs(\/|$)/.test(pathname);

export function SiteHeader() {
  const pathname = usePathname();
  const { scrolled, hidden } = useHeaderVisibility();
  const visibleSection = useActiveSection(sectionIds, pathname);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-bg/80 backdrop-blur-md backdrop-saturate-140 [transition:border-color_0.3s_ease,box-shadow_0.3s_ease,translate_0.5s_var(--ease-out-expo)] motion-reduce:transition-none",
        scrolled
          ? "border-line shadow-[0_6px_20px_-16px_rgba(0,0,0,0.25)]"
          : "border-transparent",
        hidden && !open && "motion-safe:-translate-y-full",
      )}
    >
      <Container className="relative flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={close}
          className="inline-flex items-center gap-2.5 text-15 font-semibold tracking-[-0.01em] text-ink"
        >
          <span
            aria-hidden="true"
            className="inline-grid size-7.5 place-items-center rounded-sm bg-ink font-mono text-11 tracking-normal text-bg"
          >
            AR
          </span>
          alfredroshan
        </Link>

        <PrimaryNav
          links={navLinks}
          activeId={isBlogPage(pathname) ? "blogs" : visibleSection}
          open={open}
          onNavigate={close}
        />

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ButtonLink href="/#contact" size="sm" className="max-md:hidden">
            Let&apos;s talk
          </ButtonLink>
          <button
            type="button"
            className={cn(iconButtonClass, "md:hidden")}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </Container>
    </header>
  );
}
