import * as z from "zod/v4";

const WIDTH = 640;
const HEIGHT = 360;

const box = z
  .object({
    label: z.string().min(1).max(40),
    x: z.number().min(0),
    y: z.number().min(0),
    w: z.number().min(20),
    h: z.number().min(16),
    style: z
      .enum(["box", "strong", "plain", "note"])
      .default("box")
      .describe(
        "box: outlined. strong: filled, for the one key idea. plain: text only. note: small muted text only.",
      ),
  })
  .superRefine((b, ctx) => {
    if (b.x + b.w > WIDTH || b.y + b.h > HEIGHT)
      ctx.addIssue({
        code: "custom",
        message: `"${b.label}" goes outside the ${WIDTH}x${HEIGHT} canvas`,
      });
    const needed = Math.ceil(b.label.length * (b.style === "note" ? 9 : 10.5));
    const room = b.style === "box" || b.style === "strong" ? b.w - 8 : b.w;
    if (needed > room)
      ctx.addIssue({
        code: "custom",
        message: `"${b.label}" needs about ${needed}px but has ${room}px. Widen the box or shorten the label`,
      });
  });

const shapes = {
  boxes: z.array(box).min(1).max(16),
  lines: z
    .array(
      z.object({
        d: z
          .string()
          .max(200)
          .regex(
            /^M[MLHVCQ\d\s.,-]+$/,
            "Use an SVG path with absolute M L H V C Q commands only",
          ),
        arrow: z.boolean().default(true),
      }),
    )
    .max(24)
    .default([]),
};

export const diagram = z.object({
  alt: z
    .string()
    .min(20)
    .max(400)
    .describe("Describes the diagram for people who cannot see it"),
  caption: z.string().min(5).max(160),
  ...shapes,
});

const checkBlocks = (content: string, ctx: z.RefinementCtx) => {
  const fences = /^```(diagram|definitions|steps)[ \t]*\n([\s\S]*?)^```/gm;
  for (const [, kind = "", body = ""] of content.matchAll(fences)) {
    const fail = (message: string) =>
      ctx.addIssue({ code: "custom", message: `${kind} block: ${message}` });
    if (kind === "diagram") {
      let data: unknown;
      try {
        data = JSON.parse(body);
      } catch {
        fail("not valid JSON");
        continue;
      }
      const result = diagram.safeParse(data);
      if (!result.success) fail(z.prettifyError(result.error));
    } else {
      const bad = body.split("\n").find((l) => l.trim() && !/^[^:]+: \S/.test(l));
      if (bad) fail(`each line must be "Term: text", but found "${bad}"`);
    }
  }
};

export const slug = z
  .string()
  .min(3)
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase words joined by hyphens")
  .describe('The post\'s web address, e.g. "rag-architecture"');

export const postFields = {
  title: z.string().min(10).max(110),
  summary: z
    .string()
    .min(40)
    .max(200)
    .describe("One or two sentences shown in the grid and in search results"),
  tags: z.array(z.string().min(2).max(24)).min(1).max(4),
  cover: diagram.describe("Lead diagram, also used as the cover in the grid"),
  content: z
    .string()
    .min(300)
    .max(60000)
    .superRefine(checkBlocks)
    .describe("The article in Markdown. See get_writing_guide"),
};

export const post = z.object(postFields);

/** As written in a post, where fields with a default may be left out. */
export type Diagram = z.input<typeof diagram>;
export type Post = z.infer<typeof post>;
