// CONTENT. Everything a cousin can want. find() says what there is to do and how good it is (stars per second), run() does it with stick and buttons.
// think: the bubble over the head, a name of JOBS in protocol.js.
import { FLOCK, SHOUT, SHOVE } from '../../data/rules.js';
import { AUTUMN, SPRING, SUMMER, WINTER } from '../../data/seasons.js';
import { face, go, push, still, tap, use } from './steer.js';
import { far, fenceSpot, foldRoom, high, insideBy, isAlive, look, roomFor, siteNeeds, slowed, taken, wishFor, worth } from './sense.js';
import { paysAt } from '../aim.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
/** Sheep run from whoever is faster than FLOCK.runner. This share of the stick stays just below it, for every pair of legs. */
const calm = (S) => Math.min(1, (FLOCK.runner - 0.25) / S.v);
/** Is a rival with free hands clearly closer to it? */
const beaten = (S, b, x, z) => S.rivals.some((o) => !o.n && Math.hypot(o.x - x, o.z - z) + 1.5 < Math.hypot(b.x - x, b.z - z));
/** Names aim.js may give to "this animal is mine now" */
const TAKE = ['grab'];
const BUSYHOME = 2.4;

/** Stars this load is worth in the own home, and where the caravan would pay more */
function route(g, b, S, load = b.load, n = b.n, x = b.x, z = b.z) {
  const wish = wishFor(g, load), c = S.map.caravan, v = S.v * slowed(b, load, Math.max(1, n));
  const spot = { ewe: 'fold', lamb: 'fold', zvonko: 'fold', hay: 'stack', log: 'pile', stone: 'fire', milk: 'vat', wheel: 'larder' }[load] ?? 'fire', at = S.at[spot];
  const home = far(g, x, z, at.x, at.z) / v, road = far(g, x, z, c.x, c.z) / v;
  const each = { ewe: 2, lamb: 1, zvonko: 4, hay: 1.2, log: 0.6, stone: 0.3, milk: 1.8, wheel: 4 }[load] ?? 0, base = isAlive(load) ? each * S.factor * Math.max(1, n) : each * Math.max(1, n);
  if (wish) {
    const pays = 5 * Math.min(1, n / wish.left);
    if (pays / (road + 1.5) > base / (home + 1.5)) return { wish: true, pays, time: road + 1.5, x: c.x, z: c.z };
  }
  return { wish: false, pays: base, time: home + 1, x: at.x, z: at.z };
}
/** An animal nobody holds, and that is not at home already */
const catchable = (S, a) => a.kind !== 'bato' && !(a.fold >= 0 && S.m.homes[a.fold].house === S.home.house);

