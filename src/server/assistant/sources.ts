// Turns the site's content into passages. Reads nothing and stores nothing.
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { stack } from "@/data/stack";
import { workflow } from "@/data/workflow";
import type { Post } from "../blog/schema";
import { resumePassages } from "./resume";
import type { KnowledgeSource, Passage } from "./types";

const splitter = RecursiveCharacterTextSplitter.fromLanguage("markdown", {
  chunkSize: 1200,
  chunkOverlap: 150,
});

/** The parts of the site that only change with a deploy. */
export const siteSources: KnowledgeSource[] = [
  { id: "resume", passages: resumePassages },
  {
    id: "site",
    passages: [
      {
        title: "How Alfred works with AI",
        url: "/#workflow",
        content: workflow
          .map(({ step, title, desc }) => `${step} (${title}): ${desc}`)
          .join("\n"),
      },
      {
        title: "Technologies Alfred works with",
        url: "/#workflow",
        content: stack
          .map(({ title, items }) => `${title}: ${items.join(", ")}`)
          .join("\n"),
      },
    ],
  },
];

export const postSourceId = (slug: string) => `post:${slug}`;

// Diagrams are drawing instructions, which say nothing useful as text.
const withoutDiagrams = (content: string) =>
  content.replace(/^```diagram[ \t]*\n[\s\S]*?^```[ \t]*$/gm, "");

/** One published post, split at its headings and then by length. */
export const postSource = async (
  slug: string,
  { title, summary, tags, content }: Post,
): Promise<KnowledgeSource> => {
  const url = `/blogs/${slug}`;
  const passages: Passage[] = [
    {
      title,
      url,
      content: `Alfred wrote the blog post "${title}". ${summary} Topics: ${tags.join(", ")}.`,
    },
  ];

  for (const section of withoutDiagrams(content).split(/^(?=## )/m)) {
    const heading = /^## (.+)/.exec(section)?.[1];
    for (const text of await splitter.splitText(section))
      passages.push({
        title: heading ? `${title}: ${heading}` : title,
        url,
        content: text,
      });
  }
  return { id: postSourceId(slug), passages };
};
