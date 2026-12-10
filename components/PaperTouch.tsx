"use client";

import { useEffect } from "react";

/**
 * Dog-ears: every element with [data-dogear] gets a corner that lifts when the
 * mouse comes close, or follows the finger when the corner is pressed.
 * One delegated listener for the whole page.
 */
export default function PaperTouch() {
  useEffect(() => {
    const REACH = 150;
    let active: HTMLElement | null = null;
    let pressed = false;

    function set(el: HTMLElement, px: number) {
      el.style.setProperty("--ear", `${Math.round(px)}px`);
    }
    function release(el: HTMLElement | null) {
      if (!el) return;
      el.style.removeProperty("--ear");
      el.classList.remove("is-lifting");
    }

    function onMove(e: PointerEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dogear]") ?? null;
      if (el !== active && !pressed) {
        release(active);
        active = el;
      }
      if (!active) return;
      if (e.pointerType !== "mouse" && !pressed) return;
      const r = active.getBoundingClientRect();
      const dist = Math.hypot(r.right - e.clientX, r.bottom - e.clientY);
      if (dist < REACH || pressed) {
        active.classList.add("is-lifting");
        const max = Math.min(r.width, r.height) * 0.45;
        set(active, Math.min(max, Math.max(18, pressed ? dist * 0.7 : (REACH - dist) * 0.55 + 18)));
      } else {
        release(active);
      }
    }
    function onDown(e: PointerEvent) {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-dogear]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (Math.hypot(r.right - e.clientX, r.bottom - e.clientY) < 90) {
        pressed = true;
        active = el;
        onMove(e);
      }
    }
    function onUp() {
      pressed = false;
      release(active);
      active = null;
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);
  return null;
}
