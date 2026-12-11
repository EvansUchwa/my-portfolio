"use client";

import { useEffect, useRef, useState } from "react";
import { SECTIONS, warpTo } from "./warp";
import Overview from "./Overview";

const ICONS: Record<string, JSX.Element> = {
  "home-banner": (
    <path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z" />
  ),
  "home-about": (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M4.8 20.5c.8-3.9 3.7-6 7.2-6s6.4 2.1 7.2 6" />
    </>
  ),
  "home-work": (
    <>
      <rect x="3.5" y="7.5" width="17" height="12" rx="2.2" />
      <path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3.5 12.5h17" />
    </>
  ),
  "home-methodology": (
    <>
      <circle cx="6" cy="6" r="2.3" />
      <circle cx="18" cy="12" r="2.3" />
      <circle cx="6" cy="18" r="2.3" />
      <path d="M8.2 6.8 15.8 11M15.8 13 8.2 17.2" />
    </>
  ),
  "home-skill": (
    <>
      <path d="m12 3.5 8 4.3v8.4l-8 4.3-8-4.3V7.8z" />
      <path d="m4 7.8 8 4.4 8-4.4M12 12.2v8.3" />
    </>
  ),
  "home-contact": (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
};

export function DockIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONS[id]}
    </svg>
  );
}

export default function Dock() {
  const [active, setActive] = useState(0);
  const [overview, setOverview] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const lockUntil = useRef(0);

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return; // on vient de taper une rubrique : l'indicateur y reste
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = SECTIONS.findIndex((s) => s.id === e.target.id);
            if (i >= 0) setActive(i);
          }
        }
      },
      { rootMargin: "-45% 0px -54% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const place = () => {
      const list = listRef.current;
      const btn = list?.children[active] as HTMLElement | undefined;
      if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    place();
    // se recale dès que la barre change de taille (rotation, barre d'adresse mobile, fin de transition…)
    const ro = new ResizeObserver(place);
    if (listRef.current) ro.observe(listRef.current);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [active]);

  return (
    <>
      <nav className="dock notranslate" aria-label="Navigation principale">
        <div className="dock-list" ref={listRef}>
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={"dock-item" + (i === active ? " is-active" : "")}
              aria-current={i === active ? "true" : undefined}
              aria-label={s.label}
              data-ripple
              onClick={() => {
                lockUntil.current = Date.now() + 1100;
                setActive(i);
                warpTo(s.id);
              }}
            >
              <DockIcon id={s.id} />
              <span>{s.short}</span>
            </button>
          ))}
          <i className="dock-pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} aria-hidden />
        </div>
        <button
          type="button"
          className="dock-space"
          aria-label="Vue d'ensemble du site en 3D"
          data-ripple
          data-magnetic="0.25"
          onClick={() => setOverview(true)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden>
            <rect x="3" y="7" width="8" height="10" rx="1.6" transform="skewY(-8)" />
            <rect x="13" y="5" width="8" height="10" rx="1.6" transform="skewY(8)" />
          </svg>
          <span>Espace</span>
        </button>
      </nav>
      <div className="scroll-meter" aria-hidden />
      <Overview open={overview} active={active} onClose={() => setOverview(false)} />
    </>
  );
}
