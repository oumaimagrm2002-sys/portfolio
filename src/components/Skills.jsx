import { FiMonitor, FiServer, FiCode, FiCheckSquare, FiShield, FiGrid } from "react-icons/fi";
import { motion } from "framer-motion";
import { skills } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

const icons = { front: FiMonitor, back: FiServer, code: FiCode, qa: FiCheckSquare, security: FiShield, erp: FiGrid };

const marquee = ["React.js", "Vue.js", "Angular", "React Native", "Laravel", "Node.js", "Express", "Django", "Spring Boot", "Java", "Python", "SQL", "MongoDB", "ISO 27001", "QA Testing", "RBAC"];

export default function Skills() {
  const { t, tr } = useLang();
  return (
    <section id="skills" className="section">
      <div className="container">
        <SectionTitle eyebrow={t.skills.eyebrow} title={t.skills.title} subtitle={t.skills.subtitle} />
        <div className="skills-grid">
          {skills.map((group, i) => {
            const Icon = icons[group.icon] || FiCode;
            return (
              <Reveal key={group.icon} delay={(i % 3) * 0.1} className="skill-card glass hover-lift">
                <div className="skill-head">
                  <div className="icon-box"><Icon /></div>
                  <h3>{tr(group.title)}</h3>
                </div>
                <div className="chips">
                  {tr(group.items).map((s, j) => (
                    <motion.span
                      key={s}
                      className="chip chip-lg"
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + j * 0.05 }}
                    >
                      {s}
                    </motion.span>
                  ))}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee].map((m, i) => <span key={i}>{m} <i>✦</i></span>)}
        </div>
      </div>
    </section>
  );
}
