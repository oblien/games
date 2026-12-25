// Fair arrows (docs/DESIGN.md section 10, checks 1 to 4 of section 11). Two real pages and a real host in a room with delay.
// The shooter's own screen decides what a hit looks like, the host must agree. But whoever was behind a wall or rolled in time on HIS own screen is safe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT, CFG } from '../src/config.js';
import { HERO } from '../src/data/heroes.js';
import { enterCylinder, sight } from '../src/sim/collide.js';
import { spawn } from '../src/sim/world.js';
import { bare, openRoom, still } from './helpers.mjs';

/** FULL=1 node --test test/fair.test.mjs: about 1,000 shots per row instead of a sample. */
const FULL = process.env.FULL ? 8 : 1, seeds = (...list) => Array.from({ length: list.length * FULL }, (_, i) => list[i % list.length] + 100 * Math.floor(i / list.length));

/** Is a body at p completely out of sight from a point, shoulders and head included? */
function hidden(map, from, p) {
  const d = Math.hypot(p.x - from.x, p.z - from.z) || 1, sx = -(p.z - from.z) / d, sz = (p.x - from.x) / d;
  for (const side of [0, -0.4, 0.4]) for (const up of [0.3, 1, 1.7]) if (sight(map, 0, from.x, from.y, from.z, p.x + sx * side, p.y + up, p.z + sz * side)) return false;
  return true;
}

/**
 * One archer shoots at another who moves the way `dance` tells him.
 * saw: hits on the shooter's screen. agreed: those the host confirmed. dark: seen hits on somebody who had been behind full cover on his own screen for 120 ms,
 * rolled: seen hits on somebody in the safe part of a roll on his own screen. darkHits and rolledHits: how many of all confirmed hits were such.
 */
