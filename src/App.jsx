import { useCallback, useEffect, useState } from "react";
import { MotionConfig, motion } from "framer-motion";
import { FiBox } from "react-icons/fi";
import Background from "./components/Background.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import Stats from "./components/Stats.jsx";
import About from "./components/About.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Skills from "./components/Skills.jsx";
import Education from "./components/Education.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";
import BackToTop from "./components/BackToTop.jsx";
import Portfolio3D from "./components/Portfolio3D.jsx";
import { useLang } from "./i18n/LanguageContext.jsx";

function getInitialTheme() {
  try {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
  } catch {}
  return "light"; // light theme by default
}

export default function App() {
  const { t } = useLang();
  const [theme, setTheme] = useState(getInitialTheme);
  const [is3D, setIs3D] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("theme", theme); } catch {}
  }, [theme]);

  const toggleView = useCallback(() => {
    setIs3D(value => !value);
    window.scrollTo(0, 0);
  }, []);

  const exit3D = useCallback(() => {
    setIs3D(false);
    window.scrollTo(0, 0);
  }, []);

  const toggleTheme = useCallback(() => setTheme(th => (th === "dark" ? "light" : "dark")), []);

  // 3D version: full-screen interactive desk scene
  if (is3D) {
    return (
      <MotionConfig reducedMotion="user">
        <Portfolio3D theme={theme} onToggleTheme={toggleTheme} onExit={exit3D} />
      </MotionConfig>
    );
  }

  // Simple version
  return (
    <MotionConfig reducedMotion="user">
      <Background />
      <ScrollProgress />
      <Navbar theme={theme} onToggleTheme={toggleTheme} is3D={is3D} onToggleView={toggleView} />
      <main>
        <Hero />
        <Stats />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
      <motion.button
        type="button"
        className="s3d-back-btn"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={toggleView}
      >
        <FiBox /> {t.threeDVersion}
      </motion.button>
    </MotionConfig>
  );
}
