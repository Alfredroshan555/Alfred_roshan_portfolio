export interface Job {
  id: number;
  role: string;
  company: string;
  location: string;
  period: string;
  desc: string[];
  tech: string[];
}

export const experience: Job[] = [
  {
    id: 1,
    role: "Senior Software Engineer",
    company: "Experion Technologies",
    location: "Kochi",
    period: "Aug 2024 – Present",
    desc: [
      "Lead full-stack delivery of large-scale enterprise applications on React (Next.js), NestJS and MongoDB serving 4 million users, owning architecture and code-quality standards.",
      "Led full-stack rewrite of a large-scale sustainability report management platform using Next.js and Node.js leveraging AI assisted development workflows and agents.",
      "Designed automated report-generation pipeline that cut load time and saved hours by 60%.",
      "Introduced AI-assisted development (Claude Code agents, prompt templates) into the team workflow reducing review time and boilerplate effort by 80%.",
      "Created an agentic workflow with multiple sub-agents for different phases of the development process (from initiation to deployment).",
    ],
    tech: [
      "React",
      "Next.js",
      "Redux Toolkit",
      "NestJS",
      "MongoDB",
      "PostgreSQL",
      "Ant Design",
      "Claude code",
      "Github Copilot",
    ],
  },
  {
    id: 2,
    role: "Software Engineer",
    company: "Orion Innovations",
    location: "Kochi",
    period: "Apr 2024 – Aug 2024",
    desc: [
      "Built financial audit management system with Vue.js, Node.js, and Azure CosmosDB",
      "Implemented secure audit workflows and compliance tracking features",
      "Created real-time collaboration dashboards for audit teams",
    ],
    tech: ["Vue.js", "Node.js", "CosmosDB", "Azure"],
  },
  {
    id: 3,
    role: "Software Engineer II",
    company: "Infoniz Technologies",
    location: "Kochi",
    period: "Jan 2023 – Mar 2024",
    desc: [
      "Shipped complete production features across React.js, .NET APIs and MySQL in web app for a legal-sector client in UAE.",
      "Designed and architected frontend decisions and created reusable components, thus improving frontend performance significantly.",
      "Built a reusable, accessible component library adopted across multiple screens in the application.",
    ],
    tech: [
      "React",
      "Redux Toolkit",
      "TypeScript",
      "Material UI",
      "Azure",
      "Cursor",
    ],
  },
  {
    id: 4,
    role: "Frontend Developer",
    company: "Repustar Pvt Ltd",
    location: "Remote",
    period: "Sep 2022 – Dec 2022",
    desc: [
      "Frontend for a fact-checking platform in React, Next.js and TypeScript.",
      "Implemented UI designs and core functionalities",
      "Integrated fact-checking APIs into the frontend",
      "mplemented UI screens and functionalities for a fact check bot which implemented fact checking across multiple social media platforms(X, Instagram .etc.)",
    ],
    tech: ["React", "REST APIs"],
  },
  {
    id: 5,
    role: "Junior Software Engineer",
    company: "Reveation Labs",
    location: "Ahmedabad",
    period: "Oct 2021 – Sep 2022",
    desc: [
      "React and Vue based SPA features built with precision for multiple products.",
      "Implemented full fledged serverless application for consumer services using Firebase and Nuxt.js",
      "Worked on a blockchain based NFT marketplace platform which was created using Nuxt.js and Solana(Blockchain).",
    ],
    tech: ["React", "Vue", "Next.js", "Node.js", "Firebase", "AWS", "MongoDB"],
  },
  // {
  //   id: 6,
  //   role: "Full-Stack Developer Intern",
  //   company: "Quest Innovative Solutions",
  //   location: "Kochi",
  //   period: "Jan 2021 – Oct 2021",
  //   desc: [
  //     "Built RESTful APIs with Node.js and Python for internal tools",
  //     "Developed frontend components using React and Angular",
  //     "Participated in agile development cycles and code reviews",
  //   ],
  //   tech: ["JavaScript", "React", "Angular", "Python"],
  // },
  {
    id: 7,
    role: "Freelance Web Developer",
    company: "Self-Employed",
    location: "Remote",
    period: "Jan 2020 – Oct 2021",
    desc: [
      "Worked on multiple projects using React, Vue, and Node.js",
      "Created UI elements, landing pages, and e-commerce portals for small-scale businesses",
      "Delivered multiple full-stack projects (React, Node.js, Firebase) for startup restaurants and businesses, owning scope, build and deployment.",
    ],
    tech: ["React", "Vue.js", "Node.js"],
  },
];
