import type { BaseChatModel } from "@langchain/core/language_models/chat_models";
import {
  AIMessage,
  createAgent,
  HumanMessage,
  modelCallLimitMiddleware,
  tool,
} from "langchain";
import * as z from "zod/v4";
import { instructionsFor } from "./instructions";
import type { Knowledge } from "./knowledge";
import type { ChatMessage, Passage } from "./types";

interface AssistantDependencies {
  model: BaseChatModel;
  knowledge: Pick<Knowledge, "search">;
}

const toLangChain = ({ role, content }: ChatMessage) =>
  role === "user" ? new HumanMessage(content) : new AIMessage(content);

/** Enough for two or three searches and the answer. */
const MODEL_CALLS_PER_ANSWER = 4;

const describe = ({ title, url, content }: Passage) =>
  `title: ${title}\nurl: ${url}\n${content}`;

export const createAssistant = ({
  model,
  knowledge,
}: AssistantDependencies) => {
  const searchKnowledge = tool(
    async ({ query }) =>
      (await knowledge.search(query)).map(describe).join("\n\n---\n\n") ||
      "Nothing was found.",
    {
      name: "search_knowledge",
      description:
        "Finds passages about Alfred's experience, skills, education, contact details, way of working and blog posts.",
      schema: z.object({
        query: z.string().describe("What to look for, as a full question"),
      }),
    },
  );

  /** Answers the last message, piece by piece. */
  return async function* answer(
    messages: ChatMessage[],
    signal: AbortSignal,
  ): AsyncGenerator<string> {
    const agent = createAgent({
      model,
      tools: [searchKnowledge],
      systemPrompt: instructionsFor(new Date().toISOString().slice(0, 10)),
      middleware: [
        modelCallLimitMiddleware({
          runLimit: MODEL_CALLS_PER_ANSWER,
          exitBehavior: "error",
        }),
      ],
    });
    const stream = await agent.stream(
      { messages: messages.map(toLangChain) },
      { streamMode: "messages", signal },
    );
    for await (const [message] of stream)
      if (AIMessage.isInstance(message) && message.text) yield message.text;
  };
};

export type Answer = ReturnType<typeof createAssistant>;
