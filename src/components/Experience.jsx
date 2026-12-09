import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import { FiBriefcase, FiMapPin, FiCalendar } from "react-icons/fi";
import { experiences } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

// Number of whole months between two dates (at least 1)
function monthsBetween(start, end) {
  let m = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
  if (end.getDate() < start.getDate()) m -= 1;
  return Math.max(1, m);
}

function formatDuration(months, lang) {
  const y = Math.floor(months / 12);
  const m = months % 12;
  const parts = [];
  if (lang === "fr") {
    if (y) parts.push(`${y} an${y > 1 ? "s" : ""}`);
    if (m) parts.push(`${m} mois`);
    return parts.join(" ");
  }
  if (y) parts.push(`${y} yr${y > 1 ? "s" : ""}`);
  if (m) parts.push(`${m} month${m > 1 ? "s" : ""}`);
  return parts.join(" ");
}

// Builds the date line: "Mar 2026 – Present · 8 months", or just "3 months"
export function periodLabel(exp, lang, tr) {
  if (exp.start) {
    const start = new Date(exp.start);
    const end = exp.end ? new Date(exp.end) : new Date();
    const locale = lang === "fr" ? "fr-FR" : "en-US";
    const fmt = d => d.toLocaleDateString(locale, { month: "short", year: "numeric" });
    const endText = exp.end ? fmt(end) : lang === "fr" ? "Aujourd'hui" : "Present";
    return `${fmt(start)} – ${endText} · ${formatDuration(monthsBetween(start, end), lang)}`;
  }
  if (exp.months) return formatDuration(exp.months, lang);
  return tr(exp.period);
}

export default function Experience() {
  const { t, tr, lang } = useLang();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });

  return (
    <section id="experience" className="section">
      <div className="container">
        <SectionTitle eyebrow={t.experience.eyebrow} title={t.experience.title} subtitle={t.experience.subtitle} />
        <div className="timeline" ref={ref}>
          <div className="timeline-track">
            <motion.div className="timeline-fill" style={{ scaleY: scrollYProgress }} />
          </div>
          {experiences.map((exp, i) => (
            <div key={exp.company + i} className={`timeline-item ${i % 2 ? "right" : "left"}`}>
              <div className="timeline-dot"><FiBriefcase /></div>
              <Reveal x={i % 2 ? 50 : -50} y={0} className="timeline-card glass">
                <div className="tl-head">
                  <span className="tag">{tr(exp.type)}</span>
                  {periodLabel(exp, lang, tr) && <span className="tl-date"><FiCalendar /> {periodLabel(exp, lang, tr)}</span>}
                </div>
                <h3>{tr(exp.role)}</h3>
                <p className="tl-company">
                  <span className="accent">{exp.company}</span>
                  <span className="tl-loc"><FiMapPin /> {tr(exp.location)}</span>
                </p>
                <ul className="tl-points">
                  {tr(exp.points).map((p, j) => <li key={j}>{p}</li>)}
                </ul>
                <div className="chips">
                  {exp.tech.map((tech, j) => <span key={j} className="chip">{tr(tech)}</span>)}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
