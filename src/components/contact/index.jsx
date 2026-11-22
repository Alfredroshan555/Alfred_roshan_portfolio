import React, { useState } from "react";
import { FiMail, FiPhone, FiMapPin, FiCopy, FiCheck } from "react-icons/fi";
import { profile } from "../../data";
import Reveal from "../Reveal";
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
        <Reveal>
          <div className="section-head">
            <p className="eyebrow">Contact</p>
            <h2>
              Have an idea? <span className="accent">Let's ship it.</span>
            </h2>
            <p>
              Open to full-time roles, consultations and technical audits. I usually
              reply within a day.
            </p>
          </div>

          <ul className="contact-list">
            <li className="contact-item card">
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
            <li className="contact-item card">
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
            <li className="contact-item card">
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

        <Reveal delay={0.08}>
          <Form />
        </Reveal>
      </div>
    </section>
  );
};

export default Contact;
