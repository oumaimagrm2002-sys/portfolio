import { useState } from "react";
import { FiBookOpen, FiAward, FiExternalLink } from "react-icons/fi";
import { education, certificates } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

// School logo (from e.logo), or the book icon if there is no logo / it fails to load
function SchoolLogo({ src, alt }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <div className="icon-box"><FiBookOpen /></div>;
  return (
    <div className="icon-box school-logo">
      <img src={src} alt={alt} onError={() => setFailed(true)} />
    </div>
  );
}

export default function Education() {
  const { t, tr } = useLang();
  return (
    <section id="education" className="section">
      <div className="container">
        <SectionTitle eyebrow={t.education.eyebrow} title={t.education.title} />
        <div className="edu-grid">
          <div className="edu-list">
            {education.map((e, i) => (
              <Reveal key={i} delay={i * 0.1} className="edu-card glass hover-lift">
                <SchoolLogo src={e.logo} alt={tr(e.school)} />
                <div>
                  <span className="tl-date mono">{tr(e.period)}</span>
                  <h3>{tr(e.degree)}</h3>
                  <p className="accent">{tr(e.school)}</p>
                  {tr(e.description) && <p className="muted">{tr(e.description)}</p>}
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="cert-box glass" x={40} y={0}>
            <h3><FiAward /> {t.education.certificates}</h3>
            <ul className="cert-list">
              {certificates.map((c, i) => (
                <li key={i}>
                  <div>
                    <strong>{tr(c.name)}</strong>
                    <span>{tr(c.issuer)}</span>
                  </div>
                  {c.link && <a href={c.link} target="_blank" rel="noreferrer" aria-label={t.education.view}><FiExternalLink /></a>}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
