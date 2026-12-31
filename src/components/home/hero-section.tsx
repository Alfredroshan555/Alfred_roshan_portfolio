import type { ReactNode } from "react";
import Image from "next/image";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { CountUp } from "@/components/motion/count-up";
import { FadeIn } from "@/components/motion/fade-in";
import { ImageWipe } from "@/components/motion/image-wipe";
import { MaskLine } from "@/components/motion/mask-line";
import { ParallaxFigure, ParallaxSection } from "@/components/motion/parallax";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { underlineLink } from "@/components/ui/underline-link";
import { profile, stats, type Stat } from "@/data/profile";
import portrait from "@/images/alfred-portrait.webp";

function SocialLink({ label, href, icon }: { label: string; href: string; icon: ReactNode }) {
  return (
    <ExternalLink
      href={href}
      aria-label={label}
      title={label}
      className="inline-grid size-10 place-items-center rounded-full border border-line-strong text-16 text-muted transition duration-300 hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-bg"
    >
      {icon}
    </ExternalLink>
  );
}

// The label comes first in the markup for screen readers, and second on screen.
function StatItem({ value, suffix, label }: Stat) {
  return (
    <div className="flex flex-col pt-5 pr-4 not-first:border-l not-first:border-line not-first:pl-4">
      <dt className="text-13 leading-[1.35] text-subtle">{label}</dt>
      <dd className="-order-1 mb-1.5 text-[clamp(28px,3.4vw,40px)] font-semibold tracking-[-0.04em] text-ink tabular-nums">
        <CountUp to={value} suffix={suffix} />
      </dd>
    </div>
  );
}

function HeroCopy() {
  return (
    <div>
      <FadeIn
        as="p"
        delay={0.1}
        className="inline-flex items-center gap-2.5 text-14"
      >
        <span aria-hidden="true" className="size-[7px] rounded-full bg-success" />
        Available for consultation &amp; technical audits
      </FadeIn>

      <h1 className="mt-7 text-[clamp(40px,6vw,72px)] leading-[1.02] tracking-[-0.04em]">
        <MaskLine delay={0.15}>Alfred Roshan.</MaskLine>
        <MaskLine delay={0.25}>I build web and AI</MaskLine>
        <MaskLine delay={0.35}>
          products <span className="text-subtle">that scale.</span>
        </MaskLine>
      </h1>

      <FadeIn
        as="p"
        delay={0.55}
        className="mt-7 max-w-125 text-18 leading-[1.55]"
      >
        {profile.role} shipping full-stack products with React, Node.js, LLMs
        and agentic workflows, from first commit to production.
      </FadeIn>

      <FadeIn
        delay={0.65}
        className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3"
      >
        <ButtonLink href="#contact">
          Get in touch <FiArrowRight />
        </ButtonLink>
        <ExternalLink href={profile.resume} className={underlineLink.words}>
          View résumé <FiArrowUpRight />
        </ExternalLink>
        <span className="inline-flex gap-2">
          <SocialLink label="GitHub" href={profile.github} icon={<FaGithub />} />
          <SocialLink
            label="LinkedIn"
            href={profile.linkedin}
            icon={<FaLinkedinIn />}
          />
          <SocialLink label="X" href={profile.x} icon={<FaXTwitter />} />
        </span>
      </FadeIn>

      <FadeIn
        as="dl"
        delay={0.8}
        className="mt-16 grid grid-cols-3 border-t border-line"
      >
        {stats.map((stat) => (
          <StatItem key={stat.label} {...stat} />
        ))}
      </FadeIn>
    </div>
  );
}

function HeroPortrait() {
  return (
    <ParallaxFigure
      distance={80}
      className="mx-auto w-full max-w-95 will-change-transform lg:mx-0 lg:max-w-none"
    >
      <ImageWipe className="aspect-4/5 overflow-hidden rounded-[6px] bg-surface-2">
        <Image
          src={portrait}
          alt="Portrait of Alfred Roshan"
          preload
          sizes="(min-width: 1024px) 410px, 380px"
          className="size-full object-cover object-[center_20%]"
        />
      </ImageWipe>
      <FadeIn
        as="figcaption"
        delay={1}
        className="mt-3.5 flex justify-between gap-3 text-13 text-subtle"
      >
        <span>{profile.location}</span>
        <span>Open to remote</span>
      </FadeIn>
    </ParallaxFigure>
  );
}

export function HeroSection() {
  return (
    <ParallaxSection id="intro" className="relative pt-14 pb-18 md:pt-26 md:pb-30">
      <FadeIn
        y={0}
        duration={1.6}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-1 bg-dot-grid"
      />
      {/* The portrait's top lines up with the first line of text. */}
      <Container className="grid items-start gap-14 lg:grid-cols-[1.45fr_1fr] lg:gap-20">
        <HeroCopy />
        <HeroPortrait />
      </Container>
    </ParallaxSection>
  );
}
