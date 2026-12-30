import { neon } from "@neondatabase/serverless";
import { seedPosts } from "./seed-posts.mjs";

// One row per post. `live` is what visitors see; `draft` holds changes waiting
// for approval. `version` goes up on every change, so publishing can insist on
// the exact version that was reviewed.
const TABLE = `
  CREATE TABLE IF NOT EXISTS posts (
    slug text PRIMARY KEY,
    draft jsonb,
    live jsonb,
    version integer NOT NULL DEFAULT 1,
    preview_token text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    published_at timestamptz
  )`;

// gen_random_uuid() is random enough for a preview link and built into Postgres.
const SEED = `
  INSERT INTO posts (slug, live, preview_token, published_at)
  VALUES ($1, $2::text::jsonb, gen_random_uuid()::text, $3::text::timestamptz)
  ON CONFLICT (slug) DO NOTHING`;

let run; // (sql, params) => Promise<rows>
let ready;

// Lets the dev server and tests swap in a local database.
export const setDatabase = (runner) => {
  run = runner;
  ready = undefined;
};

const connect = () => {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  const sql = neon(process.env.DATABASE_URL);
  return (text, params) => sql.query(text, params);
};

const prepare = async () => {
  await run(TABLE, []);
  await Promise.all(
    seedPosts.map(({ slug, publishedAt, ...post }) =>
      run(SEED, [slug, JSON.stringify(post), publishedAt]),
    ),
  );
};

export const query = async (text, params = []) => {
  run ??= connect();
  ready ??= prepare().catch((error) => {
    ready = undefined; // try again on the next request
    throw error;
  });
  await ready;
  return run(text, params);
};
