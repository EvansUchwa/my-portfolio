"use client";

import { useEffect, useState } from "react";

/* ---------- language: Google Translate, loaded only when English is chosen ---------- */

function getLang(): "fr" | "en" {
  if (typeof document === "undefined") return "fr";
  return /(?:^|;\s*)googtrans=\/fr\/en/.test(document.cookie) ? "en" : "fr";
}

function setTransCookie(value: string | null) {
  const host = location.hostname;
  const domains = ["", `; domain=${host}`, `; domain=.${host.split(".").slice(-2).join(".")}`];
  domains.forEach((d) => {
    document.cookie = value
      ? `googtrans=${value}; path=/${d}`
      : `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`;
  });
}

export function LangSwitch() {
  const [lang, setLang] = useState<"fr" | "en">("fr");

  useEffect(() => {
    const l = getLang();
    setLang(l);
    if (l !== "en") return;
    const w = window as Window & { googleTranslateElementInit?: () => void; google?: any };
    w.googleTranslateElementInit = () => {
      new w.google.translate.TranslateElement({ pageLanguage: "fr", includedLanguages: "en,fr", autoDisplay: false }, "gt");
    };
    const s = document.createElement("script");
    s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    s.async = true;
    document.body.appendChild(s);
  }, []);

  function choose(l: "fr" | "en") {
    if (l === lang) return;
    setTransCookie(l === "en" ? "/fr/en" : null);
    location.reload();
  }

  return (
    <div className="seg notranslate" role="group" aria-label="Langue">
      <div id="gt" hidden />
      <button type="button" aria-pressed={lang === "fr"} onClick={() => choose("fr")}>FR</button>
      <button type="button" aria-pressed={lang === "en"} onClick={() => choose("en")}>EN</button>
    </div>
  );
}

/* ---------- résumé link follows the language ---------- */

export function CvLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const [href, setHref] = useState("/resumes/fr.pdf");
  useEffect(() => setHref(getLang() === "en" ? "/resumes/en.pdf" : "/resumes/fr.pdf"), []);
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

/* ---------- day paper / night paper ---------- */

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("edsv-theme", next ? "dark" : "light");
    } catch {}
  }
  return (
    <button
      type="button"
      className="themeBtn"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Passer au papier clair" : "Passer au papier sombre"}
      title={dark ? "Papier clair" : "Papier sombre"}
    >
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
    </button>
  );
}

/** Inline script run before paint, so the chosen theme never flashes. */
export const themeInitScript = `try{var t=localStorage.getItem("edsv-theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;
