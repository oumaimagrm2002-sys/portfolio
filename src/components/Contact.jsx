
import { useState } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import {
  FiMail, FiPhone, FiMapPin, FiSend,
  FiLinkedin, FiGithub
} from "react-icons/fi";
import { profile, socials } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

export default function Contact() {
  const { t, tr } = useLang();
  const c = t.contact;

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = k => e => {
    setForm(f => ({ ...f, [k]: e.target.value }));
  };

  const submit = async e => {
    e.preventDefault();

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      setSent(false);
      setError(c.emailConfigError);
      return;
    }

    setLoading(true);
    setSent(false);
    setError("");

    try {
      await emailjs.send(
        serviceId,
        templateId,
        {
          name: form.name,
          title: form.name,
          time: new Date().toLocaleString(),
          from_name: form.name,
          from_email: form.email,
          reply_to: form.email,
          message: form.message,
          to_email: profile.email
        },
        {
          publicKey
        }
      );

      setSent(true);
      setForm({ name: "", email: "", message: "" });

    } catch (err) {
      console.error("Email sending error:", err);
      setError(c.sendError);
    } finally {
      setLoading(false);
    }
  };

  const tiles = [
    {
      Icon: FiMail,
      label: c.email,
      value: profile.email,
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(c.subject)}`,
      target: "_blank"
    },
    {
      Icon: FiPhone,
      label: c.phone,
      value: profile.phone,
      href: `tel:${profile.phone}`
    },
    {
      Icon: FiMapPin,
      label: c.location,
      value: tr(profile.location)
    }
  ];

  return (
    <section id="contact" className="section">
      <div className="container">

        <SectionTitle
          eyebrow={c.eyebrow}
          title={c.title}
          subtitle={c.subtitle}
        />

        <div className="contact-grid">

          <div className="contact-tiles">
            {tiles.map(({ Icon, label, value, href, target }, i) => {
              const Tag = href ? "a" : "div";

              return (
                <Reveal key={i} delay={i * 0.1}>
                  <Tag
                    className="contact-tile glass hover-lift"
                    {...(href ? { href, target, rel: target ? "noopener noreferrer" : undefined } : {})}
                  >
                    <div className="icon-box"><Icon /></div>
                    <div className="contact-tile-text">
                      <span className="muted">{label}</span>
                      <strong>{value}</strong>
                    </div>
                  </Tag>
                </Reveal>
              );
            })}

            <Reveal delay={0.3} className="contact-socials">
              <a href={socials.linkedin} target="_blank" rel="noreferrer">
                <FiLinkedin /> LinkedIn
              </a>
              <a href={socials.github} target="_blank" rel="noreferrer">
                <FiGithub /> GitHub
              </a>
            </Reveal>
          </div>

          <Reveal x={40} y={0}>
            <form className="contact-form glass" onSubmit={submit}>

              <div className="field">
                <input
                  id="name"
                  name="name"
                  required
                  value={form.name}
                  onChange={update("name")}
                  placeholder=" "
                />
                <label htmlFor="name">{c.name}</label>
              </div>

              <div className="field">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                  placeholder=" "
                />
                <label htmlFor="email">{c.yourEmail}</label>
              </div>

              <div className="field">
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  required
                  value={form.message}
                  onChange={update("message")}
                  placeholder=" "
                />
                <label htmlFor="message">{c.message}</label>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn btn-primary btn-block"
                type="submit"
                disabled={loading}
              >
                <FiSend />
                {loading ? c.sending : c.send}
              </motion.button>

              {sent && (
                <p className="form-note" role="status">
                  {c.sent}
                </p>
              )}

              {error && (
                <p className="form-note form-note--error" role="alert">
                  {error}
                </p>
              )}

            </form>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
