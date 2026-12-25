// Pranks: one pocket, one button. Each has use(g, seat) -> true when it was spent. Moving parts are entities.
// Only pranks in this table are ever drawn from a pod, so a prank ships the moment it is finished here.
import { facing, angleTo } from './mind.js';
import { KIND, LOCK, NOBODY } from '../core/protocol.js';

const { sin, cos, hypot, abs, max, min } = Math;
const others = (g, q) => g.people.filter((o) => o !== q && o.st.form !== 'bubble');
const mates = (a, b) => a.st.team && a.st.team === b.st.team;
const HELPLESS = LOCK.fire | LOCK.jump | LOCK.fly | LOCK.move | LOCK.grab;
/** Seconds and numbers of all pranks in one place. */
export const NUMBERS = {
  bubble: { speed: 14, far: 24, hold: 2.5, reach: 1.25 },
  umbrella: { time: 6, hits: 8, half: 1.22 },
  honey: { time: 10, r: 3.2, pace: 0.45 },
  horn: { far: 10, half: 0.61, push: 12 },
  shroom: { time: 7, pace: 1.15, stomp: 2.1 },
  swap: { chime: 0.6 },
  bees: { time: 6, sting: 2, jump: 2, speed: 11 },
  duckbomb: { fuse: 1.2, r: 3, forward: 15, up: 12 },
};

export const PRANK = {
  /** 10 m, 70 degrees: everybody in front flies, and lets go of what they carry. */
  horn: {
    use(g, q) {
      const p = q.body, { far, half, push } = NUMBERS.horn;
      for (const o of others(g, q)) {
        const dx = o.body.x - p.x, dz = o.body.z - p.z, d = hypot(dx, dz) || 1;
        if (d > far || abs(o.body.y - p.y) > 4 || (d > 1.5 && !facing(p, o.body.x, o.body.z, half))) continue;
        g.drop(o.i);
        g.push(o.i, (dx / d) * push, 3.5, (dz / d) * push, q.i);
        g.fx('shove', q.i, o.i, push);
      }
      return true;
    },
  },
  /** A puddle behind you: 0.45 of your speed and no jumping for whoever walks through. Jump over it. */
  honey: {
    use(g, q) {
      const p = q.body, x = p.x - sin(p.yaw) * 1.6, z = p.z + cos(p.yaw) * 1.6;
      g.spawn('honey', { x, z, y: g.ground(x, z, p.y + 1), owner: q.i, value: 255, t: NUMBERS.honey.time });
      return true;
    },
  },
  /** Flies straight on. The first one it meets floats in it, helpless, until it bursts or somebody shoots it. */
  bubble: {
    use(g, q) {
      const p = q.body, a = p.aim, up = max(-0.25, min(0.5, p.pitch));
      g.spawn('bubble', { x: p.x + sin(a) * 1.2, y: p.y + 1.1, z: p.z - cos(a) * 1.2, yaw: a, vx: sin(a) * cos(up) * NUMBERS.bubble.speed, vy: sin(up) * NUMBERS.bubble.speed, vz: -cos(a) * cos(up) * NUMBERS.bubble.speed, by: q.i, far: NUMBERS.bubble.far, hold: NUMBERS.bubble.hold });
      return true;
    },
    /** @returns {boolean} true when somebody floats now */
    trap(g, q, seconds = NUMBERS.bubble.hold, by = NOBODY) {
      if (!q || q.st.form !== 'traveller' || q.st.safe || q.st.out || q.st.holder !== NOBODY || q.st.scale === 2 || q.body.vehicle >= 0 || q.body.dragon >= 0) return false;
      g.drop(q.i);
      g.form(q.i, 'bubble');
      g.lock(q.i, HELPLESS, 'bubble');
      const { x, y, z } = q.body;
      g.spawn('bubble', { x, y: y + 1, z, state: 1, owner: q.i, value: 255, t: seconds, full: seconds, by });
      return true;
    },
  },
  /** Six seconds or eight hits: water from the front goes back to where it came from. */
  umbrella: {
    use(g, q) {
      for (const e of g.ents('umbrella')) if (e.owner === q.i) g.remove(e);
      const { x, y, z, aim } = q.body;
      g.spawn('umbrella', { x, y, z, yaw: aim, owner: q.i, value: NUMBERS.umbrella.hits, t: NUMBERS.umbrella.time });
      return true;
    },
  },
  /** Double size for seven seconds: faster, nobody can push you, six drops, and whoever you land on is a duck. */
  shroom: {
    use(g, q) {
      if (q.body.vehicle >= 0 || q.body.dragon >= 0) return false;
      Object.assign(q.st, { scale: 2, drops: 0 });
      q.clock.big = NUMBERS.shroom.time;
      q.high = q.body.y;
      g.pace(q.i, NUMBERS.shroom.pace, 'big');
      return true;
    },
  },
  /** A short chime, then you trade places with whoever is one rank ahead. In Hot Duck with anybody. */
  swap: {
    use(g, q) {
      const free = others(g, q).filter((o) => o.st.holder === NOBODY && !o.st.safe), order = [...free, q].sort((a, b) => b.st.score - a.st.score);
      const v = g.doc.id === 'hotduck' ? g.rnd.pick(free) : (order[order.indexOf(q) - 1] ?? g.rnd.pick(free));
      if (!v) return false;
      q.swap = { t: NUMBERS.swap.chime, with: v.i };
      g.fx('sting', 'swap', q.i, v.i);
      return true;
    },
  },
  /** Bees for the leader. Water helps, and so does running past somebody else. */
  bees: {
    use(g, q) {
      const v = others(g, q).filter((o) => !mates(o, q)).sort((a, b) => b.st.score - a.st.score)[0];
      if (!v) return false;
      g.spawn('bees', { x: q.body.x, y: q.body.y + 2, z: q.body.z, owner: NOBODY, by: q.i, to: v.i, t: NUMBERS.bees.time, next: NUMBERS.bees.sting, value: 255 });
      return true;
    },
  },
  /** Everybody within three metres is a duck. You too. */
  duckbomb: {
    use(g, q) {
      const p = q.body, { forward, up, fuse } = NUMBERS.duckbomb;
      g.spawn('duckbomb', { x: p.x, y: p.y + 1.5, z: p.z, yaw: p.aim, vx: sin(p.aim) * forward, vy: up, vz: -cos(p.aim) * forward, by: q.i, t: fuse });
      return true;
    },
  },
};

