// Decides what the assistant runs on. Everything else receives it ready-made.
import "server-only";
import { connectToNeon } from "../blog/neon";
import { createAssistant } from "./agent";
import { createChatHandler } from "./chat-api";
import { prepareAssistantDatabase } from "./database";
import { createGeminiChat, createGeminiEmbedder } from "./gemini";
import { createKnowledge } from "./knowledge";
import { createSqlKnowledge } from "./sql-knowledge";
import { createUsageLimit } from "./usage-limit";

const setting = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set, see .env.example`);
  return value;
};

const build = () => {
  const query = prepareAssistantDatabase(connectToNeon(setting("DATABASE_URL")));
  const knowledge = createKnowledge({
    store: createSqlKnowledge(query),
    getEmbedder: () => createGeminiEmbedder(setting("GOOGLE_API_KEY")),
  });
  return { query, knowledge };
};

let parts: ReturnType<typeof build> | undefined;
const getParts = () => (parts ??= build());

export const getKnowledge = () => getParts().knowledge;

let chat: ((request: Request) => Promise<Response>) | undefined;

export const getChatHandler = () => {
  if (chat) return chat;
  const { query, knowledge } = getParts();
  const apiKey = setting("GOOGLE_API_KEY");
  chat = createChatHandler({
    answer: createAssistant({ model: createGeminiChat(apiKey), knowledge }),
    allowMessage: createUsageLimit({ query, secret: apiKey }),
  });
  return chat;
};
