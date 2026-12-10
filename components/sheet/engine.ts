/**
 * « La Feuille »: a tiny hand-written WebGL renderer for one folding sheet.
 * No 3D library: a 24 x 24 grid, rigid folds computed on the CPU each frame
 * (a few thousand rotations), flat shading on the GPU.
 */
import { envelopeFlap, Fold, HalfPlane, LineType, shapes } from "./shapes";

const N = 24;
const GRID = N + 1;
const TRIS = N * N * 2;
const SQ = Math.SQRT1_2;

type Mat4 = Float32Array;

export type SheetOptions = {
  onSlow?: () => void;
  reducedMotion?: boolean;
};

export type SheetApi = {
  setProgress: (s: number) => void;
  setPointer: (nx: number, ny: number) => void;
  setLayout: (l: { x: number; y: number; scale: number }) => void;
  setColors: (front: string, back: string, light: number) => void;
  poke: (clientX: number, clientY: number, strength?: number) => boolean;
  closeEnvelope: () => void;
  destroy: () => void;
};

/* ---------------- small matrix helpers (column-major) ---------------- */

function mul(a: Mat4, b: Mat4): Mat4 {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}
function ident(): Mat4 {
  const m = new Float32Array(16);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
}
function rotX(a: number): Mat4 {
  const m = ident(), c = Math.cos(a), s = Math.sin(a);
  m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
  return m;
}
function rotY(a: number): Mat4 {
  const m = ident(), c = Math.cos(a), s = Math.sin(a);
  m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
  return m;
}
function rotZ(a: number): Mat4 {
  const m = ident(), c = Math.cos(a), s = Math.sin(a);
  m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
  return m;
}
function scaleTranslate(s: number, z: number): Mat4 {
  const m = ident();
  m[0] = m[5] = m[10] = s;
  m[14] = z;
  return m;
}
function perspective(fovy: number, aspect: number, near: number, far: number): Mat4 {
  const f = 1 / Math.tan(fovy / 2), m = new Float32Array(16);
  m[0] = f / aspect; m[5] = f;
  m[10] = (far + near) / (near - far); m[11] = -1;
  m[14] = (2 * far * near) / (near - far);
  return m;
}

/* ---------------- geometry ---------------- */

function lineValue(t: LineType, c: number, x: number, y: number) {
  switch (t) {
    case "x": return x - c;
    case "y": return y - c;
    case "d": return y - x - c;
    case "a": return x + y - c;
  }
}
function lineAxis(t: LineType, c: number): [number, number, number, number] {
  // point (px, py) and unit direction (dx, dy)
  switch (t) {
    case "x": return [c, 0, 0, 1];
    case "y": return [0, c, 1, 0];
    case "d": return [0, c, SQ, SQ];
    case "a": return [0, c, SQ, -SQ];
  }
}
const inHalf = (h: HalfPlane, x: number, y: number) =>
  lineValue(h[0], h[1], x, y) * h[2] > 0;

