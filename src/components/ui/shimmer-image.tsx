"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/cn";

/** A 16:10 image with a shimmer in its place until it has loaded. */
export function ShimmerImage({ alt, ...rest }: Omit<ImageProps, "className" | "onLoad">) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div
      className={cn(
        "aspect-16/10 overflow-hidden border-b border-line",
        !loaded &&
          "animate-shimmer bg-[linear-gradient(90deg,var(--line)_0%,var(--line-strong)_50%,var(--line)_100%)] bg-size-[200%_100%]",
      )}
    >
      <Image
        {...rest}
        alt={alt}
        onLoad={() => setLoaded(true)}
        className={cn(
          "size-full object-cover transition duration-400 group-hover:scale-103",
          !loaded && "opacity-0",
        )}
      />
    </div>
  );
}
