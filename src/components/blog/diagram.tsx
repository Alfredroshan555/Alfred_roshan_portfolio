import { useId } from "react";
import { cn } from "@/lib/cn";
import type { Diagram as DiagramData } from "@/server/blog/schema";

type Box = DiagramData["boxes"][number];
type BoxStyle = NonNullable<Box["style"]>;

interface DiagramProps extends Pick<DiagramData, "alt" | "boxes" | "lines"> {
  /** Set where the text beside it already says the same thing. */
  decorative?: boolean;
  className?: string;
}

// A box without a shape is text only.
const boxStyles: Record<BoxStyle, { shape?: string; text: string }> = {
  box: {
    shape: "fill-surface-2 stroke-line-strong stroke-[1.5]",
    text: "fill-ink text-22 font-medium",
  },
  strong: { shape: "fill-accent", text: "fill-on-accent text-22 font-medium" },
  plain: { text: "fill-ink text-22 font-medium" },
  note: { text: "fill-muted text-19 font-normal" },
};

function DiagramBox({ label, x, y, w, h, style = "box" }: Box) {
  const { shape, text } = boxStyles[style];
  return (
    <g>
      {shape && <rect x={x} y={y} width={w} height={h} rx="12" className={shape} />}
      <text
        x={x + w / 2}
        y={y + h / 2}
        textAnchor="middle"
        dominantBaseline="central"
        className={text}
      >
        {label}
      </text>
    </g>
  );
}

/**
 * Draws a diagram from data: labelled boxes and the lines between them. The
 * format is checked when a post is saved (src/server/blog/schema.ts). Inline
 * SVG, so it follows the light and dark theme.
 */
export function Diagram({
  alt,
  boxes,
  lines = [],
  decorative,
  className,
}: DiagramProps) {
  const arrow = `arrow-${useId().replace(/\W/g, "")}`;
  const accessibility = decorative
    ? { "aria-hidden": true }
    : { role: "img", "aria-label": alt };
  return (
    <svg
      viewBox="0 0 640 360"
      className={cn(
        "block h-auto w-full rounded-lg border border-line bg-surface",
        className,
      )}
      {...accessibility}
    >
      <defs>
        <marker
          id={arrow}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="8"
          markerHeight="8"
          orient="auto"
        >
          <path className="fill-subtle" d="M0 0 10 5 0 10z" />
        </marker>
      </defs>
      {lines.map((line, index) => (
        <path
          key={index}
          className="fill-none stroke-subtle stroke-2"
          d={line.d}
          markerEnd={line.arrow === false ? undefined : `url(#${arrow})`}
        />
      ))}
      {boxes.map((box, index) => (
        <DiagramBox key={index} {...box} />
      ))}
    </svg>
  );
}
