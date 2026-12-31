import { runAfterSetup } from "../blog/database";
import type { RunQuery } from "../blog/types";

/** Part of the table's definition, so changing it needs a new table. */
export const EMBEDDING_SIZE = 768;

// There is no vector index: comparing with every row is instant, and exact, for
// the few hundred passages a portfolio has.
const TABLES = `
  DO $$ BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('portfolio.assistant'));
    CREATE EXTENSION IF NOT EXISTS vector;
    CREATE TABLE IF NOT EXISTS knowledge_passages (
      source_id text NOT NULL,
      position integer NOT NULL,
      fingerprint text NOT NULL,
      title text NOT NULL,
      url text NOT NULL,
      content text NOT NULL,
      embedding vector(${EMBEDDING_SIZE}) NOT NULL,
      PRIMARY KEY (source_id, position)
    );
    CREATE TABLE IF NOT EXISTS chat_usage (
      who text NOT NULL,
      period timestamptz NOT NULL,
      messages integer NOT NULL,
      PRIMARY KEY (who, period)
    );
  END $$`;

/** Wraps a database so the assistant's tables exist before the first query. */
export const prepareAssistantDatabase = (run: RunQuery): RunQuery =>
  runAfterSetup(run, TABLES);
