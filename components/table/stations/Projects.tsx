"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { works } from "@/helpers/rawdata";
import { technosIcons } from "@/helpers/technosIcons";
import { Home, seeded, useTableWorld } from "../physics";
import { useTable } from "../context";
import { SKILL_NAME } from "../data";

type Geo = {
  narrow: boolean;
  cw: number;
  ch: number;
  deck: { x: number; y: number };
  screen: { x: number; y: number; w: number; h: number };
};

export default function Projects() {
  const { screen, showProject, mark } = useTable();
  // bottom → top; the last one is on top of the deck
  const [order, setOrder] = useState(() => works.map((w) => w.name).reverse());
  const [flipped, setFlipped] = useState<string | null>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const geoRef = useRef<Geo | null>(null);
  const orderRef = useRef(order);
  orderRef.current = order;

  const homesFor = (o: string[], g: Geo) => {
    const homes: Record<string, Home> = {};
    o.forEach((name, i) => {
      // the top cards are fanned out like a hand, the rest is a pile
      const d = Math.min(o.length - 1 - i, 4);
      const k = works.findIndex((w) => w.name === name);
      const spread = g.narrow ? 11 : 16;
      homes["c" + k] = {
        x: g.deck.x - d * spread,
        y: g.deck.y + d * 5,
        rot: d === 0 ? 1.5 : -d * 4.5 + (seeded(k + 3) - 0.5) * 2,
      };
    });
    return homes;
  };

  const toBottom = (name: string) =>
    setOrder((o) => [name, ...o.filter((n) => n !== name)]);

  const { rootRef, worldRef } = useTableWorld({
    layout: (W, H, world) => {
      const narrow = W < 620;
      const cw = narrow ? 128 : 188;
      const ch = Math.round(cw * 1.3);
      world.root.style.setProperty("--card-w", cw + "px");
      world.root.style.setProperty("--card-h", ch + "px");
      const g: Geo = narrow
        ? {
            narrow,
            cw,
            ch,
            deck: { x: (W - cw) / 2 + 24, y: 10 },
            screen: { x: 0, y: ch + 92, w: W, h: H - ch - 92 },
          }
        : {
            narrow,
            cw,
            ch,
            deck: { x: 110, y: (H - ch) / 2 - 30 },
            screen: { x: cw + 200, y: 10, w: W - cw - 210, h: H - 20 },
          };
      geoRef.current = g;
      setGeo(g);
      return homesFor(orderRef.current, g);
    },
    bodyOpts: () => ({ returnAfter: 420 }),
    hooks: {
      onGrab: () => setFlipped(null),
      onRelease: (b, l) => {
        const g = geoRef.current;
        if (!g) return;
        const name = works[Number(b.id.slice(1))].name;
        const cx = l.x + b.w / 2;
        const cy = l.y + b.h / 2;
        const s = g.screen;
        if (cx > s.x && cx < s.x + s.w && cy > s.y && cy < s.y + s.h) {
          showProject(name);
          mark("projects");
          toBottom(name);
        } else if (Math.hypot(l.x - b.hx, l.y - b.hy) > 50) toBottom(name);
      },
      onTap: (b) => {
        const name = works[Number(b.id.slice(1))].name;
        const o = orderRef.current;
        if (o[o.length - 1] === name) setFlipped((f) => (f === name ? null : name));
        else setOrder([...o.filter((n) => n !== name), name]);
      },
    },
  });

  useEffect(() => {
    const w = worldRef.current;
    const g = geoRef.current;
    if (!w || !g) return;
    const homes = homesFor(order, g);
    Object.entries(homes).forEach(([id, h]) => {
      const b = w.bodies.get(id);
      // a card in flight lands first, then goes back to the deck
      w.setHome(id, h, !(b && b.releaseAt > 0));
    });
  }, [order, worldRef]);

  const top = order[order.length - 1];
  const shown = works.find((w) => w.name === screen);

  return (
    <div className="projects" ref={rootRef}>
      {geo && (
        <div
          className={`screen${shown ? " on" : ""}`}
          style={{
            left: geo.screen.x,
            top: geo.screen.y,
            width: geo.screen.w,
            height: geo.screen.h,
          }}
        >
          <div className="screen-glass" aria-live="polite">
            {shown ? (
              <article className="screen-body" key={shown.name}>
                <div className="screen-img">
                  <Image
                    src={"/img/" + shown.img}
                    alt={"Capture de " + shown.name}
                    fill
                    sizes="(max-width: 700px) 90vw, 560px"
                  />
                </div>
                <div className="screen-text scrollable">
                  <h3>{shown.name}</h3>
                  <p>{shown.description}</p>
                  <div className="chips">
                    {shown.technos.map((t) => (
                      <span key={t} className="chip">
                        {technosIcons[t]} {SKILL_NAME[t] ?? t}
                      </span>
                    ))}
                  </div>
                  <div className="screen-actions">
                    <a className="btn btn-primary" href={shown.link} target="_blank" rel="noopener noreferrer">
                      Voir le site ↗
                    </a>
                    <button type="button" className="btn btn-ghost" onClick={() => showProject(null)}>
                      Éteindre
                    </button>
                  </div>
                </div>
              </article>
            ) : (
              <div className="screen-idle">
                <span className="screen-drop">⤓</span>
                <p>
                  Lance une carte ici
                  <br />
                  <small>{works.length} projets dans le paquet</small>
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {works.map((w, k) => {
        const z = order.indexOf(w.name) + 1;
        const isTop = w.name === top;
        return (
          <div
            key={w.name}
            data-body={"c" + k}
            className={`card${flipped === w.name ? " flipped" : ""}${isTop ? " top" : ""}`}
            style={{ zIndex: z }}
            role="button"
            tabIndex={isTop ? 0 : -1}
            aria-label={`Projet ${w.name}. Entrée pour retourner la carte.`}
          >
            <div className="card-inner">
              <div className="card-front">
                <div className="card-img">
                  <Image
                    src={"/img/" + w.img}
                    alt=""
                    fill
                    sizes="200px"
                    draggable={false}
                  />
                </div>
                <b>{w.name}</b>
                <span className="card-ic">
                  {w.technos.slice(0, 4).map((t) => (
                    <i key={t}>{technosIcons[t]}</i>
                  ))}
                </span>
              </div>
              <div className="card-back">
                <b>{w.name}</b>
                <p>{w.description.length > 150 ? w.description.slice(0, 147) + "…" : w.description}</p>
                <button
                  type="button"
                  className="card-cta"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => {
                    showProject(w.name);
                    mark("projects");
                  }}
                >
                  Sur l&apos;écran
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {geo && (
        <div
          className="deck-ctrl"
          style={
            geo.narrow
              ? { left: 0, right: 0, top: geo.deck.y + geo.ch + 40 }
              : { left: geo.deck.x - 60, width: geo.cw + 60, top: geo.deck.y + geo.ch + 50 }
          }
        >
          <button type="button" onClick={() => top && toBottom(top)} aria-label="Carte suivante">
            Suivante ↻
          </button>
          <button
            type="button"
            onClick={() => top && setFlipped((f) => (f === top ? null : top))}
          >
            Retourner
          </button>
        </div>
      )}
    </div>
  );
}

