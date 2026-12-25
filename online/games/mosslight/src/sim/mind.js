// Helpers for Locals: steering that does not run into trees, aim that misses like a person, moods and small mistakes.
// An event's think() combines them. Locals see only what a player sees: bodies and things, never hidden state.
import { MOODS, LOCALS } from '../core/content.js';
import { NOBODY, LOCK } from '../core/protocol.js';
import { blocked, footing } from '../rules/island.js';
import { createRng, hash } from '../../../../shared/rng.js';

const { sin, cos, atan2, hypot, abs, PI } = Math;
const OFFSETS = [0, 0.5, -0.5, 1.05, -1.05, 1.7, -1.7, 2.5, -2.5];

/** @typedef {ReturnType<typeof createMind>} Mind */
export function createMind(q, g, s) {
  const rnd = createRng(hash('mind', q.i, s.now)), who = LOCALS[q.local]?.mind ?? {};
  const want = {};
  let dt = 0, side = rnd.sign(), detour = 0, stuck = 0, lastX = 0, lastZ = 0, roam = null, roamFor = 0;
  let focus = NOBODY, focusFor = 0, error = 0, errorUp = 0, errorFor = 0, beat = rnd() * 2, pause = 0;

  const mood = () => MOODS[g.mood] ?? MOODS.cheerful;
  const foes = () => g.people.filter((o) => o !== q && o.st.form === 'traveller' && !o.st.safe && o.st.holder === NOBODY && (!q.st.team || o.st.team !== q.st.team));

  function open(a, opts) {
    const p = q.body, f = g.field;
    for (const d of [0.9, 2.1]) {
      const x = p.x + sin(a) * d, z = p.z - cos(a) * d;
      if (blocked(x, z, p.y, 0.25, p, f)) return false;
      const h = footing(f, x, z, p.y + 0.4);
      if (h > p.y + 1.45) return false;
      if (h < p.y - (opts.drop ?? 2.6)) return false;
      if (opts.dry && h < -0.37 && p.y > 0) return false;
      if (opts.inside && !opts.inside(x, z)) return false;
    }
    return true;
  }
  const mind = {
    want, who, rnd,
    begin(step) {
      dt = step;
      beat += dt;
      detour -= dt;
      pause -= dt;
      roamFor -= dt;
      for (const k in want) delete want[k];
      want.x = want.z = 0;
      const p = q.body, moved = hypot(p.x - lastX, p.z - lastZ);
      stuck = moved < 0.02 ? stuck + dt : 0;
      lastX = p.x;
      lastZ = p.z;
    },
    forget() {
      roam = null;
      focus = NOBODY;
      detour = stuck = 0;
    },
    /**
     * Walk towards a place around obstacles.
     * @param {{pace?:number, stop?:number, drop?:number, dry?:boolean, inside?:(x:number, z:number) => boolean}} [opts]
     *   stop: arrive at this distance. drop: deepest step down it accepts. dry: avoid water. inside: stay where this is true
     * @returns {boolean} true when it is there
     */
    go(x, z, opts = {}) {
      const p = q.body, dx = x - p.x, dz = z - p.z, d = hypot(dx, dz);
      if (d < (opts.stop ?? 0.6)) return true;
      const a = atan2(dx, -dz), k = opts.pace ?? 1;
      let turn = null;
      for (const o of OFFSETS) {
        const off = o * side;
        if (detour > 0 && o === 0 && stuck < 0.2) continue;
        if (open(a + off, opts)) {
          turn = off;
          break;
        }
      }
      if (turn === null) turn = stuck > 0.5 ? rnd.range(-PI, PI) : 0;
      if (turn && detour <= 0) detour = 0.35;
      if (stuck > 0.8) {
        side = -side;
        stuck = 0;
      }
      want.x = sin(a + turn) * k;
      want.z = -cos(a + turn) * k;
      const ahead = footing(g.field, p.x + sin(a + turn) * 1.1, p.z - cos(a + turn) * 1.1, p.y + 1.4);
      if (p.grounded && (ahead > p.y + 0.5 || stuck > 0.35)) want.jump = true;
      return false;
    },
    flee(x, z, opts) {
      const p = q.body, d = hypot(p.x - x, p.z - z) || 1;
      return mind.go(p.x + ((p.x - x) / d) * 4, p.z + ((p.z - z) / d) * 4, opts);
    },
    /** Stroll around a place. */
    wander(x, z, r, opts) {
      if (!roam || roamFor <= 0) {
        const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r;
        roam = [x + sin(a) * d, z - cos(a) * d];
        roamFor = rnd.range(2, 5);
      }
      if (mind.go(roam[0], roam[1], { pace: 0.7, ...opts })) roamFor = Math.min(roamFor, 0.4);
    },
    /** The rival this Local would go for: the nearest, or the leader for Duke Crumb. */
    foe(filter = () => true) {
      const list = foes().filter(filter);
      if (!list.length) return null;
      if (who.leader && rnd() < 0.9) return list.reduce((a, b) => (b.st.score > a.st.score ? b : a));
      return list.reduce((a, b) => (dist(b) < dist(a) ? b : a));
    },
    dist: (o) => dist(o),
    /** Look at somebody or something and splash it. Call it every step while it should go on. */
    shoot(t) {
      const b = t.body ?? t, p = q.body, m = mood(), key = t.i ?? 100 + (t.id ?? 0);
      if (key !== focus) {
        focus = key;
        focusFor = 0;
      }
      focusFor += dt;
      if ((errorFor -= dt) <= 0) {
        errorFor = 0.5;
        error = (rnd.gauss() * m.aim * PI) / 180;
        errorUp = (rnd.gauss() * m.aim * 0.35 * PI) / 180;
      }
      const dx = b.x + (b.vx ?? 0) * 0.08 - p.x, dz = b.z + (b.vz ?? 0) * 0.08 - p.z, dy = b.y + (t.body ? 1.1 : 0) - (p.y + 1.34), d = hypot(dx, dz) || 1;
      want.aim = atan2(dx, -dz) + error;
      want.pitch = Math.max(-1.4, Math.min(1.4, atan2(dy, d) + errorUp));
      want.armed = true;
      if (q.st.tank === 0 && who.dry && pause <= 0) pause = who.dry; // shakes the empty pistol
      const firing = beat % 1.6 < 1.6 * m.fire;
      if (focusFor * 1000 > m.react && firing && pause <= 0 && !(q.st.lock & LOCK.fire)) {
        want.fire = true;
        want.yaw = want.aim;
      }
    },
    grab: () => (want.grab = beat % 0.4 < dt),
    prank: () => (want.prank = true),
    /** Now and then: true about once per `every` seconds. */
    often: (every) => rnd() < dt / every,
    idle() {
      const home = s.fest?.phase === 'free' ? [-2, 14.5, 9] : [q.body.x, q.body.z, 3];
      mind.wander(...home, { dry: true });
      return want;
    },
  };
  const dist = (o) => hypot((o.body ?? o).x - q.body.x, (o.body ?? o).z - q.body.z);
  return mind;
}
/** Even the head of a sleepy Local is turned smoothly. */
export const turn = (from, to, k) => from + atan2(sin(to - from), cos(to - from)) * k;
export const angleTo = (p, x, z) => atan2(x - p.x, p.z - z);
export const facing = (p, x, z, half) => abs(atan2(sin(angleTo(p, x, z) - p.aim), cos(angleTo(p, x, z) - p.aim))) < half;
