import assert from "node:assert/strict";
import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { createBlog, type Blog } from "@/server/blog/blog";
import { prepareDatabase } from "@/server/blog/database";
import { createFilePosts, type FilePosts } from "@/server/blog/file-posts";
import { createHealthHandler } from "@/server/blog/health-api";
import { createMcpHandlerFor } from "@/server/blog/mcp";
import { createPostsHandler } from "@/server/blog/posts-api";
import { post as postSchema, slug as slugSchema, type Post } from "@/server/blog/schema";
import { createSqlPosts } from "@/server/blog/sql-posts";
import type { PostRow } from "@/server/blog/types";

const KEY = "t".repeat(40);
const SITE = "https://site.test";
const database = new PGlite();

let folder: string;
let files: FilePosts;

const databaseBlog = (afterPublishing?: (row: PostRow) => Promise<void>) => {
  const posts = createSqlPosts(
    prepareDatabase(
      async (text, params) =>
        (await database.query<Record<string, unknown>>(text, params)).rows,
      files,
    ),
  );
  return createBlog({ published: posts, authoring: posts, afterPublishing });
};

const filesBlog = () => createBlog({ published: files });

const mcpFor = (blog: Blog, key: string | undefined = KEY) =>
  createMcpHandlerFor({ blog, key, publishedNote: () => "Live." });

const get = async (blog: Blog, query = "") => {
  const response = await createPostsHandler(blog)(
    new Request(`${SITE}/api/posts${query}`),
  );
  return { status: response.status, headers: response.headers, body: await response.json() };
};

const connect = async (blog: Blog) => {
  const handle = mcpFor(blog);
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${SITE}/api/mcp`), {
      fetch: (url, init) => handle(new Request(url, init)),
      requestInit: { headers: { Authorization: `Bearer ${KEY}` } },
    }),
  );
  return client;
};

const call = async (client: Client, name: string, args: Record<string, unknown> = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const [first] = result.content as { text: string }[];
  assert.ok(first);
  return result.isError ? { error: first.text } : JSON.parse(first.text);
};

const sample: Post = {
  title: "A starter post for the tests",
  summary: "Long enough to be accepted as a summary by the rules for posts.",
  tags: ["Test"],
  cover: {
    alt: "One box, which stands in for a real diagram.",
    caption: "A test diagram.",
    boxes: [{ label: "Box", x: 30, y: 30, w: 100, h: 56, style: "box" }],
    lines: [],
  },
  content: `## Heading\n\nBody with a rule below.\n\n---\n\n${"Words to read. ".repeat(30)}\n`,
};
const draft = { ...sample, slug: "rag-architecture", title: "RAG architecture explained" };

before(async () => {
  // Checked first, against the real folder.
  const real = await createFilePosts(join(process.cwd(), "content", "blogs")).list();
  assert.ok(real.length > 0);
  for (const { slug, live } of real) {
    slugSchema.parse(slug);
    assert.deepEqual(postSchema.parse(live), live, slug);
  }

  folder = await mkdtemp(join(tmpdir(), "blog-test-"));
  files = createFilePosts(folder);
  for (const [slug, day] of [["older-post", 1], ["newer-post", 2]] as const)
    await files.save({ slug, live: sample, published_at: `2026-01-0${day}T00:00:00Z` });
});

beforeEach(async () => {
  await get(databaseBlog()); // creates the table
  await database.query("DELETE FROM posts WHERE slug = 'rag-architecture'");
});

after(() => database.close());

const checkStarterPosts = async (blog: Blog) => {
  const { body } = await get(blog);
  assert.deepEqual(body.map((p: { slug: string }) => p.slug), ["newer-post", "older-post"]);
  assert.equal(body[0].content, undefined);
  assert.equal(body[0].date, "2026-01-02");
  const one = await get(blog, "?slug=older-post");
  assert.equal(one.body.content, sample.content);
  assert.deepEqual(one.body.cover, sample.cover);
  assert.equal((await get(blog, "?slug=missing-post")).status, 404);
  assert.equal((await get(blog, "?slug=../package")).status, 404);
};

test("without a database, the site shows the post files", async () => {
  const blog = filesBlog();
  await checkStarterPosts(blog);
  assert.equal((await get(blog, "?slug=older-post&preview=x")).status, 404);
  const client = await connect(blog);
  assert.match((await call(client, "create_draft", draft)).error, /no database yet/);
});

test("a new database starts with the post files", () => checkStarterPosts(databaseBlog()));

