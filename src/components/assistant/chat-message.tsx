import type { ComponentProps } from "react";
import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import { ExternalLink } from "@/components/ui/external-link";
import { profile } from "@/data/profile";
import type { ChatMessage as Message } from "@/server/assistant/types";

const linkClass = "font-medium text-ink underline underline-offset-3";

const knownLinks: string[] = [
  profile.github,
  profile.linkedin,
  profile.x,
  `mailto:${profile.email}`,
];

/** The AI writes these, so only our own pages and profiles become links. */
function AnswerLink({ href = "", children }: ComponentProps<"a">) {
  if (knownLinks.includes(href) || href === profile.resume)
    return (
      <ExternalLink href={href} className={linkClass}>
        {children}
      </ExternalLink>
    );
  // One slash: two would lead to another site.
  if (/^\/(?![/\\])/.test(href))
    return (
      <Link href={href} className={linkClass}>
        {children}
      </Link>
    );
  return <>{children}</>;
}

const components: Components = {
  a: AnswerLink,
  ul: ({ children }) => <ul className="list-disc space-y-1 pl-5">{children}</ul>,
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1 pl-5">{children}</ol>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-ink">{children}</strong>
  ),
};

const allowed = ["p", "a", "ul", "ol", "li", "strong", "em", "code", "br"];

/** One message: the visitor's as typed, the assistant's as Markdown. */
export function ChatMessage({ role, content }: Message) {
  if (role === "user")
    return (
      <p className="ml-10 self-end rounded-lg bg-accent px-3.5 py-2 text-15 wrap-anywhere whitespace-pre-wrap text-on-accent">
        {content}
      </p>
    );
  return (
    <div className="mr-6 space-y-3 text-15 wrap-anywhere">
      <ReactMarkdown
        components={components}
        allowedElements={allowed}
        unwrapDisallowed
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