function hexToRgb(hex: string): [number, number, number] {
  const m = hex.trim().replace("#", "");
  const v = m.length === 3 ? m.split("").map((c) => c + c).join("") : m;
  const n = parseInt(v, 16);
  if (Number.isNaN(n)) return [0.96, 0.95, 0.92];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const VS = `
attribute vec3 aPos;
attribute vec3 aNrm;
attribute vec2 aUv;
uniform mat4 uModel;
uniform mat4 uProj;
uniform vec2 uOffset;
varying vec3 vN;
varying vec2 vUv;
void main(){
  vN = (uModel * vec4(aNrm, 0.0)).xyz;
  vUv = aUv;
  vec4 p = uProj * uModel * vec4(aPos, 1.0);
  p.xy += uOffset * p.w;
  gl_Position = p;
}`;

const FS = `
precision mediump float;
varying vec3 vN;
varying vec2 vUv;
uniform vec3 uFront;
uniform vec3 uBack;
uniform float uLight;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 n = normalize(vN);
  vec3 base = uFront;
  if (!gl_FrontFacing) { n = -n; base = uBack; }
  vec3 L = normalize(vec3(-0.35, 0.55, 0.9));
  float d = max(dot(n, L), 0.0);
  float rim = pow(1.0 - max(n.z, 0.0), 2.0) * 0.08;
  float grain = (h(floor(vUv * 220.0)) - 0.5) * 0.035;
  vec3 col = base * (uLight + (1.0 - uLight) * d) + rim + grain;
  gl_FragColor = vec4(col, 1.0);
}`;

export function createSheet(canvas: HTMLCanvasElement, opts: SheetOptions = {}): SheetApi | null {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return null;

  /* --- program --- */
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  /* --- mesh: union-jack triangulated grid, non-indexed --- */
  const gx = new Float32Array(GRID * GRID);
  const gy = new Float32Array(GRID * GRID);
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      gx[j * GRID + i] = (i / N) * 2 - 1;
      gy[j * GRID + i] = (j / N) * 2 - 1;
    }
  const triIdx = new Uint16Array(TRIS * 3);
  let t = 0;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const a = j * GRID + i, b = a + 1, c = a + GRID, d = c + 1;
      if ((i + j) % 2 === 0) {
        triIdx.set([a, b, d, a, d, c], t);
      } else {
        triIdx.set([a, b, c, b, d, c], t);
      }
      t += 6;
    }
  const uv = new Float32Array(TRIS * 3 * 2);
  for (let k = 0; k < TRIS * 3; k++) {
    uv[k * 2] = (gx[triIdx[k]] + 1) / 2;
    uv[k * 2 + 1] = (gy[triIdx[k]] + 1) / 2;
  }

  /* --- which triangles each fold moves (centroid test, precomputed) --- */
  type Pre = { fold: Fold; ax: [number, number, number, number]; tris: Uint8Array };
  const pre: Pre[][] = shapes.map((s) =>
    s.folds.map((fold) => {
      const tris = new Uint8Array(TRIS);
      for (let k = 0; k < TRIS; k++) {
        const i0 = triIdx[k * 3], i1 = triIdx[k * 3 + 1], i2 = triIdx[k * 3 + 2];
        const cx = (gx[i0] + gx[i1] + gx[i2]) / 3;
        const cy = (gy[i0] + gy[i1] + gy[i2]) / 3;
        let inside = lineValue(fold.line[0], fold.line[1], cx, cy) * fold.side > 0;
        if (inside && fold.mask) inside = fold.mask.every((m) => inHalf(m, cx, cy));
        tris[k] = inside ? 1 : 0;
      }
      return { fold, ax: lineAxis(fold.line[0], fold.line[1]), tris };
    })
  );

  const pos = new Float32Array(TRIS * 9);
  const nrm = new Float32Array(TRIS * 9);
  const disp = new Float32Array(GRID * GRID); // crumple dents (local z)
  const seed = new Float32Array(GRID * GRID);
  for (let k = 0; k < seed.length; k++) {
    const r = Math.sin(k * 12.9898) * 43758.5453;
    seed[k] = r - Math.floor(r);
  }
  const gridPos = new Float32Array(GRID * GRID * 3);

  const buf = (data: Float32Array, name: string, size: number, usage: number) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    const loc = gl.getAttribLocation(prog, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    return b;
  };
  const posBuf = buf(pos, "aPos", 3, gl.DYNAMIC_DRAW);
  const nrmBuf = buf(nrm, "aNrm", 3, gl.DYNAMIC_DRAW);
  buf(uv, "aUv", 2, gl.STATIC_DRAW);

  const uModel = gl.getUniformLocation(prog, "uModel");
  const uProj = gl.getUniformLocation(prog, "uProj");
  const uOffset = gl.getUniformLocation(prog, "uOffset");
  const uFront = gl.getUniformLocation(prog, "uFront");
  const uBack = gl.getUniformLocation(prog, "uBack");
  const uLight = gl.getUniformLocation(prog, "uLight");
  gl.uniform3f(uFront, 0.98, 0.97, 0.95);
  gl.uniform3f(uBack, 0.93, 0.9, 0.84);
  gl.uniform1f(uLight, 0.55);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);

  /* --- state --- */
  let target = 0, current = 0;
  let ptx = 0, pty = 0, pcx = 0, pcy = 0;
  let layout = { x: 0, y: 0, scale: 1 };
  let model = ident(), proj = ident();
  let raf = 0, last = performance.now(), time = 0;
  let slowFrames = 0, frames = 0;
  let envTarget = envelopeFlap.open;
  let w = 0, h = 0;
  let dirty = true;

  const ease = (x: number) => x * x * (3 - 2 * x);

  function computeGeometry(shapeIdx: number, amount: number) {
    const folds = pre[shapeIdx];
    const nf = folds.length;
    const cosA = new Float32Array(nf), sinA = new Float32Array(nf);
    for (let f = 0; f < nf; f++) {
      const a = folds[f].fold.angle;
      const ang = (typeof a === "function" ? a(time) : a) * amount;
      cosA[f] = Math.cos(ang);
      sinA[f] = Math.sin(ang);
    }
    for (let k = 0; k < TRIS; k++) {
      for (let v = 0; v < 3; v++) {
        const gi = triIdx[k * 3 + v];
        let x = gx[gi], y = gy[gi], z = disp[gi];
        for (let f = 0; f < nf; f++) {
          const F = folds[f];
          if (!F.tris[k]) continue;
          const [px, py, dx, dy] = F.ax;
          const vx = x - px, vy = y - py, vz = z;
          const c = cosA[f], s = sinA[f];
          const dot = (dx * vx + dy * vy) * (1 - c);
          // Rodrigues rotation around (dx, dy, 0)
          x = px + vx * c + dy * vz * s + dx * dot;
          y = py + vy * c - dx * vz * s + dy * dot;
          z = vz * c + (dx * vy - dy * vx) * s;
        }
        const o = (k * 3 + v) * 3;
        pos[o] = x; pos[o + 1] = y; pos[o + 2] = z;
        gridPos[gi * 3] = x; gridPos[gi * 3 + 1] = y; gridPos[gi * 3 + 2] = z;
      }
      // flat normal
      const o = k * 9;
      const ux = pos[o + 3] - pos[o], uy = pos[o + 4] - pos[o + 1], uz = pos[o + 5] - pos[o + 2];
      const wx = pos[o + 6] - pos[o], wy = pos[o + 7] - pos[o + 1], wz = pos[o + 8] - pos[o + 2];
      let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      for (let v = 0; v < 3; v++) {
        nrm[o + v * 3] = nx; nrm[o + v * 3 + 1] = ny; nrm[o + v * 3 + 2] = nz;
      }
    }
  }

  function lerpAngle(a: number, b: number, f: number) {
    return a + (b - a) * f;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    const cw = canvas.clientWidth, ch = canvas.clientHeight;
    if (cw === w && ch === h) return;
    w = cw; h = ch;
    canvas.width = Math.max(1, Math.round(cw * dpr));
    canvas.height = Math.max(1, Math.round(ch * dpr));
    gl!.viewport(0, 0, canvas.width, canvas.height);
    proj = perspective(35 * (Math.PI / 180), cw / Math.max(ch, 1), 0.1, 50);
    dirty = true;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (document.hidden) return;

    // performance watchdog: fall back if the device struggles
    frames++;
    if (frames > 20 && frames < 200 && dt > 0.05) slowFrames++;
    if (slowFrames > 25) {
      opts.onSlow?.();
      return;
    }

    resize();
    const k = 1 - Math.pow(0.0025, dt); // frame-rate independent smoothing
    const prev = current;
    current += (target - current) * k;
    if (Math.abs(target - current) < 1e-4) current = target;
    pcx += (ptx - pcx) * k;
    pcy += (pty - pcy) * k;
    envelopeFlap.value += (envTarget - envelopeFlap.value) * k * 0.6;

    // crumple relaxes slowly, like real paper
    let crumpled = false;
    for (let i = 0; i < disp.length; i++) {
      if (disp[i] !== 0) {
        disp[i] *= 0.985;
        if (Math.abs(disp[i]) < 1e-4) disp[i] = 0;
        else crumpled = true;
      }
    }

    const animated = !opts.reducedMotion;
    if (animated) time += dt;
    if (!animated && !dirty && prev === current && !crumpled) return;
    dirty = false;

    const n = shapes.length;
    const s = Math.max(0, Math.min(n - 1, current));
    const i0 = Math.floor(s), i1 = Math.min(n - 1, i0 + 1);
    const f = s - i0;
    // unfold the current shape during the first half, refold the next one after
    const shapeIdx = f < 0.5 ? i0 : i1;
    const amount = ease(f < 0.5 ? 1 - f * 2 : f * 2 - 1);
    computeGeometry(shapeIdx, i0 === i1 ? 1 : amount);

    const A = shapes[i0], B = shapes[i1], g = ease(f);
    const sway = animated ? lerpAngle(A.sway, B.sway, g) : 0;
    const rx = lerpAngle(A.rot[0], B.rot[0], g) + pcy * 0.35 + Math.sin(time * 0.8) * sway * 0.5;
    const ry = lerpAngle(A.rot[1], B.rot[1], g) + pcx * 0.5 + Math.sin(time * 0.6) * sway;
    const rz = lerpAngle(A.rot[2], B.rot[2], g);
    const sc = lerpAngle(A.scale, B.scale, g) * layout.scale;
    const bob = animated ? Math.sin(time * 1.1) * 0.04 : 0;

    const tr = ident();
    tr[13] = bob;
    // yaw around the vertical axis of the screen, after pitch: reads naturally with the cursor
    model = mul(scaleTranslate(sc, -4.2), mul(tr, mul(rotY(ry), mul(rotX(rx), rotZ(rz)))));

    gl!.bindBuffer(gl!.ARRAY_BUFFER, posBuf);
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, pos);
    gl!.bindBuffer(gl!.ARRAY_BUFFER, nrmBuf);
    gl!.bufferSubData(gl!.ARRAY_BUFFER, 0, nrm);
    gl!.uniformMatrix4fv(uModel, false, model);
    gl!.uniformMatrix4fv(uProj, false, proj);
    gl!.uniform2f(uOffset, layout.x, layout.y);
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.drawArrays(gl!.TRIANGLES, 0, TRIS * 3);
  }

  raf = requestAnimationFrame(frame);

  return {
    setProgress(s) {
      target = s;
    },
    setPointer(nx, ny) {
      ptx = nx;
      pty = ny;
    },
    setLayout(l) {
      layout = l;
      dirty = true;
    },
    setColors(front, back, light) {
      gl!.uniform3fv(uFront, hexToRgb(front));
      gl!.uniform3fv(uBack, hexToRgb(back));
      gl!.uniform1f(uLight, light);
      dirty = true;
    },
    poke(clientX, clientY, strength = 1) {
      // find the nearest sheet vertex on screen, then dent the paper around it
      const rect = canvas.getBoundingClientRect();
      const mvp = mul(proj, model);
      let best = -1, bestD = Infinity;
      for (let i = 0; i < GRID * GRID; i++) {
        const x = gridPos[i * 3], y = gridPos[i * 3 + 1], z = gridPos[i * 3 + 2];
        const cx = mvp[0] * x + mvp[4] * y + mvp[8] * z + mvp[12];
        const cy = mvp[1] * x + mvp[5] * y + mvp[9] * z + mvp[13];
        const cw = mvp[3] * x + mvp[7] * y + mvp[11] * z + mvp[15];
        const sx = rect.left + ((cx / cw + layout.x + 1) / 2) * rect.width;
        const sy = rect.top + ((1 - (cy / cw + layout.y)) / 2) * rect.height;
        const d = (sx - clientX) ** 2 + (sy - clientY) ** 2;
        if (d < bestD) { bestD = d; best = i; }
      }
      if (best < 0 || bestD > 45 * 45) return false;
      const bx = gx[best], by = gy[best];
      for (let i = 0; i < GRID * GRID; i++) {
        const r2 = (gx[i] - bx) ** 2 + (gy[i] - by) ** 2;
        if (r2 > 0.2) continue;
        const fall = 1 - r2 / 0.2;
        disp[i] = Math.max(-0.12, Math.min(0.12, disp[i] + (seed[i] - 0.5) * 0.09 * fall * strength));
      }
      return true;
    },
    closeEnvelope() {
      envTarget = envelopeFlap.closed;
    },
    destroy() {
      cancelAnimationFrame(raf);
      gl!.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
