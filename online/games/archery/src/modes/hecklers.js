// Out of the round, but not out of the game: archers on the castle wall throw tomatoes, boo and cheer. No damage, a push of 3 m/s and a red splat.
// People come through mode.onAction, bots on the wall are played here. Tomatoes in the air are not saved.
import { CFG } from '../config.js';
import { HECKLE } from '../data/modes.js';
import { sweep } from '../sim/collide.js';
import { charge, emit, pushArcher, r2 } from '../sim/combat.js';

const T = CFG.TOMATO;
/** Speed of a tomato on this map. The aiming line of the HUD needs the same number. */
export const tomatoSpeed = (map) => HECKLE.speed[map.id] ?? T.SPEED;

/** An archer leaves the round and takes a seat, or comes back. */
export function sit(w, a, on = true) {
  if (a.out === on) return;
  a.out = on;
  a.heckle = { at: w.time + 600, yell: 0, seat: a.slot % w.map.seats.length };
  emit(w, 'sit', { i: a.slot, on: on ? 1 : 0 });
}
/** For mode.onAction. Returns true when the action belonged to a heckler. */
export function heckle(w, a, name, d) {
  if (!a.out) return false;
  const h = (a.heckle ??= { at: 0, yell: 0, seat: 0 });
  if (name === 'tomato') {
    if (w.time < h.at - 100 || !Number.isFinite(d.a + d.p)) return true;
    const seat = w.map.seats[Number.isInteger(d.s) ? d.s : h.seat] ?? w.map.seats[0], p = Math.max(-1.3, Math.min(1.35, d.p)), v = tomatoSpeed(w.map), c = Math.cos(p);
    h.at = w.time + T.EVERY * 1000;
    const t = { by: a.slot, x: seat.x, y: seat.y, z: seat.z, vx: Math.cos(d.a) * c * v, vy: Math.sin(p) * v, vz: Math.sin(d.a) * c * v, at: w.time };
    (w.tomatoes ??= []).push(t);
    emit(w, 'tomato', { i: a.slot, x: r2(t.x), y: r2(t.y), z: r2(t.z), vx: r2(t.vx), vy: r2(t.vy), vz: r2(t.vz), t: Math.round(w.time) });
  } else if (name === 'yell' && w.time >= h.yell) {
    const k = d.k === 'cheer' ? 'cheer' : 'boo';
    h.yell = w.time + HECKLE.yellEvery * 1000;
    emit(w, 'yell', { i: a.slot, k });
    // Cheering helps a little: every mate on the field charges his ultimate.
    if (k === 'cheer' && w.time >= (h.help ?? 0)) {
      h.help = w.time + 2500;
      for (const m of w.archers) if (m !== a && m.alive && !m.out && a.team !== null && m.team === a.team) charge(w, m, 1);
    }
  }
  return true;
}
const out = { solid: -1, nx: 0, ny: 1, nz: 0 };
/** Once per step: tomatoes fly, bots on the wall pick somebody. bots: false keeps them quiet. */
export function stepHecklers(w, dt, bots = true) {
  const list = (w.tomatoes ??= []);
  for (const t of list) {
    const x = t.x + t.vx * dt, y = t.y + t.vy * dt - 0.5 * CFG.GRAVITY * dt * dt, z = t.z + t.vz * dt;
    t.vy -= CFG.GRAVITY * dt;
    const k = Math.min(1, sweep(w.map, w.cut, t.x, t.y, t.z, x, y, z, out)), wall = k < 1, n = 3;
    for (let i = 1; i <= n && !t.done; i++) {
      const f = (k * i) / n, px = t.x + (x - t.x) * f, py = t.y + (y - t.y) * f, pz = t.z + (z - t.z) * f;
      for (const a of w.archers) {
        if (!a.alive || a.out || py < a.y - 0.2 || py > a.y + CFG.BODY_H + 0.3 || Math.hypot(a.x - px, a.z - pz) > T.RADIUS + CFG.BODY_R) continue;
        const flat = Math.hypot(t.vx, t.vz) || 1, by = w.archers[t.by];
        t.done = true;
        pushArcher(w, a, (t.vx / flat) * T.PUSH, 0, (t.vz / flat) * T.PUSH, 'tomato');
        if (by) by.c.tomatoes++;
        emit(w, 'splat', { i: a.slot, by: t.by, x: r2(px), y: r2(py), z: r2(pz) });
        break;
      }
    }
    if (!t.done && wall) (t.done = true), emit(w, 'splat', { i: -1, by: t.by, x: r2(t.x + (x - t.x) * k), y: r2(t.y + (y - t.y) * k), z: r2(t.z + (z - t.z) * k) });
    if (y < CFG.DEEP || w.time - t.at > 5000) t.done = true;
    Object.assign(t, { x, y, z });
  }
  if (list.some((t) => t.done)) w.tomatoes = list.filter((t) => !t.done);
  if (bots) for (const a of w.archers) if (a.out && !a.free && !(a.person && !a.away)) bully(w, a);
}
/** A bot on the wall: something every few seconds, all bots together not more than one tomato per HECKLE.botEvery, and never twice in a row at the same head. */
function bully(w, a) {
  const h = (a.heckle ??= { at: w.time + 1500, yell: 0, seat: 0 });
  if (w.time < h.at) return;
  if (w.time < (w.nextBully ?? 0)) return void (h.at = w.nextBully + w.rng() * 1500);
  h.at = w.time + 1200 + w.rng() * 2500;
  const rivals = w.archers.filter((e) => e.alive && !e.out && (a.team === null || e.team !== a.team) && e.slot !== w.lastBullied);
  if (!rivals.length) return;
  if (w.rng() < 0.25) return void heckle(w, a, 'yell', { k: w.rng() < 0.5 ? 'boo' : 'cheer' });
  const e = w.rng.pick(rivals), v = tomatoSpeed(w.map);
  let best = null;
  w.map.seats.forEach((s, i) => {
    const d = Math.hypot(e.x - s.x, e.z - s.z);
    if (!best || d < best.d) best = { s, i, d };
  });
  const fly = best.d / (v * 0.8), x = e.x + e.vx * fly * 0.6, z = e.z + e.vz * fly * 0.6, d = Math.hypot(x - best.s.x, z - best.s.z), rise = e.y + 1 - best.s.y;
  const root = v ** 4 - CFG.GRAVITY * (CFG.GRAVITY * d * d + 2 * rise * v * v), p = root < 0 ? 0.6 : Math.atan2(v * v - Math.sqrt(root), CFG.GRAVITY * d);
  w.nextBully = w.time + HECKLE.botEvery * 1000;
  w.lastBullied = e.slot;
  heckle(w, a, 'tomato', { a: Math.atan2(z - best.s.z, x - best.s.x) + w.rng.gauss(0, 0.05), p: p + w.rng.gauss(0, 0.04), s: best.i });
}
