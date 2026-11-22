import React from "react";
import { motion } from "framer-motion";
import { FiCheck, FiArrowRight, FiMapPin, FiDownload } from "react-icons/fi";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { highlights, profile } from "../../data";
import portrait from "../../images/alfred-portrait.webp";
import "./style.scss";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
});

const Intro = () => {
  return (
    <section className="hero" id="intro">
      <div className="hero-bg" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.div {...fadeUp(0)}>
            <span className="status-badge">
              <span className="dot" />
              Available for consultation &amp; technical audits
            </span>
          </motion.div>

          <motion.h1 {...fadeUp(0.08)}>
            Alfred Roshan
            <br />
            I build web and AI products
            <br />
            <span className="accent">that SCALE.</span>
          </motion.h1>

          <motion.p className="lead" {...fadeUp(0.14)}>
            {profile.role} shipping full-stack products with React, Node.js,
            LLMs and agentic workflows, from first commit to production.
          </motion.p>

          <motion.div className="actions" {...fadeUp(0.2)}>
            <a href="#contact" className="btn btn-primary">
              Get in touch <FiArrowRight />
            </a>
            <a
              href={profile.resume}
              className="btn btn-ghost"
              target="_blank"
              rel="noreferrer"
            >
              <FiDownload /> Résumé
            </a>
            <span className="socials">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <FaGithub />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
            </span>
          </motion.div>

          <motion.ul className="highlights" {...fadeUp(0.28)}>
            {highlights.map((h) => (
              <li key={h}>
                <FiCheck /> {h}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.figure
          className="hero-photo"
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={portrait} alt="Portrait of Alfred Roshan" />
          <figcaption className="photo-chip">
            <FiMapPin /> {profile.location.split(",")[0]}, India · Remote OK
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
};

export default Intro;
