"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { FiMessageCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import { assistant } from "@/data/assistant";
import { useChat } from "@/hooks/use-chat";
import { cn } from "@/lib/cn";

// Downloaded when the chat is first opened, so pages stay light.
const ChatPanel = dynamic(
  () => import("./chat-panel").then((module) => module.ChatPanel),
  { ssr: false },
);

/** The floating button on every page, and the chat it opens. */
export function ChatLauncher() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const chat = useChat(); // kept here, so closing the panel loses nothing

  const close = () => {
    setOpen(false);
    // The button is hidden until the panel is gone.
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  return (
    <>
      <Button
        ref={buttonRef}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={cn("fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6", open && "invisible")}
      >
        <FiMessageCircle aria-hidden="true" />
        {assistant.title}
      </Button>
      {open && <ChatPanel chat={chat} onClose={close} />}
    </>
  );
}
