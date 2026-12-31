import type { StaticImageData } from "next/image";
import schedulerThumb from "@/images/scheduler.webp";
import userMgmtThumb from "@/images/portfolio/usermanagement-system.png";
import teerexThumb from "@/images/portfolio/teerex.png";
import netflixThumb from "@/images/portfolio/netflix.png";
import mingmorselThumb from "@/images/portfolio/mingmorsel.png";
import babyThumb from "@/images/portfolio/baby.png";

export interface Project {
  id: number;
  name: string;
  thumbnail: StaticImageData;
  url: string;
  description: string;
  tech: string[];
}

export const projects: Project[] = [
  {
    id: 1,
    name: "Personal Task Scheduler",
    thumbnail: schedulerThumb,
    url: "https://github.com/Alfredroshan555/Personal-Task-Scheduler",
    description:
      "A full-stack app that lets users create and manage tasks, set reminders, and track their progress.",
    tech: ["React Native", "Node.js", "MongoDB", "Express"],
  },
  {
    id: 2,
    name: "Financial Audit Management",
    thumbnail: userMgmtThumb,
    url: "https://github.com/Alfredroshan555",
    description:
      "Audit management platform with secure workflows, compliance tracking, and real-time collaboration.",
    tech: ["Vue.js", "Node.js", "CosmosDB", "Azure"],
  },
  {
    id: 3,
    name: "EV Charging App Backend",
    thumbnail: teerexThumb,
    url: "https://github.com/Alfredroshan555",
    description:
      "Backend for EV charging station management with real-time availability and payment processing.",
    tech: ["NestJS", "PostgreSQL", "TypeScript"],
  },
  {
    id: 4,
    name: "Netflix Clone",
    thumbnail: netflixThumb,
    url: "https://netflix-clone-react-tailwind.netlify.app/",
    description:
      "A feature-rich Netflix clone with movie trailers and user authentication.",
    tech: ["React", "Firebase", "Tailwind CSS"],
  },
  {
    id: 5,
    name: "MingMorsel",
    thumbnail: mingmorselThumb,
    url: "https://github.com/Alfredroshan555",
    description:
      "A food delivery app with real-time order tracking and secure payments.",
    tech: ["React Native", "Node.js", "Firebase", "Stripe"],
  },
  {
    id: 6,
    name: "BabyGuard Monitor",
    thumbnail: babyThumb,
    url: "https://github.com/Alfredroshan555",
    description:
      "An AI-powered baby monitor with sleep tracking and sound detection alerts.",
    tech: ["React Native", "Python", "MQTT", "OpenCV"],
  },
];
