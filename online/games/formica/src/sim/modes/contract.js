// Everybody hunts one person and is hunted by one. Antennae only tingle for your target. Your hunter feels you, you do not feel them.
import { TINGLE, tingleRadius } from '../../tune.js';
import { bodyOf } from '../thieves.js';

export const CONTRACT = { price: 5, other: 1, hint: 1.35 };
export const contract = {
  id: 'contract',
  rules: { tingle: 0 },
  length: (people, opts) => opts.len ?? 210,
  start(w) {
    // One ring through all people: nobody hunts his own hunter while there are three or more.
    const order = w.rng.shuffle(w.people.filter(Boolean).map((p) => p.slot));
    w.m = { target: {} };
    order.forEach((slot, i) => (w.m.target[slot] = order[(i + 1) % order.length]));
  },
  price: (w, p, q) => (w.m.target[p.slot] === q.slot ? CONTRACT.price : CONTRACT.other),
  onUnzip(w, p, q) {
    if (w.m.target[p.slot] !== q.slot) return;
    // The next name: whoever q was after, unless that is the hunter himself.
    const others = w.people.filter((o) => o && o !== p && o !== q).map((o) => o.slot);
    if (others.length) w.m.target[p.slot] = w.rng.pick(others);
    w.emit('target', { slot: w.m.target[p.slot] }, p.slot);
  },
  step(w) {
    const near = CONTRACT.hint * tingleRadius(w.count);
    for (const p of w.people) {
      if (p?.state !== 'suit') continue;
      const q = w.people[w.m.target[p.slot]], a = w.ants[p.ant], b = q?.state === 'suit' ? bodyOf(w, q) : null;
      const felt = !!b && Math.hypot(a.x - b.x, a.z - b.z) < near * (p.tingle ? 1.12 : 1);
      if (felt !== p.tingle && w.t >= p.tingleAt) (p.tingle = felt), (p.tingleAt = w.t + (felt ? TINGLE.on : TINGLE.off));
    }
  },
  status: () => null,
  secret: (w, p) => ({ target: w.m.target[p.slot] ?? -1 }),
};
