// Decides what the blog runs on. Everything else receives it ready-made.
import "server-only";
import { revalidatePath } from "next/cache";
import { createBlog, type Blog } from "./blog";
import { prepareDatabase } from "./database";
import { createHealthHandler } from "./health-api";
import { createMcpHandlerFor } from "./mcp";
import { connectToNeon } from "./neon";
import { createSqlPosts } from "./sql-posts";

// Every static page that shows posts.
const refreshPages = (slug: string) => {
  revalidatePath("/");
  revalidatePath("/blogs");
  revalidatePath(`/blogs/${slug}`);
  revalidatePath("/blogs/[slug]", "page"); // "Read next" on the other posts
};

const buildBlog = (): Blog => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString)
    throw new Error("DATABASE_URL is not set. Posts are kept in Neon, see .env.example");
  return createBlog({
    posts: createSqlPosts(prepareDatabase(connectToNeon(connectionString))),
    afterPublishing: ({ slug }) => refreshPages(slug),
  });
};

let blog: Blog | undefined;

export const getBlog = async () => (blog ??= buildBlog());

export const getHealthHandler = () =>
  createHealthHandler({ storage: "neon", getBlog });

let mcp: ((request: Request) => Promise<Response>) | undefined;

export const getMcpHandler = async () =>
  (mcp ??= createMcpHandlerFor({
    blog: await getBlog(),
    key: process.env.BLOG_MCP_TOKEN,
    siteUrl: process.env.SITE_URL,
    publishedNote: "Live. It can take a minute or two to show for everyone.",
  }));
