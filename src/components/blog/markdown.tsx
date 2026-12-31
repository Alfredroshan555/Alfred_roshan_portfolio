import type { ComponentProps } from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";
import { ExternalLink } from "@/components/ui/external-link";
import { CodeBlock } from "./code-block";
import { fenceBlocks } from "./fence-blocks";

type FenceNode = NonNullable<ExtraProps["node"]>;

/** Reads the language, label and text of a fenced block. */
const readFence = (node: FenceNode | undefined) => {
  const code = node?.children[0];
  if (code?.type !== "element") return null;
  const text = code.children[0];
  const className = code.properties.className;
  const language = Array.isArray(className) ? String(className[0]) : "";
  return {
    source: (text?.type === "text" ? text.value : "").replace(/\n$/, ""),
    language: language.replace("language-", ""),
    // The words after the language, such as a file name.
    label: (code.data as { meta?: string } | undefined)?.meta,
  };
};

function Fence({ node }: ExtraProps) {
  const fence = readFence(node);
  if (!fence) return null;
  const { source, language, label } = fence;
  // Posts choose the language, so skip names every object has, like "toString".
  const Block = Object.hasOwn(fenceBlocks, language)
    ? fenceBlocks[language]
    : undefined;
  return Block ? (
    <Block source={source} />
  ) : (
    <CodeBlock label={label || language || "Code"} code={source} />
  );
}

function ArticleLink({ href = "", children }: ComponentProps<"a">) {
  return /^https?:/.test(href) ? (
    <ExternalLink href={href}>{children}</ExternalLink>
  ) : (
    <a href={href}>{children}</a>
  );
}

const components: Components = {
  pre: Fence,
  a: ArticleLink,
  // The page title is the only h1.
  h1: ({ children }) => <h2>{children}</h2>,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table>{children}</table>
    </div>
  ),
};

/** Turns a post's Markdown into the site's own components. HTML is ignored. */
export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
