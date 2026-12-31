"use client";

import { FiMoon, FiSun } from "react-icons/fi";
import { useTheme } from "@/hooks/use-theme";
import { iconButtonClass } from "./icon-button-class";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
  return (
    <button
      type="button"
      className={`${iconButtonClass} [&_svg]:transition-transform [&_svg]:duration-300 hover:[&_svg]:rotate-20`}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {/* Chosen in CSS, so the right icon shows before React starts. */}
      <FiSun className="hidden dark:block" />
      <FiMoon className="dark:hidden" />
    </button>
  );
}
