// All sounds are made on the spot, no files: bone on wood, a hand that washes the tiles, bells for points.
let ctx = null, out = null, own = true, allowed = true, noise = null;
export function wake() { // browsers only start sound after a press
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    const press = ctx.createDynamicsCompressor();
    press.threshold.value = -14; press.ratio.value = 5;
    out = ctx.createGain(); out.connect(press).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    level();
  }
  if (ctx.state === 'suspended' && own && allowed) ctx.resume().catch(() => {});
}
const level = () => out && (out.gain.value = own && allowed ? 0.55 : 0);
export const setSound = (on) => { own = on; level(); };
export const allowSound = (on) => { allowed = on; level(); }; // ONVO's own switch

function tone(freq, at, long, loud, type = 'sine', to = freq, soft = 0.003) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
  o.connect(g).connect(out); o.start(t); o.stop(t + long + 0.03);
}
function hiss(at, long, loud, freq, q = 1, to = freq, type = 'bandpass', soft = 0.002) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at;
  s.buffer = noise; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (to !== freq) f.frequency.exponentialRampToValueAtTime(to, t + long);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(loud, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + long);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.8); s.stop(t + long + 0.03);
}
// Two pieces of bone: a sharp click, three short ringing tones that are not in tune, and the wood below
function clack(at = 0, loud = 1, pitch = 1) {
  const p = pitch * (0.95 + Math.random() * 0.1);
  hiss(at, 0.018, 0.8 * loud, 4200 * p, 0.8);
  tone(1860 * p, at, 0.045, 0.22 * loud); tone(2790 * p, at, 0.03, 0.14 * loud); tone(1130 * p, at, 0.06, 0.2 * loud, 'triangle');
  tone(210 * p, at, 0.09, 0.42 * loud, 'sine', 120 * p);
}
const bell = (f, at, loud = 0.16, long = 0.7) => { tone(f, at, long, loud); tone(f * 2.01, at, long * 0.6, loud * 0.4); tone(f * 3.98, at, long * 0.25, loud * 0.16); };
const SOUNDS = {
  clack: () => clack(), deal: () => clack(0, 0.32, 1.25), lift: () => { hiss(0, 0.05, 0.12, 2600, 1.4); tone(620, 0, 0.05, 0.05); },
  slam: () => { clack(0, 1.25, 0.86); tone(92, 0, 0.22, 0.7, 'sine', 55); clack(0.05, 0.25, 1.3); },
  shuffle: () => { for (let i = 0; i < 26; i++) clack(0.02 + i * 0.036 + Math.random() * 0.03, 0.12 + Math.random() * 0.24, 0.9 + Math.random() * 0.6); hiss(0, 1, 0.08, 1500, 0.5, 900, 'bandpass', 0.2); },
  slide: () => hiss(0, 0.16, 0.16, 1200, 0.8, 2600, 'bandpass', 0.05),
  tick: () => { tone(880, 0, 0.05, 0.12, 'triangle'); hiss(0, 0.012, 0.16, 5000); },
  press: () => { tone(420, 0, 0.07, 0.16, 'triangle', 620); hiss(0, 0.01, 0.12, 3800); },
  no: () => { tone(196, 0, 0.11, 0.16, 'triangle', 165); tone(174, 0.09, 0.15, 0.15, 'triangle', 140); },
  turn: () => { bell(784, 0, 0.09, 0.35); bell(1175, 0.09, 0.08, 0.45); },
  pass: () => { tone(330, 0, 0.16, 0.14, 'triangle', 262); tone(262, 0.15, 0.24, 0.14, 'triangle', 196); },
  score: () => [784, 988, 1175, 1568].forEach((f, i) => bell(f, i * 0.075, 0.15)),
  coin: () => { bell(1319, 0, 0.11, 0.3); bell(1760, 0.06, 0.11, 0.45); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => { bell(f, i * 0.12, 0.17, 0.9); tone(f / 2, i * 0.12, 0.3, 0.1, 'triangle'); }); [1047, 1319, 1568].forEach((f) => bell(f, 0.52, 0.12, 1.5)); hiss(0.5, 0.9, 0.05, 6500, 0.6, 9000, 'highpass', 0.05); },
  lose: () => [392, 370, 349, 294].forEach((f, i) => tone(f, i * 0.19, i === 3 ? 0.6 : 0.2, 0.15, 'triangle', i === 3 ? 262 : f)),
  whoosh: () => hiss(0, 0.5, 0.2, 500, 1.2, 2200, 'bandpass', 0.2),
  splat: () => { hiss(0, 0.2, 0.7, 900, 0.7, 240, 'lowpass'); tone(170, 0, 0.16, 0.5, 'sine', 60); hiss(0.07, 0.22, 0.2, 1900, 2, 700); },
  slap: () => { hiss(0, 0.06, 1, 1900, 0.5); tone(260, 0, 0.09, 0.4, 'sine', 110); [1568, 1319, 1568].forEach((f, i) => tone(f, 0.14 + i * 0.1, 0.12, 0.05)); },
  love: () => [659, 831, 988, 1319].forEach((f, i) => bell(f, i * 0.09, 0.09, 0.6)),
  sip: () => { hiss(0, 0.35, 0.13, 900, 5, 2400, 'bandpass', 0.1); bell(1568, 0.36, 0.06, 0.4); },
  pop: () => tone(420, 0, 0.09, 0.2, 'sine', 980),
};
const since = {};
export function play(name) {
  if (!ctx || !own || !allowed || ctx.state !== 'running' || document.hidden) return;
  const now = performance.now();
  if (now - (since[name] ?? -99) < 22) return;
  since[name] = now;
  SOUNDS[name]?.();
}
