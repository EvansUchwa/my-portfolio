"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STATIONS, StationId, WORLD } from "./data";
import { TableContext, TableCtx } from "./context";
import { clamp } from "./physics";
import Hero from "./stations/Hero";
import Skills from "./stations/Skills";
import Projects from "./stations/Projects";
import Ribbon from "./stations/Ribbon";
import Contact from "./stations/Contact";

const VIEWS: Record<StationId, () => JSX.Element> = {
  hero: Hero,
  skills: Skills,
  projects: Projects,
  ribbon: Ribbon,
  contact: Contact,
};

type Cam = { x: number; y: number; s: number };
type CamApi = {
  focus: (id: StationId) => void;
  overview: () => void;
  zoom: (f: number) => void;
};

const HUD_H = 64;

export default function GameTable() {
  const [mode, setMode] = useState<"desk" | "stack" | null>(null);
  const [done, setDone] = useState<Set<StationId>>(() => new Set());
  const [screen, setScreen] = useState<string | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const [egg, setEgg] = useState<"locked" | "open" | "seen">("locked");
  const camApi = useRef<CamApi | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px), (max-height: 540px)");
    const apply = () => setMode(mq.matches ? "stack" : "desk");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (mode) document.documentElement.dataset.mode = mode;
  }, [mode]);

  const mark = useCallback((id: StationId) => {
    setDone((d) => (d.has(id) ? d : new Set(d).add(id)));
  }, []);

  useEffect(() => {
    if (done.size === STATIONS.length && egg === "locked") {
      const t = window.setTimeout(() => setEgg("open"), 1900);
      return () => window.clearTimeout(t);
    }
  }, [done, egg]);

  const goTo = useCallback(
    (id: StationId) => {
      if (mode === "desk") camApi.current?.focus(id);
      else
        document
          .getElementById("st-" + id)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [mode]
  );

  const showProject = useCallback(
    (name: string | null, travel = false) => {
      setScreen(name);
      if (name && travel) {
        mark("projects");
        goTo("projects");
      }
    },
    [goTo, mark]
  );

  const startTour = useCallback(() => setTour(0), []);

  useEffect(() => {
    if (tour === null) return;
    goTo(STATIONS[tour].id);
  }, [tour, goTo]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTour(null);
        setEgg((g) => (g === "open" ? "seen" : g));
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const ctx: TableCtx = useMemo(
    () => ({
      mode: mode ?? "stack",
      done,
      mark,
      goTo,
      screen,
      showProject,
      startTour,
    }),
    [mode, done, mark, goTo, screen, showProject, startTour]
  );

  if (!mode)
    return (
      <div className="table-boot" aria-hidden="true">
        <span>Mise en place de la table…</span>
      </div>
    );

  return (
    <TableContext.Provider value={ctx}>
      <div className={`game game-${mode}`}>
        <Hud
          mode={mode}
          done={done}
          goTo={goTo}
          startTour={startTour}
          camApi={camApi}
          unlocked={egg !== "locked"}
        />
        {mode === "desk" ? <Desk camApi={camApi} done={done} /> : <Stack done={done} />}
        {tour !== null && (
          <TourBubble
            i={tour}
            onPrev={() => setTour((t) => (t! > 0 ? t! - 1 : t))}
            onNext={() =>
              setTour((t) => (t! < STATIONS.length - 1 ? t! + 1 : null))
            }
            onClose={() => setTour(null)}
          />
        )}
        {egg === "open" && <Egg onClose={() => setEgg("seen")} goTo={goTo} />}
      </div>
    </TableContext.Provider>
  );
}

/* ------------------------------------------------------------------ */

function Mat({
  id,
  done,
  style,
}: {
  id: StationId;
  done: boolean;
  style?: React.CSSProperties;
}) {
  const st = STATIONS.find((s) => s.id === id)!;
  const View = VIEWS[id];
  return (
    <section
      id={"st-" + id}
      className={`mat mat-${id}${done ? " is-done" : ""}`}
      style={style}
      aria-labelledby={"st-" + id + "-t"}
    >
      <header className="mat-head">
        <span className="mat-n">{st.n}</span>
        <h2 id={"st-" + id + "-t"}>{st.title}</h2>
        <span className="mat-hint">{st.hint}</span>
        <span className="mat-check" aria-label={done ? "exploré" : "à explorer"}>
          {done ? "✓" : ""}
        </span>
      </header>
      <div className="mat-body">
        <View />
      </div>
    </section>
  );
}

/* ---------------------------- desktop ------------------------------ */

function Desk({
  camApi,
  done,
}: {
  camApi: React.MutableRefObject<CamApi | null>;
  done: Set<StationId>;
}) {
  const vpRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const cam = useRef<Cam>({ x: 0, y: 0, s: 1 });
  const [mini, setMini] = useState<Cam & { vw: number; vh: number }>({
    x: 0,
    y: 0,
    s: 1,
    vw: 1,
    vh: 1,
  });
  const rafMini = useRef(0);

  const apply = useCallback((glide = false) => {
    const w = worldRef.current;
    const vp = vpRef.current;
    if (!w || !vp) return;
    const c = cam.current;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    c.x = clamp(c.x, vw * 0.5 - WORLD.w * c.s, vw * 0.5);
    c.y = clamp(c.y, vh * 0.5 - WORLD.h * c.s, vh * 0.5);
    w.classList.toggle("glide", glide);
    w.style.transform = `translate3d(${c.x}px, ${c.y}px, 0) scale(${c.s})`;
    cancelAnimationFrame(rafMini.current);
    rafMini.current = requestAnimationFrame(() =>
      setMini({ ...c, vw, vh })
    );
  }, []);

  const fitRect = useCallback(
    (r: { x: number; y: number; w: number; h: number }, max = 1.1) => {
      const vp = vpRef.current!;
      const vw = vp.clientWidth;
      const vh = vp.clientHeight - HUD_H;
      const pad = 40;
      const s = clamp(Math.min((vw - pad * 2) / r.w, (vh - pad * 2) / r.h), 0.25, max);
      cam.current = {
        s,
        x: vw / 2 - (r.x + r.w / 2) * s,
        y: HUD_H + vh / 2 - (r.y + r.h / 2) * s,
      };
      apply(true);
    },
    [apply]
  );

  useEffect(() => {
    camApi.current = {
      focus: (id) => fitRect(STATIONS.find((s) => s.id === id)!.desk),
      overview: () => fitRect({ x: 0, y: 0, ...{ w: WORLD.w, h: WORLD.h } }),
      zoom: (f) => {
        const vp = vpRef.current!;
        zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, f, true);
      },
    };
    const hero = STATIONS[0].desk;
    // open on the name, with the neighbours peeking in
    fitRect({ x: hero.x - 260, y: hero.y - 40, w: hero.w + 520, h: hero.h + 160 }, 1);
    const onResize = () => apply();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      camApi.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zoomAt = (px: number, py: number, f: number, glide = false) => {
    const c = cam.current;
    const ns = clamp(c.s * f, 0.25, 1.6);
    const k = ns / c.s;
    c.x = px - (px - c.x) * k;
    c.y = py - (py - c.y) * k;
    c.s = ns;
    apply(glide);
  };

  // pan with the background, wheel, keyboard
  useEffect(() => {
    const vp = vpRef.current!;
    let drag: { x: number; y: number; cx: number; cy: number } | null = null;
    const NOPAN =
      "[data-body], button, a, input, textarea, label, .tape-track, .plane, .tray, .screen, .bizcard, .hud, .minimap";
    const down = (e: PointerEvent) => {
      if (e.button > 0) return;
      if ((e.target as HTMLElement).closest(NOPAN)) return;
      drag = { x: e.clientX, y: e.clientY, cx: cam.current.x, cy: cam.current.y };
      vp.setPointerCapture(e.pointerId);
      vp.classList.add("panning");
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      cam.current.x = drag.cx + e.clientX - drag.x;
      cam.current.y = drag.cy + e.clientY - drag.y;
      apply();
    };
    const up = () => {
      drag = null;
      vp.classList.remove("panning");
    };
    const wheel = (e: WheelEvent) => {
      const t = e.target as HTMLElement;
      if (!e.ctrlKey && t.closest("textarea, .scrollable")) return;
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.006));
      } else {
        const unit = e.deltaMode === 1 ? 30 : 1;
        cam.current.x -= (e.shiftKey ? e.deltaY : e.deltaX) * unit;
        cam.current.y -= (e.shiftKey ? 0 : e.deltaY) * unit;
        apply();
      }
    };
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, .tape-track, [data-body]")) return;
      const step = 90;
      const c = cam.current;
      if (e.key === "ArrowLeft") c.x += step;
      else if (e.key === "ArrowRight") c.x -= step;
      else if (e.key === "ArrowUp") c.y += step;
      else if (e.key === "ArrowDown") c.y -= step;
      else if (e.key === "+" || e.key === "=")
        return zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1.2, true);
      else if (e.key === "-")
        return zoomAt(vp.clientWidth / 2, vp.clientHeight / 2, 1 / 1.2, true);
      else return;
      e.preventDefault();
      apply(true);
    };
    vp.addEventListener("pointerdown", down);
    vp.addEventListener("pointermove", move);
    vp.addEventListener("pointerup", up);
    vp.addEventListener("pointercancel", up);
    vp.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", key);
    return () => {
      vp.removeEventListener("pointerdown", down);
      vp.removeEventListener("pointermove", move);
      vp.removeEventListener("pointerup", up);
      vp.removeEventListener("pointercancel", up);
      vp.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const MW = 210;
  const k = MW / WORLD.w;

  return (
    <div className="viewport" ref={vpRef}>
      <div
        className="world"
        ref={worldRef}
        style={{ width: WORLD.w, height: WORLD.h }}
      >
        <div className="world-deco" aria-hidden="true">
          <span className="coffee" />
          <span className="pencil" />
          <span className="dice">⚄</span>
          <span className="table-title">La table d&apos;Evans<small>tout ici se touche, se lance, se déroule</small></span>
        </div>
        {STATIONS.map((s) => (
          <Mat
            key={s.id}
            id={s.id}
            done={done.has(s.id)}
            style={{
              left: s.desk.x,
              top: s.desk.y,
              width: s.desk.w,
              height: s.desk.h,
            }}
          />
        ))}
      </div>

      <nav className="minimap" aria-label="Plan de la table" style={{ width: MW, height: WORLD.h * k }}>
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={done.has(s.id) ? "done" : ""}
            style={{
              left: s.desk.x * k,
              top: s.desk.y * k,
              width: s.desk.w * k,
              height: s.desk.h * k,
            }}
            onClick={() => camApi.current?.focus(s.id)}
            aria-label={`Aller à ${s.title}`}
          >
            {s.n}
          </button>
        ))}
        <span
          className="minimap-view"
          style={{
            left: (-mini.x / mini.s) * k,
            top: (-mini.y / mini.s) * k,
            width: (mini.vw / mini.s) * k,
            height: (mini.vh / mini.s) * k,
          }}
        />
      </nav>
    </div>
  );
}

