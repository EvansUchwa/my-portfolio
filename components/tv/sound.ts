// Tiny synthesized UI sounds (no audio files). Everything is created lazily
// after a user gesture, so nothing loads or plays before the visitor acts.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let level = 0.5; // 0..1, driven by the remote's volume
let muted = false;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    applyGain();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function applyGain() {
  if (master) master.gain.value = muted ? 0 : 0.12 * level;
}

export function setSoundLevel(v: number) {
  level = Math.max(0, Math.min(1, v));
  applyGain();
}

export function setMuted(m: boolean) {
  muted = m;
  applyGain();
}

export function click() {
  const a = audio();
  if (!a || !master || muted) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "square";
  o.frequency.value = 1800;
  g.gain.setValueAtTime(0.5, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.03);
  o.connect(g).connect(master);
  o.start();
  o.stop(a.currentTime + 0.035);
}

export function staticBurst(duration = 0.28) {
  const a = audio();
  if (!a || !master || muted) return;
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 0.5, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = a.createBufferSource();
  s.buffer = noiseBuf;
  const f = a.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 3000;
  const g = a.createGain();
  g.gain.setValueAtTime(0.6, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + duration);
  s.connect(f).connect(g).connect(master);
  s.start();
  s.stop(a.currentTime + duration);
}

export function powerHum(on: boolean) {
  const a = audio();
  if (!a || !master || muted) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = "sine";
  const t = a.currentTime;
  o.frequency.setValueAtTime(on ? 120 : 900, t);
  o.frequency.exponentialRampToValueAtTime(on ? 900 : 80, t + 0.35);
  g.gain.setValueAtTime(0.4, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
  o.connect(g).connect(master);
  o.start();
  o.stop(t + 0.42);
}
