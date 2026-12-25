import { createAudio } from '/home/games/online/shared/audio.js';
window.errors = [];
addEventListener('error', (e) => window.errors.push(String(e.message)));
addEventListener('unhandledrejection', (e) => window.errors.push('rejection ' + String(e.reason && e.reason.message || e.reason)));
addEventListener('securitypolicyviolation', (e) => window.errors.push('CSP ' + e.violatedDirective + ' ' + e.blockedURI));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 0.1 s wav as data url
function tone() { const n = 2205, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer); const w = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0))); w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 22050, true); v.setUint32(28, 44100, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.sin(i / 5) * 9000, true); let s = ''; for (const x of b) s += String.fromCharCode(x); return 'data:audio/wav;base64,' + btoa(s); }
window.start = () => {
  window.audio = createAudio({ music: { lobby: 'cozy', match: 'battle' }, sounds: { blip: tone(), roar: 'swordHit', missing: { url: './nope.mp3', fallback: 'coin' }, mine: { freq: [900, 200], decay: 0.2, level: -20 } }, preload: ['ui', 'jump'] });
  window.early = window.audio.play('tap').playing; // before the gesture: dropped
  window.rain = window.audio.play('rainLoop', { volume: 0.5 }); // held until the gesture
  window.audio.music.play('lobby', { intensity: 0.2 });
};
window.report = async () => {
  const a = window.audio, out = {};
  out.early = window.early; out.state = a.stats().state; out.worker = a.stats().worker;
  const meter = a.context.createAnalyser(); meter.fftSize = 2048;
  await wait(900);
  out.rain = window.rain.playing;
  const names = ['tap', 'coin', 'jump', 'blip', 'roar', 'mine', 'missing', 'goal horn', 'Explosion-Big'];
  out.played = {};
  for (const n of names) { const h = a.play(n); await wait(120); out.played[n] = h.playing; }
  const e = a.play('engineLoop', { pos: { x: 10, y: 0, z: 0 } }); await wait(300); a.listener({ x: 0, y: 0, z: 0, yaw: 0 }); e.set({ rate: 1.4, volume: 0.5, pos: { x: -10, z: 4 } }); await wait(100); out.engine = e.playing; e.stop(0.05); await wait(300); out.engineStopped = !e.playing;
  let burst = 0; for (let i = 0; i < 200; i++) if (a.play('hit', { vary: true }).playing) burst++; out.burst = burst;
  a.music.play('match', { intensity: 0.8 }); await a.music.ready; await wait(700); out.key = a.music.key;
  out.stats = a.stats();
  a.enabled(false); await wait(500); out.off = a.context.state; out.dropped = a.play('coin').playing;
  a.enabled(true); await wait(300); out.on = a.context.state;
  a.dispose(); out.after = a.play('coin').playing; out.stopSafe = (() => { window.rain.stop(); window.rain.set({ volume: 1 }); return true; })();
  out.errors = window.errors;
  return out;
};

const boot = () => { window.start(); window.before = window.audio.stats(); window.beforeActive = navigator.userActivation?.hasBeenActive; };
document.body ? boot() : addEventListener('DOMContentLoaded', boot);
