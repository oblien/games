// What concerns the whole hall: drum rings that every ant answers, lights out, royal jelly, tingling antennae.
import { DAY, RING, TINGLE, tingleRadius } from '../tune.js';
import { ACT } from './crowd.js';

/** The queen's day as [second, 'hush' | 'bow' | 'dark'], made from the seed. gap: 1 is normal, smaller means more drums. */
export function planDay(rng, len, gap = 1, kinds = ['hush', 'bow', 'dark', 'hush', 'bow']) {
  const plan = [];
  let t = DAY.first, i = 0;
  while (t < len - 6) {
    plan.push([Math.round(t * 10) / 10, kinds[i++ % kinds.length]]);
    t += rng.range(...(t > len * 0.7 ? DAY.gapLate : DAY.gap)) * gap;
  }
  return plan;
}
/** The drum roll starts now, the ring one second later. from: a place, for the inspector's own drum. */
export function drum(w, kind, from = w.hall.places.queen, delay = 1) {
  w.ring = { id: ++w.rings, kind, t: w.t + delay, x: from[0], z: from[1] };
  w.emit('drum', { kind, t: w.ring.t, id: w.ring.id, x: from[0], z: from[1] });
}
export function darkness(w) {
  w.dark = { from: w.t + 1.2, until: w.t + 1.2 + DAY.dark };
  w.emit('dark', { from: w.dark.from, until: w.dark.until });
}
/** Seconds until the ring reaches a spot. Negative: it has passed. */
export const ringIn = (ring, x, z, t) => ring.t + Math.hypot(x - ring.x, z - ring.z) / RING.speed - t;

export function stepSignals(w) {
  if (w.plan.length && w.t >= w.plan[0][0]) {
    const kind = w.plan.shift()[1];
    if (kind === 'dark') darkness(w);
    else drum(w, kind);
  }
  if (w.dark && w.t > w.dark.until) w.dark = null;
  const ring = w.ring;
  if (ring) {
    for (const a of w.ants) {
      if (!a.on || a.touch === ring.id || ringIn(ring, a.x, a.z, w.t) > 0) continue;
      a.touch = ring.id;
      a.touched = w.t;
      // A new draw every time, so nobody is known as the slow one.
      a.react = a.who < 0 && w.rng.chance(w.rules.sleepy) ? w.rng.range(0.7, 1.2) : Math.max(0.1, w.rng.gauss(...RING.react));
      if (a.who < 0 && a.act !== ACT.squeeze && a.chase < 0) a.rite = w.t + a.react;
    }
    if (w.t > ring.t + 4) w.ring = null;
  }
  for (const a of w.ants) {
    if (!a.on || !a.rite || w.t < a.rite) continue;
    const kind = (w.lastRite = ring?.kind ?? w.lastRite);
    a.rite = 0;
    a.act = ACT[kind];
    a.rited = w.rings;
    a.until = w.t + RING[kind] + w.rng.range(0, 0.25);
  }
  // Royal jelly near the end: worth five, and everybody sees who carries it.
  if (w.rules.jelly && !w.jelly && w.t > w.jellyAt) {
    const [x, z] = w.hall.places.queen;
    w.jelly = { x: x - Math.sign(x) * 1.6, z, by: -1 };
    w.emit('jelly', { x: w.jelly.x, z });
  }
}

/** Two people close to each other: both feel it, nobody else does. p.tingle is private. */
export function stepTingle(w) {
  const near = w.rules.tingle * tingleRadius(w.count);
  if (!near) return;
  for (const p of w.people) {
    if (p?.state !== 'suit') continue;
    const a = w.ants[p.ant];
    let felt = false;
    for (const q of w.people) {
      if (!q || q === p || q.state !== 'suit') continue;
      const b = w.ants[q.ant];
      // A little more to stop than to start, or it flickers.
      if (Math.hypot(a.x - b.x, a.z - b.z) < near * (p.tingle ? 1.12 : 1)) felt = true;
    }
    if (felt !== p.tingle && w.t >= p.tingleAt) {
      p.tingle = felt;
      p.tingleAt = w.t + (felt ? TINGLE.on : TINGLE.off);
      if (felt) p.stats.tingles++;
    }
  }
}
