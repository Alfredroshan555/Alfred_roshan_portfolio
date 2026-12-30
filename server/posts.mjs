import { randomUUID } from "node:crypto";
import { hasDatabase, query } from "./db.mjs";
import { readPostFiles } from "./files.mjs";
import { post as postSchema } from "./schema.mjs";

const minutes = (content) =>
  Math.max(1, Math.round(content.split(/\s+/).length / 200));

const date = (value) => new Date(value ?? Date.now()).toISOString().slice(0, 10);

// The shape the website uses. Lists leave out the article text.
const present = (row, post, { withContent }) => {
  const { content, ...rest } = post;
  return {
    slug: row.slug,
    ...rest,
    date: date(row.published_at),
    minutes: minutes(content),
    ...(withContent && { content }),
  };
};

// Called with the row after a post goes live or comes down.
let afterPublishing = async () => {};
export const onPublishing = (listener) => {
  afterPublishing = listener;
};

const find = async (slug) => {
  const [row] = await query("SELECT * FROM posts WHERE slug = $1", [slug]);
  return row;
};

const mustFind = async (slug) => {
  const row = await find(slug);
  if (!row) throw new Error(`There is no post with the slug "${slug}"`);
  return row;
};

// ---------- Public site ----------
export const listLive = async () => {
  const rows = hasDatabase()
    ? await query(
        "SELECT * FROM posts WHERE live IS NOT NULL ORDER BY published_at DESC, slug DESC",
      )
    : await readPostFiles();
  return rows.map((row) => present(row, row.live, { withContent: false }));
};

export const getLive = async (slug) => {
  const row = hasDatabase()
    ? await find(slug)
    : (await readPostFiles()).find((post) => post.slug === slug);
  return row?.live ? present(row, row.live, { withContent: true }) : null;
};

export const getPreview = async (slug, token) => {
  if (!hasDatabase()) return null; // files only hold published posts
  const row = await find(slug);
  if (!row || row.preview_token !== token) return null;
  const post = row.draft ?? row.live;
  return {
    ...present(row, post, { withContent: true }),
    preview: Boolean(row.draft),
  };
};

// ---------- Authoring ----------
export const statusOf = (row) => {
  if (!row.live) return "draft";
  return row.draft ? "published, with unpublished changes" : "published";
};

export const listAll = () =>
  query("SELECT * FROM posts ORDER BY updated_at DESC");

export const getForEditing = mustFind;

export const createDraft = async (slug, fields) => {
  const post = postSchema.parse(fields);
  const [row] = await query(
    `INSERT INTO posts (slug, draft, preview_token)
     VALUES ($1, $2::text::jsonb, $3)
     ON CONFLICT (slug) DO NOTHING RETURNING *`,
    [slug, JSON.stringify(post), randomUUID()],
  );
  if (!row)
    throw new Error(
      `A post with the slug "${slug}" already exists. Use update_post or pick another slug`,
    );
  return row;
};

const CHANGED =
  "The post changed since that version. Fetch it again, and have the owner review the latest preview";

// Edits always land in the draft, so a live post stays as it is until published.
export const updateDraft = async (slug, changes) => {
  const current = await mustFind(slug);
  const post = postSchema.parse({
    ...(current.draft ?? current.live),
    ...changes,
  });
  const [row] = await query(
    `UPDATE posts SET draft = $2::text::jsonb, version = version + 1, updated_at = now()
     WHERE slug = $1 AND version = $3 RETURNING *`,
    [slug, JSON.stringify(post), current.version],
  );
  if (!row) throw new Error(CHANGED);
  return row;
};

export const publish = async (slug, version) => {
  const [row] = await query(
    `UPDATE posts SET live = draft, draft = NULL, version = version + 1,
       updated_at = now(), published_at = COALESCE(published_at, now())
     WHERE slug = $1 AND version = $2 AND draft IS NOT NULL RETURNING *`,
    [slug, version],
  );
  if (row) {
    await afterPublishing(row);
    return row;
  }
  const current = await mustFind(slug);
  throw new Error(
    current.draft ? CHANGED : "There is nothing to publish: no draft is waiting",
  );
};

export const unpublish = async (slug) => {
  const [row] = await query(
    `UPDATE posts SET draft = COALESCE(draft, live), live = NULL,
       version = version + 1, updated_at = now()
     WHERE slug = $1 AND live IS NOT NULL RETURNING *`,
    [slug],
  );
  if (row) {
    await afterPublishing(row);
    return row;
  }
  await mustFind(slug);
  throw new Error("That post is not published");
};
