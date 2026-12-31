import { useState, type KeyboardEvent, type RefObject } from "react";
import { FiArrowUp } from "react-icons/fi";
import { assistant } from "@/data/assistant";

interface ChatInputProps {
  inputRef: RefObject<HTMLTextAreaElement | null>;
  busy: boolean;
  onSend: (question: string) => void;
}

/** Where the visitor types. Enter sends, Shift + Enter starts a new line. */
export function ChatInput({ inputRef, busy, onSend }: ChatInputProps) {
  const [text, setText] = useState("");
  const canSend = !busy && text.trim() !== "";

  const send = () => {
    if (!canSend) return;
    onSend(text);
    setText("");
  };

  const sendOnEnter = (event: KeyboardEvent) => {
    // While composing, Enter picks a word in languages such as Japanese.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing)
      return;
    event.preventDefault();
    send();
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
      className="border-t border-line p-3"
    >
      <div className="flex items-end gap-2 rounded-md border border-line-strong bg-bg p-1.5 transition-colors duration-150 focus-within:border-ink">
        {/* 16px text, because iPhones zoom in on anything smaller. */}
        <textarea
          ref={inputRef}
          rows={1}
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={sendOnEnter}
          aria-label="Your question"
          placeholder="Ask a question"
          className="field-sizing-content max-h-32 min-w-0 flex-1 resize-none bg-transparent px-2 py-1.5 text-16 text-ink outline-none placeholder:text-subtle"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!canSend}
          className="inline-flex size-9.5 shrink-0 items-center justify-center rounded-sm bg-accent text-17 text-on-accent transition-opacity duration-150 disabled:cursor-default disabled:opacity-40"
        >
          <FiArrowUp />
        </button>
      </div>
      <p className="mt-2 text-center text-12 text-muted">{assistant.note}</p>
    </form>
  );
}
