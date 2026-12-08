import Reveal from "./Reveal.jsx";

export default function SectionTitle({ eyebrow, title, subtitle }) {
  return (
    <Reveal className="section-title">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </Reveal>
  );
}
