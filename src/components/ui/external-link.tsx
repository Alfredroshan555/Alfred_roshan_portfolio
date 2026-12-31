import type { ComponentProps } from "react";

/** A link that opens in a new tab. */
export function ExternalLink(props: ComponentProps<"a">) {
  return <a target="_blank" rel="noreferrer" {...props} />;
}
