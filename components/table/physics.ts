"use client";

/**
 * Tiny 2D "table-top" physics: drag, throw with inertia, bounce on the
 * edges, push neighbours, spring back home. No gravity (we look at the table
 * from above). One rAF loop per world, which goes to sleep when nothing moves.
 */

import { useEffect, useRef } from "react";

export type Home = { x: number; y: number; rot?: number };

export type BodyOpts = {
  collide?: boolean;
  /** ms after release before the body flies back home (null = stays put). */
  returnAfter?: number | null;
};

export type Body = {
  id: string;
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  hx: number;
  hy: number;
  hrot: number;
  drag: boolean;
  homing: boolean;
  pinned: boolean;
  collide: boolean;
  returnAfter: number | null;
  releaseAt: number;
  lift: number;
};

export type WorldHooks = {
  onGrab?: (b: Body) => void;
  /** landing = where the body will come to rest given its velocity. */
  onRelease?: (b: Body, landing: { x: number; y: number }) => void;
  onTap?: (b: Body) => void;
};

const FRICTION = 0.92;
const BOUNCE = 0.55;
const MAX_V = 70;

export class TableWorld {
  bodies = new Map<string, Body>();
  W = 0;
  H = 0;
  private raf = 0;
  private cleanups: (() => void)[] = [];

  constructor(public root: HTMLElement, public hooks: WorldHooks = {}) {}

