import LogoMark from "./LogoMark.jsx";
import { FiGithub, FiLinkedin, FiMail } from "react-icons/fi";
import { profile, socials } from "../data/portfolio.js";
import { useLang } from "../i18n/LanguageContext.jsx";

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <a href="#home" className="logo">
          <LogoMark />
          <span className="logo-text">{profile.firstName}<span className="accent">.</span></span>
        </a>
        <p className="muted">© {new Date().getFullYear()} {profile.firstName} {profile.lastName}. {t.footer}</p>
        <div className="footer-socials">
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
        </div>
      </div>
    </footer>
  );
}
