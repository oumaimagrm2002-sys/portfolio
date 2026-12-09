/* ==========================================================================
   ✏️  ALL PORTFOLIO CONTENT LIVES HERE
   Edit this file to change texts, photo, experience and projects.

   🌍 TRANSLATIONS
   Any text can be written in two ways:
     - one text for both languages:   title: "React"
     - English + French versions:      title: { en: "Hello", fr: "Bonjour" }
   Lists work the same way:            points: { en: [...], fr: [...] }
   ========================================================================== */

/* ---------- PHOTO ----------------------------------------------------------
   1. Copy your photo to:  public/images/profile.png
   2. (or change the path below if the file name/extension is different)
   If the file doesn't exist, an avatar with your initials is shown.
---------------------------------------------------------------------------- */
export const profile = {
  firstName: "Oumaima",
  lastName: "El Ghorrim",
  initials: "OE",
  photo: "/images/profile.png",
  title: { en: "Full-Stack Developer", fr: "Développeuse Full-Stack" },
  roles: {
    en: ["Full-Stack Developer", "Vue.js & React Front-end", "QA Tester", "Security & ISO 27001"],
    fr: ["Développeuse Full-Stack", "Front-end Vue.js & React", "QA Tester", "Sécurité & ISO 27001"],
  },
  location: { en: "Tangier, Morocco", fr: "Tanger, Maroc" },
  email: "elghorrimoumaima109@gmail.com",
  phone: "+212701236660",
  // CV shown by "View resume" / "Download CV": one file per language (in public/)
  cv: { en: "/cv-en.pdf", fr: "/cv-fr.pdf" },
  // true = show the "Open to new opportunities" badge at the top of the page
  available: false,
  shortBio: {
    en: "Software Engineering graduate. I design modern interfaces for ERP applications, ensure software quality through QA testing and contribute to information security (ISO 27001).",
    fr: "Diplômée en Génie Logiciel, je conçois des interfaces modernes pour des applications ERP, je garantis la qualité logicielle par le QA Testing et je contribue à la sécurité des systèmes d'information (ISO 27001).",
  },
  about: {
    en: [
      "Software Engineering graduate and Full-Stack developer, I have experience in ERP application development, quality assurance (QA testing) and information systems security.",
      "I work on building modern interfaces with Vue.js, functional validation of applications, and activities related to ISO 27001 compliance, security audits and technical documentation.",
      "Curious, rigorous and quality-driven, I want to grow in innovative projects that combine software development, cybersecurity and quality.",
    ],
    fr: [
      "Diplômée en Génie Logiciel et développeuse Full-Stack, je possède une expérience dans le développement d'applications ERP, l'assurance qualité (QA Testing) et la sécurité des systèmes d'information.",
      "J'interviens sur la conception d'interfaces modernes avec Vue.js, la validation fonctionnelle des applications, ainsi que sur les activités liées à la conformité ISO 27001, aux audits de sécurité et à la documentation technique.",
      "Curieuse, rigoureuse et orientée qualité, je souhaite évoluer dans des projets innovants alliant développement logiciel, cybersécurité et qualité.",
    ],
  },
  traits: {
    en: ["Curious", "Rigorous", "Quality-driven", "Team player"],
    fr: ["Curieuse", "Rigoureuse", "Orientée qualité", "Esprit d'équipe"],
  },
};

/* ---------- TECHNOLOGIES ORBITING AROUND THE PHOTO -----------------------
   Available names: vue, react, angular, laravel, node, express, django,
   spring, java, python, mongodb, mysql, javascript, typescript, php,
   html, css, git, docker
---------------------------------------------------------------------------- */
export const orbitTech = {
  inner: ["vue", "react", "angular", "laravel", "node"],
  outer: ["javascript", "python", "java", "django", "spring", "mongodb", "mysql", "express"],
};

/* ---------- SOCIAL LINKS (replace with your real profile URLs) ------------ */
export const socials = {
  github: "https://github.com/oumaimagrm2002-sys",
  linkedin: "https://www.linkedin.com/in/oumaima-el-ghorrim-88b98b32a",
};

