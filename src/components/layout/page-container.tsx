import type { ComponentProps } from "react";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/cn";

/** The space around every page that isn't the homepage. */
export function PageContainer({ className, ...rest }: ComponentProps<"div">) {
  return (
    <Container
      {...rest}
      className={cn("min-h-[70vh] pt-14 pb-20 md:pt-22 md:pb-28", className)}
    />
  );
}
