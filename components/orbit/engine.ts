// Scène 3D écrite à la main en WebGL 1 (pas de three.js) : un seul plein écran,
// une sphère de verre dépoli calculée analytiquement, le fil lumineux et les escales.
// Ce module n'est chargé qu'après l'affichage du contenu (import dynamique).

import { orbit, dayPhase, phaseLight } from "./state";

const N = 25; // points du fil (6 par tronçon)
const ACCENT: [number, number, number] = [0.47, 0.95, 0.83];

// Les cinq escales dans l'espace : le noyau est à l'origine.
const B: [number, number, number][] = [
  [0, 0, 0],
  [2.6, -0.7, -8],
  [-2.4, 0.6, -16],
  [2.2, -0.5, -24],
  [0, 0.2, -32],
];

type V = [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V): V => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Courbe de Catmull-Rom qui passe par les escales, s de 0 à 4. */
function path(s: number): V {
  const i = Math.max(0, Math.min(3, Math.floor(s)));
  const t = Math.max(0, Math.min(1, s - i));
  const p0 = B[Math.max(0, i - 1)],
    p1 = B[i],
    p2 = B[i + 1],
    p3 = B[Math.min(4, i + 2)];
  const t2 = t * t,
    t3 = t2 * t;
  return [0, 1, 2].map(
    (k) =>
      0.5 *
      (2 * p1[k] +
        (-p0[k] + p2[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
        (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)
  ) as V;
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;uniform float uTime,uS;uniform vec3 uRo,uR,uU,uF,uL,uLd,uAcc;
uniform vec2 uShift,uPtr;uniform vec4 uT[${N}];uniform vec4 uB[5];

float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}

vec3 bg(vec3 d){
  vec3 c=mix(vec3(.002,.003,.008),vec3(.008,.011,.026),smoothstep(-.6,.8,d.y));
  c+=uL*pow(max(dot(d,uLd),0.),6.)*.035;
  c+=uAcc*pow(max(1.-abs(d.y+.15),0.),14.)*.008;
  return c;
}
vec3 stars(vec3 d){
  vec2 sp=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)))*70.;
  vec2 id=floor(sp),f=fract(sp)-.5;
  float h=h21(id);
  if(h<.975)return vec3(0.);
  vec2 o=vec2(h21(id+7.),h21(id+13.))-.5;
  float s=smoothstep(.09,0.,length(f-o*.7));
  return vec3(.75,.82,1.)*s*(.4+.6*sin(uTime*(1.+h*3.)+h*40.)*.5+.3);
}
vec3 dust(vec3 ro,vec3 rd){
  vec3 c=vec3(0.);
  float base=floor(ro.z/3.)*3.;
  for(int k=1;k<4;k++){
    float z=base-float(k)*3.;
    float t=(z-ro.z)/rd.z;
    if(t<=0.)continue;
    vec2 p=(ro+rd*t).xy*1.6+float(k)*17.;
    vec2 id=floor(p),f=fract(p)-.5;
    float h=h21(id);
    if(h>.86){
      vec2 o=vec2(h21(id+3.),h21(id+9.))-.5;
      c+=mix(vec3(.6,.7,1.),uAcc,step(.97,h))*smoothstep(.06,0.,length(f-o*.6))*exp(-t*.12)*.7;
    }
  }
  return c;
}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);return length(pa-ba*h);}

