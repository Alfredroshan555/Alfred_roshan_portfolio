import { DrawRule } from "@/components/motion/draw-rule";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { workflow, type WorkflowStep } from "@/data/workflow";
import { twoDigits } from "@/lib/two-digits";

const STAGGER = 0.12;

function Step({ step, index }: { step: WorkflowStep; index: number }) {
  const delay = index * STAGGER;
  return (
    // A hairline underneath, with the drawn rule on top of it.
    <li className="relative pt-6 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-line">
      <DrawRule delay={delay} />
      <Reveal delay={0.15 + delay} y={16}>
        <span className="font-mono text-12 text-subtle">
          {twoDigits(index + 1)}
        </span>
        <h3 className="mt-8 text-22 tracking-[-0.02em]">{step.step}</h3>
        <p className="mt-1 text-15 text-ink">{step.title}</p>
        <p className="mt-3 text-15">{step.desc}</p>
      </Reveal>
    </li>
  );
}

export function WorkflowSection() {
  return (
    <Section id="workflow">
      <Container>
        <SectionHeading
          eyebrow="How I work"
          title="Agentic workflows,"
          titleEnd="idea to production."
          className="mb-12"
        >
          AI is part of every stage of my delivery, not a side tool. Agents do
          the heavy lifting, and I stay accountable for the architecture,
          quality and outcome.
        </SectionHeading>

        <ol className="grid gap-10 md:grid-cols-2 md:gap-y-12 lg:grid-cols-4 lg:gap-y-10">
          {workflow.map((step, index) => (
            <Step key={step.step} step={step} index={index} />
          ))}
        </ol>
      </Container>
    </Section>
  );
}
