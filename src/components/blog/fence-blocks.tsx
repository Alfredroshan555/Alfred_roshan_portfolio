// The fenced blocks a post can use besides code, described in
// src/server/blog/writing-guide.ts. To support a new one, add it to
// `fenceBlocks`.
import type { ComponentType } from "react";
import { cn } from "@/lib/cn";
import type { Diagram as DiagramData } from "@/server/blog/schema";
import { Diagram } from "./diagram";

interface BlockProps {
  /** The text between the fences. */
  source: string;
}

/** "Term: text" lines to [term, text] pairs. */
const toPairs = (source: string) =>
  source
    .split("\n")
    .filter((line) => line.includes(": "))
    .map((line) => {
      const at = line.indexOf(": ");
      return [line.slice(0, at).trim(), line.slice(at + 2).trim()] as const;
    });

function Definitions({ source }: BlockProps) {
  return (
    <dl className="border-t border-line">
      {toPairs(source).map(([term, meaning]) => (
        <div
          key={term}
          className="grid gap-1 border-b border-line py-4 md:grid-cols-[136px_1fr] md:gap-4"
        >
          <dt className="font-semibold text-ink">{term}</dt>
          <dd>{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A worked example, one row per step. The last one is the answer. */
function Steps({ source }: BlockProps) {
  const steps = toPairs(source);
  return (
    <ol className="overflow-hidden rounded-lg border border-line bg-surface">
      {steps.map(([kind, text], index) => {
        const code = /^`(.+)`$/.exec(text)?.[1];
        return (
          <li
            key={index}
            className={cn(
              "grid gap-0.5 px-5 py-3.5 text-15 leading-[1.55] not-first:border-t not-first:border-line md:grid-cols-[116px_1fr] md:gap-4",
              index === steps.length - 1 && "bg-surface-2 text-ink",
            )}
          >
            <span className="font-semibold text-ink">{kind}</span>
            {code ? (
              <code className="rounded-none bg-transparent p-0 wrap-anywhere">
                {code}
              </code>
            ) : (
              <span>{text}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

// Diagrams are checked when a post is saved. A file edited by hand may still be
// broken, and one bad diagram shouldn't take down the article.
const parseDiagram = (source: string): DiagramData | null => {
  try {
    return JSON.parse(source);
  } catch {
    return null;
  }
};

function DiagramFigure({ source }: BlockProps) {
  const diagram = parseDiagram(source);
  if (!diagram) return null;
  const { alt, caption, boxes, lines } = diagram;
  return (
    <figure>
      <Diagram alt={alt} boxes={boxes} lines={lines} />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export const fenceBlocks: Record<string, ComponentType<BlockProps>> = {
  definitions: Definitions,
  steps: Steps,
  diagram: DiagramFigure,
};
