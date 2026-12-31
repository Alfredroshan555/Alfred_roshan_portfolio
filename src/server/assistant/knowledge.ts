// What the assistant knows, and keeping it up to date.
import { createHash } from "node:crypto";
import type { Post } from "../blog/schema";
import { postSource, postSourceId } from "./sources";
import type { Embedder, KnowledgeSource, KnowledgeStore, Passage } from "./types";

interface KnowledgeDependencies {
  store: KnowledgeStore;
  /** Called only when something has to be embedded. */
  getEmbedder: () => Embedder;
}

const PASSAGES_PER_SEARCH = 5;

export const createKnowledge = ({ store, getEmbedder }: KnowledgeDependencies) => {
  const save = async (
    { id, passages }: KnowledgeSource,
    storedFingerprint?: string,
  ) => {
    const embedder = getEmbedder();
    const fingerprint = createHash("sha256")
      .update(JSON.stringify([embedder.id, passages]))
      .digest("hex");
    if (fingerprint === storedFingerprint) return false;

    const vectors = await embedder.embedPassages(passages);
    await store.replace(
      id,
      fingerprint,
      passages.map((passage, index) => ({
        ...passage,
        embedding: vectors[index] ?? [],
      })),
    );
    return true;
  };

  return {
    search: async (question: string): Promise<Passage[]> =>
      store.nearest(
        await getEmbedder().embedQuestion(question),
        PASSAGES_PER_SEARCH,
      ),

    /** Makes the store hold exactly these sources. Unchanged ones cost nothing. */
    syncAll: async (sources: KnowledgeSource[]) => {
      const stored = await store.fingerprints();
      const current = new Set(sources.map(({ id }) => id));
      const removed = [...stored.keys()].filter((id) => !current.has(id));
      for (const id of removed) await store.remove(id);

      const updated: string[] = [];
      for (const source of sources)
        if (await save(source, stored.get(source.id))) updated.push(source.id);
      return { updated, removed };
    },

    /** Learns a post that went live, or forgets one that came down. */
    syncPost: async ({ slug, live }: { slug: string; live: Post | null }) => {
      if (live) await save(await postSource(slug, live));
      else await store.remove(postSourceId(slug));
    },
  };
};

export type Knowledge = ReturnType<typeof createKnowledge>;
