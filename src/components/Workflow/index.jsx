import React from "react";
import { FiEdit3, FiCpu, FiShield, FiSend } from "react-icons/fi";
import { workflow } from "../../data";
import Reveal from "../Reveal";
import "./style.scss";

const icons = [FiEdit3, FiCpu, FiShield, FiSend];

// Moves a soft highlight to follow the pointer inside a card.
const trackPointer = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const Workflow = () => {
  return (
    <section className="section workflow" id="workflow">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">How I work</p>
          <h2>
            Agentic workflows,{" "}
            <span className="accent">idea to production.</span>
          </h2>
          <p>
            AI is part of every stage of my delivery, not a side tool. Agents do
            the heavy lifting, and I stay accountable for the architecture,
            quality and outcome.
          </p>
        </Reveal>

        <ol className="steps">
          {workflow.map((s, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal
                as="li"
                className="step card"
                key={s.step}
                delay={i * 0.06}
                onPointerMove={trackPointer}
              >
                <div className="step-top">
                  <span className="step-icon">
                    <Icon />
                  </span>
                  <span className="step-num">0{i + 1}</span>
                </div>
                <span className="step-label">{s.step}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default Workflow;
