"use client";

import Image from "next/image";
import { ReactNode, useCallback, useMemo, useRef, useState } from "react";
import type { WorkType } from "@/types/others";

type Props = {
  works: WorkType[];
  icons: Record<string, ReactNode>;
  filters: { label: string; value: string }[];
};

const VISIBLE = 4; // cards drawn in depth behind the top one

/**
 * Projects as a stack of paper cards: flip the top card away to reveal the
 * next one (swipe, buttons or arrow keys). Only the 3 front cards load their
 * image, so the stack stays light.
 */
export default function ProjectStack({ works, icons, filters }: Props) {
  const [filter, setFilter] = useState("all");
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState<"next" | "prev" | null>(null);
  const [drag, setDrag] = useState(0);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);

  const list = useMemo(
    () => (filter === "all" ? works : works.filter((w) => w.technos.includes(filter))),
    [filter, works]
  );
  const n = list.length;

  const go = useCallback(
    (dir: "next" | "prev") => {
      if (leaving || n < 2) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setTop((t) => (t + (dir === "next" ? 1 : n - 1)) % n);
        return;
      }
      setLeaving(dir);
      window.setTimeout(() => {
        setTop((t) => (t + (dir === "next" ? 1 : n - 1)) % n);
        setLeaving(null);
        setDrag(0);
      }, 380);
    },
    [leaving, n]
  );

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest("a, button")) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function onPointerMove(e: React.PointerEvent) {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > Math.abs(e.clientY - s.y)) setDrag(dx);
  }
  function onPointerUp() {
    if (!start.current) return;
    start.current = null;
    if (drag < -70) go("next");
    else if (drag > 70) go("prev");
    else setDrag(0);
  }

  return (
    <div className="stackWrap">
      <div className="chips" role="group" aria-label="Filtrer par technologie">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            className="chip"
            aria-pressed={filter === f.value}
            onClick={() => {
              setFilter(f.value);
              setTop(0);
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className="stack"
        data-stack
        tabIndex={0}
        role="region"
        aria-roledescription="pile de cartes"
        aria-label={`Projets, carte ${top + 1} sur ${n}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); go("next"); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); go("prev"); }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {list.map((w, i) => {
          const d = (i - top + n) % n; // depth: 0 = top card
          if (d > VISIBLE && d !== n - 1) return null;
          const isTop = d === 0;
          const isBack = d === n - 1 && n > VISIBLE + 1;
          let cls = "card paper";
          if (isTop && leaving === "next") cls += " card--out";
          if (isTop && drag !== 0 && !leaving) cls += " is-dragging";
          if (isBack && leaving === "prev") cls += " card--in";
          const style = {
            "--d": isBack ? VISIBLE + 1 : d,
            "--dx": isTop ? drag : 0,
            zIndex: isBack && leaving === "prev" ? 100 : 50 - d,
          } as React.CSSProperties;
          return (
            <article
              key={w.name}
              className={cls}
              style={style}
              aria-hidden={!isTop}
              data-dogear
            >
              <div className="card__paper">
                <div className="card__img">
                  {d <= 2 || isBack ? (
                    <Image
                      src={"/img/" + w.img}
                      alt={isTop ? `Aperçu du projet ${w.name}` : ""}
                      fill
                      sizes="(max-width: 600px) 90vw, 520px"
                      priority={false}
                    />
                  ) : null}
                </div>
                <div className="card__body">
                  <p className="card__count">
                    {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                  </p>
                  <h3 className="notranslate">{w.name}</h3>
                  <p>{w.description}</p>
                  <div className="card__tech" aria-label="Technologies">
                    {w.technos.map((t) => (
                      <span key={t} title={t}>
                        {icons[t]}
                      </span>
                    ))}
                  </div>
                  <a
                    className="btn btn--small"
                    href={w.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isTop ? 0 : -1}
                  >
                    Voir le projet ↗
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="stackNav">
        <button type="button" className="btn btn--ghost" onClick={() => go("prev")} aria-label="Projet précédent">
          ←
        </button>
        <span aria-live="polite">
          {top + 1} / {n}
        </span>
        <button type="button" className="btn btn--ghost" onClick={() => go("next")} aria-label="Projet suivant">
          →
        </button>
      </div>
    </div>
  );
}
