// Petit état partagé (sans librairie) entre le scroll, le pointeur et la scène 3D.
export type OrbitState = {
  /** position continue sur le fil : 0 = noyau, 4 = contact */
  stop: number;
  /** pointeur ou inclinaison, lissés, de -1 à 1 */
  px: number;
  py: number;
};

export const orbit: OrbitState = { stop: 0, px: 0, py: 0 };

type Fn = () => void;
const subs = new Set<Fn>();
export const onOrbit = (fn: Fn) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};
export const emitOrbit = () => subs.forEach((f) => f());

/** Lumière selon l'heure locale : matin, jour, soir, nuit. */
export function dayPhase(h = new Date().getHours()) {
  if (h >= 5 && h < 10) return "matin";
  if (h >= 10 && h < 17) return "jour";
  if (h >= 17 && h < 21) return "soir";
  return "nuit";
}

export const phaseLight: Record<string, [number, number, number]> = {
  matin: [1.0, 0.78, 0.55],
  jour: [0.92, 0.96, 1.0],
  soir: [1.0, 0.55, 0.62],
  nuit: [0.55, 0.65, 1.0],
};
