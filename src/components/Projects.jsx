import { forwardRef, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiGithub, FiExternalLink, FiPlus, FiFolder, FiStar } from "react-icons/fi";
import { projects } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

const ALL = "*";

const gradients = [
  "linear-gradient(135deg,#6d8cff,#b06cff)",
  "linear-gradient(135deg,#00c6ff,#6d8cff)",
  "linear-gradient(135deg,#b06cff,#ff6cab)",
  "linear-gradient(135deg,#22d3a7,#00c6ff)",
];

// Subtle 3D tilt + spotlight following the cursor
const onMove = e => {
  const r = e.currentTarget.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  const s = e.currentTarget.style;
  s.setProperty("--rx", `${-y * 6}deg`);
  s.setProperty("--ry", `${x * 6}deg`);
  s.setProperty("--mx", `${(x + 0.5) * 100}%`);
  s.setProperty("--my", `${(y + 0.5) * 100}%`);
};
const onLeave = e => {
  e.currentTarget.style.setProperty("--rx", "0deg");
  e.currentTarget.style.setProperty("--ry", "0deg");
};

const ProjectCard = forwardRef(function ProjectCard({ p, i }, ref) {
  const { t, tr } = useLang();
  const title = tr(p.title);
  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="project-card glass"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="project-media" style={!p.image ? { background: gradients[i % gradients.length] } : undefined}>
        {p.image ? (
          <img src={p.image} alt={title} loading="lazy" className={p.imageFit === "contain" ? "fit-contain" : undefined} style={p.imagePosition ? { objectPosition: p.imagePosition, transformOrigin: p.imagePosition } : undefined} />
        ) : (
          <div className="project-placeholder">
            <FiFolder />
            <span>{title.split(" — ")[0].split(" ").slice(0, 2).join(" ")}</span>
          </div>
        )}
        {p.featured && <span className="featured"><FiStar /> {t.projects.featured}</span>}
      </div>
      <div className="project-body">
        <span className="project-cat mono">{t.projects.types[p.type]} · {tr(p.category)}</span>
        <h3>{title}</h3>
        <p>{tr(p.description)}</p>
        <div className="chips">
          {p.tech.map((tech, j) => <span key={j} className="chip">{tr(tech)}</span>)}
        </div>
        {p.github || p.demo ? (
          <div className="project-links">
            {p.github && <a href={p.github} target="_blank" rel="noreferrer"><FiGithub /> {t.projects.code}</a>}
            {p.demo && <a href={p.demo} target="_blank" rel="noreferrer"><FiExternalLink /> {t.projects.demo}</a>}
          </div>
        ) : (
          // Invisible placeholder with the same height, so tags line up with the other cards
          <div className="project-links project-links-empty" aria-hidden="true">
            <span><FiExternalLink /> {t.projects.demo}</span>
          </div>
        )}
      </div>
    </motion.article>
  );
});

export default function Projects() {
  const { t, tr } = useLang();
  // Filters: All / Professional / Personal (only types that have at least one project)
  const categories = useMemo(() => [ALL, ...["professional", "personal"].filter(k => projects.some(p => p.type === k))], []);
  const [filter, setFilter] = useState(ALL);
  const current = categories.includes(filter) ? filter : ALL;
  const list = current === ALL ? projects : projects.filter(p => p.type === current);

  return (
    <section id="projects" className="section">
      <div className="container">
        <SectionTitle eyebrow={t.projects.eyebrow} title={t.projects.title} subtitle={t.projects.subtitle} />

        <Reveal className="filters">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)} className={`filter ${current === c ? "active" : ""}`}>
              {current === c && <motion.span layoutId="filter-pill" className="filter-pill" />}
              <span>{c === ALL ? t.projects.all : t.projects.types[c]}</span>
            </button>
          ))}
        </Reveal>

        <motion.div layout className="projects-grid">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => <ProjectCard key={p.title.en ?? p.title} p={p} i={i} />)}
            <motion.a
              layout
              key="your-project"
              href="#contact"
              className="project-card project-cta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="cta-plus"><FiPlus /></div>
              <h3>{t.projects.ctaTitle}</h3>
              <p>{t.projects.ctaText}</p>
              <span className="btn btn-ghost btn-sm">{t.projects.ctaButton}</span>
            </motion.a>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
