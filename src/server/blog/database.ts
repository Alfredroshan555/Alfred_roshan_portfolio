import type { RunQuery } from "./types";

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

/** Wraps a database so its table exists before the first query. */
export const prepareDatabase = (run: RunQuery): RunQuery => {
  let ready: Promise<unknown> | undefined;

  return async (text, params) => {
    ready ??= run(TABLE).catch((error) => {
      ready = undefined; // try again on the next request
      throw error;
    });
    await ready;
    return run(text, params);
  };
};