/* ----------------------------- mobile ------------------------------ */

function Stack({ done }: { done: Set<StationId> }) {
  const [active, setActive] = useState<StationId>("hero");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting)
            setActive(e.target.id.replace("st-", "") as StationId);
        });
      },
      { threshold: 0.5 }
    );
    STATIONS.forEach((s) => {
      const el = document.getElementById("st-" + s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return (
    <div className="stack">
      {STATIONS.map((s) => (
        <Mat key={s.id} id={s.id} done={done.has(s.id)} />
      ))}
      <footer className="stack-foot">
        © {new Date().getFullYear()} Evans Djossouvi · fait à la main, sans
        moteur 3D
      </footer>
      <nav className="stack-dots" aria-label="Sections">
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`${active === s.id ? "on" : ""}${done.has(s.id) ? " done" : ""}`}
            aria-label={s.title}
            onClick={() =>
              document
                .getElementById("st-" + s.id)
                ?.scrollIntoView({ behavior: "smooth" })
            }
          />
        ))}
      </nav>
    </div>
  );
}

/* ------------------------------ HUD -------------------------------- */

function Hud({
  mode,
  done,
  goTo,
  startTour,
  camApi,
  unlocked,
}: {
  mode: "desk" | "stack";
  done: Set<StationId>;
  goTo: (id: StationId) => void;
  startTour: () => void;
  camApi: React.MutableRefObject<CamApi | null>;
  unlocked: boolean;
}) {
  return (
    <header className="hud">
      <div className="hud-brand">
        <b>Evans Djossouvi</b>
        <span>développeur fullstack</span>
      </div>
      <div className="hud-progress" title="Sections explorées">
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={done.has(s.id) ? "done" : ""}
            onClick={() => goTo(s.id)}
            aria-label={`${s.title}${done.has(s.id) ? " (exploré)" : ""}`}
          >
            <span>{s.n}</span>
            {mode === "desk" && <em>{s.title}</em>}
          </button>
        ))}
        <small>
          {done.size}/{STATIONS.length}
        </small>
      </div>
      <div className="hud-actions">
        {unlocked && (
          <button
            type="button"
            className="btn btn-sm btn-gold"
            onClick={() => window.dispatchEvent(new Event("table:shake"))}
          >
            ⚄ Secouer
          </button>
        )}
        <button type="button" className="btn btn-sm btn-primary" onClick={startTour}>
          ▶ {mode === "desk" ? "Visite guidée" : "Visite"}
        </button>
        {mode === "desk" && (
          <>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => camApi.current?.overview()}>
              Vue d&apos;ensemble
            </button>
            <button type="button" className="btn btn-sm btn-ghost btn-sq" onClick={() => camApi.current?.zoom(1 / 1.25)} aria-label="Dézoomer">
              −
            </button>
            <button type="button" className="btn btn-sm btn-ghost btn-sq" onClick={() => camApi.current?.zoom(1.25)} aria-label="Zoomer">
              +
            </button>
          </>
        )}
      </div>
    </header>
  );
}