void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/uRes.y;
  vec2 sv=uv-uShift;
  vec3 rd=normalize(sv.x*uR+sv.y*uU+1.6*uF);
  vec3 col=bg(rd)+stars(rd)+dust(uRo,rd);

  // Le fil lumineux : brillant derrière nous, en pointillé discret devant.
  float glow=0.,ahead=0.;
  for(int i=0;i<${N - 1};i++){
    vec4 a=uT[i],b=uT[i+1];
    if(a.w<0.||b.w<0.)continue;
    float d=seg(uv,a.xy,b.xy);
    float w=max(a.w,.0015);
    float g=w/(d+w)*smoothstep(w*30.,0.,d);
    if(a.z<uS)glow+=g;else ahead+=g;
  }
  col+=uAcc*(glow*.9+ahead*.32);

  // Les escales : un point d'amarrage et un anneau qui respire quand on approche.
  for(int i=0;i<5;i++){
    vec4 e=uB[i];
    if(e.w<=0.)continue;
    float d=length(uv-e.xy),r=e.z;
    col+=uAcc*(r*r/(d*d+r*r*.25))*.08*e.w;
    float ring=smoothstep(r*.35,0.,abs(d-r*(3.+.25*sin(uTime*2.))));
    col+=uAcc*ring*.5*e.w*smoothstep(1.,0.,abs(uS-float(i)));
  }

  // Le noyau : sphère de verre dépoli, intersection exacte (très peu coûteuse).
  float b=dot(uRo,rd),c=dot(uRo,uRo)-1.,h=b*b-c;
  float dc=length(cross(rd,-uRo));
  float fw=length(uRo)*3./uRes.y;
  float cov=smoothstep(1.,1.-fw,dc);
  if(b<0.&&cov>0.){
    vec3 p=uRo+rd*(-b-sqrt(max(h,0.)));
    vec3 n=normalize(p);
    float ay=uTime*.12+uPtr.x*1.3,ax=uPtr.y*.9;
    vec3 q=p;
    q.xz=mat2(cos(ay),-sin(ay),sin(ay),cos(ay))*q.xz;
    q.yz=mat2(cos(ax),-sin(ax),sin(ax),cos(ax))*q.yz;
    float gr=h21(gl_FragCoord.xy)-.5;
    vec3 nn=normalize(n+.07*vec3(sin(q.y*7.+uTime*.6),sin(q.z*8.-uTime*.5),sin(q.x*9.+uTime*.4))+gr*.05);
    float fr=pow(1.-max(dot(nn,-rd),0.),3.);
    vec3 rr=refract(rd,nn,.76);
    vec3 inner=bg(rr)*.7+vec3(.03,.04,.075);
    float band=sin(dot(q,vec3(3.,4.,2.))+uTime*.7);
    inner+=uAcc*smoothstep(.8,1.,band)*.22*(1.-fr);
    inner+=uAcc*exp(-dc*dc*5.)*.55;
    inner+=uL*max(dot(nn,uLd),0.)*.32;
    inner+=uL*pow(max(dot(reflect(rd,nn),uLd),0.),40.)*1.3;
    inner+=uAcc*fr*.85+uL*fr*.25;
    col=mix(col,inner,.9*cov);
  }
  if(b<0.&&dc>1.-fw)col+=uAcc*.14*exp(-max(dc-1.,0.)*3.5)*(1.-cov*.9);

  col*=mix(1.,.72,smoothstep(0.,1.,uS));
  col=1.-exp(-col*1.25);
  gl_FragColor=vec4(sqrt(col),1.);
}`;

export type EngineOpts = { onFail: () => void; coarse: boolean };

export function startEngine(canvas: HTMLCanvasElement, opts: EngineOpts) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    stencil: false,
    alpha: false,
    powerPreference: "low-power",
    preserveDrawingBuffer: false,
  });
  if (!gl || gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) < 48) {
    opts.onFail();
    return () => {};
  }

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    opts.onFail();
    return () => {};
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const U: Record<string, WebGLUniformLocation | null> = {};
  for (const n of "uRes uTime uS uRo uR uU uF uL uLd uAcc uShift uPtr uT uB".split(" "))
    U[n] = gl.getUniformLocation(prog, n);

  // Lumière selon l'heure : matin à gauche et bas, soir à droite, jour au zénith.
  const phase = dayPhase();
  gl.uniform3fv(U.uL, phaseLight[phase]);
  const ld: Record<string, V> = {
    matin: [-0.8, 0.25, 0.5],
    jour: [0.2, 0.9, 0.4],
    soir: [0.85, 0.15, 0.45],
    nuit: [-0.2, 0.7, -0.6],
  };
  gl.uniform3fv(U.uLd, norm(ld[phase]));
  gl.uniform3fv(U.uAcc, ACCENT);

  // Points du fil : calculés une fois.
  const thread: V[] = [];
  const tParam: number[] = [];
  for (let i = 0; i < N; i++) {
    const s = (i / (N - 1)) * 4;
    thread.push(path(s));
    tParam.push(s);
  }

  let scale = opts.coarse ? 0.8 : 0.85;
  let w = 0,
    h = 0;
  const resize = () => {
    const cw = canvas.clientWidth,
      ch = canvas.clientHeight;
    w = Math.max(2, Math.round(cw * scale));
    h = Math.max(2, Math.round(ch * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  };
  resize();
  const rs = new ResizeObserver(resize);
  rs.observe(canvas);

  let s = orbit.stop;
  const tArr = new Float32Array(N * 4);
  const bArr = new Float32Array(20);

  let raf = 0,
    last = performance.now(),
    acc = 0,
    frames = 0,
    stopped = false;
  const t0 = last;

  const frame = (now: number) => {
    if (stopped) return;
    raf = requestAnimationFrame(frame);
    const dt = now - last;
    last = now;

    // Qualité adaptative : on baisse la résolution si l'appareil peine, puis on abandonne.
    if (dt < 250) {
      acc += dt;
      frames++;
    }
    if (frames === 45) {
      const avg = acc / frames;
      acc = 0;
      frames = 0;
      if (avg > 24) {
        if (scale > 0.3) {
          scale *= 0.72;
          resize();
        } else {
          stop();
          opts.onFail();
          return;
        }
      }
    }

    s += (orbit.stop - s) * 0.12;
    const aspect = w / h;
    const portrait = aspect < 1;

    // Caméra : elle quitte le noyau et suit le fil d'escale en escale.
    const k = Math.min(1, s);
    const base = path(s);
    const ro: V = [
      base[0] + orbit.px * 0.35 + (portrait ? 0 : -0.6 * (1 - k)),
      base[1] + 0.15 - orbit.py * 0.25,
      base[2] + 3.4 + (portrait ? 1.8 * (1 - k) : 0),
    ];
    const target = path(Math.min(4, s + 0.45 * k));
    const f = norm(sub(target, ro));
    const r = norm(cross(f, [0, 1, 0]));
    const u = cross(r, f);
    // Décalage d'objectif : le noyau à droite sur ordinateur, en haut sur mobile.
    const fade = 1 - k;
    const shift: [number, number] = portrait ? [0, 0.62 * fade] : [0.55 * aspect * 0.5 * fade, 0];

    for (let i = 0; i < N; i++) {
      const v = sub(thread[i], ro);
      const z = dot(v, f);
      const o = i * 4;
      if (z < 0.25) {
        tArr[o + 3] = -1;
        continue;
      }
      tArr[o] = (dot(v, r) / z) * 1.6 + shift[0];
      tArr[o + 1] = (dot(v, u) / z) * 1.6 + shift[1];
      tArr[o + 2] = tParam[i];
      tArr[o + 3] = Math.min(0.012, 0.022 / z);
    }
    for (let i = 0; i < 5; i++) {
      const v = sub(B[i], ro);
      const z = dot(v, f);
      const o = i * 4;
      if (z < 0.4 || i === 0) {
        bArr[o + 3] = 0;
        continue;
      }
      bArr[o] = (dot(v, r) / z) * 1.6 + shift[0];
      bArr[o + 1] = (dot(v, u) / z) * 1.6 + shift[1];
      bArr[o + 2] = Math.min(0.06, 0.16 / z);
      bArr[o + 3] = Math.min(1, z / 2);
    }

    gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uTime, (now - t0) / 1000);
    gl.uniform1f(U.uS, s);
    gl.uniform3fv(U.uRo, ro);
    gl.uniform3fv(U.uR, r);
    gl.uniform3fv(U.uU, u);
    gl.uniform3fv(U.uF, f);
    gl.uniform2f(U.uShift, shift[0], shift[1]);
    gl.uniform2f(U.uPtr, orbit.px, orbit.py);
    gl.uniform4fv(U.uT, tArr);
    gl.uniform4fv(U.uB, bArr);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  raf = requestAnimationFrame(frame);

  // Rien ne tourne quand l'onglet est caché.
  const vis = () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else if (!stopped) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", vis);

  function stop() {
    stopped = true;
    cancelAnimationFrame(raf);
    rs.disconnect();
    document.removeEventListener("visibilitychange", vis);
  }
  canvas.addEventListener("webglcontextlost", () => {
    stop();
    opts.onFail();
  });
  return stop;
}
