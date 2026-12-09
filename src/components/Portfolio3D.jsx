import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiAward, FiBookOpen, FiBriefcase, FiChevronLeft, FiChevronRight, FiCode,
  FiDownload, FiExternalLink, FiEye, FiFolder, FiGithub, FiHelpCircle, FiHome,
  FiLayout, FiLinkedin, FiMail, FiMapPin, FiMoon, FiPhone, FiSun, FiUser, FiX,
} from "react-icons/fi";
import {
  certificates, education, experiences, profile, projects, skills, socials, stats,
} from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import { periodLabel } from "./Experience.jsx";
import "./Portfolio3D.css";

const DeskScene = lazy(() => import("./scene3d/DeskScene.jsx"));

const SECTIONS = [
  { id: "about", icon: FiUser, label: { fr: "À propos", en: "About" } },
  { id: "experience", icon: FiBriefcase, label: { fr: "Expérience", en: "Experience" } },
  { id: "skills", icon: FiCode, label: { fr: "Compétences", en: "Skills" } },
  { id: "projects", icon: FiFolder, label: { fr: "Projets", en: "Projects" } },
  { id: "education", icon: FiBookOpen, label: { fr: "Formation", en: "Education" } },
  { id: "certifications", icon: FiAward, label: { fr: "Certifications", en: "Certifications" } },
  { id: "contact", icon: FiMail, label: { fr: "Contact", en: "Contact" } },
];

const fullName = `${profile.firstName} ${profile.lastName}`;

const TEXT = {
  fr: {
    explore: "Explorer mon CV",
    hint: "Cliquez sur un objet du bureau pour découvrir mon CV",
    home: "Vue d'ensemble",
    close: "Fermer",
    prev: "Section précédente",
    next: "Section suivante",
    cv: "Voir le CV",
    simple: "Version simple",
    simpleHint: "Voir le portfolio classique, sans 3D",
    cvTitle: `CV — ${fullName}`,
    download: "Télécharger le CV",
    skip: "Passer l'intro",
    loading: "Chargement de la scène 3D…",
    helpTitle: "Comment naviguer",
    help: [
      "Cliquez sur un objet du bureau ou sur son nom : la caméra s'en approche et la section s'ouvre.",
      "Le menu en bas mène directement à chaque section.",
      "Les flèches ‹ › du panneau (ou ← → du clavier) passent à la section voisine.",
      "✕ ou Échap revient à la vue d'ensemble.",
    ],
    aboutTitle: "Qui suis-je ?",
    expTitle: "Expérience professionnelle",
    skillsTitle: "Compétences",
    projectsTitle: "Projets",
    eduTitle: "Formation",
    certTitle: "Certifications",
    contactTitle: "Travaillons ensemble",
    phone: "Téléphone",
    location: "Localisation",
  },
  en: {
    explore: "Explore my resume",
    hint: "Click an object on the desk to discover my resume",
    home: "Overview",
    close: "Close",
    prev: "Previous section",
    next: "Next section",
    cv: "View resume",
    simple: "Simple version",
    simpleHint: "See the classic portfolio, without 3D",
    cvTitle: `Resume — ${fullName}`,
    download: "Download resume",
    skip: "Skip intro",
    loading: "Loading the 3D scene…",
    helpTitle: "How to navigate",
    help: [
      "Click an object on the desk or its name: the camera moves to it and the section opens.",
      "The menu at the bottom leads straight to each section.",
      "The ‹ › arrows of the panel (or ← → on the keyboard) go to the next section.",
      "✕ or Esc goes back to the overview.",
    ],
    aboutTitle: "Who am I?",
    expTitle: "Work experience",
    skillsTitle: "Skills",
    projectsTitle: "Projects",
    eduTitle: "Education",
    certTitle: "Certifications",
    contactTitle: "Let's work together",
    phone: "Phone",
    location: "Location",
  },
};

/* ---------- WebGL support + live palette read from the CSS variables ---------- */
function canRender3D() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const v = name => css.getPropertyValue(name).trim();
  const dark = document.documentElement.dataset.theme === "dark";
  return {
    primary: v("--s3d-primary") || "#5b6cf9",
    mid: v("--s3d-mid") || "#9b5cf6",
    accent: v("--s3d-accent") || "#14b8a6",
    dark,
    font: `"Plus Jakarta Sans", system-ui, sans-serif`,
  };
}

