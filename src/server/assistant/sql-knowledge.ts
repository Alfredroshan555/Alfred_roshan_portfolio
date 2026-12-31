import type { RunQuery } from "../blog/types";
import type { KnowledgeStore, Passage } from "./types";

const toVector = (embedding: number[]) => JSON.stringify(embedding);

export const createSqlKnowledge = (query: RunQuery): KnowledgeStore => ({
  fingerprints: async () => {
    const rows = await query(
      "SELECT DISTINCT source_id, fingerprint FROM knowledge_passages",
    );
    return new Map(
      rows.map((row) => [String(row.source_id), String(row.fingerprint)]),
    );
  },

  // One statement, so a visitor never meets a half-replaced source.
  replace: async (sourceId, fingerprint, passages) => {
    await query(
      `WITH extra AS (
         DELETE FROM knowledge_passages WHERE source_id = $1 AND position >= $4::int
       )
       INSERT INTO knowledge_passages
         (source_id, position, fingerprint, title, url, content, embedding)
       SELECT $1, position, $2, title, url, content, embedding::vector
       FROM jsonb_to_recordset($3::text::jsonb)
         AS row(position int, title text, url text, content text, embedding text)
       ON CONFLICT (source_id, position) DO UPDATE SET
         fingerprint = EXCLUDED.fingerprint, title = EXCLUDED.title,
         url = EXCLUDED.url, content = EXCLUDED.content,
         embedding = EXCLUDED.embedding`,
      [
        sourceId,
        fingerprint,
        JSON.stringify(
          passages.map(({ embedding, ...passage }, position) => ({
            ...passage,
            position,
            embedding: toVector(embedding),
          })),
        ),
        passages.length,
      ],
    );
  },

  remove: async (sourceId) => {
    await query("DELETE FROM knowledge_passages WHERE source_id = $1", [sourceId]);
  },

  nearest: async (embedding, limit) =>
    (await query(
      `SELECT title, url, content FROM knowledge_passages
       ORDER BY embedding <=> $1::text::vector LIMIT $2::int`,
      [toVector(embedding), limit],
    )) as unknown as Passage[],
});
