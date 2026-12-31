// npm run db:check
// Connects to the database in DATABASE_URL, creating and filling the posts table
// if it is new, and says what is in it. Existing posts are never changed.
import { join } from "node:path";
import { prepareDatabase } from "@/server/blog/database";
import { createFilePosts } from "@/server/blog/file-posts";
import { connectToNeon } from "@/server/blog/neon";
import { createSqlPosts } from "@/server/blog/sql-posts";

const check = async () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString)
    throw new Error("DATABASE_URL is not set. Add it to .env, as in .env.example");

  const files = createFilePosts(join(process.cwd(), "content", "blogs"));
  const query = prepareDatabase(connectToNeon(connectionString), files);
  const posts = await createSqlPosts(query).listAll();

  console.log(`Connected. The posts table has ${posts.length} posts:`);
  for (const { slug, live } of posts)
    console.log(`  ${live ? "published" : "draft    "}  ${slug}`);
};

check().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
