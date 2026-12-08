import { FiCheckCircle, FiCode, FiShield, FiLayers } from "react-icons/fi";
import { profile } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import SectionTitle from "./SectionTitle.jsx";
import Reveal from "./Reveal.jsx";

const focusIcons = [FiLayers, FiCheckCircle, FiShield, FiCode];

export default function About() {
  const { t, tr } = useLang();
  return (
    <section id="about" className="section">
      <div className="container">
        <SectionTitle eyebrow={t.about.eyebrow} title={t.about.title} />
        <div className="about-grid">
          <Reveal className="about-text" x={-40} y={0}>
            {tr(profile.about).map((p, i) => <p key={i}>{p}</p>)}
            <ul className="traits">
              {tr(profile.traits).map(trait => <li key={trait}>{trait}</li>)}
            </ul>
          </Reveal>
          <div className="focus-grid">
            {t.about.focus.map(({ title, text }, i) => {
              const Icon = focusIcons[i];
              return (
                <Reveal key={i} delay={i * 0.1} className="focus-card glass hover-lift">
                  <div className="icon-box"><Icon /></div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
