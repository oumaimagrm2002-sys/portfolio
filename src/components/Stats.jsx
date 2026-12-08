import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { stats } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import Reveal from "./Reveal.jsx";

function Counter({ value, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, { duration: 1.6, ease: "easeOut", onUpdate: v => setN(Math.round(v)) });
    return () => controls.stop();
  }, [inView, value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

export default function Stats() {
  const { tr } = useLang();
  return (
    <section className="stats-section">
      <div className="container stats">
        {stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.1} className="stat glass">
            <strong className="gradient-text"><Counter value={s.value} suffix={s.suffix} /></strong>
            <span>{tr(s.label)}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
