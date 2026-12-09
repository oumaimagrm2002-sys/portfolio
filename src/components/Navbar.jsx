import LogoMark from "./LogoMark.jsx";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiMenu, FiX, FiSun, FiMoon, FiBox } from "react-icons/fi";
import { profile } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";

const ids = ["about", "experience", "projects", "skills", "education"];

function LangToggle() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang-toggle" role="group" aria-label={t.toggleLang}>
      {["en", "fr"].map(l => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className={lang === l ? "active" : ""}
          aria-pressed={lang === l}
        >
          {lang === l && (
            <motion.span layoutId="lang-pill" className="lang-pill" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
          )}
          <span>{l.toUpperCase()}</span>
        </button>
      ))}
    </div>
  );
}

export default function Navbar({ theme, onToggleTheme, is3D, onToggleView }) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["home", ...ids, "contact"].forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [is3D]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <motion.header
      className={`nav ${scrolled || open ? "nav--scrolled" : ""}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="container nav-inner">
        <a href="#home" className="logo" onClick={() => setOpen(false)}>
          <LogoMark />
          <span className="logo-text">{profile.firstName}<span className="accent">.</span></span>
        </a>

        <nav className="nav-links" aria-label={t.mainNav}>
          {ids.map(id => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""}>
              {active === id && <motion.span layoutId="nav-pill" className="nav-pill" />}
              <span>{t.nav[id]}</span>
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <LangToggle />
          <button className="icon-btn" onClick={onToggleTheme} aria-label={t.toggleTheme}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
                style={{ display: "flex" }}
              >
                {theme === "dark" ? <FiSun /> : <FiMoon />}
              </motion.span>
            </AnimatePresence>
          </button>
          <button
            className="btn btn-ghost btn-sm nav-view-toggle"
            onClick={onToggleView}
            aria-label={is3D ? t.simpleVersion : t.threeDVersion}
            title={is3D ? t.simpleVersion : t.threeDVersion}
          >
            <FiBox aria-hidden="true" />
            <span>{is3D ? t.simpleVersion : t.threeDVersion}</span>
          </button>
          <a href="#contact" className="btn btn-primary btn-sm nav-cta">{t.contactMe}</a>
          <button className="icon-btn burger" onClick={() => setOpen(o => !o)} aria-label={t.menu} aria-expanded={open}>
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-menu"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {[...ids, "contact"].map((id, i) => (
              <motion.a
                key={id}
                href={`#${id}`}
                onClick={() => setOpen(false)}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.08 + i * 0.06 }}
              >
                <span className="mono accent">0{i + 1}.</span> {t.nav[id]}
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