export async function duel({ latency = 60, jitter = 15, shooterIs = 'guest', targetIs = 'guest', seconds = 40, hero = 'fox', seed = 5, from = { x: 12, z: 16.4 }, to = { x: 28, z: 16 }, dance = strafe(), pause = 30 } = {}) {
  const { all, play } = await openRoom({ seats: 3, latency, jitter, seed });
  await play(2000);
  const shooter = shooterIs === 'host' ? all[0] : all[1], target = targetIs === 'host' ? all[0] : all[2], w = bare(all[0].client.net.state.w), slot = (p) => w.archers.find((a) => a.seat === p.game.snapshot.self);
  slot(shooter).hero = hero;
  spawn(w, slot(shooter), from, { safe: 0 });
  spawn(w, slot(target), to, { safe: 0 });
  for (const p of all) if (p !== shooter && p !== target) spawn(w, slot(p), { x: 60, z: 40 });
  await play(800);

  // What the target's own page showed, one entry per frame
  const own = [], state = { n: 0, dir: -1, rollAt: -1e9 };
  target.hands = (v) => (state.n++, { ...still, ...dance(v, state, target.client) });
  target.watch = (v) => own.push({ t: v.host, x: target.client.body.x, y: target.client.body.y, z: target.client.body.z, act: target.client.body.act, for: target.client.body.t });

  // The shooter leads by what he sees, like a good player
  const speed = HERO[hero].speed, full = Math.ceil((HERO[hero].draw * 1000 + 250) / 16), track = [];
  let hold = 0;
  shooter.hands = (v, c) => {
    const foe = v.archers.find((a) => a.i === target.view.me?.i);
    if (!foe || !v.me?.alive) return still;
    track.push([v.time, foe.x, foe.z]);
    if (track.length > 6) track.shift();
    const [t0, x0, z0] = track[0], dt = (v.time - t0) / 1000 || 1, d = Math.hypot(foe.x - v.me.x, foe.z - v.me.z), fly = (d - 1) / speed;
    c.look.yaw = Math.atan2(foe.z + ((foe.z - z0) / dt) * fly - v.me.z, foe.x + ((foe.x - x0) / dt) * fly - v.me.x);
    c.look.pitch = Math.atan2(foe.y + 1 - v.me.y - CFG.BOW_Y, d);
    hold = (hold + 1) % (full + pause);
    return { ...still, draw: hold < full };
  };
  const out = { shots: 0, saw: 0, agreed: 0, extra: 0, dodged: 0, refused: 0 }, saw = new Map(), before = new Map(), ids = new Map(), confirmed = new Map(), flights = new Map(), ends = new Map();
  shooter.watch = (v) => {
    const foe = v.archers.find((a) => a.i === target.view.me?.i), now = new Map();
    if (!foe) return;
    for (const a of v.arrows) {
      if (!a.mine) continue;
      const b = before.get(a.n), p = [a.x - foe.x, a.y - foe.y, a.z - foe.z];
      now.set(a.n, p);
      if (b && !saw.has(a.n) && enterCylinder(...b, p[0] - b[0], p[1] - b[1], p[2] - b[2], CFG.BODY_R + 0.2, 0, CFG.BODY_H) <= 1) saw.set(a.n, v.host);
    }
    before.clear();
    for (const [k, p] of now) before.set(k, p);
    for (const e of v.events) {
      if (e.name === 'my:shot') out.shots++, before.set(e.n, [e.x - foe.x, e.y - foe.y, e.z - foe.z]);
      if (e.name === 'shot' && e.i === v.me.i) ids.set(e.a, e.n), flights.set(e.n, e);
      if ((e.name === 'stick' || e.name === 'gone' || e.name === 'dodge') && e.a) ends.set(e.a, e);
      if (e.name === 'refuse' && e.i === v.me.i) out.refused++;
      if (e.name === 'dodge' && e.by === v.me.i) out.dodged++;
      if (e.name === 'hit' && e.by === v.me.i) confirmed.set(ids.get(e.a), e);
    }
  };
  const rolls = [];
  if (process.env.TRACE) w.mode.onRoll = (_, a) => a === slot(target) && rolls.push([Math.round(w.time), Math.round(a.rollAt)]);
  await play(seconds * 1000);
  await play(700);

  /** When did the arrow reach the place where it hit? Release plus flight. */
  const when = (n) => {
    const s = flights.get(n), e = confirmed.get(n);
    if (!s || !e) return saw.get(n);
    const at = own.findLast((p) => p.t <= saw.get(n)) ?? own.at(-1);
    return s.t + (1000 * (Math.hypot(at.x - s.x, at.z - s.z) - CFG.BODY_R)) / s.v;
  };
  const start = { x: from.x + CFG.BOW_OUT, y: CFG.BOW_Y, z: from.z };
  const dark = (t) => {
    const near = own.filter((p) => p.t >= t - CFG.FAIR.WALL_GRACE - 8 && p.t <= t + 8);
    return near.length > 5 && near.every((p) => hidden(w.map, start, p));
  };
  const rolled = (t) => own.some((p) => Math.abs(p.t - t) <= 9 && p.act === ACT.ROLL && p.for > 0.01 && p.for < CFG.ROLL_SAFE - 0.01);
  if (process.env.TRACE) {
    for (const [n, t] of saw) {
      const s = flights.get(n), near = own.findLast((p) => p.t <= t), rollStart = own.findLast((p, i) => p.t <= t + 9 && p.act === ACT.ROLL && own[i - 1]?.act !== ACT.ROLL);
      const what = ends.get(s?.a), why = confirmed.has(n) ? 'hit' : what ? what.name + (what.safe !== undefined ? ' safe' : '') : 'nothing';
      if (why !== 'hit' || rolled(when(n))) console.log('      #' + n, why, 'latency', latency, 'flight', s ? Math.round(t - s.t) : '-', 'arrive', Math.round(when(n)), 'screen', Math.round(t), 'own z', near?.z.toFixed(2), 'act', near?.act, near?.for.toFixed(2), 'roll began', rollStart ? Math.round(when(n) - rollStart.t) + ' ms before' : '-', what && what.name === 'stick' ? [what.x, what.y, what.z, what.s].join(' ') : '', 'verdict', confirmed.get(n)?.time ?? what?.time, 'rolls known at', rolls.filter((r) => Math.abs(r[1] - t) < 500).map((r) => r.join('<-')).join(' '));
    }
  }
  out.saw = saw.size;
  out.agreed = [...saw.keys()].filter((k) => confirmed.has(k)).length;
  out.extra = [...confirmed.keys()].filter((k) => !saw.has(k)).length;
  out.dark = [...saw].filter(([, t]) => dark(t)).length;
  out.darkHits = [...confirmed.keys()].filter((k) => saw.has(k) && dark(when(k))).length;
  out.rolled = [...saw].filter(([, t]) => rolled(t)).length;
  out.rolledHits = [...confirmed.keys()].filter((k) => saw.has(k) && rolled(when(k))).length;
  return out;
}

