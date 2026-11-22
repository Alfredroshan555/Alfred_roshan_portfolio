import React, { useState } from "react";
import { FiMail, FiPhone, FiMapPin, FiCopy, FiCheck } from "react-icons/fi";
import { profile } from "../../data";
import Reveal from "../Reveal";
import { MaskLine } from "../Motion";
import Form from "./form";
import "./style.scss";

const Contact = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {}
  };

  return (
    <section className="section contact" id="contact">
      <div className="container contact-grid">
        <div>
          <div className="section-head">
            <Reveal as="p" className="eyebrow">
              Contact
            </Reveal>
            <h2>
              <MaskLine inView>Have an idea?</MaskLine>
              <MaskLine inView delay={0.08}>
                <span className="accent">Let's ship it.</span>
              </MaskLine>
            </h2>
            <Reveal as="p" delay={0.12}>
              Open to full-time roles, consultations and technical audits. I
              usually reply within a day.
            </Reveal>
          </div>

          <Reveal delay={0.18}>
            <ul className="contact-list">
              <li className="contact-item">
                <span className="ci-icon">
                  <FiMail />
                </span>
                <span className="ci-body">
                  <span className="ci-label">Email</span>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </span>
                <button
                  type="button"
                  className="ci-copy"
                  onClick={copyEmail}
                  aria-label="Copy email address"
                >
                  {copied ? <FiCheck /> : <FiCopy />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </li>
              <li className="contact-item">
                <span className="ci-icon">
                  <FiPhone />
                </span>
                <span className="ci-body">
                  <span className="ci-label">Phone</span>
                  <a href={`tel:${profile.phone.replace(/\s/g, "")}`}>
                    {profile.phone}
                  </a>
                </span>
              </li>
              <li className="contact-item">
                <span className="ci-icon">
                  <FiMapPin />
                </span>
                <span className="ci-body">
                  <span className="ci-label">Location</span>
                  <span>{profile.location}</span>
                </span>
              </li>
            </ul>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <Form />
        </Reveal>
      </div>
    </section>
  );
};

export default Contact;
