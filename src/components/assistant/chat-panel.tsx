"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { FiX } from "react-icons/fi";
import { iconButtonClass } from "@/components/layout/icon-button-class";
import { assistant } from "@/data/assistant";
import type { Chat } from "@/hooks/use-chat";
import { useVisibleArea } from "@/hooks/use-visible-area";
import { cn } from "@/lib/cn";
import { ChatInput } from "./chat-input";
import { ChatLog } from "./chat-log";

interface ChatPanelProps {
  chat: Chat;
  onClose: () => void;
}

const isPhone = () => !window.matchMedia("(min-width: 40rem)").matches;

/** The chat window, at the bottom of what can be seen, above any keyboard. */
export function ChatPanel({ chat, onClose }: ChatPanelProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const panelRef = useRef<HTMLElement>(null);
  useVisibleArea(panelRef);

  // On phones, focusing the input would open the keyboard over the page.
  const takeFocus = () => (isPhone() ? panelRef : inputRef).current?.focus({ preventScroll: true });
  useEffect(takeFocus, []);

  const askSuggestion = (question: string) => {
    chat.ask(question);
    takeFocus(); // a suggestion disappears once pressed
  };

  // On phones the panel covers most of the page that a link leads to.
  const closeAfterLink = ({ target }: MouseEvent) => {
    const followedLink =
      target instanceof Element && target.closest('a[href^="/"]:not([target])');
    if (followedLink && isPhone()) onClose();
  };

  return (
    <section
      ref={panelRef}
      tabIndex={-1}
      role="dialog"
      aria-label={assistant.title}
      onClick={closeAfterLink}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className={cn(
        "fixed right-(--gap) left-(--gap) z-60 flex animate-menu-in flex-col overflow-hidden rounded-lg border border-line-strong bg-surface shadow-lg outline-none motion-reduce:animate-none sm:left-auto sm:w-100",
        "[--gap:12px] [--tallest:60svh] sm:[--gap:24px] sm:[--tallest:600px]",
        "h-(--height) [--height:min(var(--tallest),calc(var(--view-height,100dvh)-2*var(--gap)))]",
        "top-[calc(var(--view-top,0px)+var(--view-height,100dvh)-var(--gap)-var(--height))]",
      )}
    >
      <header className="flex items-center justify-between border-b border-line py-3 pr-3 pl-4">
        <h2 className="text-16 tracking-[-0.01em]">{assistant.title}</h2>
        <button
          type="button"
          aria-label="Close chat"
          onClick={onClose}
          className={iconButtonClass}
        >
          <FiX />
        </button>
      </header>
      <ChatLog {...chat} ask={askSuggestion} />
      <ChatInput inputRef={inputRef} busy={chat.answering} onSend={chat.ask} />
    </section>
  );
}
