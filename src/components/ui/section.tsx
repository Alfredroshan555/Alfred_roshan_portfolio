import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Section({ className, ...rest }: ComponentProps<"section">) {
  return <section {...rest} className={cn("py-20 md:py-28", className)} />;
}