function TourBubble({
  i,
  onPrev,
  onNext,
  onClose,
}: {
  i: number;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}) {
  const s = STATIONS[i];
  const last = i === STATIONS.length - 1;
  return (
    <div className="tour" role="dialog" aria-label="Visite guidée" key={s.id}>
      <div className="tour-top">
        <span className="tour-step">
          {i + 1}/{STATIONS.length} · {s.title}
        </span>
        <button type="button" className="tour-x" onClick={onClose} aria-label="Quitter la visite">
          ×
        </button>
      </div>
      <p>{s.tour}</p>
      <div className="tour-nav">
        <button type="button" className="btn btn-sm btn-ghost" onClick={onPrev} disabled={i === 0}>
          ← Précédent
        </button>
        <button type="button" className="btn btn-sm btn-primary" onClick={onNext}>
          {last ? "Terminer" : "Suivant →"}
        </button>
      </div>
    </div>
  );
}

function Egg({
  onClose,
  goTo,
}: {
  onClose: () => void;
  goTo: (id: StationId) => void;
}) {
  const bits = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => ({
        l: (i * 37) % 100,
        d: (i % 9) * 0.08,
        c: ["#ff6a3d", "#f5b83d", "#6fe0c0", "#f4ecdc"][i % 4],
        r: (i * 53) % 360,
      })),
    []
  );
  return (
    <div className="egg" role="dialog" aria-modal="true" aria-labelledby="egg-t">
      <div className="confetti" aria-hidden="true">
        {bits.map((b, i) => (
          <i
            key={i}
            style={{
              left: b.l + "%",
              background: b.c,
              animationDelay: b.d + "s",
              transform: `rotate(${b.r}deg)`,
            }}
          />
        ))}
      </div>
      <div className="egg-card">
        <span className="egg-medal" aria-hidden="true">★</span>
        <h2 id="egg-t">Table complète !</h2>
        <p>
          Tu as tout touché, tout lancé, tout déroulé. Tu viens de débloquer le
          bouton <b>⚄ Secouer</b> en haut : essaie-le.
        </p>
        <div className="egg-actions">
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              onClose();
              window.dispatchEvent(new Event("table:shake"));
            }}
          >
            ⚄ Secouer la table
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              onClose();
              goTo("contact");
            }}
          >
            On travaille ensemble ?
          </button>
        </div>
      </div>
    </div>
  );
}
