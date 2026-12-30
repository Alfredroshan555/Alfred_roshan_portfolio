import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { setDatabase } from "./db.mjs";
import { handleMcp } from "./mcp.mjs";
import { handlePosts } from "./posts-api.mjs";
import { post as postSchema } from "./schema.mjs";
import { seedPosts } from "./seed-posts.mjs";

const TOKEN = "t".repeat(40);
const SITE = "https://site.test";
const database = new PGlite();
setDatabase(async (text, params) => (await database.query(text, params)).rows);

const get = async (query = "") => {
  const response = await handlePosts(new Request(`${SITE}/api/posts${query}`));
  return { status: response.status, headers: response.headers, body: await response.json() };
};

const connect = async () => {
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(`${SITE}/api/mcp`), {
      fetch: (url, init) => handleMcp(new Request(url, init)),
      requestInit: { headers: { Authorization: `Bearer ${TOKEN}` } },
    }),
  );
  return client;
};

const call = async (client, name, args = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content[0].text;
  return result.isError ? { error: text } : JSON.parse(text);
};

const { slug: _slug, publishedAt: _date, ...sample } = seedPosts[0];
const draft = { ...sample, slug: "rag-architecture", title: "RAG architecture explained" };

beforeEach(async () => {
  process.env.BLOG_MCP_TOKEN = TOKEN;
  await get(); // creates the table
  await database.query("DELETE FROM posts WHERE slug = 'rag-architecture'");
});

test("starter posts follow the same rules as new ones", () => {
  for (const { slug, publishedAt, ...post } of seedPosts) postSchema.parse(post);
});

test("starter posts are live", async () => {
  const { body } = await get();
  assert.deepEqual(body.map((p) => p.slug), ["react-architecture", "mcp-architecture"]);
  assert.equal(body[0].content, undefined);
  assert.equal(body[0].date, "2026-12-30");
  assert.equal((await get("?slug=react-architecture")).body.content, sample.content);
});

test("MCP needs the right key", async () => {
  const ask = (headers) =>
    handleMcp(new Request(`${SITE}/api/mcp`, { method: "POST", headers, body: "{}" }));
  assert.equal((await ask({})).status, 401);
  assert.equal((await ask({ Authorization: "Bearer wrong" })).status, 401);
  delete process.env.BLOG_MCP_TOKEN;
  assert.equal((await ask({ Authorization: "Bearer undefined" })).status, 401);
  process.env.BLOG_MCP_TOKEN = "short";
  assert.equal((await ask({ Authorization: "Bearer short" })).status, 401);
});

test("draft, preview, publish, edit, unpublish", async () => {
  const client = await connect();
  const created = await call(client, "create_draft", draft);
  assert.equal(created.status, "draft");

  // Private until published, and readable only with the preview link.
  assert.equal((await get("?slug=rag-architecture")).status, 404);
  assert.equal((await get("?slug=rag-architecture&preview=wrong")).status, 404);
  const preview = await get(`?slug=rag-architecture&${created.previewUrl.split("?")[1]}`);
  assert.equal(preview.body.title, draft.title);
  assert.equal(preview.body.preview, true);
  assert.match(preview.headers.get("cache-control"), /no-store/);
  assert.equal(preview.headers.get("netlify-vary"), "query=slug|preview");

  // Publishing needs the version that was reviewed.
  const revised = await call(client, "update_post", { slug: draft.slug, title: "RAG architecture, revised" });
  assert.match((await call(client, "publish_post", { slug: draft.slug, version: created.version })).error, /changed since/);
  const live = await call(client, "publish_post", { slug: draft.slug, version: revised.version });
  assert.equal(live.liveUrl, `${SITE}/blogs/rag-architecture`);
  assert.equal((await get("?slug=rag-architecture")).body.title, "RAG architecture, revised");

  // Editing a live post doesn't touch what visitors see.
  const edited = await call(client, "update_post", { slug: draft.slug, title: "RAG architecture, second edit" });
  assert.match(edited.status, /unpublished changes/);
  assert.equal((await get("?slug=rag-architecture")).body.title, "RAG architecture, revised");

  await call(client, "unpublish_post", { slug: draft.slug });
  assert.equal((await get("?slug=rag-architecture")).status, 404);
  assert.equal((await call(client, "get_post", { slug: draft.slug })).title, "RAG architecture, second edit");
});

test("mistakes come back as useful messages", async () => {
  const client = await connect();
  assert.match((await call(client, "create_draft", { ...draft, slug: "react-architecture" })).error, /already exists/);
  assert.match((await call(client, "get_post", { slug: "missing-post" })).error, /no post/);
  assert.match((await call(client, "publish_post", { slug: "react-architecture", version: 1 })).error, /nothing to publish/);
  const wide = { ...draft.cover, boxes: [{ label: "A label that is far too long", x: 0, y: 0, w: 60, h: 40 }] };
  assert.match((await call(client, "create_draft", { ...draft, cover: wide })).error, /Widen the box/);
  const broken = `${draft.content}\n\`\`\`diagram\nnope\n\`\`\`\n`;
  assert.match((await call(client, "create_draft", { ...draft, content: broken })).error, /not valid JSON/);
});
