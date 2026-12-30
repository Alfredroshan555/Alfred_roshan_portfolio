import { createHash, timingSafeEqual } from "node:crypto";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import * as posts from "./posts.mjs";
import { postFields, slug } from "./schema.mjs";
import { writingGuide } from "./writing-guide.mjs";

const json = (value) => ({
  content: [{ type: "text", text: JSON.stringify(value, null, 2) }],
});

const buildServer = (site) => {
  const server = new McpServer(
    { name: "portfolio-blog", version: "1.0.0" },
    {
      instructions:
        "Manages the blog on Alfred Roshan's portfolio. To write a post: get_writing_guide, list_posts, research the topic, create_draft, share the preview link, revise with update_post, and publish_post only once the owner has approved the preview.",
    },
  );

  const describe = (row, note) =>
    json({
      slug: row.slug,
      status: posts.statusOf(row),
      version: row.version,
      ...(row.draft && {
        previewUrl: `${site}/blogs/${row.slug}?preview=${row.preview_token}`,
      }),
      ...(row.live && { liveUrl: `${site}/blogs/${row.slug}` }),
      ...(note && { note }),
    });

  const REVIEW =
    "Not live yet. Share previewUrl with the owner and wait for their approval before calling publish_post with this version.";

  server.registerTool(
    "get_writing_guide",
    {
      description:
        "Read this before writing or editing a post: structure, style, content format and how to draw diagrams.",
      annotations: { readOnlyHint: true },
    },
    async () => ({ content: [{ type: "text", text: writingGuide }] }),
  );

  server.registerTool(
    "list_posts",
    {
      description: "List every post, drafts included, with its status.",
      annotations: { readOnlyHint: true },
    },
    async () =>
      json(
        (await posts.listAll()).map((row) => {
          const { title, summary, tags } = row.draft ?? row.live;
          const status = posts.statusOf(row);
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
      const row = await posts.getForEditing(input.slug);
      return json({
        slug: row.slug,
        status: posts.statusOf(row),
        version: row.version,
        ...(row.draft ?? row.live),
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
      describe(await posts.createDraft(id, fields), REVIEW),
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
      describe(await posts.updateDraft(id, changes), REVIEW),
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
        await posts.publish(id, version),
        process.env.BLOG_LOCAL
          ? `Published on this computer and saved to content/blogs/${id}.md. It reaches the public site once that file is committed and deployed.`
          : "Live. It can take a minute or two to show for everyone.",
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
    async (input) => describe(await posts.unpublish(input.slug)),
  );

  return server;
};

const mcp = createMcpHandler(({ requestInfo }) =>
  buildServer(process.env.SITE_URL || new URL(requestInfo.url).origin),
);

const hash = (value) => createHash("sha256").update(value).digest();

const isOwner = (request) => {
  const expected = process.env.BLOG_MCP_TOKEN;
  // No key, or a guessable one, means nobody gets in.
  if (!expected || expected.length < 32) return false;
  const given = /^Bearer (.+)$/i.exec(request.headers.get("authorization") ?? "");
  return Boolean(given) && timingSafeEqual(hash(given[1]), hash(expected));
};

export const handleMcp = async (request) =>
  isOwner(request)
    ? mcp.fetch(request)
    : Response.json(
        { error: "Unauthorized" },
        { status: 401, headers: { "WWW-Authenticate": "Bearer" } },
      );
