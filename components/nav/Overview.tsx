"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS, absTop } from "./warp";
import { DockIcon } from "./Dock";

const BLURBS: Record<string, string> = {
  "home-banner": "Le point de départ",
  "home-about": "Qui je suis, d'où je viens",
  "home-work": "Les projets, en profondeur",
  "home-methodology": "Ma façon de travailler",
  "home-skill": "Mes outils, en 3D",
  "home-contact": "On en parle ?",
};

/** Vue d'ensemble spatiale : la page recule, les sections deviennent des portails
 *  disposés en anneau 3D. On fait tourner l'anneau (glisser, flèches) puis on plonge dedans. */
export default function Overview({ open, active, onClose }: { open: boolean; active: number; onClose: () => void }) {
  const n = SECTIONS.length;
  const [rot, setRot] = useState(active);
  const [flying, setFlying] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setRot(active);
    setFlying(null);
    const root = document.documentElement;
    root.classList.add("is-overview");
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setRot((r) => Math.round(r) + 1);
      if (e.key === "ArrowLeft") setRot((r) => Math.round(r) - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.classList.remove("is-overview");
      window.removeEventListener("keydown", onKey);
    };
  }, [open, active, onClose]);

  const front = ((Math.round(rot) % n) + n) % n;

  function dive(i: number) {
    setFlying(i);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        const el = document.getElementById(SECTIONS[i].id);
        const root = document.documentElement;
        root.style.scrollBehavior = "auto";
        root.classList.remove("is-overview");
        if (el) window.scrollTo({ top: absTop(el), behavior: "auto" });
        root.classList.add("warp-in");
        onClose();
        void document.body.offsetHeight;
        requestAnimationFrame(() => {
          root.classList.add("warp-land");
          window.setTimeout(() => {
            root.classList.remove("warp-in", "warp-land");
            root.style.scrollBehavior = "";
          }, 650);
        });
      },
      reduce ? 0 : 420
    );
  }

  function onCardClick(i: number) {
    if (drag.current?.moved) return;
    if (i === front) dive(i);
    else {
      // tourne par le chemin le plus court
      let d = i - front;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      setRot(Math.round(rot) + d);
    }
  }

  if (!open) return null;

  return (
    <div className="overview" role="dialog" aria-modal="true" aria-label="Vue d'ensemble du site">
      <div className="overview-head">
        <p>
          <b>Vue d&apos;ensemble</b>
          <span>Fais tourner, puis touche une section pour y plonger</span>
        </p>
        <button ref={closeRef} type="button" className="overview-close" onClick={onClose} aria-label="Fermer" data-ripple>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div
        className={"overview-stage" + (dragging ? " is-dragging" : "")}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, start: rot, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 6) d.moved = true;
          if (d.moved) {
            setDragging(true);
            setRot(d.start - dx / 180);
          }
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          setDragging(false);
          setRot((r) => Math.round(r));
          window.setTimeout(() => (drag.current = null), 0);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
          setRot((r) => Math.round(r));
        }}
      >
        <div className="overview-ring" style={{ ["--rot" as string]: rot, ["--n" as string]: n }}>
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={"portal" + (i === front ? " is-front" : "") + (flying === i ? " is-flying" : "")}
              style={{ ["--i" as string]: i }}
              onClick={() => onCardClick(i)}
              aria-label={`Aller à ${s.label}`}
              tabIndex={i === front ? 0 : -1}
            >
              <span className="portal-num">0{i + 1}</span>
              <span className="portal-icon">
                <DockIcon id={s.id} />
              </span>
              <b>{s.label}</b>
              <small>{BLURBS[s.id]}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="overview-nav">
        <button type="button" onClick={() => setRot(Math.round(rot) - 1)} aria-label="Section précédente" data-ripple>
          ←
        </button>
        <span>
          {String(front + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button type="button" onClick={() => setRot(Math.round(rot) + 1)} aria-label="Section suivante" data-ripple>
          →
        </button>
      </div>
    </div>
  );
}