export const JOBS_BY = {
  // ---- sheep ---------------------------------------------------------------------------------------------------
  sheep: {
    think: 'sheep',
    find(g, b, S) {
      if (b.n && !(b.load === 'lamb' && roomFor(b, 'lamb') > 0)) return null;
      const room = foldRoom(g, S.p), eating = S.season === SUMMER && g.t < 54000;
      let best = null;
      for (const a of S.W.loose) {
        if (a.kind === 'bato' || (b.n && a.kind !== 'lamb')) continue;
        if (eating && a.collar === b.house + 1 && high(a.x, a.z)) continue;
        const there = far(g, b.x, b.z, a.x, a.z) / S.v, way = route(g, b, S, a.kind, 1, a.x, a.z), t = there + way.time + 1.2;
        let s = (way.pays * (b.n ? 1.3 : 1) * (eating && !way.wish ? 0.3 : 1)) / t;
        if (t > S.left + 1) s *= 0.15;
        if (room <= 0 && !way.wish) s *= 0.1;
        if (taken(S, 'a' + a.id, a.x, a.z)) s *= 0.2;
        if (!best || s > best.s) best = { key: 'a' + a.id, a: a.id, x: a.x, z: a.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const a = g.animal(job.a);
      if (!a || !catchable(S, a) || ['carried', 'lost', 'sleep', 'tug'].includes(a.mode)) return 'done';
      return grabAnimal(g, b, a, S);
    },
  },
  /** Walk behind a small flock and shout it home: worth far more than carrying them one by one */
  herd: {
    think: 'sheep',
    find(g, b, S) {
      if (b.n || !S.home.open || S.season === WINTER || (S.season === SUMMER && g.t < 60000)) return null;
      const G = S.at.gate, room = foldRoom(g, S.p);
      let best = null;
      for (const a of S.W.loose) {
        if (a.kind === 'bato' || high(a.x, a.z)) continue;
        let n = 0, x = 0, z = 0;
        for (const o of S.W.loose) if (o.kind !== 'bato' && dist(o, a) < 4.4) {
          n += worth(o) * 0.5;
          x += o.x;
          z += o.z;
          if (!o.count) o.count = 0;
        }
        const k = S.W.loose.reduce((c, o) => c + (o.kind !== 'bato' && dist(o, a) < 4.4 ? 1 : 0), 0);
        if (k < 3) continue;
        x /= k;
        z /= k;
        const t = far(g, b.x, b.z, x, z) / S.v + Math.hypot(x - G.x, z - G.z) / 2.6 + 2.5;
        let s = (Math.min(n, Math.max(0, room)) * 2 * 0.55) / t;
        if (t > S.left) s *= 0.3;
        if (S.mates.some((o) => o.mind?.job?.id === 'herd' && Math.hypot(o.mind.job.x - x, o.mind.job.z - z) < 6)) s *= 0.55;
        if (!best || s > best.s) best = { key: 'herd', x, z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const G = S.at.gate, W = S.W;
      if (!S.home.open || g.now - job.since > 14000) return 'done';
      let n = 0, x = 0, z = 0;
      for (const a of W.loose) if (a.kind !== 'bato' && Math.hypot(a.x - job.x, a.z - job.z) < 5.2) {
        n++;
        x += a.x;
        z += a.z;
      }
      if (n < 2) return 'done';
      job.x += (x / n - job.x) * 0.25;
      job.z += (z / n - job.z) * 0.25;
      const fx = G.x + G.nx * 0.4 - job.x, fz = G.z + G.nz * 0.4 - job.z, f = Math.hypot(fx, fz) || 1, ux = fx / f, uz = fz / f;
      const rx = b.x - job.x, rz = b.z - job.z, along = rx * ux + rz * uz, aside = rx * -uz + rz * ux, d = Math.hypot(rx, rz);
      if (along > -0.9 || Math.abs(aside) > Math.max(2.2, -along)) {
        // On the wrong side: a wide circle around the flock, so it does not run the other way
        const side = aside >= 0 ? 1 : -1, out = along > -0.5 ? 4.6 : 1.2;
        go(g, b, job.x - ux * 3.4 + -uz * side * out, job.z - uz * 3.4 + ux * side * out, { near: 0.3 });
        return;
      }
      const looks = Math.sin(b.yaw) * ux + Math.cos(b.yaw) * uz;
      if (d < SHOUT.range - 1.5 && looks > 0.9 && g.now >= b.shoutAt && n >= 2) tap(g, b, 'shout', 400);
      go(g, b, job.x + ux * 1.5, job.z + uz * 1.5, { near: 0.3 });
    },
  },
  gate: {
    think: 'gate',
    find(g, b, S) {
      const { home, at, season } = S, mind = b.mind, in_ = S.W.folds[S.p];
      if (home.house !== b.house || home.dark || b.n) return null;
      const G = at.gate, sum = in_.reduce((n, a) => n + worth(a), 0), near = S.W.loose.reduce((n, a) => n + (a.kind !== 'bato' && Math.hypot(a.x - G.x, a.z - G.z) < 9 ? 1 : 0), 0);
      const climb = season === SUMMER && g.t < 15000, back = season === SUMMER && g.t > 57000 && g.t < 74000, herding = season === SPRING && g.t < 30000 && in_.length < 9;
      const wants = climb || (back && near + in_.length > 0) || (season === SPRING && g.t < 3000) ? true : herding && near >= 3 ? home.open : false;
      if (wants === home.open) return null;
      // People at the gate know what they do.
      if (S.mates.some((o) => o.seat && !o.nap && Math.hypot(o.x - G.x, o.z - G.z) < 7)) return null;
      if (!wants && (sum < 2 || S.mates.some((o) => o.mind?.job?.id === 'herd') || near >= 4 && season !== WINTER)) return null;
      if (!wants && g.now < mind.forget) return null;
      if (!wants && mind.gateSeg !== S.m.seg) {
        mind.gateSeg = S.m.seg;
        if (g.rng.chance(S.L.forgetGate)) {
          mind.forget = g.now + g.rng.range(14000, 40000);
          return null;
        }
      }
      if (taken(S, 'gate', G.x, G.z)) return null;
      const t = far(g, b.x, b.z, G.x + G.nx, G.z + G.nz) / S.v;
      return { key: 'gate', want: wants, x: G.x, z: G.z, s: ((wants ? 3 + in_.length * 0.3 : sum * 0.22 * S.factor) * 1) / (t + 0.9) };
    },
    run(g, b, job, S) {
      if (S.home.open === job.want) return 'done';
      const G = S.at.gate, inside = insideBy(g, S.p, b.x, b.z) > 0 ? -1 : 1, x = G.x + G.nx * 1.15 * inside, z = G.z + G.nz * 1.15 * inside;
      if (Math.hypot(b.x - x, b.z - z) > 0.7) go(g, b, x, z, { near: 0.5 });
      else if (!use(g, b, G.x, G.z, ['gate'], (aim) => aim.p === S.p) && g.now - job.since > 5000) return 'fail';
    },
  },
  /** At night, over the fence or through the gate */
  steal: {
    think: 'steal',
    find(g, b, S) {
      const { m, L } = S, mind = b.mind;
      if (b.n || m.houses === 1) return null;
      let best = null;
      m.homes.forEach((home, p) => {
        if (home.house === b.house || home.dark) return;
        const joko = home.house < 0;
        if (!joko && (mind.raids < 1 || g.t < mind.raidAt)) return;
        const guards = S.rivals.filter((o) => o.house === home.house && Math.hypot(o.x - S.map.homes[p].fold.x, o.z - S.map.homes[p].fold.z) < 8).length;
        for (const a of S.W.folds[p]) {
          if (a.kind === 'bato') continue;
          const deep = insideBy(g, p, a.x, a.z), t = far(g, b.x, b.z, a.x, a.z) / S.v + route(g, b, S, a.kind, 1, a.x, a.z).time + (deep < 1.3 ? 1.2 : home.open ? 1.6 : 3.2) + 1;
          let s = (worth(a) * S.factor * (joko ? 1.1 : 1.7) * (home.house === S.W.lead ? 1.3 : 1) * 0.72 ** guards) / t;
          if (t > S.left + 0.5) s *= 0.1;
          if (foldRoom(g, S.p) <= 0) s *= 0.3;
          if (taken(S, 'a' + a.id, a.x, a.z)) s *= 0.2;
          if (!best || s > best.s) best = { key: 'a' + a.id, a: a.id, p, joko, x: a.x, z: a.z, s };
        }
      });
      return best;
    },
    start(g, b, job) {
      if (!job.joko) b.mind.raids--;
      job.tip = 0;
    },
    run(g, b, job, S) {
      const a = g.animal(job.a);
      if (!a || a.fold !== job.p || g.now - job.since > 14000) return a && a.fold !== job.p && a.fold < 0 && catchable(S, a) && !['carried', 'lost'].includes(a.mode) && dist(a, b) < 6 && g.now - job.since < 14000 ? grabAnimal(g, b, a, S) : 'done';
      const deep = insideBy(g, job.p, a.x, a.z), mine = insideBy(g, job.p, b.x, b.z);
      const d = dist(a, b);
      // A thief tiptoes for the first second. That is the second in which he can be caught.
      if (d < 9 && !job.tip) job.tip = g.now + 1100;
      const pace = g.now < job.tip ? 0.42 : 1;
      if (d < 1.5) return grabAnimal(g, b, a, S);
      if (deep < 1.35 && mine < 0) {
        const spot = fenceSpot(g, b, job.p, 0.56, a.x, a.z);
        if (Math.hypot(spot.x - b.x, spot.z - b.z) > 0.4) return void go(g, b, spot.x, spot.z, { near: 0.3, pace });
        if (d < 2.1) return void use(g, b, a.x, a.z, TAKE);
      }
      go(g, b, a.x, a.z, { near: 1, pace });
    },
  },
  rescue: {
    think: 'rescue',
    find(g, b, S) {
      if (b.n) return null;
      let best = null;
      for (const a of S.W.wild) {
        if (a.mode !== 'float') continue;
        const t = far(g, b.x, b.z, a.x + 3, a.z) / S.v;
        if (t > 4 || taken(S, 'a' + a.id, a.x, a.z)) continue;
        const s = (worth(a) * 1.6) / (t + 1);
        if (!best || s > best.s) best = { key: 'a' + a.id, a: a.id, x: a.x, z: a.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const a = g.animal(job.a);
      if (!a || a.mode !== 'float' || g.now - job.since > 6000) return 'done';
      if (dist(a, b) < 1.5) use(g, b, a.x, a.z, TAKE);
      else go(g, b, a.x + a.vx * 0.5, a.z + a.vz * 0.5, { near: 0.8 });
    },
  },

  // ---- people --------------------------------------------------------------------------------------------------
  fight: {
    think: 'fight',
    find(g, b, S) {
      const { m, L } = S, mind = b.mind;
      if (b.n || m.houses === 1 || g.now < mind.calm || g.now < b.shoveAt - 300) return null;
      let best = null;
      for (const r of S.rivals) {
        if (g.now < r.safeAt || ['down', 'air', 'lifted', 'float', 'slide'].includes(r.mode)) continue;
        const d = dist(r, b);
        if (d > 13) continue;
        const ours = r.ids?.some((id) => g.animal(id)?.collar === b.house + 1), out = insideBy(g, S.p, r.x, r.z), stack = S.at.stack;
        const intruder = out > -2.2 || Math.hypot(r.x - stack.x, r.z - stack.z) < 2.6;
        const loot = { ewe: 2, lamb: 1.2, zvonko: 4, hay: 1, wheel: 4.5, milk: 1.3, log: 0.3, stone: 0.3 }[r.load] ?? 0;
        const v = loot * Math.max(1, r.n) * (isAlive(r.load) ? S.factor : 1) * 0.6 + (intruder ? 2.6 : 0) + (ours ? 3 : 0);
        if (v < 1) continue;
        // One roll of the dice per victim and moment, not per thought
        const luck = (mind.luck[r.id] ??= { until: 0, yes: false });
        if (g.now > luck.until) {
          luck.until = g.now + 4500;
          luck.yes = g.rng.chance(ours || intruder ? Math.min(1, L.shove + 0.35) : L.shove);
        }
        if (!luck.yes) continue;
        const s = v / (d / (S.v * 0.55) + 0.9);
        if (!best || s > best.s) best = { key: 'b' + r.id, t: r.id, x: r.x, z: r.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const r = g.body(job.t);
      if (!r || g.now < r.safeAt || ['down', 'air', 'lifted'].includes(r.mode)) {
        b.mind.calm = g.now + 2200 + (1 - S.L.shove) * 5000;
        return 'done';
      }
      if (g.now - job.since > 4500) {
        b.mind.calm = g.now + 5000;
        return 'done';
      }
      strike(g, b, r, S);
    },
  },

  // ---- Summer --------------------------------------------------------------------------------------------------
  milk: {
    think: 'milk',
    find(g, b, S) {
      if (S.season !== SUMMER || g.t > 66000 || roomFor(b, 'milk') < 1) return null;
      let best = null;
      const { vat } = S.at, wheels = S.home.rack + Math.floor(S.home.vat / 2);
      for (const a of S.m.animals) {
        if (!a.full || a.mode === 'carried' || a.mode === 'lost') continue;
        const t = far(g, b.x, b.z, a.x, a.z) / S.v + (b.n ? 0.35 : 1) * (far(g, a.x, a.z, vat.x, vat.z) / S.v) + 1.4;
        let s = (wishFor(g, 'milk') ? 3.8 : wheels > 3 ? 0.8 : S.home.vat % 2 ? 3.2 : 2.6) / t;
        if (taken(S, 'm' + a.id, a.x, a.z)) s *= 0.25;
        if (beaten(S, b, a.x, a.z)) s *= 0.55;
        if (!best || s > best.s) best = { key: 'm' + a.id, a: a.id, x: a.x, z: a.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const a = g.animal(job.a);
      if (!a || (!a.full && !b.work) || a.mode === 'carried' || roomFor(b, 'milk') < 1 || g.now - job.since > 9000) return 'done';
      if (dist(a, b) < 1.5) use(g, b, a.x, a.z, ['milk'], (aim) => aim.a === undefined || g.animal(aim.a)?.full);
      else go(g, b, a.x, a.z, { near: 1.05, pace: dist(a, b) < 4 ? calm(S) : 1 });
      if (dist(a, b) < 1.5 && !b.work && g.now - job.since > 4500) return 'fail';
    },
  },
  /** Wheels on the own rack and wheels that lie around */
  wheel: {
    think: 'wheel',
    find(g, b, S) {
      if (b.n) return null;
      const { rack } = S.at;
      let best = null;
      if (S.home.rack > 0 && S.season === SUMMER) {
        const t = far(g, b.x, b.z, rack.x, rack.z) / S.v + route(g, b, S, 'wheel', 1, rack.x, rack.z).time + 1;
        best = { key: 'rack' + S.p, x: rack.x, z: rack.z, s: (t > S.left + 1 ? 0.6 : S.left < 40 ? 7 : 5.4 + S.home.rack * 0.4) / t };
        if (S.mates.filter((o) => o.mind?.job?.key === best.key).length >= S.home.rack) best.s *= 0.2;
      }
      for (const i of S.m.items) {
        if (i.kind !== 'wheel') continue;
        const t = far(g, b.x, b.z, i.x, i.z) / S.v + route(g, b, S, 'wheel', 1, i.x, i.z).time + 0.6;
        let s = 4 / t;
        if (taken(S, 'i' + i.id, i.x, i.z)) s *= 0.3;
        if (!best || s > best.s) best = { key: 'i' + i.id, i: i.id, x: i.x, z: i.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      if (g.now - job.since > 12000) return 'fail';
      if (job.i === undefined) {
        if (S.home.rack < 1) return 'done';
        const { rack } = S.at;
        if (Math.hypot(rack.x - b.x, rack.z - b.z) < 1.5) use(g, b, rack.x, rack.z, ['rack']);
        else go(g, b, rack.x, rack.z, { near: 1.1 });
        return;
      }
      const i = S.m.items.find((o) => o.id === job.i);
      if (!i) return 'done';
      // Never stand in the way of a wheel that still rolls. Unless you admire it.
      go(g, b, i.x + (i.move ? i.vx * 0.8 : 0), i.z + (i.move ? i.vz * 0.8 : 0), { near: 0.2 });
    },
  },
  stealWheel: {
    think: 'steal',
    find(g, b, S) {
      if (b.n || S.season !== SUMMER || b.mind.raids < 1 || S.m.houses === 1) return null;
      let best = null;
      S.m.homes.forEach((h, p) => {
        if (h.house === b.house || h.rack < 1) return;
        const { rack } = S.map.homes[p], t = far(g, b.x, b.z, rack.x, rack.z) / S.v + route(g, b, S, 'wheel', 1, rack.x, rack.z).time + 2;
        const guards = S.rivals.filter((o) => o.house === h.house && dist(o, rack) < 7).length, s = (5.5 * 0.7 ** guards) / t;
        if (!best || s > best.s) best = { key: 'rack' + p, p, x: rack.x, z: rack.z, s };
      });
      return best;
    },
    start(g, b, job) {
      b.mind.raids--;
      job.tip = 0;
    },
    run(g, b, job, S) {
      const { rack } = S.map.homes[job.p];
      if (S.m.homes[job.p].rack < 1 || g.now - job.since > 13000) return 'done';
      const d = dist(rack, b);
      if (d < 9 && !job.tip) job.tip = g.now + 1100;
      if (d < 1.5) use(g, b, rack.x, rack.z, ['stealWheel']);
      else go(g, b, rack.x, rack.z, { near: 1.1, pace: g.now < job.tip ? 0.42 : 1 });
    },
  },
  /** Nothing is full yet: stand still beside the clover where most of them eat. Whoever runs around up here starves them. */
  clover: {
    think: 'clover',
    find(g, b, S) {
      if (S.season !== SUMMER || b.n || g.t < 7000 || g.t > 52000) return null;
      let best = null;
      for (const [i, c] of S.map.clover.entries()) {
        let n = 0;
        for (const a of S.W.loose) if (a.kind === 'ewe' && !a.full && !a.shorn && Math.hypot(a.x - c.x, a.z - c.z) < 6) n += a.fed ? 0.7 : 1;
        n -= S.m.bodies.filter((o) => o !== b && !o.n && Math.hypot(o.x - c.x, o.z - c.z) < 5.5).length * 0.8;
        if (n < 1) continue;
        // Just outside, on the side of the own vat
        const vx = S.at.vat.x - c.x, vz = S.at.vat.z - c.z, v = Math.hypot(vx, vz) || 1, x = c.x + (vx / v) * (c.r + 0.4), z = Math.max(-30.5, c.z + (vz / v) * (c.r + 0.4));
        const t = far(g, b.x, b.z, x, z) / S.v + 5, s = Math.min(3.2, 1 + n * 0.45) / t;
        if (!best || s > best.s) best = { key: 'clover' + i, x, z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      if (g.now - job.since > 7000) return 'done';
      const d = Math.hypot(job.x - b.x, job.z - b.z);
      if (d > 0.9) go(g, b, job.x, job.z, { near: 0.8, pace: d < 6 ? calm(S) : 1 });
      else {
        still(b);
        // Leaning on the crook and looking at the ewes
        const c = S.map.clover[Number(job.key.slice(6))];
        if (c) face(b, c.x, c.z);
      }
    },
  },
  bear: {
    think: 'bear',
    find(g, b, S) {
      const bear = S.m.beasts.find((o) => o.kind === 'bear' && ['sit', 'swat', 'eat', 'idle'].includes(o.mode));
      if (!bear || b.n || g.now < b.mind.shy) return null;
      const d = far(g, b.x, b.z, bear.x, bear.z), help = S.m.houses === 1 || S.rivals.some((o) => dist(o, bear) < 11);
      if (d > 30) return null;
      return { key: 'bear', x: bear.x, z: bear.z, s: (help ? 3.4 : 1.6) / (d / S.v + 2.5) };
    },
    run(g, b, job, S) {
      const bear = S.m.beasts.find((o) => o.kind === 'bear' && ['sit', 'swat', 'eat', 'idle', 'flinch'].includes(o.mode));
      if (!bear || g.now - job.since > 9000) {
        b.mind.shy = g.now + 9000;
        return 'done';
      }
      const d = dist(bear, b);
      if (d > 6.4) return void go(g, b, bear.x, bear.z, { near: 6 });
      if (d < 4.6) return void push(b, 2 * b.x - bear.x, 2 * b.z - bear.z, 0.8);
      if (!face(b, bear.x, bear.z)) return;
      const loud = S.rivals.concat(S.m.houses === 1 ? S.mates : []).filter((o) => dist(o, bear) < 9.5);
      if (!loud.length) return;
      // Politeness: a friend waits for the other house and then really shouts. A ruthless one lets you shout alone.
      job.honest ??= g.rng.chance(S.L.honest);
      const heard = loud.some((o) => o.mode === 'shout' || o.shoutAt > g.now + SHOUT.cooldownMs - 1100);
      if (heard ? job.honest : g.now - job.since > 3000) {
        if (tap(g, b, 'shout', 700)) job.honest = undefined;
      }
    },
  },

  // ---- Autumn --------------------------------------------------------------------------------------------------
  mow: {
    think: 'mow',
    find(g, b, S) {
      if (S.season !== AUTUMN || b.n || !S.m.mown || S.left < 9) return null;
      const near = S.W.hay.filter((i) => Math.hypot(i.x - b.x, i.z - b.z) < 9).length, cell = uncut(g, b, S);
      if (cell < 0) return null;
      const c = g.ground.cell(cell), stack = S.at.stack, t = far(g, b.x, b.z, c.x, c.z) / S.v;
      const s = (4 * (near >= 5 ? 0.35 : 1)) / (t + 4.5 + far(g, c.x, c.z, stack.x, stack.z) / S.v);
      return { key: 'mow' + c.meadow, cell, x: c.x, z: c.z, s };
    },
    run(g, b, job, S) {
      if (b.n && b.load !== 'hay') return 'done';
      if (S.m.mown[job.cell]) {
        job.cell = uncut(g, b, S);
        job.cut = (job.cut ?? 0) + 1;
        const near = S.W.hay.filter((i) => Math.hypot(i.x - b.x, i.z - b.z) < 9).length;
        if (job.cell < 0 || near >= 5) return 'done';
      }
      const c = g.ground.cell(job.cell);
      if (Math.hypot(c.x - b.x, c.z - b.z) > 6) return void go(g, b, c.x, c.z, { near: 0.2 });
      if (b.mode !== 'mow' && g.ground.cellAt(b.x, b.z) >= 0) tap(g, b, 'use', 500);
      go(g, b, c.x, c.z, { near: 0.12, hold: g.now >= b.mind.actAt ? 1 : 0 });
      if (g.now - job.since > 16000) return 'done';
    },
  },
  hay: {
    think: 'hay',
    find(g, b, S) {
      const room = roomFor(b, 'hay');
      if (room < 1 || S.season < AUTUMN) return null;
      const want = Math.min(room, b.mind.greed - (b.load === 'hay' ? b.n : 0));
      if (want < 1) return null;
      let best = null;
      for (const i of S.W.hay) {
        let n = 0;
        for (const o of S.W.hay) if (Math.hypot(o.x - i.x, o.z - i.z) < 4) n++;
        n = Math.min(want, n);
        const t = far(g, b.x, b.z, i.x, i.z) / S.v + n * 0.45 + (b.n ? 0.3 : 1) * route(g, b, S, 'hay', n, i.x, i.z).time;
        let s = (n * 1.25) / t;
        if (taken(S, 'i' + i.id, i.x, i.z)) s *= 0.35;
        if (!best || s > best.s) best = { key: 'i' + i.id, i: i.id, x: i.x, z: i.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const i = S.m.items.find((o) => o.id === job.i);
      if (!i || roomFor(b, 'hay') < 1 || g.now - job.since > 9000) return 'done';
      go(g, b, i.x, i.z, { near: 0.15 });
    },
  },
  stealHay: {
    think: 'steal',
    find(g, b, S) {
      if (S.season < AUTUMN || b.mind.raids < 1 || g.t < b.mind.raidAt || S.m.houses === 1 || (b.n && b.load !== 'hay') || roomFor(b, 'hay') < 1) return null;
      let best = null;
      S.m.homes.forEach((h, p) => {
        const spare = h.stack - (h.built.includes('shed') ? 8 : 0);
        if (h.house === b.house || h.house < 0 || spare < 2) return;
        const { stack } = S.map.homes[p], n = Math.min(4, spare), t = far(g, b.x, b.z, stack.x, stack.z) / S.v + n * 1.1 + route(g, b, S, 'hay', n, stack.x, stack.z).time;
        const guards = S.rivals.filter((o) => o.house === h.house && dist(o, stack) < 7).length;
        const s = (n * 1.7 * (h.house === S.W.lead ? 1.25 : 1) * 0.65 ** guards) / t;
        if (!best || s > best.s) best = { key: 'stack' + p, p, x: stack.x, z: stack.z, s };
      });
      return best;
    },
    start(g, b, job) {
      b.mind.raids--;
      job.tip = 0;
    },
    run(g, b, job, S) {
      const { stack } = S.map.homes[job.p], h = S.m.homes[job.p], d = dist(stack, b);
      if (h.stack < 1 || (b.load === 'hay' && b.n >= Math.min(4, b.mind.greed)) || (b.n && b.load !== 'hay') || g.now - job.since > 15000) return 'done';
      if (d < 9 && !job.tip) job.tip = g.now + 1100;
      if (d < 1.75) {
        if (!use(g, b, stack.x, stack.z, ['steal']) && g.now - job.since > 9000) return 'fail';
      } else go(g, b, stack.x, stack.z, { near: 1.5, pace: g.now < job.tip ? 0.42 : 1 });
    },
  },

  // ---- wood, stone, building -----------------------------------------------------------------------------------
  wood: {
    think: 'wood',
    find(g, b, S) {
      if (roomFor(b, 'log') < 1) return null;
      const need = siteNeeds(S.home), wish = wishFor(g, 'log'), cold = S.season === WINTER && S.home.pile + S.home.fire < 9;
      const coming = S.mates.reduce((n, o) => n + (o.load === 'log' ? o.n : o.mind?.job?.id === 'wood' ? 2 : 0), 0);
      const lacks = (need?.wood ?? 0) - coming;
      const value = lacks > 0 && S.left > 12 ? 7 / Math.max(1, Math.ceil((need.wood + need.stone) / 2)) : wish ? 4 : cold && coming < 3 ? 2.4 : 0;
      if (value <= 0) return null;
      return gather(g, b, S, 'log', g.ground.trees, S.m.nodes?.cut ?? [], value);
    },
    run: (g, b, job, S) => quarry(g, b, job, S, 'log', g.ground.trees, S.m.nodes?.cut ?? [], ['chop']),
  },
  stone: {
    think: 'stone',
    find(g, b, S) {
      if (roomFor(b, 'stone') < 1) return null;
      const need = siteNeeds(S.home), coming = S.mates.reduce((n, o) => n + (o.load === 'stone' ? o.n : o.mind?.job?.id === 'stone' ? 2 : 0), 0);
      if (!need || need.stone - coming < 1 || S.left < 12) return null;
      return gather(g, b, S, 'stone', g.ground.rocks, S.m.nodes?.broken ?? [], 7 / Math.max(1, Math.ceil((need.wood + need.stone) / 2)));
    },
    run: (g, b, job, S) => quarry(g, b, job, S, 'stone', g.ground.rocks, S.m.nodes?.broken ?? [], ['mine']),
  },
  build: {
    think: 'build',
    find(g, b, S) {
      const need = siteNeeds(S.home);
      if (!need || need.wood || need.stone || b.n) return null;
      const p = S.at.plots[need.season - 1], t = far(g, b.x, b.z, p.x, p.z) / S.v + 2.8;
      return { key: 'build', x: p.x, z: p.z, s: (S.mates.some((o) => o.mind?.job?.id === 'build') ? 3 : 7) / t };
    },
    run(g, b, job, S) {
      const need = siteNeeds(S.home);
      if (!need || need.wood || need.stone) return 'done';
      const p = S.at.plots[need.season - 1];
      // The last blow belongs to the person who stands beside it
      if (S.home.site.blows >= 7 && !b.work && S.mates.some((o) => o.seat && !o.nap && dist(o, p) < 5) && g.now - job.since < 9000) return void (still(b), face(b, p.x, p.z));
      if (dist(p, b) < 2.3) {
        if (!use(g, b, p.x, p.z, ['hammer']) && g.now - job.since > 6000) return 'fail';
      } else go(g, b, p.x, p.z, { near: 1.95 });
    },
  },

  // ---- Winter --------------------------------------------------------------------------------------------------
  fire: {
    think: 'fire',
    find(g, b, S) {
      if (S.season !== WINTER || b.n || S.home.dark || S.left < 5) return null;
      const { fire, pile } = S.home;
      if (fire >= 7 || pile < 1 || S.mates.some((o) => o.mind?.job?.id === 'fire' || o.load === 'log')) return null;
      const t = far(g, b.x, b.z, S.at.pile.x, S.at.pile.z) / S.v + 2;
      return { key: 'fire', x: S.at.pile.x, z: S.at.pile.z, s: (fire < 2 ? 7 : fire < 4 ? 4 : 1.6) / t };
    },
    run(g, b, job, S) {
      const { pile } = S.at;
      if (S.home.pile < 1 || g.now - job.since > 9000) return 'done';
      if (dist(pile, b) < 1.4) {
        if (!use(g, b, pile.x, pile.z, ['take'], (aim) => aim.k === 'log') && g.now - job.since > 5000) return 'fail';
      } else go(g, b, pile.x, pile.z, { near: 0.9 });
    },
  },
  wolf: {
    think: 'wolf',
    find(g, b, S) {
      if (b.n && b.load !== 'torch' && b.load !== 'snowball') return null;
      let best = null;
      for (const w of S.m.beasts) {
        if (!['wolf', 'grey'].includes(w.kind) || ['flee', 'star', 'wave', 'howl'].includes(w.mode)) continue;
        const d = far(g, b.x, b.z, w.x, w.z), prey = g.animal(w.prey);
        if (d > 22 && w.kind === 'wolf') continue;
        const ours = prey ? prey.collar === b.house + 1 : m1(w, S), grab = w.mode === 'drag' || w.mode === 'grab';
        const value = w.kind === 'grey' ? 3.2 : (ours ? (grab ? 5.5 : 3) : S.m.houses === 1 ? 4 : grab ? 2.2 : 0.8);
        let s = value / (d / S.v + 1);
        if (w.kind === 'wolf' && S.mates.some((o) => o.mind?.job?.key === 'w' + w.id)) s *= 0.4;
        if (!best || s > best.s) best = { key: 'w' + w.id, w: w.id, x: w.x, z: w.z, s };
      }
      return best;
    },
    run(g, b, job, S) {
      const w = S.m.beasts.find((o) => o.id === job.w);
      if (!w || ['flee', 'star', 'wave'].includes(w.mode) || g.now - job.since > 12000) return 'done';
      strike(g, b, w, S);
    },
  },

  // ---- nothing better to do ------------------------------------------------------------------------------------
  pet: {
    think: 'pet',
    find(g, b, S) {
      const dog = S.m.beasts.find((o) => o.kind === 'dog');
      if (!dog || b.n || g.now < b.mind.petAt || dist(dog, b) > 5) return null;
      return { key: 'pet', w: dog.id, x: dog.x, z: dog.z, s: 0.9 };
    },
    start(g, b) {
      b.mind.petAt = g.now + 45000;
    },
    run(g, b, job, S) {
      const dog = S.m.beasts.find((o) => o.id === job.w);
      if (!dog || g.now - job.since > 1900) return 'done';
      if (dist(dog, b) > 1.3) go(g, b, dog.x, dog.z, { near: 1.1 });
      else use(g, b, dog.x, dog.z, ['pet']);
    },
  },
  home: {
    think: 'home',
    find(g, b, S) {
      const cry = S.mates.find((o) => o.seat && g.now - (o.cryAt ?? -1e9) < 4500);
      if (cry && !b.n) return { key: 'help', x: cry.x, z: cry.z, s: 6, t: cry.id };
      const G = S.at.gate;
      return { key: 'home', x: G.x + G.nx * 2.2, z: G.z + G.nz * 2.2, s: 0.02 };
    },
    run(g, b, job, S) {
      if (job.t !== undefined) {
        const o = g.body(job.t);
        if (!o || g.now - job.since > 5000) return 'done';
        go(g, b, o.x, o.z, { near: 1.8 });
        return;
      }
      if (go(g, b, job.x, job.z, { near: BUSYHOME, pace: 0.6 }) <= BUSYHOME) face(b, 0, 0);
      if (g.now - job.since > 2500) return 'done';
    },
  },

  // ---- hands full ----------------------------------------------------------------------------------------------
  carry: {
    think: 'home',
    find: () => null,
    start(g, b, job) {
      // The gully is the short way for the south home, for the others it is only the funny one
      job.roll = b.load === 'wheel' && g.rng.chance(b.home === 2 ? 0.85 : 0.35);
      job.at = 0;
    },
    run(g, b, job, S) {
      if (!b.n || b.load === 'none') return 'done';
      const load = b.load;
      if (g.now >= job.at) {
        job.at = g.now + 700;
        job.to = route(g, b, S);
      }
      if (load === 'torch' || load === 'snowball' || load === 'body') return throwAt(g, b, S);
      if (job.to.wish) {
        const d = go(g, b, job.to.x, job.to.z, { near: 2.05 });
        if (d < 2.3) {
          face(b, job.to.x, job.to.z);
          if (g.now - (job.there ??= g.now) > 2500) return 'fail';
        }
        return;
      }
      if (isAlive(load)) return intoFold(g, b, job, S);
      if (load === 'wheel' && job.roll && high(b.x, b.z)) {
        const { gully } = S.map, d = go(g, b, gully.bx, gully.bz - 0.9, { near: 0.5 });
        if (d < 0.7 && face(b, gully.ax, gully.az, 0.99)) tap(g, b, 'shove', 600);
        return;
      }
      const need = siteNeeds(S.home), site = need && (load === 'log' ? need.wood : load === 'stone' ? need.stone : 0) > 0 ? S.at.plots[need.season - 1] : null;
      const cold = load === 'log' && S.season === WINTER && S.home.fire < 6;
      const to = site && !cold ? site : paysAt(g.scene, b) ?? (load === 'log' ? S.at.pile : null);
      if (!to) {
        // Useless stones make good arguments. Otherwise drop them where nobody trips over them twice.
        const r = S.rivals.find((o) => dist(o, b) < 6 && g.now > o.safeAt);
        const x = r ? r.x : 2 * b.x - S.at.gate.x, z = r ? r.z : 2 * b.z - S.at.gate.z;
        if (face(b, x, z, 0.94)) tap(g, b, 'shove', 500);
        return;
      }
      const d = go(g, b, to.x, to.z, { near: 1.62 });
      if (d < 1.9 && g.now - (job.there ??= g.now) > 2600) {
        // The place is full or does not want it
        if (face(b, 2 * b.x - to.x, 2 * b.z - to.z, 0.9)) tap(g, b, 'shove', 500);
        if (g.now - job.there > 5000) return 'fail';
      }
    },
  },
};

const m1 = (w, S) => S.m.homes[w.home]?.house === S.home.house;

/** Next grass to cut: near, and rather straight on than back */
function uncut(g, b, S) {
  const { mown } = S.m, c = {}, sx = Math.sin(b.yaw), sz = Math.cos(b.yaw);
  let best = -1, cost = Infinity;
  for (let i = 0; i < mown.length; i++) {
    if (mown[i]) continue;
    g.ground.cell(i, c);
    const dx = c.x - b.x, dz = c.z - b.z, d = Math.hypot(dx, dz);
    let k = far(g, b.x, b.z, c.x, c.z) - (d > 0.1 ? ((dx * sx + dz * sz) / d) * 1.1 : 0);
    if (d > 12) k += 6;
    for (const o of S.rivals) if (Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 4) k += 5;
    for (const o of S.mates) if (Math.abs(o.x - c.x) + Math.abs(o.z - c.z) < 4) k += 4;
    if (k < cost) {
      cost = k;
      best = i;
    }
  }
  return best;
}
/** The nearest loose piece or, without one, a tree or rock */
function gather(g, b, S, kind, nodes, gone, value) {
  let best = null;
  const to = S.home.site ? S.at.plots[(siteNeeds(S.home)?.season ?? 1) - 1] : S.at.pile;
  for (const i of S.m.items) {
    if (i.kind !== kind || i.move) continue;
    const t = far(g, b.x, b.z, i.x, i.z) / S.v + far(g, i.x, i.z, to.x, to.z) / S.v + 0.8;
    let s = value / t;
    if (taken(S, 'i' + i.id, i.x, i.z)) s *= 0.4;
    if (!best || s > best.s) best = { key: 'i' + i.id, i: i.id, x: i.x, z: i.z, s };
  }
  for (const n of nodes) {
    if (gone.includes(n.id)) continue;
    const t = far(g, b.x, b.z, n.x, n.z) / S.v + far(g, n.x, n.z, to.x, to.z) / S.v + 3;
    let s = (value / t) * (b.n ? 0.6 : 1);
    if (taken(S, kind + n.id, n.x, n.z)) s *= 0.8;
    if (!best || s > best.s) best = { key: kind + n.id, node: n.id, x: n.x, z: n.z, s };
  }
  return best;
}
function quarry(g, b, job, S, kind, nodes, gone, verbs) {
  if (roomFor(b, kind) < 1 || g.now - job.since > 16000) return 'done';
  if (job.i !== undefined) {
    const i = S.m.items.find((o) => o.id === job.i);
    if (!i) return 'done';
    go(g, b, i.x, i.z, { near: 0.15 });
    return;
  }
  const n = nodes[job.node];
  if (!n || gone.includes(job.node)) return 'done';
  if (Math.hypot(n.x - b.x, n.z - b.z) < 1.55) {
    if (!use(g, b, n.x, n.z, verbs) && g.now - job.since > 9000) return 'fail';
  } else go(g, b, n.x, n.z, { near: 1.25 });
}
/** Sheep run from runners, so the last metres are walked. Lambs and people in a hurry get chased. */
function grabAnimal(g, b, a, S) {
  const d = dist(a, b);
  if (d < 1.5) return void use(g, b, a.x, a.z, TAKE, (aim) => {
    const t = g.animal(aim.a);
    return !t || catchable(S, t);
  });
  go(g, b, a.x + a.vx * 0.35, a.z + a.vz * 0.35, { near: 0.9, pace: d < 3.7 && a.mode !== 'flee' ? calm(S) : 1 });
}
/** Throw the animals over the own fence, or put them down when already inside */
function intoFold(g, b, job, S) {
  const f = S.at.fold, inside = insideBy(g, S.p, b.x, b.z);
  if (inside > 0.5) {
    // Towards the far corner, so nobody flies out on the other side
    const x = f.x + (b.x > f.x ? -1 : 1) * f.hx * 0.8, z = f.z + (b.z > f.z ? -1 : 1) * f.hz * 0.8;
    if (!use(g, b, x, z, ['put']) && face(b, x, z, 0.9)) tap(g, b, 'shove', 500);
    return;
  }
  if (!job.spot || g.now >= job.spotAt) {
    job.spot = fenceSpot(g, b, S.p, b.load === 'lamb' ? 1.7 : 0.9);
    job.spotAt = g.now + 900;
  }
  const d = go(g, b, job.spot.x, job.spot.z, { near: 0.4 });
  if (d < 0.75 && face(b, f.x, f.z, 0.95)) tap(g, b, 'shove', 500);
}
/** Run at somebody and lunge. Wolves and people alike. */
function strike(g, b, t, S) {
  const d = dist(t, b), lead = Math.min(0.35, d / 12), x = t.x + (t.vx ?? 0) * lead, z = t.z + (t.vz ?? 0) * lead;
  if (d < 2.5 && g.now >= b.shoveAt) {
    if (face(b, x, z, 0.93)) tap(g, b, 'shove', 300);
    else push(b, x, z, 0.5);
    return;
  }
  if (d < 1.6) still(b);
  else go(g, b, x, z, { near: 1.2 });
}
/** Torch, snowball, somebody overhead */
function throwAt(g, b, S) {
  let best = null, d = 9;
  for (const o of [...S.m.beasts.filter((w) => w.kind !== 'dog' && w.mode !== 'flee'), ...(S.m.houses > 1 ? S.rivals.filter((r) => r.n) : [])]) if (dist(o, b) < d) {
    d = dist(o, b);
    best = o;
  }
  if (!best) {
    if (b.load === 'torch') return 'fail';
    best = { x: 2 * b.x, z: 2 * b.z };
  }
  if (face(b, best.x, best.z, 0.96)) tap(g, b, 'shove', 500);
}
export { SHOVE, look };
