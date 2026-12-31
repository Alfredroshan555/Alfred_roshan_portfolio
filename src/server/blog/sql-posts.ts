import { randomUUID } from "node:crypto";
import type {
  PostAuthoring,
  PostRow,
  PublishedPosts,
  PublishedRow,
  RunQuery,
} from "./types";

export const createSqlPosts = (
  query: RunQuery,
): PublishedPosts & PostAuthoring => {
  // The table's columns are the fields of PostRow.
  const rows = async (text: string, params?: unknown[]) =>
    (await query(text, params)) as unknown as PostRow[];
  const first = async (text: string, params?: unknown[]) =>
    (await rows(text, params))[0];

  const findAny = (slug: string) =>
    first("SELECT * FROM posts WHERE slug = $1", [slug]);

  return {
    findAny,

    list: async () =>
      (await rows(
        "SELECT * FROM posts WHERE live IS NOT NULL ORDER BY published_at DESC, slug DESC",
      )) as PublishedRow[],

    find: async (slug) => {
      const row = await findAny(slug);
      return row?.live ? (row as PublishedRow) : undefined;
    },

    listAll: () => rows("SELECT * FROM posts ORDER BY updated_at DESC"),

    insertDraft: (slug, post) =>
      first(
        `INSERT INTO posts (slug, draft, preview_token)
         VALUES ($1, $2::text::jsonb, $3)
         ON CONFLICT (slug) DO NOTHING RETURNING *`,
        [slug, JSON.stringify(post), randomUUID()],
      ),

    replaceDraft: (slug, post, version) =>
      first(
        `UPDATE posts SET draft = $2::text::jsonb, version = version + 1, updated_at = now()
         WHERE slug = $1 AND version = $3 RETURNING *`,
        [slug, JSON.stringify(post), version],
      ),

    publish: (slug, version) =>
      first(
        `UPDATE posts SET live = draft, draft = NULL, version = version + 1,
           updated_at = now(), published_at = COALESCE(published_at, now())
         WHERE slug = $1 AND version = $2 AND draft IS NOT NULL RETURNING *`,
        [slug, version],
      ),

    unpublish: (slug) =>
      first(
        `UPDATE posts SET draft = COALESCE(draft, live), live = NULL,
           version = version + 1, updated_at = now()
         WHERE slug = $1 AND live IS NOT NULL RETURNING *`,
        [slug],
      ),
  };
};
