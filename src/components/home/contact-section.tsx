import type { ReactNode } from "react";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { profile } from "@/data/profile";
import { ContactForm } from "./contact-form";
import { CopyButton } from "./copy-button";

interface ContactItemProps {
  icon: ReactNode;
  label: string;
  /** Makes the value a link, such as mailto: or tel:. */
  href?: string;
  value: string;
  /** Sits at the end of the row. */
  action?: ReactNode;
}

function ContactItem({ icon, label, href, value, action }: ContactItemProps) {
  return (
    <li className="flex items-center gap-3.5 border-b border-line py-4 text-15">
      <span className="inline-grid size-9.5 shrink-0 place-items-center rounded-full border border-line-strong text-ink">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col text-ink wrap-anywhere">
        <span className="text-12 text-subtle">{label}</span>
        {href ? (
          <a
            href={href}
            className="self-start bg-[linear-gradient(currentColor,currentColor)] bg-size-[0_1px] bg-position-[0_100%] bg-no-repeat transition-[background-size] duration-450 ease-out-expo hover:bg-size-[100%_1px]"
          >
            {value}
          </a>
        ) : (
          <span>{value}</span>
        )}
      </span>
      {action}
    </li>
  );
}

export function ContactSection() {
  return (
    <Section id="contact">
      <Container className="grid gap-12 md:grid-cols-[1fr_1.2fr] md:items-start md:gap-10 lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Contact"
            title="Have an idea?"
            titleEnd="Let's ship it."
            className="mb-12"
          >
            Open to full-time roles, consultations and technical audits. I
            usually reply within a day.
          </SectionHeading>

          <Reveal delay={0.18}>
            <ul className="flex flex-col border-t border-line">
              <ContactItem
                icon={<FiMail />}
                label="Email"
                href={`mailto:${profile.email}`}
                value={profile.email}
                action={
                  <CopyButton text={profile.email} label="Copy email address" />
                }
              />
              <ContactItem
                icon={<FiPhone />}
                label="Phone"
                href={`tel:${profile.phone.replace(/\s/g, "")}`}
                value={profile.phone}
              />
              <ContactItem
                icon={<FiMapPin />}
                label="Location"
                value={profile.location}
              />
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <ContactForm />
        </Reveal>
      </Container>
    </Section>
  );
}
