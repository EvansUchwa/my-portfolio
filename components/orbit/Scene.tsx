"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Le décor : d'abord un noyau en CSS (instantané, sans JS lourd),
 * puis, si l'appareil le permet, la scène WebGL chargée à la demande.
 */
export default function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak =
      reduce ||
      nav.connection?.saveData ||
      (nav.deviceMemory !== undefined && nav.deviceMemory < 3) ||
      (nav.hardwareConcurrency || 4) < 4 ||
      new URLSearchParams(location.search).has("lite");
    if (weak) {
      document.documentElement.dataset.scene = "lite";
      return;
    }

    let stop: (() => void) | undefined;
    let cancelled = false;
    const go = () =>
      import("./engine").then(({ startEngine }) => {
        if (cancelled || !canvas.current) return;
        stop = startEngine(canvas.current, {
          coarse: matchMedia("(pointer: coarse)").matches,
          onFail: () => {
            setLive(false);
            document.documentElement.dataset.scene = "lite";
          },
        });
        requestAnimationFrame(() => setLive(true));
      });

    // On attend que la page soit affichée et au repos avant de charger la 3D.
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    };
    const idle = () =>
      w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div className="scene" aria-hidden="true">
      <div className="scene-lite">
        <div className="core-css" />
      </div>
      <canvas ref={canvas} className={live ? "is-live" : ""} />
    </div>
  );
}
