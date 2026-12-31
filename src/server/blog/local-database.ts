// The development database. It lives in .local-db on this computer, so nothing
// here can touch the real blog.
//
// Drafts stay in this database. Publishing also saves the post as a file in
// content/blogs, which goes live when it is committed and deployed.
import { PGlite } from "@electric-sql/pglite";
import type { FilePosts } from "./file-posts";
import type { RunQuery } from "./types";

// Only one connection may be open, and Next.js reloads modules while you edit.
const shared = globalThis as typeof globalThis & { localBlogDatabase?: PGlite };

export const openLocalDatabase = (folder: string): RunQuery => {
  const database = (shared.localBlogDatabase ??= new PGlite(folder));
  return async (text, params) =>
    (await database.query<Record<string, unknown>>(text, params)).rows;
};

/**
 * The files may have changed since last time, by hand or through git, so they
 * win over the local copy. A live post whose file is gone goes back to a draft.
 */
export const syncWithFiles = async (query: RunQuery, files: FilePosts) => {
  const posts = await files.list();
  await Promise.all(
    posts.map(({ slug, live, published_at }) =>
      query(
        `UPDATE posts SET live = $2::text::jsonb, published_at = $3::text::timestamptz,
           version = version + 1, updated_at = now()
         WHERE slug = $1 AND live IS DISTINCT FROM $2::text::jsonb`,
        [slug, JSON.stringify(live), published_at],
      ),
    ),
  );
  await query(
    `UPDATE posts SET draft = COALESCE(draft, live), live = NULL, version = version + 1
     WHERE live IS NOT NULL AND NOT (slug = ANY(string_to_array($1, ',')))`,
    [posts.map((post) => post.slug).join(",")],
  );
};
