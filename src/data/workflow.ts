export interface WorkflowStep {
  step: string;
  title: string;
  desc: string;
}

// How AI shows up at each stage of delivery.
export const workflow: WorkflowStep[] = [
  {
    step: "Plan",
    title: "Spec with AI in the loop",
    desc: "I turn a fuzzy brief into a written spec, architecture notes and a task plan, using LLMs to explore options and poke holes before any code exists.",
  },
  {
    step: "Build",
    title: "Agentic development",
    desc: "Coding agents like Claude Code and Cursor handle scaffolding, refactors and repetitive work in parallel, while I own the architecture and review every diff.",
  },
  {
    step: "Verify",
    title: "Tests, reviews & evals",
    desc: "AI-generated tests, automated code review and LLM evals catch regressions early, so moving fast doesn't mean shipping bugs.",
  },
  {
    step: "Ship",
    title: "Deploy & deliver",
    desc: "CI/CD pipelines, cloud deploys and AI-written docs and release notes get features from merged to live, then I monitor and iterate.",
  },
];