/* ---------- EXPERIENCE ----------------------------------------------------
   period: add dates (e.g. { en: "2025 — Present", fr: "2025 — Présent" }),
   leave "" to hide.
---------------------------------------------------------------------------- */
export const experiences = [
  {
    role: { en: "Full-Stack Developer", fr: "Développeuse Full-Stack" },
    company: "G-innovation",
    location: { en: "Tangier", fr: "Tanger" },
    start: "2026-03-26", // duration is computed automatically until today
    end: null,           // when you leave, put the end date here, e.g. "2027-06-30"
    type: { en: "Full-time", fr: "Emploi" },
    points: {
      en: [
        "Designed and developed modern user interfaces for ERP applications and business solutions with Vue.js.",
        "Built high-performance, responsive, user-centered front-end features.",
        "Developed back-end services and REST APIs with Spring Boot, deployed on AWS, with a PostgreSQL database and Docker containerization.",
        "Performed functional testing (QA) to ensure quality, stability and compliance before production releases.",
        "Took part in bug validation, test campaigns and fix follow-up with the development teams.",
        "Applied software development best practices in line with the SDLC and quality processes.",
        "Application security and ISO 27001 compliance: audit evidence management, security controls review, technical documentation.",
        "Collaborated with business and technical teams on requirements analysis and performance optimization.",
      ],
      fr: [
        "Conception et développement d'interfaces utilisateur modernes pour des applications ERP et des solutions métiers avec Vue.js.",
        "Développement de fonctionnalités front-end performantes, responsives et centrées sur l'expérience utilisateur.",
        "Développement des services back-end et API REST avec Spring Boot, déployés sur AWS, avec une base de données PostgreSQL et une conteneurisation Docker.",
        "Réalisation des tests fonctionnels (QA Testing) pour garantir la qualité, la stabilité et la conformité avant mise en production.",
        "Validation des anomalies, campagnes de tests et suivi des corrections avec les équipes de développement.",
        "Mise en œuvre des bonnes pratiques de développement conformément au SDLC et aux processus qualité.",
        "Sécurité applicative et conformité ISO 27001 : preuves d'audit, revue des contrôles de sécurité, documentation technique.",
        "Collaboration avec les équipes métier et techniques : analyse des besoins et optimisation des performances.",
      ],
    },
    tech: ["Vue.js", "Spring Boot", "AWS", "PostgreSQL", "Docker", "ERP", "QA Testing", "ISO 27001", "SDLC"],
  },
  {
    role: { en: "Front-end Development Intern", fr: "Stage — Développement Front-end" },
    company: "Mentora Groupe",
    location: { en: "Tetouan", fr: "Tétouan" },
    months: 3,
    type: { en: "Internship", fr: "Stage" },
    points: {
      en: ["Contributed to the development of Mentora, the first Moroccan AI-powered educational platform."],
      fr: ["Contribution au développement de Mentora, la première plateforme éducative marocaine propulsée par l'intelligence artificielle."],
    },
    tech: ["React.js", { en: "AI", fr: "IA" }, "EdTech"],
  },
  {
    role: {
      en: "Full-Stack Development Intern (Final-year project)",
      fr: "Stage PFE — Développement Full-Stack",
    },
    company: "Smart Automation Technologies",
    location: { en: "Tangier", fr: "Tanger" },
    months: 3,
    type: { en: "Final-year internship", fr: "Stage PFE" },
    points: {
      en: ["Built a complete wedding management web application with the MEAN stack."],
      fr: ["Développement d'une application web complète de gestion de mariage avec la stack MEAN."],
    },
    tech: ["MongoDB", "Express", "Angular", "Node.js"],
  },
];

