import { motion } from "framer-motion";
import { FiDownload, FiArrowRight, FiMapPin, FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { profile, socials } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";
import Avatar from "./Avatar.jsx";
import Typewriter from "./Typewriter.jsx";
import TechOrbit from "./TechOrbit.jsx";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } };
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

export default function Hero() {
  const { t, tr, lang } = useLang();
  return (
    <section id="home" className="hero">
      <div className="container hero-inner">
        <motion.div className="hero-text" variants={container} initial="hidden" animate="show">
          {profile.available && (
            <motion.div variants={item} className="badge">
              <span className="pulse" /> {t.available}
            </motion.div>
          )}
          <motion.p variants={item} className="hello">{t.hello}</motion.p>
          <motion.h1 variants={item} className="hero-name">
            {profile.firstName} <span className="gradient-text">{profile.lastName}</span>
          </motion.h1>
          <motion.p variants={item} className="role">
            <Typewriter key={lang} words={tr(profile.roles)} />
          </motion.p>
          <motion.p variants={item} className="hero-bio">{tr(profile.shortBio)}</motion.p>
          <motion.p variants={item} className="hero-location">
            <FiMapPin /> {tr(profile.location)}
          </motion.p>
          <motion.div variants={item} className="hero-ctas">
            <a href="#projects" className="btn btn-primary">
              {t.viewProjects} <FiArrowRight />
            </a>
            <a href={tr(profile.cv)} className="btn btn-ghost" download>
              <FiDownload /> {t.downloadCv}
            </a>
          </motion.div>
          <motion.div variants={item} className="hero-socials">
            <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
            <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Email"
            >
              <FiMail />
            </a>
          </motion.div>
        </motion.div>

        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="photo-wrap">
            <div className="photo-ring" />
            <div className="photo">
              <Avatar />
            </div>
            <TechOrbit />
          </div>
        </motion.div>
      </div>

      <a href="#about" className="scroll-hint" aria-label={t.scrollDown}>
        <span />
      </a>
    </section>
  );
}
