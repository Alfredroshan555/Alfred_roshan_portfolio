"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { FiX } from "react-icons/fi";
import { iconButtonClass } from "@/components/layout/icon-button-class";
import { assistant } from "@/data/assistant";
import type { Chat } from "@/hooks/use-chat";
import { ChatInput } from "./chat-input";
import { ChatLog } from "./chat-log";

interface ChatPanelProps {
  chat: Chat;
  onClose: () => void;
}

/** The chat window: the whole screen on phones, a corner of it elsewhere. */
export function ChatPanel({ chat, onClose }: ChatPanelProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  const ask = (question: string) => {
    chat.ask(question);
    inputRef.current?.focus(); // a suggestion disappears once pressed
  };

  // On phones the panel covers the page that a link leads to.
  const closeAfterLink = ({ target }: MouseEvent) => {
    const followedLink =
      target instanceof Element && target.closest('a[href^="/"]:not([target])');
    if (followedLink && !window.matchMedia("(min-width: 40rem)").matches)
      onClose();
  };

  return (
    <section
      role="dialog"
      aria-label={assistant.title}
      onClick={closeAfterLink}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
      className="fixed inset-0 z-60 flex animate-menu-in flex-col bg-surface motion-reduce:animate-none sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(600px,calc(100dvh-48px))] sm:w-100 sm:rounded-lg sm:border sm:border-line-strong sm:shadow-lg"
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
      <ChatLog {...chat} ask={ask} />
      <ChatInput inputRef={inputRef} busy={chat.answering} onSend={ask} />
    </section>
  );
}
