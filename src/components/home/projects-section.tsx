import { FiArrowUpRight } from "react-icons/fi";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { ShimmerImage } from "@/components/ui/shimmer-image";
import { Tag } from "@/components/ui/tag";
import { profile } from "@/data/profile";
import { projects, type Project } from "@/data/projects";
import { twoDigits } from "@/lib/two-digits";

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <ExternalLink
      href={project.url}
      className="group flex flex-col overflow-hidden rounded-md border border-line bg-surface transition-colors duration-150 hover:border-line-strong"
    >
      <ShimmerImage
        src={project.thumbnail}
        alt={project.name}
        sizes="(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"
      />
      <div className="flex flex-1 flex-col gap-2.5 px-5 pt-5 pb-6">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-12 text-ink">
            {twoDigits(index + 1)}
          </span>
          <h3 className="flex-1 text-18">{project.name}</h3>
          <FiArrowUpRight className="self-center text-muted transition duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
        </div>
        <p className="text-15">{project.description}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1.5">
          {project.tech.map((name) => (
            <Tag key={name}>{name}</Tag>
          ))}
        </div>
      </div>
    </ExternalLink>
  );
}

export function ProjectsSection() {
  return (
    <Section id="projects">
      <Container>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
          <SectionHeading eyebrow="Projects" title="Selected work" />
          <ButtonLink
            href={profile.github}
            target="_blank"
            rel="noreferrer"
            variant="ghost"
            size="sm"
          >
            More on GitHub <FiArrowUpRight />
          </ButtonLink>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
