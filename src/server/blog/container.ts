// Decides what the blog runs on. Everything else receives it ready-made.
import "server-only";
import { join } from "node:path";
import { neon } from "@neondatabase/serverless";
import { revalidatePath } from "next/cache";
import { createBlog, type Blog } from "./blog";
import { prepareDatabase } from "./database";
import { createFilePosts } from "./file-posts";
import { createMcpHandlerFor } from "./mcp";
import { createSqlPosts } from "./sql-posts";
import type { RunQuery } from "./types";

const LOCAL_KEY = "local-development-key-not-for-production";
const isDevelopment = process.env.NODE_ENV === "development";

const files = createFilePosts(join(process.cwd(), "content", "blogs"));

// Every static page that shows posts.
const refreshPages = (slug: string) => {
  revalidatePath("/");
  revalidatePath("/blogs");
  revalidatePath(`/blogs/${slug}`);
  revalidatePath("/blogs/[slug]", "page"); // "Read next" on the other posts
};

const productionBlog = (connectionString: string): Blog => {
  const sql = neon(connectionString);
  const run: RunQuery = (text, params) => sql.query(text, params);
  const posts = createSqlPosts(prepareDatabase(run, files));
  return createBlog({
    published: posts,
    authoring: posts,
    afterPublishing: ({ slug }) => refreshPages(slug),
  });
};

const developmentBlog = async (): Promise<Blog> => {
  // Loaded here so the development database never reaches production.
  const { openLocalDatabase, syncWithFiles } = await import("./local-database");
  const query = prepareDatabase(openLocalDatabase(".local-db"), files);
  await syncWithFiles(query, files);
  const posts = createSqlPosts(query);
  return createBlog({
    published: posts,
    authoring: posts,
    afterPublishing: (row) => files.save(row),
  });
};

const buildBlog = async (): Promise<Blog> => {
  if (isDevelopment) return developmentBlog();
  if (process.env.DATABASE_URL) return productionBlog(process.env.DATABASE_URL);
  return createBlog({ published: files });
};

let blog: Promise<Blog> | undefined;

export const getBlog = () => {
  blog ??= buildBlog().catch((error) => {
    blog = undefined; // try again on the next request
    throw error;
  });
  return blog;
};

/**
 * The posts to prerender in a build. None in development: `next dev` asks from a
 * separate process, and a second connection would damage the local drafts.
 */
export const listPrerenderedSlugs = async () =>
  isDevelopment
    ? []
    : (await (await getBlog()).listLive()).map(({ slug }) => slug);

let mcp: Promise<(request: Request) => Promise<Response>> | undefined;

export const getMcpHandler = () => {
  mcp ??= getBlog().then((ready) =>
    createMcpHandlerFor({
      blog: ready,
      key: process.env.BLOG_MCP_TOKEN || (isDevelopment ? LOCAL_KEY : undefined),
      siteUrl: process.env.SITE_URL,
      publishedNote: (slug) =>
        isDevelopment
          ? `Published on this computer and saved to content/blogs/${slug}.md. It reaches the public site once that file is committed and deployed.`
          : "Live. It can take a minute or two to show for everyone.",
    }),
  );
  return mcp;
};
