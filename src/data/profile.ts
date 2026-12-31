export const profile = {
  name: "Alfred Roshan",
  role: "AI-Native Full-Stack Engineer",
  email: "alfredroshan555@gmail.com",
  phone: "+91 9048131255",
  location: "Kochi, Kerala, India",
  github: "https://github.com/Alfredroshan555/",
  linkedin: "https://www.linkedin.com/in/alfred-roshan-698913195/",
  x: "https://x.com/alfredRoshan98",
  resume: "/Alfred_Roshan.pdf",
} as const;

export const highlights = [
  "6+ years shipping production enterprise grade apps",
  "10 Years of software industry knowledge building custom solutions",
  // "Agentic workflow and AI driven development with precision",
  "LLMs & agentic workflow from prototype to production",
  // "Based in Kochi, open to remote",
];

export interface Stat {
  value: number;
  suffix: string;
  label: string;
}

// Figures taken from the experience and highlights data.
export const stats: Stat[] = [
  { value: 6, suffix: "+", label: "Years shipping production apps" },
  { value: 10, suffix: "", label: "Years in the software industry" },
  { value: 4, suffix: "M", label: "Users on platforms I've built" },
];
