"use client";

import { useEffect } from "react";

type Body = { x: number; y: number; p: number; vx: number; vy: number; vp: number; tx: number; ty: number; tp: number };

/**
 * Surface tactile : toute matière marquée data-tactile s'incline vers le doigt
 * ou la souris, se creuse à la pression et revient avec un petit ressort.
 * Un seul jeu d'écouteurs délégués pour toute la page.
 */
export default function Tactile() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bodies = new Map<HTMLElement, Body>();
    let hovered: HTMLElement | null = null;
    let raf = 0;

    const get = (el: HTMLElement) => {
      let b = bodies.get(el);
      if (!b) {
        b = { x: 0, y: 0, p: 0, vx: 0, vy: 0, vp: 0, tx: 0, ty: 0, tp: 0 };
        bodies.set(el, b);
      }
      return b;
    };
    const tick = () => {
      raf = 0;
      bodies.forEach((b, el) => {
        // Ressort amorti : la matière dépasse un peu puis se pose.
        b.vx = (b.vx + (b.tx - b.x) * 0.14) * 0.76;
        b.vy = (b.vy + (b.ty - b.y) * 0.14) * 0.76;
        b.vp = (b.vp + (b.tp - b.p) * 0.2) * 0.7;
        b.x += b.vx;
        b.y += b.vy;
        b.p += b.vp;
        const still =
          Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.vp) < 0.002 &&
          Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) + Math.abs(b.tp - b.p) < 0.002;
        if (still && b.tx === 0 && b.ty === 0 && b.tp === 0) {
          el.style.removeProperty("transform");
          el.style.removeProperty("--press");
          bodies.delete(el);
          return;
        }
        el.style.transform = `perspective(800px) rotateX(${(-b.y * 7).toFixed(2)}deg) rotateY(${(b.x * 7).toFixed(2)}deg) scale(${(1 - b.p * 0.035).toFixed(4)})`;
        el.style.setProperty("--press", b.p.toFixed(3));
      });
      if (bodies.size) raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const aim = (el: HTMLElement, e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      const b = get(el);
      b.tx = Math.max(-1, Math.min(1, nx));
      b.ty = Math.max(-1, Math.min(1, ny));
      el.style.setProperty("--mx", ((nx + 1) * 50).toFixed(1) + "%");
      el.style.setProperty("--my", ((ny + 1) * 50).toFixed(1) + "%");
      run();
    };
    const release = (el: HTMLElement | null) => {
      if (!el) return;
      const b = get(el);
      b.tx = b.ty = b.tp = 0;
      run();
    };
    const find = (t: EventTarget | null) =>
      (t instanceof Element ? t.closest("[data-tactile]") : null) as HTMLElement | null;

    const move = (e: PointerEvent) => {
      const el = find(e.target);
      if (el !== hovered) {
        release(hovered);
        hovered = el;
      }
      if (el && (e.pointerType === "mouse" || e.buttons)) aim(el, e);
    };
    const down = (e: PointerEvent) => {
      const el = find(e.target);
      if (!el) return;
      hovered = el;
      aim(el, e);
      get(el).tp = 1;
    };
    const up = () => {
      if (!hovered) return;
      const b = get(hovered);
      b.tp = 0;
      if (!matchMedia("(hover: hover)").matches) release(hovered);
      run();
    };
    const leave = () => {
      release(hovered);
      hovered = null;
    };

    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", leave, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
