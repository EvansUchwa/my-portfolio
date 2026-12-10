"use client";

import { useEffect, useRef } from "react";
import type { SheetApi } from "./engine";

/**
 * Fixed background stage holding the folding sheet.
 * - The WebGL engine (≈4 kB gzip) is loaded only once the page is idle.
 * - Weak devices, "save data" and missing WebGL keep the static paper bird
 *   that is already in the hero HTML: nothing else is downloaded.
 */
export default function SheetStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const root = document.documentElement;

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const weak =
      nav.connection?.saveData ||
      (nav.deviceMemory !== undefined && nav.deviceMemory < 2) ||
      (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 3);
    if (weak) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let api: SheetApi | null = null;
    let disposed = false;
    const cleanups: Array<() => void> = [];
    const on = <K extends keyof WindowEventMap>(
      type: K,
      fn: (e: WindowEventMap[K]) => void,
      opts: AddEventListenerOptions = { passive: true }
    ) => {
      window.addEventListener(type, fn, opts);
      cleanups.push(() => window.removeEventListener(type, fn, opts));
    };

    function fallback() {
      api?.destroy();
      api = null;
      root.classList.remove("has-sheet");
    }

    function readColors() {
      const cs = getComputedStyle(root);
      api?.setColors(
        cs.getPropertyValue("--sheet-front") || "#fbf9f4",
        cs.getPropertyValue("--sheet-back") || "#eee6d6",
        parseFloat(cs.getPropertyValue("--sheet-light")) || 0.55
      );
    }

    let sections: HTMLElement[] = [];
    let ticking = false;
    function measure() {
      ticking = false;
      if (!api) return;
      const mid = window.innerHeight * 0.5;
      let s = 0;
      for (let i = 0; i < sections.length; i++) {
        const r = sections[i].getBoundingClientRect();
        if (r.top <= mid) {
          const p = (mid - r.top) / Math.max(r.height, 1);
          // hold the shape while the section is read, fold on the way out
          s = i + Math.min(1, Math.max(0, (p - 0.62) / 0.38));
        }
      }
      api.setProgress(Math.min(s, sections.length - 1));
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };

    function layout() {
      if (!api) return;
      const wide = window.innerWidth >= 960;
      api.setLayout(wide ? { x: 0.5, y: 0, scale: 0.8 } : { x: 0, y: 0.4, scale: 0.55 });
      onScroll();
    }

    async function start() {
      if (disposed) return;
      const { createSheet } = await import("./engine");
      if (disposed) return;
      api = createSheet(canvas!, { reducedMotion, onSlow: fallback });
      if (!api) return;
      root.classList.add("has-sheet");
      sections = Array.from(document.querySelectorAll<HTMLElement>("[data-fold]"));
      readColors();
      layout();

      on("scroll", onScroll);
      on("resize", layout);

      // the bird follows the cursor…
      on("pointermove", (e) => {
        if (e.pointerType === "mouse") {
          api?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        }
      });
      // …or the tilt of the phone
      on("deviceorientation", (e) => {
        if (e.gamma == null || e.beta == null) return;
        api?.setPointer(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
      });

      // touch the paper: it crumples under the finger or the mouse
      let pressing = false;
      on("pointerdown", (e) => {
        const t = e.target as HTMLElement;
        if (t.closest("a, button, input, textarea, label, [data-stack]")) return;
        pressing = !!api?.poke(e.clientX, e.clientY, 1.2);
        if (pressing) askTiltPermission();
      });
      on("pointermove", (e) => {
        if (pressing) api?.poke(e.clientX, e.clientY, 0.35);
      });
      on("pointerup", () => (pressing = false));
      on("pointercancel", () => (pressing = false));

      on("feuille:envoyee" as keyof WindowEventMap, () => api?.closeEnvelope());

      const mo = new MutationObserver(readColors);
      mo.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
      cleanups.push(() => mo.disconnect());
    }

    let tiltAsked = false;
    function askTiltPermission() {
      const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (tiltAsked || typeof DOE?.requestPermission !== "function") return;
      tiltAsked = true;
      DOE.requestPermission().catch(() => {});
    }

    // load after the page is interactive: the 3D never blocks content
    const idle = (cb: () => void) => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 2000 });
      else setTimeout(cb, 600);
    };
    if (document.readyState === "complete") idle(start);
    else on("load", () => idle(start), { once: true });

    return () => {
      disposed = true;
      cleanups.forEach((c) => c());
      api?.destroy();
      root.classList.remove("has-sheet");
    };
  }, []);

  return (
    <div className="stage" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
