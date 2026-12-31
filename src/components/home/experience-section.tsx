import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { experience } from "@/data/experience";
import { ExperienceList } from "./experience-list";

export function ExperienceSection() {
  return (
    <Section id="experience">
      <Container className="grid lg:grid-cols-[1fr_1.7fr] lg:items-start lg:gap-18">
        <SectionHeading
          eyebrow="Experience"
          title="Where I've worked"
          className="mb-12 lg:sticky lg:top-28"
        >
          Six years across product companies, agencies and freelance.
        </SectionHeading>
        <ExperienceList jobs={experience} />
      </Container>
    </Section>
  );
}
