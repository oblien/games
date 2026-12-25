// Cloud King: the throne has legs. Alone in its circle you score, two make a crowd, and a bucket makes room.
// Nobody is ducked here. Everybody is pushed, and the island ends sooner than you think.
import { SITES } from '../core/sites.js';
import { LOCK } from '../core/protocol.js';
import { SPLASHERS } from '../core/content.js';
import { near, far, angle, ranking, board, lend, giveBack, shield, shop, mood, small, NONE, TAU } from './tools.js';

const { hypot, sin, cos, atan2, min, max, abs } = Math;
const TOP = SITES.sunspire, RIM = 8.4, RING = 2.4, PER_SECOND = 3, SPLAT = 4, BACK = 4.5, PUSH = 11;
const ground = LOCK.fly;
const down = LOCK.fly | LOCK.fire | LOCK.move | LOCK.grab | LOCK.jump;
const onTop = (x, z) => hypot(x - TOP.x, z - TOP.z) < RIM - 0.8;
const up = (q) => q.body.y > TOP.y - 1 && q.st.holder === NONE && q.st.form === 'traveller';

/** @type {import('../core/types.js').EventDef} */
export default {
  id: 'cloudking',
  camera: { distance: 11, pitch: 0.62, fov: 56 },

  setup(g) {
    g.doc.starts = near.circle(TOP, g.doc.who.length, 6.6, g.rnd() * TAU);
    if (g.mode === 'rivals') {
      // Two people alone on a cloud: shorter, and the throne is in a hurry.
      const cut = (g.doc.t1 - g.doc.t0) / 6;
      g.doc.t1 -= cut;
      if (g.doc.golden) g.doc.golden -= cut;
    }
    const at = near.circle(TOP, 1, 2, g.rnd() * TAU)[0];
    // king: who holds it alone. hold: slot -> part of a second that is not paid yet. down: slot -> seconds until the flower throws them back.
    Object.assign(g.e, { id: g.spawn('throne', { x: at.x, y: TOP.y, z: at.z }).id, to: [TOP.x, TOP.z], rest: 1, king: -1, hold: {}, down: {}, said: 0 });
    g.nums.push(0, 0);
    lend(g, 1, SPLASHERS[1].tank);
    for (const q of g.all) g.lock(q.i, ground);
  },
  start(g) {
    g.pods(near.circle(TOP, 3, 6.2, g.rnd() * TAU).map((p) => [p.x, p.z]));
  },

  step(g, dt) {
    const { e } = g, t = g.ent(e.id);
    walkThrone(g, e, t, dt);

    const inside = g.people.filter((q) => up(q) && far(q, t) < RING), king = inside.length === 1 ? inside[0].i : -1;
    if (king !== e.king) {
      if (king >= 0 && king !== e.last) g.fx('sting', 'king', (e.last = king));
      e.king = king;
    }
    // Half a second between two shoves still counts, it is paid with the next half.
    if (king >= 0 && (e.hold[king] = (e.hold[king] ?? 0) + dt) >= 1) {
      e.hold[king] -= 1;
      g.score(king, PER_SECOND, 'throne');
    }
    if (inside.length > 2 && g.time > e.said) {
      e.said = g.time + 25;
      g.mayor(3);
    }
    t.owner = king >= 0 ? king : NONE;
    t.state = inside.length > 1 ? 1 : g.golden ? 2 : 0;
    t.value = king >= 0 ? min(255, e.hold[king] * 255) : 0;
    Object.assign(g.nums, { 0: king + 1, 1: inside.length });

    for (const q of g.people) fall(g, e, q, dt);
  },

  /** A bucket: no drops, only a long way to go. */
  splash(g, q, v) {
    if (!v || v.st.safe || v.st.form === 'bubble' || e(g).down[v.i]) return true;
    const dx = v.body.x - q.body.x, dz = v.body.z - q.body.z, d = hypot(dx, dz) || 1, k = PUSH * (d < 2.5 ? 1.15 : 1);
    g.push(v.i, (dx / d) * k, 1.6, (dz / d) * k, q.i);
    v.shoved = { by: q.i, at: g.now };
    q.stats.hits++;
    g.fx('hit', q.i, v.i, 0);
    return true;
  },

  think(g, q, dt) {
    const m = g.mind(q.i), p = q.body, k = mood(g, q, dt), t = g.ent(g.e.id), opts = { inside: onTop, drop: 1 };
    if (g.e.down[q.i]) return m.want;
    const d = far(q, t), rivals = g.people.filter((o) => o !== q && up(o) && !o.st.safe);
    const guest = rivals.filter((o) => far(o, t) < RING + 0.4).sort((a, b) => far(q, a) - far(q, b))[0];
    const sits = d < RING, wild = { sleepy: 0.12, cheerful: 0.24, feisty: 0.4 }[g.mood] ?? 0.24;
    // The king defends the circle, everybody else saves the bucket for the king, for whoever stands on the edge, and for people who come too close.
    const close = rivals.filter((o) => far(q, o) < (sits ? 4.6 : 3.2) || (m.idea === 'hunt' && far(q, o) < 5.8 && danger(o) > 0.55)).sort((a, b) => danger(b) - danger(a) || far(q, a) - far(q, b))[0];
    // Every few seconds a new idea: sit, clear the circle, or go for whoever stands near the edge.
    if (m.idea === undefined || m.often(3)) m.idea = m.rnd() < wild ? 'hunt' : 'sit';
    let foe = close;
    if (m.idea === 'hunt' && close && danger(close) > 0.55) foe = lineUp(m, q, close, k, opts);
    else if (guest && d > RING - 0.6) {
      foe = guest;
      // Sit down on the inner side of the guest: whoever is hit there flies outwards.
      if (d > 5 || danger(guest) < 0.35) m.go(t.x, t.z, { ...opts, pace: k, stop: 2.9 });
      else lineUp(m, q, guest, k, opts);
      if (far(q, guest) > 3 && m.often(3.5)) m.idea = 'sit';
      if (m.idea === 'sit' && q.st.tank < 2) m.go(t.x, t.z, { ...opts, pace: k, stop: 0.8 });
    } else if (!q.st.prank && d > 4.5 && shop(g, q, 3.2, opts)) void 0;
    else m.go(t.x, t.z, { ...opts, pace: k, stop: 0.7 });
    if (foe) {
      m.shoot(foe);
      if (q.st.prank && far(q, foe) < 5 && m.often(1.2)) {
        m.want.aim = angle(q, foe);
        m.prank();
      }
    }
    // Too close to the rim with somebody at your back: a step inwards.
    if (hypot(p.x - TOP.x, p.z - TOP.z) > RIM - 1.5 && close && !sits) m.go(TOP.x, TOP.z, { ...opts, pace: k });
    return m.want;
  },

  keep: (g) => small(g.e),
  result(g) {
    giveBack(g);
    return { rows: ranking(g) };
  },

  hud(v) {
    const { me, nums, ents } = v, t = ents.find((e) => e.kind === 'throne'), king = (nums[0] ?? 0) - 1, crowd = nums[1] ?? 0;
    const fallen = me && me.y < TOP.y - 4, sits = me && t && !fallen && far(me, t) < RING, mine = king >= 0 && king === me?.i;
    return {
      goal: fallen ? 'Splat! The flower brings you back' : mine ? 'You are king! Stay on it' : sits && crowd > 1 ? 'Crowded! Bucket them out!' : crowd > 1 ? 'Push them off the island!' : king >= 0 ? `Push ${v.name(king)} off the throne!` : 'Follow the throne!',
      list: board(v),
      banner: crowd > 1 ? { text: 'CROWDED!', tone: 'warn' } : mine ? { text: v.golden ? '+6 every second' : '+3 every second', tone: 'good' } : null,
      marks: t ? [{ id: 'throne', x: t.x, y: t.y + 3.2, z: t.z, icon: 'crown', color: king >= 0 ? v.actor(king)?.color : crowd > 1 ? '#ff7a59' : '#ffe287', always: !sits }] : [],
      main: { label: 'Bucket', icon: 'drop' },
      edge: mine ? 'gold' : null,
    };
  },
};

