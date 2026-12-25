// One rider on the trail: the bike plus traps plus the question "whose fault was that?". Used by every player for the own bike, by the host for bots, and by tests.
import { Bike } from './bike.js';
import { RIDE } from './tune.js';

/**
 * createRide({ track, obstacles, traps, bot }) -> { bike, step(dt, input, time), events(), place(s, lat, speed), push(v, from, time) }
 * step: time is host time in ms at the END of the step. Steps longer than 1/30 s are split, so zones and ropes are never skipped.
 * events(): everything since the last call. A crash carries { type: 'chute', trap: id | null, by: slot | null } with the trap or elbow that caused it.
 */
export function createRide({ track, obstacles, traps, bot = false }) {
  const bike = new Bike(track, obstacles, 'party', bot ? 1 / 120 : 1 / 240);
  const memory = { time: 0, touch: null, elbow: null };
  let out = [];
  return {
    bike,
    memory,
    step(dt, input, time) {
      for (let left = dt; left > 1e-6; ) {
        const part = Math.min(left, 1 / 30);
        left -= part;
        memory.time = time - left * 1000;
        traps.update(memory.time);
        bike.zone = bike.chute ? null : traps.zone(bike, memory);
        const before = bike.s;
        bike.avancer(part, input);
        const hit = traps.cross(bike, before, memory);
        if (hit) out.push(hit);
        for (const e of bike.vider()) {
          if (e.o?.trap) memory.touch = { id: e.o.trap, at: memory.time };
          if (e.type === 'chute') {
            const touch = memory.touch && memory.time - memory.touch.at < RIDE.blameMs ? memory.touch.id : null;
            const elbow = memory.elbow && memory.time - memory.elbow.at < RIDE.elbowBlameMs ? memory.elbow.by : null;
            ((e.trap = touch), (e.by = elbow), (e.s = bike.s));
            ((memory.touch = null), (memory.elbow = null));
          }
          out.push(e);
        }
      }
    },
    events() {
      const e = out;
      out = [];
      return e;
    },
    place(s, lat = 0, speed = 0) {
      bike.poser(s, speed, lat);
      ((memory.touch = null), (memory.elbow = null), (bike.dernierRetour = undefined));
      ((bike.souffle = 1), (bike.epuise = false));
      out = [];
    },
    /** An elbow arrived. Weak right after a respawn: the host does not even send it then. */
    push(v, by, time) {
      if (bike.chute) return;
      bike.shove(bike.sol ? v * RIDE.elbow.ground : v * RIDE.elbow.air);
      if (by !== null) memory.elbow = { by, at: time };
    },
  };
}

/** Body contact: everybody pushes only the own bike away from others, the other page does the same for its own. others: [{ slot, s, lat, high, down }] */
export function rub(ride, slot, others, dt) {
  const b = ride.bike;
  if (b.chute) return false;
  let touched = false;
  for (const o of others) {
    if (o.slot === slot || o.down || Math.abs((o.high ?? 0) - (b.sol ? 0 : b.y - b.gy[0])) > 1.1) continue;
    const ds = Math.abs(o.s - b.s), d = b.lat - o.lat;
    if (ds > RIDE.body.long || Math.abs(d) > RIDE.body.wide) continue;
    const c = (1 - Math.abs(d) / RIDE.body.wide) * (1 - ds / RIDE.body.long);
    b.shove(RIDE.body.push * c * (Math.abs(d) > 0.02 ? Math.sign(d) : slot > o.slot ? 1 : -1) * dt);
    if (c > 0.35) touched = true;
  }
  return touched;
}
