export interface StackGroup {
  title: string;
  items: string[];
}

export const stack: StackGroup[] = [
  {
    title: "AI & LLMs",
    items: [
      "Claude & OpenAI APIs",
      "AI agents & tool calling",
      "MCP servers",
      "RAG & vector search",
      "Prompt engineering & evals",
    ],
  },
  {
    title: "AI dev tools",
    items: [
      "Claude Code",
      "Cursor",
      "GitHub Copilot",
      "Agentic code review",
      "AI-assisted testing",
    ],
  },
  {
    title: "Full stack",
    items: [
      "React & Next.js",
      "TypeScript",
      "Node.js & NestJS",
      "Vue.js",
      "REST APIs",
    ],
  },
  {
    title: "Data & cloud",
    items: ["MongoDB", "PostgreSQL", "AWS & Azure", "Firebase", "CI/CD"],
  },
];