/** An open umbrella between two people. Counts the hit. */
export function shielded(g, o, from) {
  const e = g.ents('umbrella').find((u) => u.owner === o.i);
  if (!e || !facing(o.body, from.body.x, from.body.z, NUMBERS.umbrella.half)) return false;
  if (--e.value <= 0) g.remove(e, true);
  return true;
}
/** The nearest bubble in the air that a shot meets before `reach`. */
export function floating(g, x, y, z, dx, dy, dz, reach) {
  let best = null;
  for (const e of g.ents('bubble')) {
    if (e.state) continue;
    const u = e.x - x, v = e.y - y, w = e.z - z, along = u * dx + v * dy + w * dz;
    if (along < 1.4 || along > reach || u * u + v * v + w * w - along * along > 1) continue;
    reach = along;
    best = e;
  }
  return best;
}
/** Out of the bubble. @returns {boolean} true when somebody was inside */
export function unbubble(g, q) {
  const e = g.ents('bubble').find((b) => b.state && b.owner === q.i);
  if (e) g.remove(e, true);
  g.lock(q.i, 0, 'bubble');
  if (q.st.form !== 'bubble') return false;
  g.form(q.i, 'traveller', { safe: true });
  q.clock.fluff = 0.8;
  return true;
}

export function pranksStep(g, dt) {
  const honey = [];
  for (const e of [...g.ents('honey')]) {
    e.t -= dt;
    e.value = max(0, (e.t / NUMBERS.honey.time) * 255);
    if (e.t <= 0) g.remove(e);
    else honey.push(e);
  }
  for (const e of [...g.ents('bubble')]) {
    if (e.state) {
      const q = g.seat(e.owner);
      e.t -= dt;
      if (!q || q.st.form !== 'bubble') g.remove(e, true);
      else if (e.t <= 0) unbubble(g, q);
      else Object.assign(e, { x: q.body.x, y: q.body.y + 1, z: q.body.z, value: (e.t / (e.full || 1)) * 255 });
      continue;
    }
    const v = hypot(e.vx, e.vy, e.vz) || 1, step = v * dt, hit = g.near(e.x, e.z, NUMBERS.bubble.reach).find((o) => o.i !== e.by && e.y > o.body.y - 0.6 && e.y < o.body.y + 2.4 && o.st.form === 'traveller' && !o.st.safe);
    if (hit) {
      g.remove(e);
      if (!PRANK.bubble.trap(g, hit, e.hold, e.by)) g.fx('pop', +e.x.toFixed(1), +e.y.toFixed(1), +e.z.toFixed(1), KIND.bubble);
      continue;
    }
    e.far -= step;
    if (e.far <= 0 || (e.y < 30 && g.clear(e.x, e.y, e.z, e.vx / v, e.vy / v, e.vz / v, 1) < 1)) {
      g.remove(e, true);
      continue;
    }
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.z += e.vz * dt;
  }
  for (const e of [...g.ents('umbrella')]) {
    const q = g.seat(e.owner);
    e.t -= dt;
    if (e.t <= 0 || !q || q.st.form !== 'traveller' || q.st.out) g.remove(e, true);
    else Object.assign(e, { x: q.body.x, y: q.body.y, z: q.body.z, yaw: q.body.aim });
  }
  for (const e of [...g.ents('bees')]) bees(g, e, dt);
  for (const e of [...g.ents('duckbomb')]) {
    const floor = max(0, g.ground(e.x, e.z, e.y + 0.6)) + 0.25;
    e.t -= dt;
    e.vy -= 21 * dt;
    e.x += e.vx * dt;
    e.z += e.vz * dt;
    e.y += e.vy * dt;
    if (e.y < floor) Object.assign(e, { y: floor, vy: abs(e.vy) * 0.3, vx: e.vx * 0.4, vz: e.vz * 0.4 });
    e.value = max(0, min(255, (e.t / NUMBERS.duckbomb.fuse) * 255));
    if (e.t > 0) continue;
    for (const o of g.near(e.x, e.z, NUMBERS.duckbomb.r)) if (abs(o.body.y - e.y) < 3 && o.st.form === 'traveller' && !o.st.safe) g.duck(o.i, e.by);
    g.remove(e, true);
  }
  for (const q of g.people) {
    const p = q.body, e = honey.find((h) => hypot(h.x - p.x, h.z - p.z) < NUMBERS.honey.r && abs(h.y - p.y) < 0.7);
    g.pace(q.i, e ? NUMBERS.honey.pace : 1, 'honey');
    g.lock(q.i, e ? LOCK.jump : 0, 'honey');
    if (q.st.scale === 2) stomp(g, q);
    if (q.swap && (q.swap.t -= dt) <= 0) trade(g, q);
  }
}
function stomp(g, q) {
  const p = q.body;
  if (!p.grounded) {
    q.high = max(q.high ?? p.y, p.y);
    return;
  }
  if (q.high > p.y + 0.9) {
    for (const o of g.near(p.x, p.z, NUMBERS.shroom.stomp)) if (o !== q && !mates(o, q) && abs(o.body.y - p.y) < 1.8 && o.st.form === 'traveller' && !o.st.safe) g.duck(o.i, q.i);
    g.fx('sting', 'stomp', +p.x.toFixed(1), +p.z.toFixed(1));
  }
  q.high = p.y;
}
function trade(g, q) {
  const v = g.seat(q.swap.with);
  q.swap = null;
  if (!v || v.st.out || v.st.holder !== NOBODY || q.st.holder !== NOBODY || q.st.form === 'bubble') return;
  const a = { ...q.body }, b = { ...v.body };
  g.place(q.i, b.x, b.z, b.yaw, b.y);
  g.place(v.i, a.x, a.z, a.yaw, a.y);
}
function bees(g, e, dt) {
  const q = g.seat(e.to), p = q?.body;
  if (!q || q.st.out) return g.remove(e, true);
  const goal = [p.x, p.y + 2.1, p.z], d = hypot(goal[0] - e.x, goal[1] - e.y, goal[2] - e.z);
  if (e.owner === NOBODY) {
    // On the way. They are faster than anybody on foot.
    if (d > 1.2) {
      const k = min(1, (NUMBERS.bees.speed * dt) / d);
      e.x += (goal[0] - e.x) * k;
      e.y += (goal[1] - e.y) * k;
      e.z += (goal[2] - e.z) * k;
      e.wait = (e.wait ?? 0) + dt;
      if (e.wait > 8) g.remove(e, true);
      return;
    }
    e.owner = q.i;
    e.next = 0.4;
  }
  Object.assign(e, { x: goal[0], y: goal[1], z: goal[2] });
  e.t -= dt;
  e.value = max(0, (e.t / NUMBERS.bees.time) * 255);
  e.calm = max(0, (e.calm ?? 0.8) - dt);
  if (e.t <= 0 || p.wet) return g.remove(e, true);
  if ((e.next -= dt) <= 0) {
    e.next = NUMBERS.bees.sting;
    g.splash(q.i, e.by, 1);
  }
  const other = e.calm <= 0 && g.near(p.x, p.z, NUMBERS.bees.jump).find((o) => o !== q && o.i !== e.by && o.st.form === 'traveller' && abs(o.body.y - p.y) < 2);
  if (other) Object.assign(e, { to: other.i, owner: other.i, calm: 1.2 });
}
export { angleTo };
