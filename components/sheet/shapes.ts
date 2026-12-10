/**
 * Origami "shapes" for the single sheet of paper.
 *
 * The sheet is a square in local coordinates [-1, 1] x [-1, 1] (z = 0).
 * A shape is a list of rigid folds. Each fold rotates one region of the sheet
 * around a crease line that lies in the flat sheet plane.
 *
 * Folds are listed from the innermost (leaf) to the outermost (root), so a
 * flap that sits on another flap is folded first, then carried along by its
 * parent. Regions are tested on each triangle's centroid in flat coordinates.
 *
 * Crease lines are kept on the mesh grid (24 x 24 cells, "union jack"
 * triangulation) so facets stay perfectly flat:
 *  - "x" / "y": any multiple of 1/12
 *  - "d" (y - x = c) and "a" (x + y = c): multiples of 1/6
 */

export type LineType = "x" | "y" | "d" | "a";
export type HalfPlane = [LineType, number, 1 | -1];

export type Fold = {
  line: [LineType, number];
  side: 1 | -1;
  /** Full fold angle in radians, or a function of time (seconds). */
  angle: number | ((t: number) => number);
  /** Extra half-planes that further restrict the moving region. */
  mask?: HalfPlane[];
};

export type Shape = {
  name: string;
  folds: Fold[];
  /** Orientation of the folded sheet: rotations applied Z, then Y, then X. */
  rot: [number, number, number];
  scale: number;
  /** Small idle motion amplitude (radians). */
  sway: number;
};

const D = Math.PI / 180;

const flap = (t: number) => 62 * D + 18 * D * Math.sin(t * 1.7);

/** Hero: a paper bird. Spine on the diagonal, head and tail on the corners. */
const strip: HalfPlane[] = [["d", 1 / 3, -1], ["d", -1 / 3, 1]];
const middle: HalfPlane[] = [["a", 2 / 3, -1], ["a", -2 / 3, 1]];

const bird: Shape = {
  name: "oiseau",
  folds: [
    // neck: tuck both sides under to narrow it, bend the beak, lift the neck
    { line: ["d", 1 / 3], side: 1, mask: [["a", 2 / 3, 1]], angle: -172 * D },
    { line: ["d", -1 / 3], side: -1, mask: [["a", 2 / 3, 1]], angle: 172 * D },
    { line: ["a", 5 / 3], side: 1, mask: strip, angle: -70 * D },
    { line: ["a", 2 / 3], side: 1, angle: 55 * D },
    // tail: same tuck, then lift
    { line: ["d", 1 / 3], side: 1, mask: [["a", -2 / 3, -1]], angle: -172 * D },
    { line: ["d", -1 / 3], side: -1, mask: [["a", -2 / 3, -1]], angle: 172 * D },
    { line: ["a", -2 / 3], side: -1, angle: -40 * D },
    // wing tips, then wings (middle band only)
    { line: ["d", 1], side: 1, mask: middle, angle: 28 * D },
    { line: ["d", -1], side: -1, mask: middle, angle: -28 * D },
    { line: ["d", 1 / 3], side: 1, mask: middle, angle: (t) => flap(t) },
    { line: ["d", -1 / 3], side: -1, mask: middle, angle: (t) => -flap(t) },
  ],
  rot: [-82 * D, 22 * D, -45 * D],
  scale: 0.85,
  sway: 0.08,
};

/** À propos: a paper plane (a dart), ready to take off. */
const plane: Shape = {
  name: "avion",
  folds: [
    { line: ["d", 1 / 3], side: 1, angle: 78 * D },
    { line: ["d", -1 / 3], side: -1, angle: -78 * D },
    { line: ["d", 0], side: 1, angle: -80 * D },
    { line: ["d", 0], side: -1, angle: 80 * D },
  ],
  rot: [-72 * D, 28 * D, -45 * D],
  scale: 0.9,
  sway: 0.06,
};

/** Travaux: an accordion, the sheet becomes a stack of cards. */
const accordion: Shape = {
  name: "accordéon",
  folds: [
    { line: ["y", 0.5], side: 1, angle: 140 * D },
    { line: ["y", 0], side: 1, angle: -140 * D },
    { line: ["y", -0.5], side: 1, angle: 140 * D },
  ],
  rot: [-58 * D, -32 * D, 0],
  scale: 0.95,
  sway: 0.05,
};

/** Méthodologie: a three-panel folding screen, one panel per step. */
const triptych: Shape = {
  name: "triptyque",
  folds: [
    { line: ["x", 1 / 3], side: 1, angle: -50 * D },
    { line: ["x", -1 / 3], side: -1, angle: 50 * D },
  ],
  rot: [-20 * D, 0, 0],
  scale: 0.8,
  sway: 0.07,
};

/** Compétences: a toolbox, a small origami box. */
const box: Shape = {
  name: "boîte",
  folds: [
    { line: ["y", 0.5], side: 1, mask: [["x", 0.5, 1]], angle: 88 * D },
    { line: ["y", -0.5], side: -1, mask: [["x", 0.5, 1]], angle: -88 * D },
    { line: ["y", 0.5], side: 1, mask: [["x", -0.5, -1]], angle: 88 * D },
    { line: ["y", -0.5], side: -1, mask: [["x", -0.5, -1]], angle: -88 * D },
    { line: ["x", 0.5], side: 1, angle: -90 * D },
    { line: ["x", -0.5], side: -1, angle: 90 * D },
    { line: ["y", 0.5], side: 1, mask: [["x", 0.5, -1], ["x", -0.5, 1]], angle: 90 * D },
    { line: ["y", -0.5], side: -1, mask: [["x", 0.5, -1], ["x", -0.5, 1]], angle: -90 * D },
  ],
  rot: [-55 * D, 0, 30 * D],
  scale: 1.15,
  sway: 0.06,
};

/** Contact: an envelope, the last flap stays a little open. */
export const envelopeFlap = { open: 120 * D, closed: 179 * D, value: 120 * D };
const envelope: Shape = {
  name: "enveloppe",
  folds: [
    { line: ["a", 1], side: 1, angle: 178 * D },
    { line: ["a", -1], side: -1, angle: -177 * D },
    { line: ["d", -1], side: -1, angle: -176 * D },
    { line: ["d", 1], side: 1, angle: () => envelopeFlap.value },
  ],
  rot: [-30 * D, -15 * D, -45 * D],
  scale: 1.05,
  sway: 0.05,
};

export const shapes: Shape[] = [bird, plane, accordion, triptych, box, envelope];
