import type { PublishedPosts, RunQuery } from "./types";

// A build runs several workers, and two of them creating the table at the same
// moment is an error even with IF NOT EXISTS. The lock makes them take turns. It
// is one statement because Neon's HTTP driver sends each query on its own.
const TABLE = `
  DO $$ BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('portfolio.posts'));
    CREATE TABLE IF NOT EXISTS posts (
      slug text PRIMARY KEY,
      draft jsonb,
      live jsonb,
      version integer NOT NULL DEFAULT 1,
      preview_token text NOT NULL,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      published_at timestamptz
    );
  END $$`;

// A post file is copied in once. After that the database has the say.
// gen_random_uuid() is random enough for a preview link and built into Postgres.
const SEED = `
  INSERT INTO posts (slug, live, preview_token, published_at)
  VALUES ($1, $2::text::jsonb, gen_random_uuid()::text, $3::text::timestamptz)
  ON CONFLICT (slug) DO NOTHING`;

/** Wraps a database so its table exists and is filled before the first query. */
export const prepareDatabase = (
  run: RunQuery,
  starter: PublishedPosts,
): RunQuery => {
  let ready: Promise<void> | undefined;

  const prepare = async () => {
    await run(TABLE);
    const posts = await starter.list();
    await Promise.all(
      posts.map(({ slug, live, published_at }) =>
        run(SEED, [slug, JSON.stringify(live), published_at]),
      ),
    );
  };

  return async (text, params) => {
    ready ??= prepare().catch((error) => {
      ready = undefined; // try again on the next request
      throw error;
    });
    await ready;
    return run(text, params);
  };
};
