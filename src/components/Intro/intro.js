import React, { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";
import { FaGithub, FaLinkedinIn } from "react-icons/fa";
import { profile } from "../../data";
import portrait from "../../images/alfred-portrait.webp";
import { EASE, MaskLine, CountUp } from "../Motion";
import "./style.scss";

// Figures taken from the experience and highlights data.
const stats = [
  { value: 6, suffix: "+", label: "Years shipping production apps" },
  { value: 10, suffix: "", label: "Years in the software industry" },
  { value: 4, suffix: "M", label: "Users on platforms I've led" },
];

const fade = (delay) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: EASE },
});

const Intro = () => {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  // Portrait drifts slower than the page for a little depth.
  const photoY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);

  return (
    <section className="hero" id="intro" ref={ref}>
      <motion.div
        className="hero-bg"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
      />
      <div className="container hero-grid">
        <div className="hero-copy">
          <motion.p className="availability" {...fade(0.1)}>
            <span className="dot" aria-hidden="true" />
            Available for consultation &amp; technical audits
          </motion.p>

          <h1>
            <MaskLine delay={0.15}>Alfred Roshan.</MaskLine>
            <MaskLine delay={0.25}>I build web and AI</MaskLine>
            <MaskLine delay={0.35}>
              products <span className="accent">that scale.</span>
            </MaskLine>
          </h1>

          <motion.p className="lead" {...fade(0.55)}>
            {profile.role} shipping full-stack products with React, Node.js,
            LLMs and agentic workflows, from first commit to production.
          </motion.p>

          <motion.div className="actions" {...fade(0.65)}>
            <a href="#contact" className="btn btn-primary">
              Get in touch <FiArrowRight />
            </a>
            <a
              href={profile.resume}
              className="link-arrow"
              target="_blank"
              rel="noreferrer"
            >
              View résumé <FiArrowUpRight />
            </a>
            <span className="socials">
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
              >
                <FaGithub />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
            </span>
          </motion.div>

          <motion.dl className="stats" {...fade(0.8)}>
            {stats.map((s) => (
              <div className="stat" key={s.label}>
                <dt>{s.label}</dt>
                <dd>
                  <CountUp to={s.value} suffix={s.suffix} />
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.figure className="hero-photo" style={{ y: photoY }}>
          <motion.div
            className="photo-frame"
            initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: 1.2, delay: 0.2, ease: EASE }}
          >
            <motion.img
              src={portrait}
              alt="Portrait of Alfred Roshan"
              initial={reduce ? false : { scale: 1.15 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.6, delay: 0.2, ease: EASE }}
            />
          </motion.div>
          <motion.figcaption {...fade(1)}>
            <span>{profile.location}</span>
            <span>Open to remote</span>
          </motion.figcaption>
        </motion.figure>
      </div>
    </section>
  );
};

export default Intro;
