"use client";

import { useEffect } from "react";

/**
 * Moteur de mouvement unique et léger (aucune dépendance) :
 *  - [data-scene]       → --in (0→1 entrée dans l'écran), --p (0→1 traversée), --out (0→1 sortie par le haut)
 *  - [data-parallax=k]  → --py (décalage vertical en px, proportionnel à la distance au centre)
 *  - [data-stack]       → --cover (0→1 : à quel point la carte suivante la recouvre)
 *  - [data-scrub]       → --k (0→1 pendant que l'élément monte de 92 % à 38 % de l'écran)
 *  - [data-reveal]      → classe .is-in une fois visible (transitions CSS, décalées par --i)
 *  - :root              → --scroll (px), --sp (0→1 de toute la page), --vel (vitesse lissée)
 *  - Surfaces tactiles  → [data-ripple] onde au toucher, [data-tilt] inclinaison 3D + reflet,
 *                         [data-magnetic] attraction du pointeur, vibration légère sur mobile.
 * Avec prefers-reduced-motion : tout est figé à l'état final.
 */
export default function MotionRoot() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const r3 = (v: number) => Math.round(v * 1000) / 1000;

    let scenes: HTMLElement[] = [];
    let parallax: HTMLElement[] = [];
    let stacks: HTMLElement[] = [];
    let scrubs: HTMLElement[] = [];
    const visible = new Set<HTMLElement>();
    const last = new WeakMap<HTMLElement, Record<string, number>>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) visible.add(el);
          else visible.delete(el);
        }
        tick();
      },
      { rootMargin: "50% 0px 50% 0px" }
    );

    const revealIO = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            revealIO.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 }
    );

    function collect() {
      io.disconnect();
      visible.clear();
      scenes = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
      stacks = Array.from(document.querySelectorAll<HTMLElement>("[data-stack]"));
      scrubs = Array.from(document.querySelectorAll<HTMLElement>("[data-scrub]"));
      [...scenes, ...parallax, ...stacks, ...scrubs].forEach((el) => io.observe(el));
      document
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")
        .forEach((el) => (reduce.matches ? el.classList.add("is-in") : revealIO.observe(el)));
    }

    function setVar(el: HTMLElement, name: string, v: number) {
      const val = r3(v);
      let rec = last.get(el);
      if (!rec) last.set(el, (rec = {}));
      if (rec[name] === val) return; // rien n'a changé : on n'écrit pas le style
      rec[name] = val;
      el.style.setProperty(name, String(val));
    }

    let lastY = window.scrollY;
    let vel = 0;
    let raf = 0;

    function frame() {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      vel += (y - lastY - vel) * 0.25;
      lastY = y;
      root.style.setProperty("--scroll", String(Math.round(y)));
      root.style.setProperty("--sp", String(r3(y / max)));
      root.style.setProperty("--vel", String(r3(clamp(vel / 60, -1, 1))));

      if (reduce.matches) return;

      for (const el of Array.from(visible)) {
        const r = el.getBoundingClientRect();
        if (el.hasAttribute("data-scene")) {
          setVar(el, "--in", clamp((vh - r.top) / Math.min(vh, r.height || vh)));
          setVar(el, "--p", clamp(-r.top / Math.max(1, r.height - vh)));
          setVar(el, "--out", clamp(-r.top / Math.min(vh, r.height || vh)));
        }
        if (el.hasAttribute("data-parallax")) {
          const k = parseFloat(el.dataset.parallax || "0.2");
          const c = r.top + r.height / 2 - vh / 2;
          el.style.setProperty("--py", (Math.round(-c * k * 10) / 10) + "px");
        }
        if (el.hasAttribute("data-scrub")) {
          // 0 quand le haut de l'élément est à 92 % de l'écran, 1 quand il atteint 38 %
          setVar(el, "--k", clamp((vh * 0.92 - r.top) / (vh * 0.54)));
        }
        if (el.hasAttribute("data-stack")) {
          const next = el.nextElementSibling as HTMLElement | null;
          if (next) {
            const nr = next.getBoundingClientRect();
            setVar(el, "--cover", clamp((r.top + r.height - nr.top) / r.height));
          }
        }
      }
      if (Math.abs(vel) > 0.05) tick();
    }

    function tick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    function applyReduce() {
      root.classList.toggle("rm", reduce.matches);
      if (reduce.matches) {
        scenes.forEach((el) => {
          el.style.setProperty("--in", "1");
          el.style.setProperty("--p", "0");
          el.style.setProperty("--out", "0");
        });
        stacks.forEach((el) => el.style.setProperty("--cover", "0"));
        scrubs.forEach((el) => el.style.setProperty("--k", "1"));
        parallax.forEach((el) => el.style.setProperty("--py", "0px"));
        document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
      }
      tick();
    }

    collect();
    applyReduce();
    root.classList.add("motion-ready");

    // Ré-analyse quand le DOM change (filtre des projets, formulaire envoyé…)
    let mt = 0;
    const mo = new MutationObserver(() => {
      clearTimeout(mt);
      mt = window.setTimeout(() => {
        collect();
        if (reduce.matches) applyReduce();
        tick();
      }, 80);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    reduce.addEventListener("change", applyReduce);

    /* ---------- Surfaces tactiles ---------- */
    const buzz = () => {
      if (!fine.matches && "vibrate" in navigator) {
        try {
          navigator.vibrate(6);
        } catch {}
      }
    };

    function onDown(e: PointerEvent) {
      const t = e.target as HTMLElement;
      const host = t.closest<HTMLElement>("[data-ripple]");
      if (!host) return;
      buzz();
      if (reduce.matches) return;
      const r = host.getBoundingClientRect();
      const size = Math.max(r.width, r.height) * 2.2;
      const s = document.createElement("span");
      s.className = "ripple";
      s.style.width = s.style.height = size + "px";
      s.style.left = e.clientX - r.left - size / 2 + "px";
      s.style.top = e.clientY - r.top - size / 2 + "px";
      host.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }

    let tiltEl: HTMLElement | null = null;
    let magEl: HTMLElement | null = null;
    function onMove(e: PointerEvent) {
      if (reduce.matches) return;
      const t = e.target as HTMLElement;
      const tilt = t.closest<HTMLElement>("[data-tilt]");
      if (tiltEl && tiltEl !== tilt) resetTilt(tiltEl);
      tiltEl = tilt;
      if (tilt && (fine.matches || e.pointerType === "touch")) {
        const r = tilt.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width);
        const y = clamp((e.clientY - r.top) / r.height);
        const k = parseFloat(tilt.dataset.tilt || "10");
        tilt.style.setProperty("--rx", r3((0.5 - y) * k) + "deg");
        tilt.style.setProperty("--ry", r3((x - 0.5) * k) + "deg");
        tilt.style.setProperty("--tx", String(r3(x - 0.5)));
        tilt.style.setProperty("--ty", String(r3(y - 0.5)));
        tilt.style.setProperty("--gx", Math.round(x * 100) + "%");
        tilt.style.setProperty("--gy", Math.round(y * 100) + "%");
        tilt.classList.add("is-tilting");
      }
      if (!fine.matches) return;
      const mag = t.closest<HTMLElement>("[data-magnetic]");
      if (magEl && magEl !== mag) {
        magEl.style.setProperty("--mx", "0px");
        magEl.style.setProperty("--my", "0px");
      }
      magEl = mag;
      if (mag) {
        const r = mag.getBoundingClientRect();
        const s = parseFloat(mag.dataset.magnetic || "0.3");
        mag.style.setProperty("--mx", Math.round((e.clientX - r.left - r.width / 2) * s) + "px");
        mag.style.setProperty("--my", Math.round((e.clientY - r.top - r.height / 2) * s) + "px");
      }
    }
    function resetTilt(el: HTMLElement) {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
      el.style.setProperty("--tx", "0");
      el.style.setProperty("--ty", "0");
      el.classList.remove("is-tilting");
    }
    function onLeaveDoc() {
      if (tiltEl) resetTilt(tiltEl);
      if (magEl) {
        magEl.style.setProperty("--mx", "0px");
        magEl.style.setProperty("--my", "0px");
      }
      tiltEl = magEl = null;
    }
    function onUp(e: PointerEvent) {
      if (e.pointerType === "touch") onLeaveDoc();
    }

    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointercancel", onUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeaveDoc);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      revealIO.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      reduce.removeEventListener("change", applyReduce);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeaveDoc);
    };
  }, []);

  return null;
}
