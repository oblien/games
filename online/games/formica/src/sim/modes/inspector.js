// One person after the other is the inspector: visible to all, with a drum and a sharp eye. Everybody else steals under that nose.
import { GUARD } from '../../tune.js';
import { drum } from '../signals.js';
import { leave } from '../thieves.js';
import { anywhere } from '../halls.js';

/** Who is on duty, in this order. Two people go twice, somebody alone takes turns with a bot. */
export function rota(people, rng) {
  const humans = people.filter((p) => p && !p.bot), bots = people.filter((p) => p?.bot);
  const list = rng.shuffle(humans.length > 1 ? humans : [...humans, ...bots].slice(0, 2)).map((p) => p.slot);
  return list.length < 3 ? [...list, ...list] : list;
}
export const inspector = {
  id: 'inspector',
  rules: { bite: false, jelly: false, tingle: 0, thinTo: 1, sleepy: 0.05, gap: 1.35, day: ['dark'] },
  length(people) {
    const humans = people.filter((p) => p && !p.bot).length, n = humans < 3 ? Math.min(2, people.length) * 2 : humans;
    return n * (GUARD.shift[n] + GUARD.change);
  },
  start(w) {
    const list = rota(w.people, w.rng);
    w.m = { list, turn: -1, shift: GUARD.shift[list.length] ?? 40, from: 0, until: 0 };
    this.next(w);
  },
  /** Curtain: all suits fall, everybody sees who stood where, and the next inspector takes over. */
  next(w) {
    const m = w.m, last = w.people[m.list[m.turn]];
    if (m.turn >= 0) w.reveal();
    m.turn++;
    m.from = w.t + (m.turn ? GUARD.change : 0);
    m.until = m.from + m.shift;
    for (const p of w.people) if (p && p.state !== 'away') leave(w, p, GUARD.change);
    if (last) last.back = m.from;
    const p = w.people[m.list[m.turn]];
    if (!p) return;
    const [x, z] = w.hall.places.queen, [fx, fz] = w.hall.field(x * 0.6, z * 0.6) > 1 ? [x * 0.6, z * 0.6] : anywhere(w.hall, w.rng, 1.5);
    Object.assign(p, { state: 'guard', ant: -1, x: fx, z: fz, yaw: Math.atan2(-fx, -fz), v: 0, sorry: 0, biteAt: m.from, holdUntil: m.from, drumAt: m.from + 3 });
    w.emit('shift', { slot: p.slot, turn: m.turn, of: m.list.length, from: m.from, until: m.until });
  },
  step(w) {
    if (w.t >= w.m.until && w.m.turn < w.m.list.length - 1) this.next(w);
  },
  /** The inspector's own drum: the ring starts where he stands. */
  drum(w, p) {
    if (p.state !== 'guard' || w.t < p.drumAt || w.t < p.sorry || w.ring) return 'busy';
    p.drumAt = w.t + GUARD.drumCool;
    drum(w, 'hush', [p.x, p.z], 0.5);
    return 'drum';
  },
  status: (w) => ({ guard: w.m.list[w.m.turn] ?? -1, turn: w.m.turn, of: w.m.list.length, from: w.m.from, until: w.m.until }),
  secret: () => null,
};
