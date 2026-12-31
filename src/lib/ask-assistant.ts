import type { ChatMessage } from "@/server/assistant/types";

const TRY_AGAIN = "Something went wrong. Please try again.";

/** Enough for follow-up questions. The API takes no more than 12. */
const REMEMBERED_MESSAGES = 9;

const errorFrom = async (response: Response) => {
  const body: unknown = await response.json().catch(() => null);
  const hasError =
    typeof body === "object" && body !== null && "error" in body;
  return new Error(hasError ? String(body.error) : TRY_AGAIN);
};

/**
 * Asks the assistant the last message, and gives the answer in pieces as it is
 * written. Errors carry a message that can be shown to the visitor.
 */
export async function* askAssistant(
  messages: ChatMessage[],
): AsyncGenerator<string> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: messages.slice(-REMEMBERED_MESSAGES) }),
  }).catch(() => {
    throw new Error("Couldn't reach the assistant. Check your connection.");
  });
  if (!response.ok || !response.body) throw await errorFrom(response);

  const reader = response.body
    .pipeThrough(new TextDecoderStream())
    .getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } catch {
    throw new Error("The answer was cut off. Please try again.");
  }
}
