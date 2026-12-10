"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { works } from "@/helpers/rawdata";
import { technosIcons } from "@/helpers/technosIcons";
import { workFilters } from "./content";

const names: Record<string, string> = {
  html: "HTML", css: "CSS", js: "JavaScript", ts: "TypeScript", php: "PHP", sass: "Sass",
  react: "React", next: "Next.js", mongo: "MongoDB", mysql: "MySQL", github: "GitHub",
  gitlab: "GitLab", docker: "Docker", vercel: "Vercel", heroku: "Heroku", node: "Node.js",
  prisma: "Prisma", postgresql: "PostgreSQL", redis: "Redis", rabbitmq: "RabbitMQ", strapi: "Strapi",
};

/**
 * Navigation spatiale : les projets sont des cartes suspendues sur un arc.
 * Le défilement est natif (swipe, trackpad, molette, clavier), seul le décor est calculé.
 */
export default function ProjectArc() {
  const [filter, setFilter] = useState("all");
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = filter === "all" ? works : works.filter((w) => w.technos.includes(filter));

  // Place chaque carte sur l'arc selon sa distance au centre.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const slots = Array.from(el.children) as HTMLElement[];
    let centers: number[] = [];
    let step = 1;
    let raf = 0;
    const measure = () => {
      centers = slots.map((s) => s.offsetLeft + s.offsetWidth / 2);
      step = slots[1] ? slots[1].offsetLeft - slots[0].offsetLeft : slots[0]?.offsetWidth || 1;
    };
    const paint = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0,
        bestD = Infinity;
      slots.forEach((s, i) => {
        const d = (centers[i] - mid) / step;
        const a = Math.min(Math.abs(d), 3.2);
        s.style.transform = `translate3d(0, ${(a * a * 9).toFixed(1)}px, ${(-a * 150).toFixed(1)}px) rotateY(${(-Math.max(-2.5, Math.min(2.5, d)) * 20).toFixed(2)}deg)`;
        s.style.opacity = String(Math.max(0, 1 - a * 0.26));
        s.style.zIndex = String(100 - Math.round(a * 10));
        if (Math.abs(d) < bestD) {
          bestD = Math.abs(d);
          best = i;
        }
      });
      setCurrent(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    measure();
    el.scrollLeft = 0;
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(el);

    // Molette verticale sur l'arc : on passe d'une carte à l'autre, puis la page reprend.
    let lock = 0;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const atStart = el.scrollLeft < 4;
      const atEnd = el.scrollLeft > el.scrollWidth - el.clientWidth - 4;
      if ((e.deltaY < 0 && atStart) || (e.deltaY > 0 && atEnd)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lock < 380) return;
      lock = now;
      el.scrollBy({ left: Math.sign(e.deltaY) * step, behavior: "smooth" });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("wheel", onWheel, { passive: false });

    // Glisser à la souris, comme au doigt.
    let dragX = 0,
      startLeft = 0,
      dragging = false,
      moved = 0;
    const pd = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dragging = true;
      moved = 0;
      dragX = e.clientX;
      startLeft = el.scrollLeft;
      el.classList.add("is-dragging");
    };
    const pm = (e: PointerEvent) => {
      if (!dragging) return;
      moved = Math.abs(e.clientX - dragX);
      el.scrollLeft = startLeft - (e.clientX - dragX);
    };
    const pu = () => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-dragging");
      const i = Math.round((el.scrollLeft + el.clientWidth / 2 - centers[0]) / step);
      el.scrollTo({ left: centers[0] + Math.max(0, Math.min(slots.length - 1, i)) * step - el.clientWidth / 2, behavior: "smooth" });
    };
    const click = (e: MouseEvent) => {
      if (moved > 6) {
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
      }
    };
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm, { passive: true });
    window.addEventListener("pointerup", pu);
    el.addEventListener("click", click, true);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      el.removeEventListener("click", click, true);
    };
  }, [filter]);

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const slot = el?.children[i] as HTMLElement | undefined;
    if (!el || !slot) return;
    el.scrollTo({ left: slot.offsetLeft + slot.offsetWidth / 2 - el.clientWidth / 2, behavior: "smooth" });
  }, []);

  const openCard = (i: number, from: HTMLElement) => {
    if (i !== current) return goTo(i);
    const r = from.getBoundingClientRect();
    const d = dialog.current!;
    d.style.setProperty("--ox", `${r.left + r.width / 2}px`);
    d.style.setProperty("--oy", `${r.top + r.height / 2}px`);
    setOpen(i);
    d.showModal();
  };
  const close = () => dialog.current?.close();
  const shown = open !== null ? list[open] : null;

  return (
    <div className="arc">
      <div className="arc-filters" role="group" aria-label="Filtrer par technologie">
        {workFilters.map((f) => (
          <button
            key={f.value}
            type="button"
            className="chip"
            data-tactile
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className="arc-track"
        ref={track}
        tabIndex={0}
        aria-label="Projets, faites glisser pour parcourir"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") goTo(Math.min(list.length - 1, current + 1));
          if (e.key === "ArrowLeft") goTo(Math.max(0, current - 1));
        }}
        key={filter}
      >
        {list.map((w, i) => (
          <div className="arc-slot" key={w.name}>
            <button
              type="button"
              className="card glass"
              data-tactile
              aria-current={i === current}
              aria-label={`${w.name}${i === current ? ", ouvrir" : ""}`}
              onClick={(e) => openCard(i, e.currentTarget)}
            >
              <span className="card-img">
                <Image
                  src={"/img/" + w.img}
                  alt=""
                  width={640}
                  height={400}
                  sizes="(max-width: 640px) 76vw, 380px"
                />
              </span>
              <span className="card-body">
                <span className="card-name notranslate">{w.name}</span>
                <span className="card-desc">{w.description}</span>
                <span className="card-tech">
                  {w.technos.map((t) => (
                    <span key={t} title={names[t]}>
                      {technosIcons[t]}
                    </span>
                  ))}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="arc-nav">
        <button type="button" className="round glass" data-tactile aria-label="Projet précédent" onClick={() => goTo(Math.max(0, current - 1))} disabled={current === 0}>
          ‹
        </button>
        <span className="arc-count" aria-live="polite">
          {String(current + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")}
        </span>
        <button type="button" className="round glass" data-tactile aria-label="Projet suivant" onClick={() => goTo(Math.min(list.length - 1, current + 1))} disabled={current === list.length - 1}>
          ›
        </button>
      </div>

      <dialog ref={dialog} className="sheet" onClose={() => setOpen(null)} onClick={(e) => e.target === e.currentTarget && close()} aria-label={shown?.name}>
        {shown && (
          <article className="sheet-in">
            <button type="button" className="sheet-close round glass" data-tactile onClick={close} aria-label="Fermer">
              ×
            </button>
            <div className="sheet-img">
              <Image src={"/img/" + shown.img} alt={`Aperçu du projet ${shown.name}`} width={1200} height={750} sizes="(max-width: 900px) 100vw, 860px" />
            </div>
            <div className="sheet-body">
              <p className="kicker">
                Projet {String((open ?? 0) + 1).padStart(2, "0")}
              </p>
              <h3 className="notranslate">{shown.name}</h3>
              <p>{shown.description}</p>
              <ul className="sheet-tech">
                {shown.technos.map((t) => (
                  <li key={t}>
                    {technosIcons[t]}
                    {names[t]}
                  </li>
                ))}
              </ul>
              <a className="btn" data-tactile href={shown.link} target="_blank" rel="noopener noreferrer">
                Consulter le projet
              </a>
            </div>
          </article>
        )}
      </dialog>
    </div>
  );
}
