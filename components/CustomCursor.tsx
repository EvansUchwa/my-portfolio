"use client";

import { useEffect, useRef } from "react";

/** Anneau qui suit la souris avec un léger retard et grossit sur les éléments tactiles.
 *  Uniquement sur souris / trackpad (jamais sur écran tactile). */
export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;
    const el = ref.current!;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add("on");
      const t = e.target as HTMLElement;
      el.classList.toggle("hover", !!t.closest("a, button, [data-ripple], [data-tilt] img"));
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onDown = () => el.classList.add("down");
    const onUp = () => el.classList.remove("down");
    const onLeave = () => el.classList.remove("on");
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <div className="cursor-ring" ref={ref} aria-hidden />;
}
