import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ui } from "./translations.js";
import { profile } from "../data/portfolio.js";

const LANGS = ["en", "fr"];
const LanguageContext = createContext(null);

function getInitialLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (LANGS.includes(saved)) return saved;
  } catch {}
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(getInitialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${profile.firstName} ${profile.lastName} — ${ui[lang].metaTitle}`;
    try { localStorage.setItem("lang", lang); } catch {}
  }, [lang]);

  const toggle = useCallback(() => setLang(l => (l === "en" ? "fr" : "en")), []);

  // tr(): returns the right language from { en, fr } values; plain values are returned as-is.
  const tr = useCallback(
    value => (value && typeof value === "object" && !Array.isArray(value) && ("en" in value || "fr" in value) ? value[lang] ?? value.en : value),
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, toggle, t: ui[lang], tr }), [lang, toggle, tr]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLang = () => useContext(LanguageContext);
