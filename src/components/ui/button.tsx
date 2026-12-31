import type { ComponentProps } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "ghost";
type ButtonSize = "md" | "sm";

interface ButtonStyle {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-transparent bg-accent text-on-accent shadow-[var(--elevation-sm),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-[color-mix(in_srgb,var(--accent)_86%,var(--bg))] [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-[3px]",
  ghost: "border-line-strong bg-surface text-ink shadow-sm hover:border-ink",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5 text-15",
  sm: "h-9.5 px-4 text-14",
};

const buttonClass = (
  { variant = "primary", size = "md" }: ButtonStyle,
  className?: string,
) =>
  cn(
    "inline-flex items-center justify-center gap-2 rounded-full border font-semibold whitespace-nowrap transition duration-250 active:translate-y-px disabled:cursor-default disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );

export function Button({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<"button"> & ButtonStyle) {
  return (
    <button {...rest} className={buttonClass({ variant, size }, className)} />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...rest
}: ComponentProps<typeof Link> & ButtonStyle) {
  return (
    <Link {...rest} className={buttonClass({ variant, size }, className)} />
  );
}