  /** Pointer position in the root's own (unscaled) coordinates. */
  local(e: { clientX: number; clientY: number }) {
    const r = this.root.getBoundingClientRect();
    const s = r.width / (this.root.offsetWidth || 1) || 1;
    return { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
  }

  resize(W: number, H: number) {
    this.W = W;
    this.H = H;
  }

  add(id: string, el: HTMLElement, home: Home, opts: BodyOpts = {}) {
    const b: Body = {
      id,
      el,
      x: home.x,
      y: home.y,
      vx: 0,
      vy: 0,
      w: el.offsetWidth,
      h: el.offsetHeight,
      rot: home.rot ?? 0,
      hx: home.x,
      hy: home.y,
      hrot: home.rot ?? 0,
      drag: false,
      homing: false,
      pinned: false,
      collide: opts.collide ?? false,
      returnAfter: opts.returnAfter ?? null,
      releaseAt: 0,
      lift: 0,
    };
    this.bodies.set(id, b);
    this.render(b);
    this.bindPointer(b);
  }

  measure() {
    this.bodies.forEach((b) => {
      b.w = b.el.offsetWidth;
      b.h = b.el.offsetHeight;
    });
  }

  setHome(id: string, h: Home, goNow = true) {
    const b = this.bodies.get(id);
    if (!b) return;
    b.hx = h.x;
    b.hy = h.y;
    b.hrot = h.rot ?? 0;
    if (goNow && !b.drag) b.homing = true;
    this.wake();
  }

  snapHome() {
    this.bodies.forEach((b) => {
      b.x = b.hx;
      b.y = b.hy;
      b.rot = b.hrot;
      b.vx = b.vy = 0;
      b.homing = false;
      this.render(b);
    });
  }

  homeAll() {
    this.bodies.forEach((b) => {
      if (!b.drag) b.homing = true;
    });
    this.wake();
  }

  shake(power = 28) {
    this.bodies.forEach((b) => {
      if (b.drag || b.pinned) return;
      b.homing = false;
      b.vx = (Math.random() - 0.5) * power * 2;
      b.vy = (Math.random() - 0.5) * power * 2;
      b.releaseAt = performance.now();
    });
    this.wake();
  }

  private bindPointer(b: Body) {
    const el = b.el;
    let off = { x: 0, y: 0 };
    let start = { x: 0, y: 0 };
    let moved = false;
    let samples: { x: number; y: number; t: number }[] = [];

    const down = (e: PointerEvent) => {
      if (e.button > 0) return;
      e.stopPropagation();
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const p = this.local(e);
      off = { x: p.x - b.x, y: p.y - b.y };
      start = p;
      moved = false;
      samples = [{ x: b.x, y: b.y, t: performance.now() }];
      b.drag = true;
      b.homing = false;
      b.vx = b.vy = 0;
      el.classList.add("is-lifted");
      this.hooks.onGrab?.(b);
      this.wake();
    };
    const move = (e: PointerEvent) => {
      if (!b.drag) return;
      const p = this.local(e);
      if (!moved && Math.hypot(p.x - start.x, p.y - start.y) > 6) moved = true;
      if (!moved) return;
      b.x = clamp(p.x - off.x, -b.w * 0.25, this.W - b.w * 0.75);
      b.y = clamp(p.y - off.y, -b.h * 0.25, this.H - b.h * 0.75);
      const t = performance.now();
      samples.push({ x: b.x, y: b.y, t });
      while (samples.length > 2 && t - samples[0].t > 90) samples.shift();
      this.wake();
    };
    const up = (e: PointerEvent, cancelled = false) => {
      if (!b.drag) return;
      b.drag = false;
      el.classList.remove("is-lifted");
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {}
      if (!moved) {
        if (!cancelled) this.hooks.onTap?.(b);
        this.wake();
        return;
      }
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = Math.max(16, performance.now() - first.t);
      // px per frame (~16.7ms)
      b.vx = clamp(((last.x - first.x) / dt) * 16.7, -MAX_V, MAX_V);
      b.vy = clamp(((last.y - first.y) / dt) * 16.7, -MAX_V, MAX_V);
      b.releaseAt = performance.now();
      const k = FRICTION / (1 - FRICTION);
      const landing = {
        x: clamp(b.x + b.vx * k, 0, this.W - b.w),
        y: clamp(b.y + b.vy * k, 0, this.H - b.h),
      };
      this.hooks.onRelease?.(b, landing);
      this.wake();
    };
    const onUp = (e: PointerEvent) => up(e);
    const onCancel = (e: PointerEvent) => up(e, true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.hooks.onTap?.(b);
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("keydown", onKey);
    this.cleanups.push(() => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("keydown", onKey);
    });
  }

  wake() {
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  private tick = () => {
    this.raf = 0;
    const now = performance.now();
    let active = false;
    const list = Array.from(this.bodies.values());

    for (const b of list) {
      const targetLift = b.drag ? 1 : 0;
      b.lift += (targetLift - b.lift) * 0.3;
      if (Math.abs(targetLift - b.lift) > 0.01) active = true;
      if (b.drag) {
        active = true;
        continue;
      }
      if (
        !b.homing &&
        !b.pinned &&
        b.returnAfter !== null &&
        b.releaseAt > 0 &&
        now - b.releaseAt > b.returnAfter &&
        (Math.abs(b.x - b.hx) > 0.5 || Math.abs(b.y - b.hy) > 0.5)
      ) {
        b.homing = true;
        b.releaseAt = 0;
      }
      if (b.homing || b.pinned) {
        b.x += (b.hx - b.x) * 0.16;
        b.y += (b.hy - b.y) * 0.16;
        b.rot += (b.hrot - b.rot) * 0.16;
        b.vx = b.vy = 0;
        if (
          Math.abs(b.hx - b.x) < 0.4 &&
          Math.abs(b.hy - b.y) < 0.4 &&
          Math.abs(b.hrot - b.rot) < 0.2
        ) {
          b.x = b.hx;
          b.y = b.hy;
          b.rot = b.hrot;
          b.homing = false;
        } else active = true;
        continue;
      }
      b.x += b.vx;
      b.y += b.vy;
      b.vx *= FRICTION;
      b.vy *= FRICTION;
      // a thrown object spins a little, then settles
      b.rot += b.vx * 0.25;
      b.rot *= 0.96;
      if (b.x < 0) (b.x = 0), (b.vx = -b.vx * BOUNCE);
      if (b.y < 0) (b.y = 0), (b.vy = -b.vy * BOUNCE);
      if (b.x + b.w > this.W) (b.x = this.W - b.w), (b.vx = -b.vx * BOUNCE);
      if (b.y + b.h > this.H) (b.y = this.H - b.h), (b.vy = -b.vy * BOUNCE);
      if (Math.abs(b.vx) < 0.03) b.vx = 0;
      if (Math.abs(b.vy) < 0.03) b.vy = 0;
      if (b.vx || b.vy || Math.abs(b.rot - b.hrot) > 0.3) active = true;
      if (b.releaseAt > 0 && b.returnAfter !== null) active = true;
    }

    // simple box collisions between "solid" bodies
    for (let i = 0; i < list.length; i++) {
      const a = list[i];
      if (!a.collide || a.homing || a.pinned) continue;
      for (let j = i + 1; j < list.length; j++) {
        const c = list[j];
        if (!c.collide || c.homing || c.pinned) continue;
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
        const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
        if (ox <= 0 || oy <= 0) continue;
        const wa = a.drag ? 0 : c.drag ? 1 : 0.5;
        const wc = 1 - wa;
        if (ox < oy) {
          const d = a.x + a.w / 2 < c.x + c.w / 2 ? -1 : 1;
          a.x += d * ox * wa;
          c.x -= d * ox * wc;
          const t = a.vx;
          if (!a.drag) a.vx = c.vx * 0.8 + d * 0.6;
          if (!c.drag) c.vx = t * 0.8 - d * 0.6;
        } else {
          const d = a.y + a.h / 2 < c.y + c.h / 2 ? -1 : 1;
          a.y += d * oy * wa;
          c.y -= d * oy * wc;
          const t = a.vy;
          if (!a.drag) a.vy = c.vy * 0.8 + d * 0.6;
          if (!c.drag) c.vy = t * 0.8 - d * 0.6;
        }
        active = true;
      }
    }

    for (const b of list) this.render(b);
    if (active) this.raf = requestAnimationFrame(this.tick);
  };

  render(b: Body) {
    const s = 1 + b.lift * 0.07;
    b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,${b.y.toFixed(
      1
    )}px,0) rotate(${b.rot.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    this.bodies.clear();
  }
}

export function clamp(v: number, a: number, b: number) {
  return Math.max(a, Math.min(b, v));
}

/** Deterministic pseudo-random, so the scatter is stable between renders. */
export function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

type UseWorldOpts = {
  layout: (W: number, H: number, world: TableWorld) => Record<string, Home>;
  bodyOpts?: (id: string) => BodyOpts;
  hooks?: WorldHooks;
};

/**
 * Binds every `[data-body]` element inside the returned root ref to a
 * TableWorld. `layout` is re-run on resize and gives each body its home.
 */
export function useTableWorld(opts: UseWorldOpts) {
  const rootRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<TableWorld | null>(null);
  const optsRef = useRef(opts);
  optsRef.current = opts;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const world = new TableWorld(root, {
      onGrab: (b) => optsRef.current.hooks?.onGrab?.(b),
      onRelease: (b, l) => optsRef.current.hooks?.onRelease?.(b, l),
      onTap: (b) => optsRef.current.hooks?.onTap?.(b),
    });
    worldRef.current = world;
    let first = true;
    const apply = () => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      if (!W || !H) return;
      world.resize(W, H);
      const homes = optsRef.current.layout(W, H, world);
      world.measure();
      root.querySelectorAll<HTMLElement>("[data-body]").forEach((el) => {
        const id = el.dataset.body!;
        const h = homes[id] ?? { x: 0, y: 0 };
        if (!world.bodies.has(id))
          world.add(id, el, h, optsRef.current.bodyOpts?.(id));
        else world.setHome(id, h, true);
      });
      if (first) world.snapHome();
      first = false;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(root);
    const onShake = () => world.shake();
    window.addEventListener("table:shake", onShake);
    return () => {
      ro.disconnect();
      window.removeEventListener("table:shake", onShake);
      world.destroy();
      worldRef.current = null;
    };
  }, []);

  return { rootRef, worldRef };
}
