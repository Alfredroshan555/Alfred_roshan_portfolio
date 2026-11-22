import React from "react";
import { workflow } from "../../data";
import Reveal from "../Reveal";
import { MaskLine, DrawRule } from "../Motion";
import "./style.scss";

const Workflow = () => {
  return (
    <section className="section workflow" id="workflow">
      <div className="container">
        <div className="section-head">
          <Reveal as="p" className="eyebrow">
            How I work
          </Reveal>
          <h2>
            <MaskLine inView>Agentic workflows,</MaskLine>
            <MaskLine inView delay={0.08}>
              <span className="accent">idea to production.</span>
            </MaskLine>
          </h2>
          <Reveal as="p" delay={0.15}>
            AI is part of every stage of my delivery, not a side tool. Agents do
            the heavy lifting, and I stay accountable for the architecture,
            quality and outcome.
          </Reveal>
        </div>

        <ol className="steps">
          {workflow.map((s, i) => (
            <li className="step" key={s.step}>
              <DrawRule className="step-rule" delay={i * 0.12} />
              <Reveal delay={0.15 + i * 0.12} y={16}>
                <span className="step-num">0{i + 1}</span>
                <h3>{s.step}</h3>
                <p className="step-title">{s.title}</p>
                <p>{s.desc}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default Workflow;