test("health says which storage is in use, and hides why it failed", async () => {
  const good = await createHealthHandler({
    storage: "neon",
    getBlog: async () => databaseBlog(),
  })();
  assert.equal(good.status, 200);
  assert.deepEqual(await good.json(), { status: "ok", storage: "neon", posts: 2 });

  const bad = await createHealthHandler({
    storage: "neon",
    getBlog: () => Promise.reject(new Error("password in here")),
  })();
  assert.equal(bad.status, 503);
  assert.deepEqual(await bad.json(), { status: "error", storage: "neon" });
});

test("publishing saves a file, unpublishing removes it", async () => {
  const client = await connect(databaseBlog(files.save));
  const { version } = await call(client, "create_draft", draft);
  assert.equal((await readdir(folder)).length, 2);
  await call(client, "publish_post", { slug: draft.slug, version });
  const { slug, ...fields } = draft;
  assert.deepEqual((await files.list())[0]?.live, fields);
  await call(client, "unpublish_post", { slug });
  assert.equal((await readdir(folder)).length, 2);
});

test("MCP needs the right key", async () => {
  const ask = (key: string | undefined, authorization?: string) =>
    createMcpHandlerFor({ blog: filesBlog(), key, publishedNote: () => "" })(
      new Request(`${SITE}/api/mcp`, {
        method: "POST",
        headers: authorization ? { Authorization: authorization } : {},
        body: "{}",
      }),
    );
  assert.equal((await ask(KEY)).status, 401);
  assert.equal((await ask(KEY, "Bearer wrong")).status, 401);
  assert.equal((await ask(undefined, "Bearer undefined")).status, 401);
  assert.equal((await ask("short", "Bearer short")).status, 401);
  assert.notEqual((await ask(KEY, `Bearer ${KEY}`)).status, 401);
});

test("draft, preview, publish, edit, unpublish", async () => {
  const blog = databaseBlog();
  const client = await connect(blog);
  const created = await call(client, "create_draft", draft);
  assert.equal(created.status, "draft");

  // Private until published, and readable only with the preview link.
  assert.equal((await get(blog, "?slug=rag-architecture")).status, 404);
  assert.equal((await get(blog, "?slug=rag-architecture&preview=wrong")).status, 404);
  const preview = await get(blog, `?slug=rag-architecture&${created.previewUrl.split("?")[1]}`);
  assert.equal(preview.body.title, draft.title);
  assert.equal(preview.body.preview, true);
  assert.match(preview.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(preview.headers.get("netlify-vary"), "query=slug|preview");

  // Publishing needs the version that was reviewed.
  const revised = await call(client, "update_post", { slug: draft.slug, title: "RAG architecture, revised" });
  assert.match((await call(client, "publish_post", { slug: draft.slug, version: created.version })).error, /changed since/);
  const live = await call(client, "publish_post", { slug: draft.slug, version: revised.version });
  assert.equal(live.liveUrl, `${SITE}/blogs/rag-architecture`);
  assert.equal((await get(blog, "?slug=rag-architecture")).body.title, "RAG architecture, revised");

  // Editing a live post doesn't touch what visitors see.
  const edited = await call(client, "update_post", { slug: draft.slug, title: "RAG architecture, second edit" });
  assert.match(edited.status, /unpublished changes/);
  assert.equal((await get(blog, "?slug=rag-architecture")).body.title, "RAG architecture, revised");

  await call(client, "unpublish_post", { slug: draft.slug });
  assert.equal((await get(blog, "?slug=rag-architecture")).status, 404);
  assert.equal((await call(client, "get_post", { slug: draft.slug })).title, "RAG architecture, second edit");
});

test("mistakes come back as useful messages", async () => {
  const blog = databaseBlog();
  const client = await connect(blog);
  assert.match((await call(client, "create_draft", { ...draft, slug: "older-post" })).error, /already exists/);
  assert.match((await call(client, "get_post", { slug: "missing-post" })).error, /no post/);
  assert.match((await call(client, "publish_post", { slug: "older-post", version: 1 })).error, /nothing to publish/);
  const wide = { ...draft.cover, boxes: [{ label: "A label that is far too long", x: 0, y: 0, w: 60, h: 40 }] };
  assert.match((await call(client, "create_draft", { ...draft, cover: wide })).error, /Widen the box/);
  const broken = `${draft.content}\n\`\`\`diagram\nnope\n\`\`\`\n`;
  assert.match((await call(client, "create_draft", { ...draft, content: broken })).error, /not valid JSON/);
});