const e = (g) => g.e;
/** 0 in the middle, 1 at the rim. */
const danger = (q) => hypot(q.body.x - TOP.x, q.body.z - TOP.z) / RIM;

/** The throne walks from place to place, sits down for a moment and is off again. In the Golden Rush it runs. */
function walkThrone(g, e, t, dt) {
  const speed = g.golden ? 2 : g.mode === 'rivals' ? 1.6 : 1.2, dx = e.to[0] - t.x, dz = e.to[1] - t.z, d = hypot(dx, dz);
  if ((e.rest = max(0, e.rest - dt)) > 0) return;
  if (d < 0.2) {
    let x, z;
    do {
      const a = g.rnd() * TAU, r = g.rnd.range(1, 6);
      x = TOP.x + sin(a) * r;
      z = TOP.z - cos(a) * r;
    } while (hypot(x - t.x, z - t.z) < 4);
    e.to = [+x.toFixed(2), +z.toFixed(2)];
    e.rest = g.golden ? 0 : g.rnd.range(0.2, 1.4);
    return;
  }
  const s = min(1, (speed * dt) / d), yaw = atan2(dx, -dz);
  t.x += dx * s;
  t.z += dz * s;
  t.yaw += atan2(sin(yaw - t.yaw), cos(yaw - t.yaw)) * min(1, dt * 5);
}

/** 19 metres, splat, a short rest in the sand, and a spring flower throws you back to the rim. */
function fall(g, e, q, dt) {
  const p = q.body, wait = e.down[q.i];
  if (wait === undefined) {
    if (p.y > TOP.y - 4 || q.st.holder !== NONE) return;
    e.down[q.i] = BACK;
    g.lock(q.i, down);
    g.drop(q.i);
    const by = q.shoved && g.now - q.shoved.at < 3500 ? g.seat(q.shoved.by) : null;
    if (by && by !== q) {
      g.score(by.i, SPLAT, 'splat');
      by.stats.tosses++;
    }
    g.fx('sting', 'fall', q.i, by ? by.i : NONE);
    return;
  }
  const left = wait - dt;
  if (wait > BACK - 1.4 && left <= BACK - 1.4) g.fx('plop', q.i, +p.x.toFixed(1), +p.z.toFixed(1));
  e.down[q.i] = left;
  if (left > 0) return;
  delete e.down[q.i];
  // The free side of the rim, never into somebody's bucket.
  const spots = near.circle(TOP, 8, 6.7), t = g.ent(e.id);
  const spot = spots.map((s) => [min(...g.people.filter((o) => o !== q).map((o) => far(s, o)), 9) - far(s, t) * 0.35, s]).sort((a, b) => b[0] - a[0])[0][1];
  g.lock(q.i, ground);
  if (q.st.form === 'duck') g.fluff(q.i, true);
  g.place(q.i, spot.x, spot.z, spot.yaw, TOP.y + 5);
  shield(q, 1.6);
}

/** Get between somebody and the middle of the island, then the bucket does the rest. */
function lineUp(m, q, v, k, opts) {
  const b = v.body, dx = TOP.x - b.x, dz = TOP.z - b.z, d = hypot(dx, dz) || 1, reach = min(2.8, d);
  m.go(b.x + (dx / d) * reach, b.z + (dz / d) * reach, { ...opts, pace: k, stop: 0.5 });
  return v;
}
