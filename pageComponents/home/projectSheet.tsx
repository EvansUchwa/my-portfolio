"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { WorkType } from "@/types/others";
import { technosIcons } from "@/helpers/technosIcons";

const LABELS: Record<string, string> = {
  html: "HTML5", css: "CSS3", sass: "Sass", js: "JavaScript", ts: "TypeScript", react: "React",
  next: "Next.js", node: "Node.js", php: "PHP", prisma: "Prisma", mongo: "MongoDB", mysql: "MySQL",
  postgresql: "PostgreSQL", redis: "Redis", rabbitmq: "RabbitMQ", github: "GitHub", gitlab: "GitLab",
  docker: "Docker", vercel: "Vercel", heroku: "Heroku", strapi: "Strapi", kotlin: "Kotlin",
  android: "Android", stripe: "Stripe", redux: "Redux", zustand: "Zustand", reactnative: "React Native",
};

/** Aperçu d'un projet : la fiche monte depuis la profondeur (bas de l'écran sur mobile),
 *  avec la description complète, la stack et le lien. */
export default function ProjectSheet({ work, onClose }: { work: WorkType | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!work) return;
    const prev = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    root.classList.add("has-sheet");
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("has-sheet");
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [work, onClose]);

  if (!work) return null;

  return (
    <div className="psheet" role="dialog" aria-modal="true" aria-labelledby="psheet-title" onClick={onClose}>
      <article className="psheet-card" onClick={(e) => e.stopPropagation()}>
        <span className="psheet-grip" aria-hidden />
        <button ref={closeRef} type="button" className="psheet-close" onClick={onClose} aria-label="Fermer l'aperçu" data-ripple>
          <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="psheet-media">
          <Image src={"/img/" + work.img} alt={`Aperçu du projet ${work.name}`} width={1000} height={560} sizes="(max-width: 900px) 100vw, 720px" priority />
        </div>
        <div className="psheet-body">
          <h3 id="psheet-title" className="notranslate">{work.name}</h3>
          <p>{work.description}</p>
          {work.technos.length > 0 && (
            <ul className="psheet-stack">
              {work.technos.map((t) => (
                <li key={t}>
                  {technosIcons[t]}
                  <span className="notranslate">{LABELS[t] ?? t}</span>
                </li>
              ))}
            </ul>
          )}
          {work.unavailable ? (
            <span className="tcard-soon">Momentanément indisponible</span>
          ) : work.link ? (
            <a href={work.link} target="_blank" rel="noopener noreferrer" className="btnStyle psheet-go" data-ripple>
              <span className="btn-label">Consulter le projet</span>
              <span className="btn-arrow" aria-hidden>↗</span>
            </a>
          ) : (
            <span className="tcard-soon">Lien bientôt disponible</span>
          )}
        </div>
      </article>
    </div>
  );
}