/** Up and down between two lines, turning at irregular moments. He moves along z whatever he looks at. */
function strafe({ a = 14.4, b = 17.4, every = 37, extra = null } = {}) {
  return (v, s, client) => {
    client.look.yaw = Math.PI;
    if (v.me.z > b) s.dir = -1;
    else if (v.me.z < a) s.dir = 1;
    else if (s.n % every === 0) s.dir = -s.dir;
    return { mx: -s.dir, ...extra?.(v, s) };
  };
}
/** Rolls as often as he can, so that many arrows meet him in the middle of it. */
const rollAway = (v, s) => {
  if (v.host - s.rollAt < CFG.ROLL_CD * 1000 + 40) return {};
  s.rollAt = v.host;
  return { roll: true };
};
/** The wall at x 24 stands between z 18 and 26: he runs behind it, waits a moment, comes out again. */
const peek = (v, s, client) => {
  client.look.yaw = Math.PI;
  if (v.me.z > 21.5) s.dir = -1;
  if (v.me.z < 14.5) s.dir = 1;
  return { mx: -s.dir };
};
const add = (list) => list.reduce((sum, r) => (Object.keys(r).forEach((k) => (sum[k] = (sum[k] ?? 0) + r[k])), sum), {});

async function many(list) {
  const runs = [];
  for (const options of list) runs.push(await duel(options));
  return add(runs);
}

for (const [name, options, least] of [
  ['guest, 80 ms round trip', { latency: 40, jitter: 10 }, 0.95],
  ['guest, 160 ms round trip, 20 ms jitter', { latency: 80, jitter: 20 }, 0.95],
  ['guest, 220 ms round trip, 25 ms jitter', { latency: 110, jitter: 25 }, 0.95],
  ['host', { shooterIs: 'host', latency: 60, jitter: 15 }, 0.95],
])
  test('the host agrees with the screen of the shooter: ' + name, async () => {
    const r = await many(seeds(5).map((seed) => ({ ...options, seconds: 40, seed, pause: 18 })));
    console.log('    ' + name, JSON.stringify(r));
    assert.ok(r.shots > 40 && r.saw >= 12, 'the test itself must hit now and then');
    assert.ok(r.agreed / r.saw >= least, 'agreed ' + r.agreed + ' of ' + r.saw);
  });

test('whoever was behind cover on his own screen for 120 ms is not hit', async () => {
  const lane = { hero: 'hawk', from: { x: 12, z: 17 }, to: { x: 25.8, z: 16 }, dance: peek, pause: 4, seconds: 26 };
  const r = await many(seeds(3).flatMap((seed) => [[40, 'guest'], [80, 'guest'], [110, 'guest'], [70, 'host']].map(([latency, targetIs]) => ({ ...lane, latency, jitter: latency / 5, seed, targetIs }))));
  console.log('    behind a wall', JSON.stringify(r));
  assert.ok(r.dark >= 4, 'the shooter must have seen some late hits, or this proves nothing: ' + r.dark);
  assert.equal(r.darkHits, 0);
  assert.ok(r.agreed > 4, 'in the open he is still hit');
});

test('whoever rolled in time on his own screen is not hit', async () => {
  const lane = { hero: 'hawk', dance: strafe({ extra: rollAway }), pause: 4, seconds: 26 };
  const r = await many(seeds(3).flatMap((seed) => [[40, 'guest'], [80, 'guest'], [110, 'guest'], [70, 'host']].map(([latency, targetIs]) => ({ ...lane, latency, jitter: latency / 5, seed, targetIs }))));
  console.log('    rolling', JSON.stringify(r));
  assert.ok(r.rolled >= 8, 'some must have rolled through an arrow: ' + r.rolled);
  assert.ok(r.rolledHits / r.rolled <= 0.01, r.rolledHits + ' of ' + r.rolled);
});

test('no home advantage: the same aim hits as often from the host as from a guest', async () => {
  const rate = async (shooterIs) => {
    const r = await many(seeds(5, 9, 13).map((seed) => ({ shooterIs, latency: 60, jitter: 15, seed, seconds: 30, hero: 'hawk', pause: 4 })));
    return { ...r, rate: r.agreed / r.shots };
  };
  const host = await rate('host'), guest = await rate('guest');
  console.log('    host ' + (100 * host.rate).toFixed(1) + ' % of ' + host.shots + ', guest ' + (100 * guest.rate).toFixed(1) + ' % of ' + guest.shots);
  assert.ok(Math.abs(host.rate - guest.rate) <= 0.05, host.rate + ' against ' + guest.rate);
});
