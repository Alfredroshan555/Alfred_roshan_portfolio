// The only file that knows which AI provider is used.
import {
  ChatGoogleGenerativeAI,
  GoogleGenerativeAIEmbeddings,
} from "@langchain/google-genai";
import { EMBEDDING_SIZE } from "./database";
import type { Embedder } from "./types";

const CHAT_MODEL = "gemini-3.5-flash-lite";
const EMBEDDING_MODEL = "gemini-embedding-2";

export const createGeminiChat = (apiKey: string) =>
  new ChatGoogleGenerativeAI({
    apiKey,
    model: CHAT_MODEL,
    maxOutputTokens: 2048,
    maxRetries: 1, // a visitor is waiting
  });

// LangChain gives an empty vector when a request fails, instead of an error.
const checked = (vector: number[] | undefined) => {
  if (vector?.length !== EMBEDDING_SIZE)
    throw new Error("Gemini did not return an embedding. Check the key and its quota");
  return vector;
};

export const createGeminiEmbedder = (apiKey: string): Embedder => {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey,
    model: EMBEDDING_MODEL,
    outputDimensionality: EMBEDDING_SIZE,
    stripNewLines: false,
    maxRetries: 2,
  });

  // This model tells questions and passages apart by these prefixes.
  return {
    id: `${EMBEDDING_MODEL}/${EMBEDDING_SIZE}`,
    embedPassages: async (passages) => {
      const vectors = await embeddings.embedDocuments(
        passages.map(({ title, content }) => `title: ${title} | text: ${content}`),
      );
      return passages.map((_, index) => checked(vectors[index]));
    },
    embedQuestion: async (question) =>
      checked(
        await embeddings.embedQuery(`task: question answering | query: ${question}`),
      ),
  };
};
