"use client";

import { useRef, useState } from "react";
import { useTableWorld } from "../physics";
import { useTable } from "../context";

const ROWS = ["EVANS", "DJOSSOUVI"];
const TILES = ROWS.flatMap((word, r) =>
  word.split("").map((c, i) => ({ id: `t${r}-${i}`, c, r, i }))
);

export default function Hero() {
  const { mark, startTour, goTo, mode } = useTable();
  const [touched, setTouched] = useState(false);
  const idle = useRef<number>();

  const { rootRef, worldRef } = useTableWorld({
    layout: (W, H, world) => {
      const gapR = 0.14;
      const tile = Math.min(92, Math.floor(W / (9 + 8 * gapR + 1)));
      world.root.style.setProperty("--tile", tile + "px");
      const gap = tile * gapR;
      const homes: Record<string, { x: number; y: number; rot: number }> = {};
      const rowsH = tile * 2 + gap * 2.2;
      const top = Math.max(8, (H - rowsH) / 2);
      const narrow = W < 520;
      ROWS.forEach((word, r) => {
        const rowW = word.length * tile + (word.length - 1) * gap;
        const shift = narrow ? 0 : r === 0 ? -tile * 0.9 : tile * 0.35;
        const left = (W - rowW) / 2 + shift;
        word.split("").forEach((_, i) => {
          homes[`t${r}-${i}`] = {
            x: Math.max(4, left + i * (tile + gap)),
            y: top + r * (tile + gap * 2.2),
            rot: ((i * 7 + r * 3) % 5) - 2,
          };
        });
      });
      const e = homes["t0-0"];
      world.root.style.setProperty("--hand-x", e.x + "px");
      world.root.style.setProperty("--hand-y", e.y - 24 + "px");
      return homes;
    },
    bodyOpts: () => ({ collide: true, returnAfter: 4500 }),
    hooks: {
      onGrab: () => {
        setTouched(true);
        window.clearTimeout(idle.current);
      },
      onRelease: (b, l) => {
        if (Math.hypot(l.x - b.hx, l.y - b.hy) > 40) mark("hero");
      },
      onTap: (b) => {
        // a tap gives the tile a little flick
        b.vy = -14;
        b.vx = (Math.random() - 0.5) * 16;
        b.releaseAt = performance.now();
        worldRef.current?.wake();
        setTouched(true);
      },
    },
  });

  return (
    <div className="hero">
      <div className="hero-play" ref={rootRef}>
        {TILES.map((t) => (
          <button
            key={t.id}
            data-body={t.id}
            className={`tile row-${t.r}${!touched && t.id === "t0-0" ? " hint-wiggle" : ""}`}
            aria-label={`Lettre ${t.c}`}
            type="button"
          >
            <span className="tile-face">{t.c}</span>
          </button>
        ))}
        {!touched && (
          <span className="hero-hand" aria-hidden="true">
            ↖ attrape-moi
          </span>
        )}
      </div>
      <div className="hero-copy">
        <p className="hero-role">
          Développeur web <strong>fullstack</strong> · React, Next.js, Node.js
        </p>
        <p className="hero-lede">
          4+ ans à concevoir des sites et des plateformes qui tournent, du site
          vitrine au SaaS à fort trafic. Ici, rien ne se lit en scrollant : tout
          se manipule.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary" onClick={startTour} type="button">
            ▶ Visite guidée
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => goTo("contact")}
          >
            Me contacter
          </button>
          <a className="btn" href="/resumes/fr.pdf" target="_blank" rel="noopener">
            CV (FR)
          </a>
          <a className="btn btn-ghost" href="/resumes/en.pdf" target="_blank" rel="noopener">
            Resume (EN)
          </a>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => worldRef.current?.homeAll()}
          >
            Ranger les lettres
          </button>
        </div>
        {mode === "desk" && (
          <p className="hero-nav-hint">
            Glisse le fond de la table pour te déplacer · molette pour
            naviguer · Ctrl + molette pour zoomer
          </p>
        )}
      </div>
    </div>
  );
}