function useSceneColors() {
  const [colors, setColors] = useState(null);
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    if (!canRender3D()) {
      setEnabled(false);
      return;
    }
    setColors(readColors());
    const obs = new MutationObserver(() => setColors(readColors()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);
  return { colors, enabled };
}

/* ---------- Panel content ---------- */
// Staggered entrance: the panel body orchestrates, every block uses `item`
const listVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
};
const item = {
  hidden: { opacity: 0, y: 22, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};
const itemX = {
  hidden: { opacity: 0, x: 26 },
  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

function PanelHeader({ eyebrow, title }) {
  return (
    <motion.header variants={item} className="s3d-panel-head">
      <p className="s3d-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
    </motion.header>
  );
}

function ContactRow({ icon: Icon, label, value, href }) {
  const body = (
    <>
      <span className="s3d-contact-icon"><Icon /></span>
      <span className="s3d-contact-text">
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
    </>
  );
  return href ? (
    <motion.a variants={itemX} whileHover={{ x: 4 }} className="s3d-contact-row" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
      {body}
    </motion.a>
  ) : (
    <motion.div variants={itemX} className="s3d-contact-row">{body}</motion.div>
  );
}

function PanelContent({ tab, x, onOpenCv }) {
  const { t, tr, lang } = useLang();
  const label = SECTIONS.find(s => s.id === tab).label[lang];

  switch (tab) {
    case "about":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.aboutTitle} />
          <motion.p variants={item} className="s3d-lead">{tr(profile.shortBio)}</motion.p>
          <ul className="s3d-points">
            {tr(profile.about).map(p => <motion.li variants={itemX} key={p}>{p}</motion.li>)}
          </ul>
          <div className="s3d-stats">
            {stats.map(s => (
              <motion.div variants={item} whileHover={{ y: -4 }} key={s.label.en} className="s3d-box s3d-stat">
                <div className="s3d-gradient-text">{s.value}{s.suffix}</div>
                <span>{tr(s.label)}</span>
              </motion.div>
            ))}
          </div>
        </>
      );

    case "experience":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.expTitle} />
          <ol className="s3d-timeline">
            {experiences.map((e, i) => (
              <motion.li variants={itemX} key={e.company + i} className="s3d-timeline-item">
                <motion.span
                  className="s3d-timeline-dot"
                  variants={{ hidden: { scale: 0 }, show: { scale: 1, transition: { type: "spring", stiffness: 400, damping: 18, delay: 0.15 } } }}
                />
                <div className="s3d-timeline-card">
                <div className="s3d-row-between">
                  <h3>{tr(e.role)}</h3>
                  <span className="s3d-period">{periodLabel(e, lang, tr)}</span>
                </div>
                <p className="s3d-sub">{e.company} · {tr(e.location)}</p>
                <ul className="s3d-bullets">
                  {tr(e.points).map(p => <li key={p}>{p}</li>)}
                </ul>
                <div className="s3d-tags">
                  {e.tech.map(tag => <span key={tr(tag)} className="s3d-tag">{tr(tag)}</span>)}
                </div>
                </div>
              </motion.li>
            ))}
          </ol>
        </>
      );

    case "skills":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.skillsTitle} />
          <div className="s3d-stack">
            {skills.map(cat => (
              <motion.div variants={item} key={tr(cat.title)} className="s3d-box s3d-hover">
                <h3>{tr(cat.title)}</h3>
                <div className="s3d-tags">
                  {tr(cat.items).map(s => <span key={s} className="s3d-tag">{s}</span>)}
                </div>
              </motion.div>
            ))}
          </div>
        </>
      );

    case "projects":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.projectsTitle} />
          <div className="s3d-stack">
            {projects.map(p => (
              <motion.article variants={item} key={tr(p.title)} className="s3d-box s3d-project s3d-hover">
                {p.image && (
                  <img
                    src={p.image}
                    alt={tr(p.title)}
                    style={{ objectPosition: p.imagePosition || "top center" }}
                  />
                )}
                <div className="s3d-project-body">
                  <h3>{tr(p.title)}</h3>
                  <p>{tr(p.description)}</p>
                  <div className="s3d-tags">
                    {p.tech.slice(0, 5).map(tag => <span key={tr(tag)} className="s3d-tag">{tr(tag)}</span>)}
                  </div>
                  {(p.demo || p.github) && (
                    <div className="s3d-links">
                      {p.demo && (
                        <a href={p.demo} target="_blank" rel="noopener noreferrer"><FiExternalLink /> {t.projects.demo}</a>
                      )}
                      {p.github && (
                        <a href={p.github} target="_blank" rel="noopener noreferrer"><FiGithub /> {t.projects.code}</a>
                      )}
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </>
      );

    case "education":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.eduTitle} />
          <div className="s3d-stack">
            {education.map(e => (
              <motion.div variants={item} key={tr(e.degree)} className="s3d-box s3d-edu s3d-hover">
                <span className="s3d-contact-icon">
                  {e.logo ? <img src={e.logo} alt="" /> : <FiBookOpen />}
                </span>
                <div>
                  <h3>{tr(e.degree)}</h3>
                  <p className="s3d-sub">{tr(e.school)}</p>
                  <p className="s3d-period">{e.period}</p>
                  {e.description && <p className="s3d-desc">{tr(e.description)}</p>}
                </div>
              </motion.div>
            ))}
          </div>
        </>
      );

    case "certifications":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.certTitle} />
          <div className="s3d-stack">
            {certificates.map(c => {
              const body = (
                <>
                  <FiAward className="s3d-cert-icon" />
                  <span className="s3d-cert-name">
                    {c.name}
                    <small>{c.issuer}</small>
                  </span>
                  {c.link && <span className="s3d-cert-see"><FiEye /> {t.education.view}</span>}
                </>
              );
              return c.link ? (
                <motion.a variants={itemX} key={c.name} className="s3d-box s3d-cert s3d-hover" href={c.link} target="_blank" rel="noopener noreferrer">{body}</motion.a>
              ) : (
                <motion.div variants={itemX} key={c.name} className="s3d-box s3d-cert s3d-hover">{body}</motion.div>
              );
            })}
          </div>
        </>
      );

    case "contact":
      return (
        <>
          <PanelHeader eyebrow={label} title={x.contactTitle} />
          <div className="s3d-stack s3d-stack--tight">
            <ContactRow icon={FiMail} label="Email" value={profile.email} href={`mailto:${profile.email}`} />
            <ContactRow icon={FiPhone} label={x.phone} value={profile.phone} href={`tel:${profile.phone.replace(/\s/g, "")}`} />
            <ContactRow icon={FiLinkedin} label="LinkedIn" value={fullName} href={socials.linkedin} />
            <ContactRow icon={FiGithub} label="GitHub" value={socials.github.split("/").pop()} href={socials.github} />
            <ContactRow icon={FiMapPin} label={x.location} value={tr(profile.location)} />
          </div>
          <motion.div variants={item} className="s3d-actions">
            <button type="button" className="s3d-btn-primary" onClick={onOpenCv}><FiEye /> {x.cv}</button>
            <a className="s3d-btn-outline" href={tr(profile.cv)} download><FiDownload /> {x.download}</a>
          </motion.div>
        </>
      );

    default:
      return null;
  }
}

