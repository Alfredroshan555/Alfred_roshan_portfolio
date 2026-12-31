import { createHash, timingSafeEqual } from "node:crypto";
import {
  createMcpHandler,
  isLegacyRequest,
  McpServer,
} from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { editablePost, statusOf, type Blog } from "./blog";
import { postFields, slug } from "./schema";
import type { PostRow } from "./types";
import { writingGuide } from "./writing-guide";

interface McpOptions {
  blog: Blog;
  /** The owner's secret key. Without one, nobody gets in. */
  key: string | undefined;
  /** Used in links to blog. Defaults to the address of the request. */
  siteUrl?: string;
  /** What to tell the owner once a post is published. */
  publishedNote: (slug: string) => string;
}

const MIN_KEY_LENGTH = 32;

const text = (value: string) => ({
  content: [{ type: "text" as const, text: value }],
});

const json = (value: unknown) => text(JSON.stringify(value, null, 2));

const REVIEW =
  "Not live yet. Share previewUrl with the owner and wait for their approval before calling publish_post with this version.";

const buildServer = (
  blog: Blog,
  site: string,
  publishedNote: McpOptions["publishedNote"],
) => {
  const server = new McpServer(
    { name: "portfolio-blog", version: "1.0.0" },
    {
      instructions:
        "Manages the blog on Alfred Roshan's portfolio. To write a post: get_writing_guide, list_posts, research the topic, create_draft, share the preview link, revise with update_post, and publish_post only once the owner has approved the preview.",
    },
  );

  const describe = (row: PostRow, note?: string) =>
    json({
      slug: row.slug,
      status: statusOf(row),
      version: row.version,
      ...(row.draft && {
        previewUrl: `${site}/blogs/${row.slug}?preview=${row.preview_token}`,
      }),
      ...(row.live && { liveUrl: `${site}/blogs/${row.slug}` }),
      ...(note && { note }),
    });

  server.registerTool(
    "get_writing_guide",
    {
      description:
        "Read this before writing or editing a post: structure, style, content format and how to draw diagrams.",
      annotations: { readOnlyHint: true },
    },
    async () => text(writingGuide),
  );

  server.registerTool(
    "list_posts",
    {
      description: "List every post, drafts included, with its status.",
      annotations: { readOnlyHint: true },
    },
    async () =>
      json(
        (await blog.listAll()).map((row) => {
          const { title, summary, tags } = editablePost(row);
          const status = statusOf(row);
          return { slug: row.slug, status, title, summary, tags };
        }),
      ),
  );

  server.registerTool(
    "get_post",
    {
      description:
        "Get a post in full, for reading or editing. Returns the waiting draft if there is one, otherwise the live post.",
      inputSchema: z.object({ slug }),
      annotations: { readOnlyHint: true },
    },
    async (input) => {
      const row = await blog.getForEditing(input.slug);
      return json({
        slug: row.slug,
        status: statusOf(row),
        version: row.version,
        ...editablePost(row),
      });
    },
  );

  server.registerTool(
    "create_draft",
    {
      description:
        "Save a new post as a private draft and get a preview link. Does not publish. Call get_writing_guide first.",
      inputSchema: z.object({ slug, ...postFields }),
      annotations: { destructiveHint: false },
    },
    async ({ slug: id, ...fields }) =>
      describe(await blog.createDraft(id, fields), REVIEW),
  );

  server.registerTool(
    "update_post",
    {
      description:
        "Change a post. Send only the fields that change, each in full. Edits are saved as a draft: a live post stays as it is until publish_post.",
      inputSchema: z.object({ slug, ...z.object(postFields).partial().shape }),
      annotations: { destructiveHint: false },
    },
    async ({ slug: id, ...changes }) =>
      describe(await blog.updateDraft(id, changes), REVIEW),
  );

  server.registerTool(
    "publish_post",
    {
      description:
        "Make a draft public. Only call this after the owner has seen the preview and clearly approved it in this conversation.",
      inputSchema: z.object({
        slug,
        version: z
          .number()
          .int()
          .describe("The version the owner approved. Fails if it has changed since"),
      }),
      annotations: { destructiveHint: true },
    },
    async ({ slug: id, version }) =>
      describe(
        await blog.publish(id, version),
        publishedNote(id),
      ),
  );

  server.registerTool(
    "unpublish_post",
    {
      description:
        "Take a post off the public site and keep it as a draft. Only when the owner asks.",
      inputSchema: z.object({ slug }),
      annotations: { destructiveHint: true },
    },
    async (input) => describe(await blog.unpublish(input.slug)),
  );

  return server;
};

const hash = (value: string) => createHash("sha256").update(value).digest();

const isOwner = (request: Request, key: string | undefined) => {
  // No key, or a guessable one, means nobody gets in.
  if (!key || key.length < MIN_KEY_LENGTH) return false;
  const given = /^Bearer (.+)$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
  return given !== undefined && timingSafeEqual(hash(given), hash(key));
};

const unauthorized = () =>
  Response.json(
    { error: "Unauthorized" },
    { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
  );

export const createMcpHandlerFor = ({
  blog,
  key,
  siteUrl,
  publishedNote,
}: McpOptions) => {
  const mcp = createMcpHandler(({ requestInfo }) => {
    const site = siteUrl || (requestInfo ? new URL(requestInfo.url).origin : "");
    return buildServer(blog, site, publishedNote);
  });

  return async (request: Request): Promise<Response> => {
    if (!isOwner(request, key)) return unauthorized();
    const legacy = await isLegacyRequest(request);
    const response = await mcp.fetch(request);
    // Older clients get their reply as a stream that opens before the tool has
    // run. Next.js only refreshes pages for work done before we return, so wait
    // for the end. These streams carry a single reply and always finish.
    return legacy
      ? new Response(response.body && (await response.arrayBuffer()), response)
      : response;
  };
};