/* ---------- PROJECTS (personal & professional) -----------------------------
   To add a project: copy a { ... } block and fill it in.
   - image    : put the image in public/images/projects/ then "/images/projects/my-project.png"
                (leave "" for an auto-generated visual)
   - type     : "professional" or "personal" (used for the filters)
   - category : shown on the card (e.g. "Web", "Mobile", "ERP")
   - github / demo : links (leave "" to hide the button)
---------------------------------------------------------------------------- */
export const projects = [
  {
    title: { en: "Mentora — AI Learning Platform", fr: "Mentora — Plateforme éducative IA" },
    description: {
      en: "AI-powered Moroccan learning platform, from primary school to the baccalaureate, aligned with the national curriculum: a 24/7 AI mentor, adaptive quizzes, progress tracking, a parent space and tools for teachers. As a Front-end Developer, I built the platform's user interfaces with React.",
      fr: "Plateforme éducative marocaine propulsée par l'IA, du primaire au baccalauréat, conforme aux programmes officiels : mentor IA disponible 24h/24, quiz adaptatifs, suivi de progression, espace parent et outils pour les enseignants. En tant que développeuse Front-end, j'ai développé les interfaces de la plateforme avec React.",
    },
    image: "/images/projects/mentora.png",
    imageFit: "contain", // show the whole image, without cropping
    type: "professional", // "professional" or "personal"
    category: "Web",
    tech: [
      "React.js",
      { en: "AI", fr: "IA" },
      { en: "Front-end Developer", fr: "Développeuse Front-end" },
    ],
    github: "",
    demo: "https://mentoragroupe.com/",
    featured: true,
  },
  {
    title: { en: "Smalter — All-in-one ERP", fr: "Smalter — ERP tout-en-un" },
    description: {
      en: "All-in-one ERP for small businesses: payroll, accounting, HR and operations management. As a Full-Stack Developer, I designed and built the user interfaces, developed back-end features, and worked on the application's security and ISO 27001 compliance.",
      fr: "ERP tout-en-un pour les petites entreprises : paie, comptabilité, RH et gestion des opérations. En tant que développeuse Full-Stack, j'ai conçu et développé les interfaces utilisateur, développé des fonctionnalités back-end et travaillé sur la sécurité de l'application et la conformité ISO 27001.",
    },
    image: "/images/projects/smalter.png",
    imageFit: "contain", // show the whole image, without cropping the "Smalter" logo
    type: "professional", // "professional" or "personal"
    category: "ERP",
    tech: [
      "Java",
      "Spring Boot",
      "Vue.js",
      { en: "Full-Stack Developer", fr: "Développeuse Full-Stack" },
      { en: "UI Design", fr: "Design UI" },
      { en: "Front-end", fr: "Front-end" },
      { en: "Back-end", fr: "Back-end" },
      { en: "ISO 27001 Security", fr: "Sécurité ISO 27001" },
    ],
    github: "",
    demo: "https://smalter.com/",
    featured: false,
  },
  {
    title: { en: "Smalter Mobile — ERP mobile app", fr: "Smalter Mobile — Application mobile ERP" },
    description: {
      en: "Mobile version of the Smalter ERP: human capital management, time management, employee records and attestations on the go. I developed the mobile app with Capacitor and built the front end with Vue.js: the mobile interfaces, a responsive UI and UI performance optimization.",
      fr: "Version mobile de l'ERP Smalter : gestion du capital humain, gestion du temps, dossiers du personnel et attestations depuis le téléphone. J'ai développé l'application mobile avec Capacitor et réalisé le front-end avec Vue.js : les interfaces mobiles, une UI responsive et l'optimisation des performances de l'interface.",
    },
    image: "/images/projects/smalter-mobile.png",
    imageFit: "contain", // show the whole image, without cropping
    type: "professional", // "professional" or "personal"
    category: "Mobile",
    tech: [
      "Vue.js",
      "Capacitor",
      { en: "Responsive UI", fr: "UI responsive" },
      { en: "UI Optimization", fr: "Optimisation UI" },
    ],
    github: "",
    demo: "https://smalter.com/",
    featured: false,
  },
  {
    title: { en: "AllTechs — Landing pages", fr: "AllTechs — Landing pages" },
    description: {
      en: "Landing pages for Alltechs MA, a Tangier-based technology company building software, AI solutions, web and mobile apps, and digital transformation for businesses worldwide. I developed them with React and Tailwind CSS, added smooth React animations to bring the pages to life, and worked on their SEO to improve visibility on Google.",
      fr: "Landing pages d'Alltechs MA, entreprise technologique basée à Tanger qui développe des logiciels, des solutions d'IA, des applications web et mobiles et accompagne la transformation digitale des entreprises dans le monde entier. Je les ai développées avec React et Tailwind CSS, j'ai ajouté des animations React fluides pour rendre les pages vivantes, et j'ai travaillé sur leur SEO pour améliorer leur visibilité sur Google.",
    },
    image: "/images/projects/alltechs.png",
    imagePosition: "left center", // keep the Alltechs logo (top-left) visible when the image is cropped
    type: "professional", // "professional" or "personal"
    category: "Web",
    tech: ["React.js", "Tailwind CSS", { en: "React animations", fr: "Animations React" }, "SEO"],
    github: "",
    demo: "https://alltechs-ma.com/",
    featured: false,
  },
  {
    title: { en: "A3ras — Wedding Management App", fr: "A3ras — Application de gestion de mariage" },
    description: {
      en: "A3ras is a complete web application for organizing a wedding: vendor interfaces and everything related to wedding management (guests, budget, planning). Built during my final-year internship on the MEAN stack: an Angular front end (components, services, routing), a REST API with Node.js and Express, and a MongoDB database to store users, vendors and wedding data.",
      fr: "A3ras est une application web complète pour organiser un mariage : interfaces des prestataires et tout ce qui concerne la gestion du mariage (invités, budget, planning). Réalisée pendant mon PFE avec la stack MEAN : front-end Angular (composants, services, routing), API REST avec Node.js et Express, et base de données MongoDB pour stocker les utilisateurs, les prestataires et les données des mariages.",
    },
    image: "/images/projects/a3ras.png",
    type: "professional", // "professional" or "personal"
    category: "Web",
    tech: ["MongoDB", "Express", "Angular", "Node.js"],
    github: "",
    demo: "",
    featured: true,
  },
  {
    title: "MeteoGlass",
    description: {
      en: "A modern Vue 3 weather app built with Vite. Search any city for live conditions, hourly temperature trends and a 5-day forecast, with weather-based backgrounds and interactive Chart.js visualizations in a responsive glassmorphism interface.",
      fr: "Une application météo moderne développée avec Vue 3 et Vite. Recherchez une ville pour consulter la météo en direct, les tendances horaires et les prévisions sur 5 jours, avec des arrière-plans adaptés au temps et des graphiques interactifs Chart.js dans une interface responsive au style glassmorphism.",
    },
    image: "/images/projects/meteoglass.png",
    type: "personal",
    category: "Weather",
    tech: ["Vue 3", "Vite", "Chart.js", "OpenWeatherMap API"],
    github: "https://github.com/oumaimagrm2002-sys/weather-app",
    demo: "https://weather-app-zeta-ten-85.vercel.app/",
    featured: false,
  },
];