function NavItem({ label, active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-current={active ? "true" : undefined}
      className={`s3d-nav-item ${active ? "is-active" : ""}`}
    >
      {children}
      <span className={active ? "s3d-show-lg" : "s3d-show-xl"}>{label}</span>
    </button>
  );
}

/* ==========================================================================
   3D portfolio (full-screen)
   ========================================================================== */
export default function Portfolio3D({ theme, onToggleTheme, onExit }) {
  const { lang, setLang, tr } = useLang();
  const x = TEXT[lang] ?? TEXT.fr;
  const { colors, enabled } = useSceneColors();

  const [active, setActive] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [layout, setLayout] = useState("side");
  const [skipIntro, setSkipIntro] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const [cvOpen, setCvOpen] = useState(false);
  // null = checking, true = the PDF exists, false = missing (the server would return the site's HTML)
  const [cvFound, setCvFound] = useState(null);
  const cvUrl = tr(profile.cv);

  useEffect(() => {
    if (!cvOpen) return;
    let alive = true;
    setCvFound(null);
    fetch(cvUrl, { method: "HEAD" })
      .then(r => alive && setCvFound(r.ok && (r.headers.get("content-type") || "").includes("pdf")))
      .catch(() => alive && setCvFound(false));
    return () => {
      alive = false;
    };
  }, [cvOpen, cvUrl]);

  // Fall back to the simple version if WebGL isn't available
  useEffect(() => {
    if (!enabled) onExit();
  }, [enabled, onExit]);

  useEffect(() => {
    const id = setTimeout(() => setIntroDone(true), 6500);
    return () => clearTimeout(id);
  }, []);

  const select = useCallback(id => {
    setActive(id);
    setHelpOpen(false);
    if (id) setInteracted(true);
  }, []);

  const step = useCallback(
    dir => {
      const i = SECTIONS.findIndex(s => s.id === active);
      select(SECTIONS[(i + dir + SECTIONS.length) % SECTIONS.length].id);
    },
    [active, select]
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onResize = () => setLayout(window.innerWidth < 900 ? "bottom" : "side");
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const onKey = e => {
      if (e.key === "Escape") {
        if (cvOpen) setCvOpen(false);
        else select(null);
      }
      if (active && e.key === "ArrowRight") step(1);
      if (active && e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, cvOpen, select, step]);

  const text = useMemo(() => {
    const labels = Object.fromEntries(SECTIONS.map(s => [s.id, s.label[lang]]));
    const skillNames = Array.from(new Set(skills.flatMap(c => tr(c.items)))).slice(0, 8);
    return {
      name: fullName,
      role: tr(profile.title),
      photo: profile.photo,
      explore: x.explore,
      labels,
      skills: skillNames,
      projects: projects.map(p => ({
        title: tr(p.title),
        image: p.image,
        tech: p.tech.slice(0, 3).map(tr).join(" · "),
      })),
    };
  }, [lang, tr, x.explore]);

  const current = SECTIONS.find(s => s.id === active);

  return (
    <div className="s3d-root">
      <div aria-hidden className="s3d-backdrop" />
      <div aria-hidden className="s3d-beams" />
      <div aria-hidden className="s3d-aurora s3d-aurora--1" />
      <div aria-hidden className="s3d-aurora s3d-aurora--2" />
      <div aria-hidden className="s3d-aurora s3d-aurora--3" />
      <div aria-hidden className="s3d-stars" />
      <div aria-hidden className="s3d-stars s3d-stars--far" />
      <div aria-hidden className="s3d-halo" />
      <div aria-hidden className="s3d-floor" />
      <div aria-hidden className="s3d-vignette" />

      <div className="s3d-canvas">
        {colors && (
          <Suspense fallback={<p className="s3d-loading">{x.loading}</p>}>
            <DeskScene
              colors={colors}
              text={text}
              active={active}
              onSelect={select}
              layout={layout}
              skipIntro={skipIntro}
            />
          </Suspense>
        )}
      </div>

      {/* ---------- Header ---------- */}
      <header className="s3d-header">
        <button type="button" className="s3d-glass s3d-brand" onClick={() => select(null)}>
          <span className="s3d-brand-mark">
            <span>{profile.initials[0]}</span>{profile.initials.slice(1)}
          </span>
          <span className="s3d-brand-text">
            <strong>{fullName}</strong>
            <span>{tr(profile.title)}</span>
          </span>
        </button>

        <div className="s3d-glass s3d-toolbar">
          <div className="s3d-lang" role="group" aria-label="Language">
            {["fr", "en"].map(l => (
              <button key={l} type="button" className={lang === l ? "is-active" : ""} onClick={() => setLang(l)} aria-pressed={lang === l}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <button type="button" className="s3d-round" onClick={onToggleTheme} aria-label="Theme">
            {theme === "dark" ? <FiSun /> : <FiMoon />}
          </button>
          <button type="button" className="s3d-btn-primary s3d-btn-sm" onClick={() => setCvOpen(true)}>
            <FiEye /> <span className="s3d-show-sm">{x.cv}</span>
          </button>
          <a className="s3d-round" href={tr(profile.cv)} download aria-label={x.download} title={x.download}>
            <FiDownload />
          </a>
          <button type="button" className="s3d-pill" onClick={onExit} title={x.simpleHint} aria-label={x.simpleHint}>
            <FiLayout /> <span className="s3d-show-lg">{x.simple}</span>
          </button>
          <button type="button" className="s3d-round" onClick={() => setHelpOpen(o => !o)} aria-label={x.helpTitle}>
            <FiHelpCircle />
          </button>
        </div>
      </header>

      {/* ---------- Help ---------- */}
      <AnimatePresence>
        {helpOpen && (
          <motion.div
            className="s3d-glass s3d-help"
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
          >
            <div className="s3d-help-head">
              <h2>{x.helpTitle}</h2>
              <button type="button" onClick={() => setHelpOpen(false)} aria-label={x.close}><FiX /></button>
            </div>
            <ul>
              {x.help.map(h => <li key={h}>{h}</li>)}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ---------- Skip intro ---------- */}
      <AnimatePresence>
        {!introDone && !skipIntro && (
          <motion.button
            type="button"
            className="s3d-glass s3d-skip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { delay: 1 } }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSkipIntro(true);
              setIntroDone(true);
            }}
          >
            {x.skip}
          </motion.button>
        )}
      </AnimatePresence>

      {/* ---------- Hint ---------- */}
      <AnimatePresence>
        {!interacted && !active && (
          <motion.p
            className="s3d-glass s3d-hint"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: skipIntro ? 0.3 : 5.5 } }}
            exit={{ opacity: 0 }}
          >
            {x.hint}
          </motion.p>
        )}
      </AnimatePresence>

      {/* ---------- Section panel ---------- */}
      <AnimatePresence mode="wait">
        {current && (
          <motion.aside
            key={current.id}
            className={`s3d-glass s3d-panel s3d-panel--${layout}`}
            initial={layout === "side" ? { opacity: 0, x: 60, rotateY: -25 } : { opacity: 0, y: 80 }}
            animate={layout === "side" ? { opacity: 1, x: 0, rotateY: 0 } : { opacity: 1, y: 0 }}
            exit={layout === "side" ? { opacity: 0, x: 60, rotateY: -25 } : { opacity: 0, y: 80 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1400, transformOrigin: "100% 50%" }}
          >
            <div className="s3d-panel-bar">
              <current.icon className="s3d-panel-icon" aria-hidden />
              <span className="s3d-panel-title">{current.label[lang]}</span>
              <button type="button" onClick={() => step(-1)} aria-label={x.prev}><FiChevronLeft /></button>
              <button type="button" onClick={() => step(1)} aria-label={x.next}><FiChevronRight /></button>
              <button type="button" onClick={() => select(null)} aria-label={x.close}><FiX /></button>
            </div>
            <div className="s3d-panel-body">
              <motion.div variants={listVariants} initial="hidden" animate="show">
                <PanelContent tab={current.id} x={x} onOpenCv={() => setCvOpen(true)} />
              </motion.div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ---------- Bottom menu ---------- */}
      <nav className="s3d-glass s3d-nav" aria-label="Sections">
        <NavItem label={x.home} active={!active} onClick={() => select(null)}>
          <FiHome />
        </NavItem>
        <span className="s3d-nav-sep" />
        {SECTIONS.map(s => (
          <NavItem key={s.id} label={s.label[lang]} active={active === s.id} onClick={() => select(s.id)}>
            <s.icon />
          </NavItem>
        ))}
      </nav>

      {/* ---------- CV viewer ---------- */}
      <AnimatePresence>
        {cvOpen && (
          <motion.div
            className="s3d-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCvOpen(false)}
          >
            <motion.div
              className="s3d-glass s3d-modal-card"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="s3d-panel-bar">
                <span className="s3d-panel-title">{x.cvTitle}</span>
                <a href={tr(profile.cv)} download aria-label={x.download}><FiDownload /></a>
                <button type="button" onClick={() => setCvOpen(false)} aria-label={x.close}><FiX /></button>
              </div>
              {cvFound === true && <iframe key={cvUrl} src={`${cvUrl}#view=FitH`} title={x.cvTitle} />}
              {cvFound === null && <p className="s3d-cv-msg">…</p>}
              {cvFound === false && (
                <p className="s3d-cv-msg">
                  {lang === "fr"
                    ? "Le CV n'est pas encore disponible."
                    : "The resume isn't available yet."}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
