import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Container({ className, ...rest }: ComponentProps<"div">) {
  return (
    <div
      {...rest}
      className={cn("mx-auto w-full max-w-page px-4 md:px-6", className)}
    />
  );
}
