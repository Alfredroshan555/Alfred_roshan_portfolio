import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { FiMail, FiPhone, FiFileText, FiArrowUpRight } from "react-icons/fi";
import { profile, experience } from "../../data";
import portrait from "../../images/alfred-portrait.webp";
import "./style.scss";

const links = [
  { label: "Email me", href: `mailto:${profile.email}`, icon: FiMail },
  { label: "LinkedIn", href: profile.linkedin, icon: FaLinkedinIn, external: true },
  { label: "GitHub", href: profile.github, icon: FaGithub, external: true },
  { label: "Résumé", href: profile.resume, icon: FiFileText, external: true },
  {
    label: "Call",
    href: `tel:${profile.phone.replace(/\s/g, "")}`,
    icon: FiPhone,
  },
];

const fadeUp = (i) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, delay: 0.05 * i, ease: "easeOut" },
});

const LinkPage = () => {
  // Follow the system theme unless one was saved earlier.
  useEffect(() => {
    const root = document.documentElement;
    if (!root.getAttribute("data-theme")) {
      const light = window.matchMedia?.("(prefers-color-scheme: light)").matches;
      root.setAttribute("data-theme", light ? "light" : "dark");
    }
  }, []);

  return (
    <main className="linkpage">
      <motion.header className="lp-head" {...fadeUp(0)}>
        <img className="lp-avatar" src={portrait} alt="Portrait of Alfred Roshan" />
        <h1>{profile.name}</h1>
        <p className="lp-role">{profile.role}</p>
        <p className="lp-bio">
          I build web and AI products with React, Node.js, LLMs and agentic
          workflows. Based in {profile.location.split(",")[0]}, open to remote.
        </p>
      </motion.header>

      <nav className="lp-links" aria-label="Links">
        {links.map(({ label, href, icon: Icon, external }, i) => (
          <motion.a
            key={label}
            className="lp-link"
            href={href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            {...fadeUp(i + 1)}
          >
            <Icon className="lp-icon" />
            <span>{label}</span>
            <FiArrowUpRight className="lp-arrow" />
          </motion.a>
        ))}
      </nav>

      <motion.section className="lp-xp" {...fadeUp(links.length + 1)}>
        <h2>Experience</h2>
        <ul>
          {experience.map((x) => (
            <li key={x.id}>
              <span className="lp-xp-role">
                {x.role}
                <span className="lp-xp-company"> · {x.company}</span>
              </span>
              <span className="lp-xp-period">{x.period}</span>
            </li>
          ))}
        </ul>
      </motion.section>

      <footer className="lp-foot">
        © {new Date().getFullYear()} {profile.name}
      </footer>
    </main>
  );
};

export default LinkPage;
