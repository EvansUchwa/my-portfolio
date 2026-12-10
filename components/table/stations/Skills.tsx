"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { technosIcons } from "@/helpers/technosIcons";
import { works } from "@/helpers/rawdata";
import { SKILLS, SKILL_NAME } from "../data";
import { Home, seeded, useTableWorld } from "../physics";
import { useTable } from "../context";

const MAX = 3;
type Tray = { x: number; y: number; w: number; h: number; slots: Home[]; out: number };

export default function Skills() {
  const { mark, showProject } = useTable();
  const [sel, setSel] = useState<string[]>([]);
  const [tray, setTray] = useState<Tray | null>(null);
  const trayRef = useRef<Tray | null>(null);
  const scatter = useRef<Record<string, Home>>({});
  const selRef = useRef(sel);
  selRef.current = sel;

  const toggle = (key: string, on?: boolean) => {
    setSel((cur) => {
      const has = cur.includes(key);
      const want = on ?? !has;
      if (want && !has) {
        const next = [...cur, key];
        return next.length > MAX ? next.slice(1) : next;
      }
      if (!want && has) return cur.filter((k) => k !== key);
      return cur;
    });
  };

  const { rootRef, worldRef } = useTableWorld({
    layout: (W, H, world) => {
      const narrow = W < 620;
      const token = narrow ? 58 : 70;
      world.root.style.setProperty("--token", token + "px");
      const t: Tray = narrow
        ? { x: 10, y: H - 230, w: W - 20, h: 220, slots: [], out: 0 }
        : { x: W - 250, y: 16, w: 234, h: H - 32, slots: [], out: 0 };
      for (let i = 0; i < MAX; i++) {
        t.slots.push(
          narrow
            ? { x: t.x + 14 + i * (token + 12), y: t.y + 36 }
            : { x: t.x + (t.w - token) / 2, y: t.y + 50 + i * (token + 14) }
        );
      }
      t.out = narrow ? 36 + token + 10 : 50 + MAX * (token + 14) + 4;
      trayRef.current = t;
      setTray(t);
      const area = narrow
        ? { x: 6, y: 6, w: W - 12, h: H - 244 }
        : { x: 10, y: 10, w: W - 280, h: H - 20 };
      const cols = Math.max(3, Math.floor(area.w / (token * 1.28)));
      const rows = Math.ceil(SKILLS.length / cols);
      const cw = area.w / cols;
      const ch = area.h / rows;
      const homes: Record<string, Home> = {};
      SKILLS.forEach((s, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const jx = (seeded(i + 1) - 0.5) * Math.max(0, cw - token) * 0.8;
        const jy = (seeded(i + 40) - 0.5) * Math.max(0, ch - token) * 0.8;
        homes[s.key] = {
          x: area.x + c * cw + (cw - token) / 2 + jx,
          y: area.y + r * ch + (ch - token) / 2 + jy,
          rot: 0,
        };
      });
      scatter.current = homes;
      // tokens already in the tray stay in their slot
      selRef.current.forEach((k, i) => (homes[k] = t.slots[i]));
      return homes;
    },
    bodyOpts: () => ({ collide: true, returnAfter: null }),
    hooks: {
      onRelease: (b, l) => {
        const t = trayRef.current;
        if (!t) return;
        const cx = l.x + b.w / 2;
        const cy = l.y + b.h / 2;
        const inTray =
          cx > t.x && cx < t.x + t.w && cy > t.y && cy < t.y + t.h;
        if (inTray) toggle(b.id, true);
        else if (selRef.current.includes(b.id)) toggle(b.id, false);
      },
      onTap: (b) => toggle(b.id),
    },
  });

  // keep bodies in sync with the selection
  useEffect(() => {
    const w = worldRef.current;
    const t = trayRef.current;
    if (!w || !t) return;
    w.bodies.forEach((b) => {
      const i = sel.indexOf(b.id);
      if (i >= 0) {
        b.pinned = true;
        w.setHome(b.id, t.slots[i]);
      } else if (b.pinned) {
        b.pinned = false;
        const home = scatter.current[b.id];
        // dropped out of the tray: stays where it was thrown, else goes home
        if (b.releaseAt === 0 && home) w.setHome(b.id, home);
        else if (home) {
          b.hx = home.x;
          b.hy = home.y;
        }
      }
    });
    if (sel.length >= 2) mark("skills");
  }, [sel, mark, worldRef]);

  const matches = useMemo(
    () =>
      sel.length
        ? works.filter((w) => sel.every((k) => w.technos.includes(k)))
        : [],
    [sel]
  );

  return (
    <div className="skills" ref={rootRef}>
      {tray && (
        <div
          className={`tray${sel.length ? " has" : ""}`}
          style={{ left: tray.x, top: tray.y, width: tray.w, height: tray.h }}
        >
          <span className="tray-label">Combinateur</span>
          {tray.slots.map((s, i) => (
            <span
              key={i}
              className="slot"
              style={{ left: s.x - tray.x, top: s.y - tray.y }}
              aria-hidden="true"
            />
          ))}
          <div className="tray-out" aria-live="polite" style={{ top: tray.out }}>
            {sel.length === 0 && (
              <p className="muted">
                Dépose 2 ou 3 jetons ici (ou touche-les) pour voir les projets
                qui les combinent.
              </p>
            )}
            {sel.length > 0 && (
              <>
                <p className="tray-sum">
                  {sel.map((k) => SKILL_NAME[k]).join(" + ")} ={" "}
                  <b>
                    {matches.length} projet{matches.length > 1 ? "s" : ""}
                  </b>
                </p>
                {matches.length === 0 ? (
                  <p className="muted">Pas encore de projet avec ce combo. Un défi ?</p>
                ) : (
                  <ul>
                    {matches.slice(0, 6).map((w) => (
                      <li key={w.name}>
                        <button type="button" onClick={() => showProject(w.name, true)}>
                          {w.name} →
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <button type="button" className="link" onClick={() => setSel([])}>
                  Vider
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {SKILLS.map((s) => (
        <button
          key={s.key}
          type="button"
          data-body={s.key}
          className={`token${sel.includes(s.key) ? " on" : ""}`}
          aria-pressed={sel.includes(s.key)}
          aria-label={s.name}
        >
          <span className="token-ic">{technosIcons[s.key]}</span>
          <span className="token-name">{s.name}</span>
        </button>
      ))}
    </div>
  );
}
