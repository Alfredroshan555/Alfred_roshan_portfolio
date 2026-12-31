import { cn } from "@/lib/cn";

const base =
  "relative inline-flex items-center gap-1.5 after:absolute after:-bottom-[3px] after:left-0 after:h-px after:origin-right after:scale-x-0 after:bg-current after:transition-transform after:duration-450 after:ease-out-expo hover:after:origin-left hover:after:scale-x-100 [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-out-expo hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5";

/**
 * Classes for a text link ending in an icon, with an underline that draws in on
 * hover. Classes, not a component, because it suits both <a> and <Link>.
 */
export const underlineLink = {
  /** Underlines the words and leaves out the icon. */
  words: cn(base, "font-medium text-ink after:right-[22px]"),
  /** Underlines everything, and keeps the colour of the text around it. */
  full: cn(base, "font-medium text-ink after:right-0"),
};
