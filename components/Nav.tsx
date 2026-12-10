"use client";

import { useEffect, useState } from "react";

export const sections = [
  { id: "accueil", label: "Accueil", short: "Accueil", n: "01" },
  { id: "a-propos", label: "À propos", short: "Moi", n: "02" },
  { id: "travaux", label: "Travaux", short: "Travaux", n: "03" },
  { id: "methode", label: "Méthode", short: "Méthode", n: "04" },
  { id: "competences", label: "Compétences", short: "Outils", n: "05" },
  { id: "contact", label: "Contact", short: "Contact", n: "06" },
];

/** Desktop: one quiet top bar. Mobile: a thumb-friendly bottom bar. */
export default function Nav({ children }: { children?: React.ReactNode }) {
  const [active, setActive] = useState("accueil");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <header className="topbar">
        <a href="#accueil" className="logo notranslate" aria-label="Evans Djossouvi, retour en haut">
          E<span>·</span>D
        </a>
        <nav aria-label="Sections" className="topbar__links">
          {sections.map((s) => (
            <a key={s.id} href={"#" + s.id} aria-current={active === s.id ? "true" : undefined}>
              <small>{s.n}</small> {s.label}
            </a>
          ))}
        </nav>
        <div className="topbar__tools">{children}</div>
      </header>

      <nav aria-label="Sections" className="tabbar">
        {sections
          .filter((s) => s.id !== "methode")
          .map((s) => (
            <a key={s.id} href={"#" + s.id} aria-current={active === s.id ? "true" : undefined}>
              <small>{s.n}</small>
              {s.short}
            </a>
          ))}
      </nav>
    </>
  );
}
