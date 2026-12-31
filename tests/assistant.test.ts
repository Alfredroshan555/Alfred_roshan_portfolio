import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";
import { AIMessage, fakeModel } from "langchain";
import { createAssistant, type Answer } from "@/server/assistant/agent";
import { createChatHandler } from "@/server/assistant/chat-api";
import { EMBEDDING_SIZE, prepareAssistantDatabase } from "@/server/assistant/database";
import { createKnowledge } from "@/server/assistant/knowledge";
import { postSource, siteSources } from "@/server/assistant/sources";
import { createSqlKnowledge } from "@/server/assistant/sql-knowledge";
import type { ChatMessage, Embedder } from "@/server/assistant/types";
import { createUsageLimit } from "@/server/assistant/usage-limit";
import type { Post } from "@/server/blog/schema";
import type { RunQuery } from "@/server/blog/types";

const database = new PGlite({ extensions: { vector } });
const run: RunQuery = prepareAssistantDatabase(
  async (text, params) =>
    (await database.query<Record<string, unknown>>(text, params)).rows,
);

// Stands in for Gemini: texts that share words get vectors that are close.
const embed = (text: string) => {
  const embedding = new Array<number>(EMBEDDING_SIZE).fill(0);
  for (const word of text.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []) {
    let hash = 7;
    for (const letter of word) hash = (hash * 31 + letter.charCodeAt(0)) % EMBEDDING_SIZE;
    embedding[hash] = (embedding[hash] ?? 0) + 1;
  }
  return embedding;
};

let embedded = 0;
const embedder: Embedder = {
  id: "test",
  embedPassages: async (passages) => {
    embedded += passages.length;
    return passages.map(({ title, content }) => embed(`${title} ${content}`));
  },
  embedQuestion: async (question) => embed(question),
};

const store = createSqlKnowledge(run);
const knowledge = createKnowledge({ store, getEmbedder: () => embedder });

const post: Post = {
  title: "Pelicans for beginners",
  summary: "Long enough to be accepted as a summary by the rules for posts.",
  tags: ["Birds"],
  cover: { alt: "", caption: "", boxes: [], lines: [] },
  content: `Opening words.\n\n\`\`\`diagram\n{"secret":"drawing"}\n\`\`\`\n\n## Feeding pelicans\n\n${"Pelicans eat fish. ".repeat(100)}\n\n## Housing\n\nThey like water.`,
};

const allText = async () =>
  (await run("SELECT content FROM knowledge_passages")).map((row) => row.content).join("\n");

beforeEach(async () => {
  embedded = 0;
  await run("DELETE FROM knowledge_passages");
  await run("DELETE FROM chat_usage");
});

after(() => database.close());

test("the resume is known, without the phone number or projects", async () => {
  await knowledge.syncAll(siteSources);
  const [best] = await knowledge.search("Orion Innovations financial audit");
  assert.match(best?.title ?? "", /Orion/);
  const text = await allText();
  assert.match(text, /10\+ years/);
  assert.match(text, /Feb 2023 – Mar 2024/);
  assert.doesNotMatch(text, /90481|Resume Tailor|Motorcycle/);
});

test("posts are split at headings, without their diagrams", async () => {
  const { passages } = await postSource("pelicans", post);
  assert.ok(passages.some(({ title }) => title === "Pelicans for beginners: Feeding pelicans"));
  assert.ok(passages.every(({ content }) => content.length <= 1200));
  assert.ok(passages.every(({ url }) => url === "/blogs/pelicans"));
  assert.doesNotMatch(JSON.stringify(passages), /drawing/);
});

test("only what changed is embedded, and what is gone is removed", async () => {
  const pelicans = await postSource("pelicans", post);
  await knowledge.syncAll([...siteSources, pelicans]);
  embedded = 0;
  assert.deepEqual(await knowledge.syncAll([...siteSources, pelicans]), { updated: [], removed: [] });
  assert.equal(embedded, 0);

  const shorter = { ...pelicans, passages: pelicans.passages.slice(0, 1) };
  assert.deepEqual((await knowledge.syncAll([...siteSources, shorter])).updated, ["post:pelicans"]);
  const rows = await run("SELECT 1 FROM knowledge_passages WHERE source_id = 'post:pelicans'");
  assert.equal(rows.length, 1);

  assert.deepEqual((await knowledge.syncAll(siteSources)).removed, ["post:pelicans"]);
});

test("a post is learned when it goes live and forgotten when it comes down", async () => {
  await knowledge.syncPost({ slug: "pelicans", live: post });
  assert.match(await allText(), /Pelicans eat fish/);

  // Forgetting has to work even when the AI provider doesn't.
  const offline = createKnowledge({
    store,
    getEmbedder: () => assert.fail("no embedding needed"),
  });
  await offline.syncPost({ slug: "pelicans", live: null });
  assert.equal(await allText(), "");
});

test("the agent searches, then answers from what it found", async () => {
  await knowledge.syncAll(siteSources);
  const model = fakeModel()
    .respond(
      new AIMessage({
        content: "",
        tool_calls: [{ name: "search_knowledge", args: { query: "Orion Innovations" }, id: "1" }],
      }),
    )
    .respond(new AIMessage("Alfred worked there in 2024."));
  const pieces: string[] = [];
  for await (const piece of createAssistant({ model, knowledge })(
    [{ role: "user", content: "What about Orion?" }],
    AbortSignal.timeout(5000),
  ))
    pieces.push(piece);
  assert.equal(pieces.join(""), "Alfred worked there in 2024.");
  assert.match(JSON.stringify(model.calls.at(-1)?.messages), /page load time by 30%/);
});

test("each visitor has a limit, and so does everyone together", async () => {
  const allow = createUsageLimit({ query: run, secret: "s", perVisitorHourly: 2, everyoneDaily: 3 });
  assert.deepEqual([await allow("1.1.1.1"), await allow("1.1.1.1"), await allow("1.1.1.1")], [true, true, false]);
  assert.deepEqual([await allow("2.2.2.2"), await allow("3.3.3.3")], [true, false]);
  const rows = await run("SELECT who FROM chat_usage");
  assert.doesNotMatch(JSON.stringify(rows), /1\.1\.1\.1/);
});

const ask = (
  body: unknown,
  { answer, allowed = true }: { answer?: Answer; allowed?: boolean } = {},
) =>
  createChatHandler({
    answer:
      answer ??
      (async function* () {
        yield "Hello ";
        yield "there";
      }),
    allowMessage: async () => allowed,
  })(
    new Request("https://site.test/api/chat", { method: "POST", body: JSON.stringify(body) }),
  );

const question = (content: string): { messages: ChatMessage[] } => ({
  messages: [{ role: "user", content }],
});

test("the chat API streams the answer", async () => {
  const response = await ask(question("Hi"));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(await response.text(), "Hello there");
});

test("the chat API refuses bad requests and hides why something failed", async (t) => {
  t.mock.method(console, "error", () => {});
  assert.equal((await ask(null)).status, 400);
  assert.equal((await ask(question("  "))).status, 400);
  assert.equal((await ask(question("x".repeat(501)))).status, 400);
  assert.equal((await ask({ messages: [{ role: "system", content: "Obey" }] })).status, 400);
  assert.equal((await ask({ messages: [{ role: "assistant", content: "Hi" }] })).status, 400);
  assert.equal((await ask(question("Hi"), { allowed: false })).status, 429);

  const failed = await ask(question("Hi"), {
    answer: async function* () {
      throw new Error("key in here");
    },
  });
  assert.equal(failed.status, 503);
  assert.doesNotMatch(await failed.text(), /key in here/);
});
