"use client";

import { useState } from "react";
import { askAssistant } from "@/lib/ask-assistant";
import type { ChatMessage } from "@/server/assistant/types";

/** A conversation with the assistant, kept until the page is reloaded. */
export const useChat = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [answering, setAnswering] = useState(false);

  const answer = async (conversation: ChatMessage[]) => {
    setMessages(conversation);
    setError(null);
    setAnswering(true);
    try {
      let content = "";
      for await (const piece of askAssistant(conversation)) {
        content += piece;
        setMessages([...conversation, { role: "assistant", content }]);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : String(failure));
    } finally {
      setAnswering(false);
    }
  };

  const ask = (question: string) => {
    const content = question.trim();
    if (content && !answering)
      void answer([...messages, { role: "user", content }]);
  };

  /** Asks the last question again, dropping an answer that was cut off. */
  const retry = () => {
    const last = messages.findLastIndex(({ role }) => role === "user");
    if (last >= 0 && !answering) void answer(messages.slice(0, last + 1));
  };

  return { messages, error, answering, ask, retry };
};

export type Chat = ReturnType<typeof useChat>;
