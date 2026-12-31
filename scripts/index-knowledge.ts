// npm run knowledge:index
// Brings what the assistant knows in line with the resume, the site and the
// published posts. Only what changed is sent to Gemini.
import { prepareAssistantDatabase } from "@/server/assistant/database";
import { createGeminiEmbedder } from "@/server/assistant/gemini";
import { createKnowledge } from "@/server/assistant/knowledge";
import { postSource, siteSources } from "@/server/assistant/sources";
import { createSqlKnowledge } from "@/server/assistant/sql-knowledge";
import { prepareDatabase } from "@/server/blog/database";
import { connectToNeon } from "@/server/blog/neon";
import { createSqlPosts } from "@/server/blog/sql-posts";

const setting = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. Add it to .env, as in .env.example`);
  return value;
};

const index = async () => {
  const query = connectToNeon(setting("DATABASE_URL"));
  const embedder = createGeminiEmbedder(setting("GOOGLE_API_KEY"));
  const knowledge = createKnowledge({
    store: createSqlKnowledge(prepareAssistantDatabase(query)),
    getEmbedder: () => embedder,
  });

  const posts = await createSqlPosts(prepareDatabase(query)).list();
  const sources = [
    ...siteSources,
    ...(await Promise.all(posts.map(({ slug, live }) => postSource(slug, live)))),
  ];
  const { updated, removed } = await knowledge.syncAll(sources);

  const passages = sources.reduce((sum, source) => sum + source.passages.length, 0);
  console.log(`The assistant knows ${passages} passages from ${sources.length} sources.`);
  console.log(`  updated: ${updated.join(", ") || "nothing"}`);
  console.log(`  removed: ${removed.join(", ") || "nothing"}`);
};

index().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
