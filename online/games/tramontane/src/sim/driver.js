// A bot on a bike. It gets nothing a person does not have: it sees traps ahead only as far as the ground allows, needs time to react,
// misjudges sides and lets go of the jump too early or too late. Output is the same input a keyboard produces.
import { createRng } from '../../../../shared/rng.js';
import { clamp } from './noise.js';
import { ASSIST } from './tune.js';

export const SKILLS = Object.freeze({
  //        sees at least/most m, reacts after s, reads the trap right, places the bike within m, times a hop within s, likes to elbow, sprints
  rookie: { see: [15, 24], react: 0.5, read: 0.72, aim: 0.42, timing: 0.13, elbow: 0.25, sprint: 0.2, brake: 0.92 },
  local: { see: [18, 28], react: 0.36, read: 0.84, aim: 0.28, timing: 0.09, elbow: 0.45, sprint: 0.5, brake: 1 },
  pro: { see: [22, 34], react: 0.26, read: 0.93, aim: 0.18, timing: 0.06, elbow: 0.6, sprint: 0.85, brake: 1.06 },
});

/** createDriver({ skill, seed, sight }) -> { start(), think(ride, traps, time, others) -> input & { elbow: -1|0|1 } }. sight(from, to) says whether a trap at s=to can be seen from s=from. */
export function createDriver({ skill = 'local', seed = 1, sight = null }) {
  const K = SKILLS[skill], rng = createRng(seed), known = new Set();
  let plans = new Map(), charging = 0, line = 0, wobble = 0, wobbleAt = 0, elbowAt = 0;
  const gauss = () => rng.gauss();
  return {
    /** Before every run. Traps survived once are easier to read the next time. */
    start() {
      for (const [id, p] of plans) if (p.seen) known.add(id);
      plans = new Map();
      charging = 0;
      line = rng.range(-0.5, 0.5);
    },
    think(ride, traps, time, others = []) {
      const b = ride.bike, track = b.piste, half = track.a(track.demi, b.s), v = Math.max(b.avant, 1);
      if (b.chute) return ((charging = 0), { tourner: 0, pedale: 0, frein: 0, elan: false, sprint: false, elbow: 0 });
      let target = line, duck = false, jumpNow = false, busy = false;
      for (const t of traps.list) {
        const ahead = t.s - b.s;
        if (ahead < -t.def.long / 2 - 1 || ahead > 40) continue;
        let plan = plans.get(t.row[0]);
        if (!plan) {
          const familiar = known.has(t.row[0]);
          if (ahead > rng.range(...K.see) + (familiar ? 5 : 0) || (sight && !sight(b.s, t.s))) continue;
          const read = rng() < Math.min(0.98, K.read + (familiar ? 0.09 : 0));
          plan = { seen: true, read, from: time + 1000 * K.react * rng.range(0.7, 1.5), aim: gauss() * K.aim, late: gauss() * K.timing };
          plans.set(t.row[0], plan);
        }
        if (!plan.read || time < plan.from || busy) continue;
        const eta = Math.max(0, ahead) / v, way = t.def.safe(t.row, half, time + eta * 1000);
        if (way.lat !== undefined && ahead < 26) ((target = clamp(way.lat + plan.aim, 0.25 - half, half - 0.25)), (busy = true));
        if (way.jump) {
          // hold for the charge, let go so that the top of the hop is over the log
          const go = eta - 0.3 - plan.late;
          if (go < way.jump && go > 0) jumpNow = true;
          if (ahead < 14) busy = true;
        }
        if (way.duck && eta < 0.75 && ahead > -0.6) ((duck = true), (busy = true));
      }
      // jumps built into the trail: a charged hop on the lip is what every rider does
      if (!busy) for (const j of track.sauts) if (j.s - b.s > 0 && (j.s - b.s) / v < 0.55 && K.sprint > 0.3) jumpNow = true;
      if (time > wobbleAt) ((wobbleAt = time + rng.range(500, 1300)), (wobble = gauss() * K.aim * 0.5));
      const h = track.a(track.h, b.s), side = b.vx * Math.cos(h) - b.vz * Math.sin(h), curve = track.a(track.k, b.s + 1 + v * 0.16);
      const L = ASSIST.party, own = L.main * (0.6 + 5 / Math.max(v, 4));
      const steer = clamp((target + wobble - b.lat) * 0.75 - side * 0.42 - ((1 - L.suivi) * curve * v) / own, -1, 1);
      const over = v - b.vitesseSure(K.brake);
      let elbow = 0;
      if (time > elbowAt && !busy && b.depuis > 2)
        for (const o of others) if (!o.down && Math.abs(o.s - b.s) < 1.7 && Math.abs(o.lat - b.lat) < 1.6 && rng() < K.elbow * 0.2) ((elbow = o.lat > b.lat ? 1 : -1), (elbowAt = time + 2600));
      return { tourner: steer, pedale: over > 0.5 ? 0 : 1, frein: over > 1 ? clamp(over * 0.3, 0, 1) : 0, elan: jumpNow || duck, sprint: !busy && over < -2 && b.souffle > 0.35 && Math.abs(curve) < 0.03 && rng() < K.sprint, elbow };
    },
  };
}
