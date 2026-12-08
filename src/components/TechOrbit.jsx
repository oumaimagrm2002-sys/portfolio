import { motion } from "framer-motion";
import {
  SiVuedotjs, SiReact, SiAngular, SiLaravel, SiNodedotjs, SiExpress, SiDjango,
  SiSpringboot, SiPython, SiMongodb, SiMysql, SiJavascript, SiPhp, SiGit,
  SiDocker, SiTypescript, SiHtml5, SiCss3,
} from "react-icons/si";
import { FaJava } from "react-icons/fa";
import { orbitTech } from "../data/portfolio.js";

/* Available technologies: use these names in `orbitTech` (src/data/portfolio.js) */
const TECH = {
  vue: { Icon: SiVuedotjs, color: "#42b883", name: "Vue.js" },
  react: { Icon: SiReact, color: "#61dafb", name: "React" },
  angular: { Icon: SiAngular, color: "#dd0031", name: "Angular" },
  laravel: { Icon: SiLaravel, color: "#ff2d20", name: "Laravel" },
  node: { Icon: SiNodedotjs, color: "#5fa04e", name: "Node.js" },
  express: { Icon: SiExpress, color: "currentColor", name: "Express" },
  django: { Icon: SiDjango, color: "#44b78b", name: "Django" },
  spring: { Icon: SiSpringboot, color: "#6db33f", name: "Spring Boot" },
  java: { Icon: FaJava, color: "#f89820", name: "Java" },
  python: { Icon: SiPython, color: "#3776ab", name: "Python" },
  mongodb: { Icon: SiMongodb, color: "#47a248", name: "MongoDB" },
  mysql: { Icon: SiMysql, color: "#4479a1", name: "MySQL" },
  javascript: { Icon: SiJavascript, color: "#f7df1e", name: "JavaScript" },
  typescript: { Icon: SiTypescript, color: "#3178c6", name: "TypeScript" },
  php: { Icon: SiPhp, color: "#777bb4", name: "PHP" },
  html: { Icon: SiHtml5, color: "#e34f26", name: "HTML5" },
  css: { Icon: SiCss3, color: "#1572b6", name: "CSS3" },
  git: { Icon: SiGit, color: "#f05032", name: "Git" },
  docker: { Icon: SiDocker, color: "#2496ed", name: "Docker" },
};

function Orbit({ items, className, duration, reverse, delay }) {
  const list = items.filter(k => TECH[k]);
  return (
    <motion.div
      className={`orbit-wrap ${className}`}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
    >
    <div className="orbit" style={{ "--duration": `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}>
      {list.map((key, i) => {
        const { Icon, color, name } = TECH[key];
        const angle = (i / list.length) * 2 * Math.PI - Math.PI / 2;
        return (
          <div
            key={key}
            className="orbit-item"
            style={{ left: `${50 + 50 * Math.cos(angle)}%`, top: `${50 + 50 * Math.sin(angle)}%` }}
          >
            {/* counter-rotates so the icon stays upright */}
            <div className="orbit-icon" style={{ animationDirection: reverse ? "normal" : "reverse" }} title={name}>
              <Icon style={{ color }} />
              <span className="orbit-label">{name}</span>
            </div>
          </div>
        );
      })}
    </div>
    </motion.div>
  );
}

export default function TechOrbit() {
  return (
    <>
      <Orbit items={orbitTech.inner} className="orbit-inner" duration={26} delay={0.6} />
      <Orbit items={orbitTech.outer} className="orbit-outer" duration={40} reverse delay={0.8} />
    </>
  );
}
