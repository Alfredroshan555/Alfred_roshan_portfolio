import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { stack, type StackGroup } from "@/data/stack";
import { twoDigits } from "@/lib/two-digits";

function StackCell({ group, index }: { group: StackGroup; index: number }) {
  return (
    <div className="bg-bg p-7">
      <span className="font-mono text-12 text-ink">{twoDigits(index + 1)}</span>
      <h3 className="mt-4 mb-3 text-20">{group.title}</h3>
      <ul className="flex flex-col gap-1.5 text-15">
        {group.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function AboutSection() {
  return (
    <Section id="about">
      <Container className="grid gap-2 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <SectionHeading
          eyebrow="About"
          title="Engineer first, product minded."
          className="mb-6"
        />
        <div className="flex flex-col gap-4 text-17">
          <p>
            I&apos;m a full-stack software engineer with{" "}
            <strong className="font-semibold text-ink">10 year</strong> of
            hands-on experience building high-performing web applications,
            mostly with React and Redux on the front end.
          </p>
          <p>
            On the back end I work with Node.js (Express and NestJS), MongoDB
            and PostgreSQL, and deploy to Firebase, AWS and Azure. I care about
            clean architecture, fast pages and shipping things people actually
            use.
          </p>
        </div>
      </Container>

      <Container>
        {/* The 1px gaps show the background, which draws the dividers. */}
        <div className="mt-16 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-2 lg:grid-cols-4">
          {stack.map((group, index) => (
            <StackCell key={group.title} group={group} index={index} />
          ))}
        </div>
      </Container>
    </Section>
  );
}
