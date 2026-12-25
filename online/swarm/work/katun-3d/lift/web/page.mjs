// Drives the LIFTED renderer/scenery/rigs on npm three 0.180. No original controller, no DOM shell.
import * as THREE from 'three'; import * as W from '../gen/world.mjs'; import * as R from '../gen/rules.mjs';
const out = (window.__k = { rev: THREE.REVISION, log: [] });
const t = (name, f) => { const a = performance.now(); const r = f(); out.log.push(name + ' ' + (performance.now() - a).toFixed(0) + 'ms'); return r; };
const s = R.newGame(0); for (let i = 0; i < 240; i++) R.step(s, 1 / 30);
const ink = t('Renderer ctor', () => new W.Renderer()); document.body.append(ink.canvas); ink.begin(false);
const land = W.landFor(s); t('buildValley', () => W.buildValley(ink, land));
const eyes = new W.CameraRig(ink.camera, land); const plots = t('PlotsView', () => new W.PlotsView(ink, eyes, s));
eyes.person.teleport({ x: -5.34, z: 11.31 }, land, eyes.hits); const cast = t('CastView', () => new W.CastView(ink, eyes, s)); const wx = new W.Weather(ink); const birds = W.makeBirds(ink);
// six "players": only root x/z/yaw is set each frame, Gait derives the stride (what a remote avatar would do)
const six = Array.from({ length: 6 }, (_, i) => { const p = W.makePerson(ink.castMembers, ink, i % 2 === 0, false, W.FLAG_COLOURS?.[i] ?? undefined); return p; });
const flock = Array.from({ length: 18 }, (_, i) => W.makeAnimal(ink.castMembers, ink.mat.actor, i === 0, i));
let time = 2; const draw = (dt) => { time += dt; six.forEach((p, i) => { const a = i / 6 * 6.283 + time * 0.35, x = -1 + Math.cos(a) * 3.4, z = 8.6 + Math.sin(a) * 2.1; p.root.position.set(x, land.walkY(x, z), z); p.root.rotation.y = Math.atan2(-Math.sin(a) * 3.4, Math.cos(a) * 2.1); p.pose(time, 0, 0); });
  flock.forEach((p, i) => { const x = -9 + (i % 6) * 1.15 + Math.sin(i * 7) * 0.3 + time * 0.3, z = 12.6 + ((i / 6) | 0) * 1.1 + Math.cos(i * 5) * 0.25; p.root.position.set(x, land.walkY(x, z), z); p.root.rotation.y = Math.PI / 2; p.pose(time, 0, 0); });
  cast.update(time, dt, 1); wx.update(eyes, time, s.climate); plots.update?.(time, dt); ink.draw(time, 0); };
window.__view = (name, dusk) => { if (name === 'walk' && !eyes.walking && !out.walk) { eyes.toggle(true); out.walk = true; } ink.fit(innerWidth, innerHeight); eyes.resize?.(); for (let i = 0; i < 60; i++) eyes.update(1 / 60, i < 2); if (name === 'close') { ink.camera.position.set(3.6, land.walkY(3.6, 13.4) + 2.3, 14.6); ink.camera.lookAt(-1.6, 0.9, 8.6); ink.camera.fov = 42; ink.camera.updateProjectionMatrix(); } if (dusk) time = 48; const d0 = performance.now(); draw(1 / 30); __resetStats(); draw(1 / 30); const url = ink.canvas.toDataURL('image/jpeg', 0.88), ms = Math.round((performance.now() - d0) / 2); const g = ink.gpu.getContext(); return { url, ms, view: name, err: g.getError(), px: [ink.canvas.width, ink.canvas.height], cam: ink.camera.position.toArray().map((v) => +v.toFixed(1)), stats: window.__qaStats && { draws: window.__qaStats.draws, tris: Math.round(window.__qaStats.triangles) } }; };
window.__resetStats = () => { const q = window.__qaStats; if (q) { q.draws = 0; q.triangles = 0; } };
window.__one = () => { __resetStats(); draw(1 / 30); const q = window.__qaStats; return q && { draws: q.draws, tris: Math.round(q.triangles) }; };
out.programs = () => ink.gpu.info.programs.length; out.kind = ink.canvas.dataset.renderer; out.ready = true;
