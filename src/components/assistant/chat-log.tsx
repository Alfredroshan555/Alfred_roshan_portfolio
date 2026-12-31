import { useEffect, useRef } from "react";
import { assistant } from "@/data/assistant";
import type { Chat } from "@/hooks/use-chat";
import { ChatMessage } from "./chat-message";

const actionClass =
  "rounded-md border border-line-strong px-3.5 py-2 text-left text-14 text-ink transition-colors duration-150 hover:border-ink hover:bg-surface-2";

/** The conversation so far, scrolled to its end. */
export function ChatLog({ messages, error, answering, ask, retry }: Chat) {
  const logRef = useRef<HTMLDivElement>(null);
  const waiting = answering && messages.at(-1)?.role === "user";

  const started = messages.length > 0; // until then, the greeting stays in view

  useEffect(() => {
    if (started) logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [started, messages, error]);

  // The keyboard makes the log shorter, which would hide the latest message.
  useEffect(() => {
    const log = logRef.current;
    if (!log || !started) return;
    const observer = new ResizeObserver(() => log.scrollTo({ top: log.scrollHeight }));
    observer.observe(log);
    return () => observer.disconnect();
  }, [started]);

  return (
    <div
      ref={logRef}
      role="log"
      aria-label="Conversation"
      aria-busy={answering}
      tabIndex={0}
      className="flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4"
    >
      <p className="mr-6 text-15">{assistant.greeting}</p>

      {messages.length === 0 && (
        <div className="flex flex-col items-start gap-2">
          {assistant.suggestions.map((question) => (
            <button
              key={question}
              type="button"
              onClick={() => ask(question)}
              className={actionClass}
            >
              {question}
            </button>
          ))}
        </div>
      )}

      {messages.map((message, index) => (
        <ChatMessage key={index} {...message} />
      ))}

      {waiting && (
        <p className="text-15 motion-safe:animate-pulse">Looking that up…</p>
      )}

      {error && (
        <div role="alert" className="flex flex-col items-start gap-2 text-15">
          <p>{error}</p>
          <button type="button" onClick={retry} className={actionClass}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
