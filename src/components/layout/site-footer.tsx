import type { ReactNode } from "react";
import Link from "next/link";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiArrowUp, FiFileText } from "react-icons/fi";
import { Container } from "@/components/ui/container";
import { ExternalLink } from "@/components/ui/external-link";
import { underlineLink } from "@/components/ui/underline-link";
import { profile } from "@/data/profile";

interface FooterLink {
  label: string;
  href: string;
  icon: ReactNode;
}

const links: FooterLink[] = [
  { label: "GitHub", href: profile.github, icon: <FaGithub /> },
  { label: "LinkedIn", href: profile.linkedin, icon: <FaLinkedinIn /> },
  { label: "X", href: profile.x, icon: <FaXTwitter /> },
  { label: "Résumé", href: profile.resume, icon: <FiFileText /> },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line pt-12 pb-8">
      <Container className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <Link href="/" className="text-16 font-medium text-ink">
            alfredroshan
          </Link>
          <p className="mt-1 text-14">{profile.role}</p>
        </div>

        <div className="flex gap-2">
          {links.map(({ label, href, icon }) => (
            <ExternalLink
              key={label}
              href={href}
              aria-label={label}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-muted shadow-sm transition-colors duration-150 hover:border-line-strong hover:text-ink"
            >
              {icon}
            </ExternalLink>
          ))}
        </div>
      </Container>

      <Container className="mt-8 flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-line pt-6 text-13 text-subtle">
        <span>
          © {new Date().getFullYear()} {profile.name} · {profile.location}
        </span>
        <a href="#top" className={underlineLink.full}>
          Back to top <FiArrowUp />
        </a>
      </Container>
    </footer>
  );
}
