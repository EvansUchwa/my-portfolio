"use client";

/** Navigation « spatiale » : la page recule dans la profondeur, on se téléporte, puis la
 *  nouvelle zone arrive depuis le fond. Pour de petites distances, simple défilement doux. */
let busy = false;

/** Position absolue d'un élément dans le document, insensible aux transforms en cours
 *  (la page est mise en perspective pendant la vue d'ensemble). */
export function absTop(el: HTMLElement) {
  let y = 0;
  let cur: HTMLElement | null = el;
  while (cur) {
    y += cur.offsetTop;
    cur = cur.offsetParent as HTMLElement | null;
  }
  return y;
}

export function warpTo(id: string) {
  const target = document.getElementById(id);
  if (!target || busy) return;
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const top = absTop(target);
  const dist = top - window.scrollY;

  if (reduce) {
    window.scrollTo({ top, behavior: "auto" });
    return;
  }
  if (Math.abs(dist) < window.innerHeight * 1.2) {
    window.scrollTo({ top, behavior: "smooth" });
    return;
  }
  busy = true;
  root.dataset.warpDir = dist > 0 ? "down" : "up";
  root.classList.add("warp-out");
  window.setTimeout(() => {
    root.style.scrollBehavior = "auto";
    window.scrollTo({ top, behavior: "auto" });
    root.classList.remove("warp-out");
    root.classList.add("warp-in");
    // force le recalcul pour que la transition d'arrivée parte bien de l'état initial
    void document.body.offsetHeight;
    requestAnimationFrame(() => {
      root.classList.add("warp-land");
      window.setTimeout(() => {
        root.classList.remove("warp-in", "warp-land");
        root.style.scrollBehavior = "";
        busy = false;
      }, 650);
    });
  }, 340);
}

export const SECTIONS = [
  { id: "home-banner", label: "Accueil", short: "Accueil" },
  { id: "home-about", label: "À propos", short: "Moi" },
  { id: "home-work", label: "Travaux", short: "Travaux" },
  { id: "home-methodology", label: "Méthodologie", short: "Méthode" },
  { id: "home-skill", label: "Compétences", short: "Outils" },
  { id: "home-contact", label: "Contact", short: "Contact" },
] as const;
