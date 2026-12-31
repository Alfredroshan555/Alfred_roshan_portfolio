/** A passage before it is stored. */
export interface Passage {
  title: string;
  /** Where a visitor can read more. */
  url: string;
  content: string;
}

/** Everything known from one place, such as the resume or one blog post. */
export interface KnowledgeSource {
  id: string;
  passages: Passage[];
}

export interface EmbeddedPassage extends Passage {
  embedding: number[];
}

/** Turns text into vectors that are close together when meanings are. */
export interface Embedder {
  /** Changes when stored vectors can no longer be compared with new ones. */
  id: string;
  embedPassages(passages: Passage[]): Promise<number[][]>;
  embedQuestion(question: string): Promise<number[]>;
}

export interface KnowledgeStore {
  /** The fingerprint each source had when it was stored, by source id. */
  fingerprints(): Promise<Map<string, string>>;
  replace(
    sourceId: string,
    fingerprint: string,
    passages: EmbeddedPassage[],
  ): Promise<void>;
  remove(sourceId: string): Promise<void>;
  /** The closest passages, best first. */
  nearest(embedding: number[], limit: number): Promise<Passage[]>;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
