"use client";

import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "../data";
import { clamp } from "../physics";
import { useTable } from "../context";

const TIP = 70;

export default function Ribbon() {
  const { mark, goTo } = useTable();
  const trackRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const reelRef = useRef<HTMLDivElement>(null);
  const st = useRef({ L: TIP, v: 0, S: 1000, CH: 300, raf: 0 });
  const [touched, setTouched] = useState(false);
  const primed = useRef(false);
  const [count, setCount] = useState(0);
  const [cw, setCw] = useState(300);

  const paint = () => {
    const s = st.current;
    if (clipRef.current) clipRef.current.style.width = s.L + "px";
    if (reelRef.current)
      reelRef.current.style.setProperty("--spin", (s.L * 0.9).toFixed(1) + "deg");
    const n = clamp(Math.floor((s.L - TIP + s.CH * 0.6) / s.CH), 0, CHAPTERS.length);
    setCount(n);
    if (s.L >= s.S - s.CH * 0.4) mark("ribbon");
  };

  const animateTo = (target: number) => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    const step = () => {
      s.L += (target - s.L) * 0.12;
      if (Math.abs(target - s.L) < 0.5) s.L = target;
      paint();
      if (s.L !== target) s.raf = requestAnimationFrame(step);
    };
    step();
  };

  const coast = () => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    const step = () => {
      s.L += s.v;
      s.v *= 0.93;
      if (s.L > s.S) (s.L += (s.S - s.L) * 0.3), (s.v *= 0.5);
      if (s.L < TIP * 0.6) (s.L += (TIP * 0.6 - s.L) * 0.3), (s.v *= 0.5);
      paint();
      if (Math.abs(s.v) > 0.2 || s.L > s.S + 0.5 || s.L < TIP * 0.6 - 0.5)
        s.raf = requestAnimationFrame(step);
    };
    step();
  };

  useEffect(() => {
    const track = trackRef.current!;
    const ro = new ResizeObserver(() => {
      const CH = track.clientWidth < 520 ? 236 : 300;
      st.current.CH = CH;
      st.current.S = TIP + CHAPTERS.length * CH + 20;
      setCw(CH);
      // start with the first chapter already pulled out, so it reads as a tape
      if (!primed.current) {
        primed.current = true;
        st.current.L = TIP + CH;
      }
      paint();
    });
    ro.observe(track);

    let drag = false;
    let x0 = 0;
    let L0 = 0;
    let samples: { L: number; t: number }[] = [];
    const scale = () => {
      const r = track.getBoundingClientRect();
      return r.width / (track.offsetWidth || 1) || 1;
    };
    const down = (e: PointerEvent) => {
      if (e.button > 0) return;
      e.stopPropagation();
      drag = true;
      track.setPointerCapture(e.pointerId);
      cancelAnimationFrame(st.current.raf);
      x0 = e.clientX;
      L0 = st.current.L;
      samples = [{ L: L0, t: performance.now() }];
      track.classList.add("pulling");
      setTouched(true);
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const s = st.current;
      let L = L0 + (x0 - e.clientX) / scale();
      if (L > s.S) L = s.S + (L - s.S) * 0.3;
      if (L < TIP * 0.6) L = TIP * 0.6 + (L - TIP * 0.6) * 0.3;
      s.L = L;
      const t = performance.now();
      samples.push({ L, t });
      while (samples.length > 2 && t - samples[0].t > 90) samples.shift();
      paint();
    };
    const up = () => {
      if (!drag) return;
      drag = false;
      track.classList.remove("pulling");
      const a = samples[0];
      const b = samples[samples.length - 1];
      const dt = Math.max(16, performance.now() - a.t);
      st.current.v = clamp(((b.L - a.L) / dt) * 16.7, -60, 60);
      coast();
    };
    const key = (e: KeyboardEvent) => {
      const s = st.current;
      if (e.key === "ArrowLeft") animateTo(clamp(s.L + s.CH, TIP, s.S));
      else if (e.key === "ArrowRight") animateTo(clamp(s.L - s.CH, TIP, s.S));
      else return;
      e.preventDefault();
    };
    track.addEventListener("pointerdown", down);
    track.addEventListener("pointermove", move);
    track.addEventListener("pointerup", up);
    track.addEventListener("pointercancel", up);
    track.addEventListener("keydown", key);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(st.current.raf);
      track.removeEventListener("pointerdown", down);
      track.removeEventListener("pointermove", move);
      track.removeEventListener("pointerup", up);
      track.removeEventListener("pointercancel", up);
      track.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="ribbon">
      <div
        className="tape-track"
        ref={trackRef}
        tabIndex={0}
        aria-label="Ruban du parcours. Flèche gauche pour dérouler."
      >
        <div className="tape-clip" ref={clipRef}>
          <div className="tape" style={{ ["--ch" as string]: cw + "px" }}>
            <div className="tape-tip" aria-hidden="true">
              <span>←</span>
              <small>tire</small>
            </div>
            {CHAPTERS.map((c, i) => (
              <article key={c.title} className="chapter">
                <span className="chapter-k">
                  {String(i + 1).padStart(2, "0")} · {c.k}
                </span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                {i === CHAPTERS.length - 1 && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => goTo("contact")}
                  >
                    Lancer un avion →
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
        {!touched && (
          <p className="tape-help" aria-hidden="true">
            ← Attrape le ruban et tire-le vers la gauche
          </p>
        )}
      </div>
      <div className="reel-wrap">
        <div className="reel" ref={reelRef} aria-hidden="true">
          <span className="reel-hub" />
        </div>
        <p className="reel-count">
          <b>{count}</b>/{CHAPTERS.length}
          <br />
          déroulés
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => animateTo(TIP)}
        >
          Rembobiner
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => animateTo(st.current.S)}
        >
          Tout dérouler
        </button>
      </div>
    </div>
  );
}
