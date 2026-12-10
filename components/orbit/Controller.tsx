"use client";

import { useEffect } from "react";
import { escales } from "./content";
import { dayPhase, emitOrbit, orbit } from "./state";

/**
 * Un seul écouteur de scroll et de pointeur pour toute la page.
 * Écrit l'avancement sur le fil (--stop, data-escale) et nourrit la scène 3D.
 */
export default function Controller() {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.phase = dayPhase();

    const sections = escales
      .map((e) => document.getElementById(e.id))
      .filter(Boolean) as HTMLElement[];
    let tops: number[] = [];
    const measure = () => {
      tops = sections.map((s) => s.offsetTop - window.innerHeight * 0.35);
      tops[0] = 0;
    };

    let ticking = false;
    let tx = 0,
      ty = 0,
      anim = 0;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      let stop = 0;
      for (let i = 0; i < tops.length - 1; i++) {
        if (y >= tops[i]) {
          stop = i + Math.min(1, (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]));
        }
      }
      const max = root.scrollHeight - window.innerHeight;
      if (y >= max - 2) stop = tops.length - 1;
      orbit.stop = stop;
      root.style.setProperty("--stop", stop.toFixed(3));
      root.style.setProperty("--trail", (stop / (tops.length - 1)).toFixed(4));
      const active = escales[Math.round(stop)]?.id;
      if (active && root.dataset.escale !== active) root.dataset.escale = active;
      emitOrbit();
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    // Pointeur et gyroscope : on lisse avec une petite inertie.
    const ease = () => {
      orbit.px += (tx - orbit.px) * 0.08;
      orbit.py += (ty - orbit.py) * 0.08;
      root.style.setProperty("--px", orbit.px.toFixed(3));
      root.style.setProperty("--py", orbit.py.toFixed(3));
      emitOrbit();
      anim = Math.abs(tx - orbit.px) + Math.abs(ty - orbit.py) > 0.001 ? requestAnimationFrame(ease) : 0;
    };
    const kick = () => {
      if (!anim) anim = requestAnimationFrame(ease);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      kick();
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      kick();
    };

    measure();
    update();
    const ro = new ResizeObserver(() => {
      measure();
      update();
    });
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("deviceorientation", onTilt, { passive: true });

    // Arrivée à chaque escale : les blocs « s'amarrent » quand ils entrent à l'écran.
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-docked");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
    );
    document.querySelectorAll(".dock-in").forEach((el) => io.observe(el));

    return () => {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(anim);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return null;
}
