// The resume as passages, one per fact a visitor might ask about. The PDF in
// public/ is the original: when it changes, change this too.
// Left out on purpose: the phone number, and the projects.
import { profile } from "@/data/profile";
import type { Passage } from "./types";

interface ResumeJob {
  role: string;
  company: string;
  place: string;
  period: string;
  points: string[];
  tech: string;
}

const jobs: ResumeJob[] = [
  {
    role: "Senior Software Engineer",
    company: "Experion Technologies",
    place: "Kochi, India",
    period: "Aug 2024 – Present (current job)",
    points: [
      "Leads full-stack delivery of large-scale enterprise applications on React (Next.js), NestJS and MongoDB serving 4 million users, owning architecture and code-quality standards.",
      "Designed an automated report-generation pipeline that cut load time and saved hours by 60%.",
      "Introduced AI-assisted development (Claude Code agents, prompt templates) into the team workflow, reducing review time and boilerplate effort by 80%.",
      "Created an agentic workflow with multiple sub-agents for different phases of the development process, from initiation to deployment.",
      "Mentored junior engineers and ran code reviews.",
      "Joins client discussions daily to gather requirements and turn business requirements into deliverable features.",
    ],
    tech: "React, NestJS, Next.js, MongoDB, Azure DevOps",
  },
  {
    role: "Software Engineer",
    company: "Orion Innovations",
    place: "Kochi, India",
    period: "Apr 2024 – Aug 2024",
    points: [
      "Built client-facing features in React, TypeScript and Node.js for financial audit applications.",
      "Integrated React best practices and improved page load time by 30% through code splitting and memoization.",
    ],
    tech: "React, TypeScript, Node.js, Vue.js, Azure DevOps",
  },
  {
    role: "Software Engineer II",
    company: "Infoniz Technologies",
    place: "Kochi, India",
    period: "Feb 2023 – Mar 2024",
    points: [
      "Shipped complete production features across React.js, .NET APIs and MySQL in a web app for a legal-sector client in the UAE.",
      "Made the frontend design and architecture decisions and created reusable components, improving frontend performance significantly.",
      "Built a reusable, accessible component library adopted across multiple screens in the application.",
    ],
    tech: "React, Redux Toolkit, React Hook Form, Material UI, Azure DevOps",
  },
  {
    role: "Software Engineer",
    company: "Repustar",
    place: "Remote",
    period: "Aug 2022 – Dec 2022",
    points: [
      "Built the frontend for a fact-checking platform in React, Next.js and TypeScript.",
      "Implemented the UI of a fact-check bot that checked facts across social media platforms such as X and Instagram.",
    ],
    tech: "React, Next.js, TypeScript",
  },
  {
    role: "Junior Front-End Engineer",
    company: "Reveation Labs",
    place: "Ahmedabad, India",
    period: "Oct 2021 – Aug 2022",
    points: [
      "Built React and Vue single-page application features for multiple products.",
      "Implemented a full-fledged serverless application for consumer services using Firebase and Nuxt.js.",
      "Worked on a blockchain-based NFT marketplace platform built with Nuxt.js and Solana.",
    ],
    tech: "React, Vue, Nuxt.js, Next.js, Firebase",
  },
  {
    role: "Freelance Web Developer",
    company: "self-employed",
    place: "Kerala, India",
    period: "Jan 2020 – Oct 2021",
    points: [
      "Delivered multiple full-stack applications (React, Node.js, Firebase) for startup restaurants and businesses, owning scope, build and deployment.",
    ],
    tech: "React, Node.js, Firebase",
  },
];

const EXPERIENCE = "/#experience";

const about = (title: string, url: string, content: string): Passage => ({
  title,
  url,
  content,
});

export const resumePassages: Passage[] = [
  about(
    "Who Alfred Roshan is",
    profile.resume,
    `${profile.name} is a Senior Full-Stack and AI Engineer based in ${profile.location}, with 6+ years shipping production web platforms in React, Next.js, NestJS, TypeScript and MongoDB on Azure and AWS. Alfred leads feature delivery end to end at Experion Technologies, from architecture and code review to mentoring engineers, and builds LLM-powered products and agentic coding workflows with Claude Code.`,
  ),
  about(
    "Years of experience",
    EXPERIENCE,
    "Alfred has 10+ years in software development in total. The first 4 were spent studying computer science engineering (2016 – 2020), while also building applications and products, including for freelance clients. The 6+ years since then were spent creating production-grade applications for global enterprises.",
  ),
  about(
    "Career timeline",
    EXPERIENCE,
    `Alfred's jobs, newest first:\n${jobs
      .map((job) => `- ${job.role}, ${job.company}: ${job.period}`)
      .join("\n")}`,
  ),
  ...jobs.map((job) =>
    about(
      `${job.role} at ${job.company}`,
      EXPERIENCE,
      [
        `Alfred's job as ${job.role}, ${job.company} (${job.place}), ${job.period}:`,
        ...job.points.map((point) => `- ${point}`),
        `Technologies: ${job.tech}.`,
      ].join("\n"),
    ),
  ),
  about(
    "Skills",
    profile.resume,
    [
      "Alfred's skills:",
      "- Languages: JavaScript, TypeScript, Python",
      "- Libraries and frameworks: React, Next.js, NestJS, Zustand, Angular, Vue.js, GraphQL, Redux, Ionic",
      "- Databases, cloud and tools: MongoDB, PostgreSQL, MySQL, AWS, Azure, Firebase, Supabase, Git, GitHub",
      "- AI: Claude API, LLM-powered features, prompt engineering, agentic coding workflows, ElevenLabs TTS, voice cloning",
      "- Methodologies: code review, Agile, Scrum, object-oriented programming, CI/CD, microservices, REST",
      "- Soft skills: mentoring, client communication",
      "- Also: Razorpay payments, third-party APIs, Remotion",
    ].join("\n"),
  ),
  about(
    "Education and certificates",
    profile.resume,
    "Alfred has a B.Tech in Computer Science from Vidya Academy of Science and Technology, Thrissur, India (2016 – 2020), and a Python Full-Stack Developer Certification (2021).",
  ),
  about(
    "Contact details",
    "/#contact",
    `Ways to reach Alfred: the contact form at /#contact, email ${profile.email}, LinkedIn ${profile.linkedin}, GitHub ${profile.github}, X ${profile.x}. The resume can be downloaded at ${profile.resume}. Location: ${profile.location}.`,
  ),
];
