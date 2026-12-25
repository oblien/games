import * as THREE from 'three';
import { createView } from '@game/view/index.js';
import { createAssets } from '@shared/assets.js';
import { HEROES } from '@game/data/heroes.js';
import { HATS } from '@game/data/hats.js';
import { ACT, CFG, FLAG } from '@game/config.js';
import { getMap } from '@game/data/maps.js';
import { baseMods } from '@game/sim/world.js';
window.__QA__ = true;
export { THREE, HEROES, HATS, ACT, CFG, FLAG };
export const D = Math.PI / 180;
// Drawing is expensive in software: only the last frames of a scene really reach the canvas.
let on = false;
for (const T of [window.WebGL2RenderingContext]) for (const name of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements']) { const f = T.prototype[name]; T.prototype[name] = function (...a) { if (on || window.__baking) return f.apply(this, a); }; }
const ge = WebGL2RenderingContext.prototype.getExtension; WebGL2RenderingContext.prototype.getExtension = function (n) { const e = ge.call(this, n); if (n === 'WEBGL_multi_draw' && e && !e.__w) { e.__w = 1; for (const k of ['multiDrawElementsWEBGL', 'multiDrawArraysWEBGL']) { const f = e[k]; e[k] = function (...a) { if (on || window.__baking) return f.apply(e, a); }; } } return e; };
window.__baking = true; // reflections are baked while the view is made
export const assets = createAssets({ base: './assets/' });
export const view = createView(document.getElementById('root'), { assets });
window.__baking = false;
export const cam = view.camera;
let force = 0;
const upd = cam.updateProjectionMatrix.bind(cam);
cam.updateProjectionMatrix = () => { if (force) cam.fov = force; upd(); };
let n = 1;
export const arena = (id = 'sunCourt') => { const m = getMap(id); return (maps[id] ??= { ...m, seats: [{ x: 0, y: 2, z: 0 }] }); };
const maps = {};
export const hatsOf = (count, seed = 0, owner = (i) => (i + seed) % 8) => Array.from({ length: count }, (_, i) => ({ k: (i * 7 + seed * 5) % 24, o: owner(i) }));
export const man = (i, x, z, yaw, o = {}) => ({ i, x, y: 0, z, yaw, pitch: 0, draw: 0, act: 0, actTime: 0, flags: FLAG.ALIVE, alive: true, out: false, team: i % 2, hero: HEROES[i % 8].id, look: 0, hats: [], vx: 0, vz: 0, me: false, bot: true, name: HEROES[i % 8].name, wear: {}, hp: 100, ult: 0, cool: 0, ...o });
export function state(o = {}) {
  n = (n % 30) + 1;
  const map = arena(o.on);
  return { dt: 1 / 60, time: 1e5, host: 1e5, ready: true, n, phase: 'solo', lobby: null, mode: 'heist', map, cut: 0, mods: baseMods(), rules: { teams: true, save: true, maxHats: 12, hp: 100 }, status: {}, me: null, body: { x: 0, y: 0, z: 0, vx: 0, vz: 0, act: 0 }, look: { yaw: 0, pitch: 0 }, holding: 0, armed: '', archers: [], arrows: [], loose: [], movers: [], zones: [], stands: map.stands.map((s, t) => ({ team: t, x: s.x ?? s[0], z: s.z ?? s[1], open: true, hats: [] })), pickups: [], board: [], events: [], ...o };
}
/** Free camera from a to b. */
export function from(v, x, y, z, tx, ty, tz, fov = 40) { v.me = null; Object.assign(v.map.seats[0], { x, y, z }); v.look = { yaw: Math.atan2(tz - z, tx - x), pitch: Math.atan2(ty - y, Math.hypot(tx - x, tz - z)) }; force = fov; cam.updateProjectionMatrix(); }
/** The usual camera behind archer number i. */
export function behind(v, i, pitch = -0.05, yaw) { const a = v.archers[i]; a.me = true; v.me = a; v.body = a; a.vx ??= 0; v.look = { yaw: yaw ?? a.yaw, pitch }; force = 0; }
export async function first(id) { const v = state({ on: id }); from(v, 32, 6, 4, 32, 2, 22); let done = false; view.ready.then(() => (done = true)); const end = performance.now() + 90000; while (!done && performance.now() < end) { view.render(v, 1 / 60); await new Promise((r) => setTimeout(r, 30)); } if (!done) console.log('view not ready'); await new Promise((r) => setTimeout(r, 200)); }
/** Plays frames without drawing, then draws the last ones. */
export function play(v, frames, each, draws = 2) {
  for (let f = 0; f < frames; f++) { v.time += 1000 / 60; v.host = v.time; each?.(v, f, frames); on = f >= frames - draws; view.render(v, 1 / 60); v.events = []; }
  on = false;
  window.__jpg = view.canvas.toDataURL('image/jpeg', 0.92);
  return view.stats();
}
