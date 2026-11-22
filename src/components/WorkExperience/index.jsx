import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { experience } from "../../data";
import Reveal from "../Reveal";
import { EASE, MaskLine } from "../Motion";
import "./style.scss";

const list = {
  open: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
  closed: {},
};
const item = {
  open: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
  closed: { opacity: 0, y: 8 },
};

const WorkExperience = () => {
  const [openId, setOpenId] = useState(experience[0].id);
  const reduce = useReducedMotion();

  return (
    <section className="section experience" id="experience">
      <div className="container experience-grid">
        <div className="section-head">
          <Reveal as="p" className="eyebrow">
            Experience
          </Reveal>
          <h2>
            <MaskLine inView>Where I've worked</MaskLine>
          </h2>
          <Reveal as="p" delay={0.12}>
            Six years across product companies, agencies and freelance.
          </Reveal>
        </div>

        <ul className="xp-list">
          {experience.map((job, idx) => {
            const open = openId === job.id;
            const current = /present/i.test(job.period);
            return (
              <Reveal
                as="li"
                key={job.id}
                delay={idx * 0.06}
                y={16}
                className={`xp-item ${open ? "open" : ""}`}
              >
                <button
                  className="xp-head"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : job.id)}
                >
                  <span className="xp-index">0{idx + 1}</span>
                  <span className="xp-title">
                    <span className="role">{job.role}</span>
                    <span className="company">
                      {job.company} · {job.location}
                      {current && <span className="now">Current role</span>}
                    </span>
                  </span>
                  <span className="xp-meta">
                    <span className="period">{job.period}</span>
                    <span className="toggle" aria-hidden="true">
                      <FiPlus />
                    </span>
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      className="xp-body"
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                    >
                      <motion.div
                        className="xp-body-inner"
                        variants={list}
                        initial={reduce ? false : "closed"}
                        animate="open"
                        exit="closed"
                      >
                        <motion.span className="period-mobile" variants={item}>
                          {job.period}
                        </motion.span>
                        <ul>
                          {job.desc.map((d) => (
                            <motion.li key={d} variants={item}>
                              {d}
                            </motion.li>
                          ))}
                        </ul>
                        <motion.div className="tags" variants={item}>
                          {job.tech.map((t) => (
                            <span className="tag" key={t}>
                              {t}
                            </span>
                          ))}
                        </motion.div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default WorkExperience;