/* ---------- SKILLS --------------------------------------------------------- */
export const skills = [
  {
    title: "Front-end",
    icon: "front",
    items: ["React.js", "Vue.js", "Angular", "React Native", "HTML / CSS", "JavaScript"],
  },
  {
    title: "Back-end",
    icon: "back",
    items: ["Laravel", "Node.js", "Express.js", "Django", "Spring Boot"],
  },
  {
    title: { en: "Languages & Databases", fr: "Langages & Bases de données" },
    icon: "code",
    items: ["Java", "Python", "C / C++", "SQL", "MongoDB", "UML"],
  },
  {
    title: "QA & Testing",
    icon: "qa",
    items: {
      en: ["Functional testing", "Regression testing", "Test cases", "Bug validation", "Bug tracking"],
      fr: ["Tests fonctionnels", "Non-régression", "Test Cases", "Validation des anomalies", "Bug Tracking"],
    },
  },
  {
    title: { en: "Security", fr: "Sécurité" },
    icon: "security",
    items: {
      en: ["ISO/IEC 27001", "Secure SDLC", "Security controls", "Audit documentation", "Access management", "RBAC"],
      fr: ["ISO/IEC 27001", "Secure SDLC", "Contrôles de sécurité", "Documentation d'audit", "Gestion des accès", "RBAC"],
    },
  },
  {
    title: "ERP",
    icon: "erp",
    items: {
      en: ["ERP development", "ERP maintenance", "Requirements analysis", "Performance optimization"],
      fr: ["Développement ERP", "Maintenance ERP", "Analyse des besoins", "Optimisation des performances"],
    },
  },
];

/* ---------- EDUCATION & CERTIFICATES -------------------------------------- */
export const education = [
  {
    degree: {
      en: "Bachelor's Degree in Software Application Development Engineering",
      fr: "Licence en Ingénierie de Développement d'Application Informatique",
    },
    school: {
      en: "Faculty of Sciences and Techniques, Tangier",
      fr: "Faculté des Sciences et Techniques, Tanger",
    },
    logo: "/images/schools/fstt.png", // put the FST Tanger logo here (book icon is shown until then)
    period: "2020 — 2025",
    description: {
      en: "Full-stack web and mobile development, UML modeling, programming in Java, C++, C and Python, and SQL database management.",
      fr: "Développement full-stack web et mobile, modélisation UML, programmation Java, C++, C, Python et gestion des bases de données SQL.",
    },
  },
];

export const certificates = [
  { name: "Prompt Engineering", issuer: "Alison", link: "" },
  { name: "Digital Marketing", issuer: "Google", link: "" },
  { name: "Getting started with DevOps on AWS", issuer: "Amazon Web Services (AWS)", link: "" },
];

/* ---------- KEY FIGURES (animated on scroll) ------------------------------ */
export const stats = [
  { value: experiences.length, suffix: "+", label: { en: "Work experiences", fr: "Expériences pro" } },
  { value: 15, suffix: "+", label: { en: "Technologies", fr: "Technologies" } },
  { value: projects.length, suffix: "+", label: { en: "Projects built", fr: "Projets réalisés" } },
  {
    value: education.length + certificates.length,
    suffix: "",
    label: { en: "Diplomas & certificates", fr: "Diplômes & certificats" },
  },
];
