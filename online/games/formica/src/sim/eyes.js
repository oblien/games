// What somebody who watches can notice. Works only on public facts: place, direction, pace, act and load of an ant.
// Bots judge with it and the balance runs measure with it.
import { MOVE } from '../tune.js';
import { wrap, clamp } from './steer.js';
import { ACT, SUGAR, LEAF, CRUMBS } from './crowd.js';
import { ringIn } from './signals.js';

/** How strongly a clue speaks for a person, in log-odds. rate clues per second, once clues at one moment. */
export const CLUES = { stray: 0.9, stuck: 5, stack: 5, run: 4, idle: 0.35, late: 1.9, missed: 2.7, early: 2.5, bite: 6, drop: 2.5, leaf: 0.7, sock: 5 };
/** How much a clue jumps to the eye, 0..1. One ant that walks while thirty stand still is seen by everybody. */
export const LOUD = { stuck: 0.9, stack: 0.55, run: 1, late: 0.5, missed: 0.85, early: 0.5, bite: 0.95, drop: 0.35, sock: 0.6 };

/** Public memory per body, updated once per step for all watchers. of(a): { rate, once, loud } of this step */
export function createEyes() {
  const memory = new Map();
  return {
    /** place in the list plus suit number, so a new body is a stranger again */
    uid: (a) => a.i + a.life * 100,
    of: (a) => memory.get(a.i + a.life * 100),
    step(w, dt) {
      if (memory.size > 900) memory.clear();
      for (const a of w.ants) {
        if (!a.on) continue;
        const id = a.i + a.life * 100;
        let m = memory.get(id);
        if (!m) memory.set(id, (m = { load: a.load, act: a.act, still: 0, rate: 0, once: 0, loud: 0, ringed: a.touch }));
        m.rate = m.once = m.loud = 0;
        const add = (kind, k = 1) => ((m.rate += CLUES[kind] * k), (m.loud = Math.max(m.loud, LOUD[kind] ?? 0)));
        const tell = (kind, k = 1) => ((m.once += CLUES[kind] * k), (m.loud = Math.max(m.loud, LOUD[kind] ?? 0)));
        const { places, cracks } = w.hall;
        let at = false;
        for (const k in places) if (Math.hypot(places[k][0] - a.x, places[k][1] - a.z) < 2.6) at = true;
        const crumbs = CRUMBS[a.load];
        if (crumbs > 1) add('stack', crumbs === 3 ? 1.6 : 1);
        if (crumbs && a.act === ACT.squeeze) add('stuck');
        // Sugar that leaves the trail for a hole in the wall: the crime itself.
        else if (a.load === SUGAR && a.act !== ACT.work && !at) {
          const off = clamp((w.hall.stray(a.x, a.z) - 1.5) / 4, 0, 1);
          let k = off;
          if (off > 0.1) for (const [x, z] of cracks) if (Math.hypot(x - a.x, z - a.z) < 4 && Math.abs(wrap(Math.atan2(x - a.x, z - a.z) - a.yaw)) < 0.6) k = off * 2.4;
          if (k) add('stray', k);
        }
        if (a.v > MOVE.walk * 1.25 && a.act !== ACT.chase) add('run');
        if (a.sock > 0) add('sock');
        m.still = a.v < 0.3 && !a.act ? m.still + dt : 0;
        if (m.still > 3.2) add('idle', at ? 0.5 : 1);
        if (a.load === LEAF && Math.hypot(places.pantry[0] - a.x, places.pantry[1] - a.z) < 2) add('leaf');
        if (a.act === ACT.bite && m.act !== ACT.bite) tell('bite');
        if (m.load && !a.load && !at) tell('drop');
        const ring = w.ring;
        if (ring && w.t > ring.t && a.act !== ACT.chase && a.act !== ACT.squeeze && m.ringed !== ring.id) {
          const since = -ringIn(ring, a.x, a.z, w.t), rite = a.act === ACT.hush || a.act === ACT.bow;
          if (rite && since < -0.1) tell('early'), (m.ringed = ring.id);
          else if (rite && since >= 0) {
            if (since > 0.65) tell('late', Math.min(1.4, since / 0.8));
            m.ringed = ring.id;
          } else if (since > 1.25) tell('missed'), (m.ringed = ring.id);
        }
        m.load = a.load;
        m.act = a.act;
      }
    },
  };
}
/** Is a in the picture of somebody who stands at me and looks along yaw? */
export function inView(w, me, yaw, a, far = 11, wide = 0.95) {
  const dx = a.x - me.x, dz = a.z - me.z, d = Math.hypot(dx, dz);
  if (d > far * w.rules.sight || d < 0.05) return false;
  if (w.dark && w.t > w.dark.from && d > 2.2) return false;
  // The camera stands behind and above you, so what is beside you is still in the picture.
  if (d > 2.2 && Math.abs(wrap(Math.atan2(dx, dz) - yaw)) > wide) return false;
  return w.hall.sees(me.x, me.z, a.x, a.z);
}
