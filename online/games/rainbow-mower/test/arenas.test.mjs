// Playing fields and the six arena events, hay walls, snowmen. OWNER: modes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, live } from '../src/sim/world.js';
import { RULES } from '../src/sim/rules/index.js';
import { ARENAS, GARDENS, buildArena, homesFor, sizeFor, setProp, distAt, surfaceAt, WHAT } from '../src/sim/arenas.js';
import { GOLDEN } from '../src/sim/lawn.js';
import { BOTS, BALE_GRASS } from '../src/content.js';
import { packEvent, unpackEvent, MAX_MOVERS } from '../src/protocol.js';
import { snapshotOf } from '../src/net/rules.js';
import { RUMBLE } from '../src/tune.js';

const DT = 1 / 30;
const slots = (n, people = []) => Array.from({ length: 8 }, (_, i) => (i < n ? { seat: people.includes(i) ? 'p' + i : null, name: 'M' + i, color: i, team: i % 2, look: [0, 0, 0, 0, 0, 0, 0], bot: people.includes(i) ? '' : BOTS[i % BOTS.length].id } : null));
const open = (arena, n, { people = [], seed = 1, t = -0.1, len = RUMBLE.length } = {}) => createWorld({ id: 1, mode: 'rumble', rules: RULES.rumble, arena, size: sizeFor('rumble', n), seed, slots: slots(n, people), opts: {}, len, t });
function run(w, seconds, each) {
  const seen = [];
  for (let k = 0; k < seconds * 30; k++) {
    stepWorld(w, DT);
    each?.(w);
    seen.push(...w.out);
    w.out = [];
  }
  return seen;
}
/** Cells a mower reaches from a point. */
function flood(a, from) {
  const seen = new Uint8Array(a.N), cell = (p) => Math.floor((p.z + a.h / 2) * 2) * a.W + Math.floor((p.x + a.w / 2) * 2), queue = [cell(from)];
  seen[queue[0]] = 1;
  for (let k = 0; k < queue.length; k++)
    for (const d of [-1, 1, -a.W, a.W]) {
      const j = queue[k] + d;
      if (j >= 0 && j < a.N && !seen[j] && a.dist[j] > 0.6 && Math.abs((j % a.W) - (queue[k] % a.W)) < 2) (seen[j] = 1), queue.push(j);
    }
  return (p) => !!seen[cell(p)];
}

test('every place that matters can be reached, in all modes and sizes, gardens gate by gate', () => {
  const team = (n) => Array.from({ length: n }, (_, i) => ({ team: i % 2 }));
  for (const id of Object.keys(ARENAS))
    for (const n of [3, 5, 6, 8]) {
      const a = buildArena(id, sizeFor('rumble', n)), homes = homesFor(a, team(n)), can = flood(a, homes[0]);
      for (const p of [...homes, ...a.stalls, ...a.spots, ...a.golds]) assert.ok(can(p), a.key + ' ' + JSON.stringify(p));
    }
  for (const id of Object.keys(ARENAS))
    for (const n of [2, 4, 8]) {
      const a = buildArena(id, sizeFor('feud', n)), homes = homesFor(a, team(n));
      const left = flood(a, homes[0]);
      assert.ok(left(a.stalls[1]) && !left(homes[1]), 'the fence divides ' + a.key);
      setProp(a, a.props.findIndex((p) => p.kind === 'picket'), false);
      const can = flood(a, homes[0]);
      for (const p of [...homes, ...a.stalls, ...a.spots, ...a.golds]) assert.ok(can(p), a.key + ' ' + JSON.stringify(p));
    }
  for (const id of Object.keys(GARDENS))
    for (let n = 1; n <= 8; n++) {
      const a = buildArena(id, sizeFor('garden', n)), homes = homesFor(a, team(n)), X = a.w / 2, Z = a.h / 2;
      const middle = { 2: [-0.8, 0.8], 3: [0.8, 0.8], 4: [0.8, -0.9], 5: [-0.8, -0.9], 6: [0.3, -0.92], 7: [0, -0.64] };
      for (let bed = 2; bed <= 7; bed++) {
        const p = { x: middle[bed][0] * X, z: middle[bed][1] * Z }, gate = a.props.findIndex((q) => q.bed === bed);
        assert.equal(a.bed[Math.floor((p.z + Z) * 2) * a.W + Math.floor((p.x + X) * 2)], bed, a.key + ' bed ' + bed);
        if (gate >= 0) {
          assert.ok(!flood(a, homes[0])(p), a.key + ' closed bed ' + bed);
          setProp(a, gate, false);
        }
        assert.ok(flood(a, homes[0])(p), a.key + ' open bed ' + bed);
      }
      const can = flood(a, homes[0]);
      for (const p of [...homes, ...a.stalls, a.shop, a.heart]) assert.ok(can(p), a.key);
    }
});

test('each arena event warns, happens and ends, and leaves a playable lawn', () => {
  for (const [k, [id, def]] of Object.entries(ARENAS).entries())
    for (const n of [k % 2 ? 3 : 8]) {
      const w = open(id, n, { seed: n }), at = RUMBLE.eventAt;
      w.t = at - 1;
      for (const m of live(w)) m.pack = Array(8).fill(BALE_GRASS);
      let most = 0, solid = 0;
      const seen = run(w, 31, () => {
        most = Math.max(most, w.movers.length);
        solid = Math.max(solid, w.arena.props.filter((p) => p.solid && p.kind === 'river').length);
        for (const m of live(w)) assert.ok(Number.isFinite(m.x + m.z) && distAt(w.arena, m.x, m.z) > -1.2, id + ' mower in a wall');
        for (const o of w.movers) assert.ok(Number.isFinite(o.x + o.y + o.z) && Math.abs(o.x) <= w.arena.w / 2 + 1 && Math.abs(o.z) <= w.arena.h / 2 + 1, id + ' ' + o.kind);
      });
      const news = seen.filter((e) => e.type === 'arena');
      assert.ok(news.every((e) => e.name === def.event));
      for (const state of [0, 1, 2]) assert.ok(news.some((e) => e.state === state), id + ' state ' + state);
      assert.equal(news.filter((e) => e.state === 2).length, 1);
      assert.ok(most <= MAX_MOVERS, id + ' has ' + most + ' movers');
      assert.ok(!w.movers.some((o) => ['sprinkler', 'duck', 'duckling', 'golfball', 'sheep', 'snowball'].includes(o.kind)), id + ' cleans up');
      assert.ok(!w.arena.props.some((p) => p.kind === 'river' && p.solid));
      assert.equal(solid, id === 'lava' ? 3 : 0);
      assert.ok(snapshotOf(w).length < 1200);
      for (const e of seen) assert.equal(unpackEvent(JSON.parse(JSON.stringify(packEvent(e)))).type, e.type);
      const can = flood(w.arena, w.homes[0]);
      for (const p of [...w.homes, ...w.arena.stalls, ...w.arena.spots]) assert.ok(can(p), id);
    }
});

/** One mower that stands where we put it, and an event that starts now. */
function stage(id, n = 3) {
  const w = open(id, n, { people: Array.from({ length: n }, (_, i) => i) }), [m] = w.mowers;
  for (const o of live(w)) o.goal = null;
  w.t = RUMBLE.eventAt - 0.05;
  return { w, m };
}
const put = (m, x, z, yaw = 0) => Object.assign(m, { x, z, yaw, last: { x, z, yaw }, goal: null, held: 0 });

test('sprinklers grow the grass back, but not on porches', () => {
  const { w } = stage('acre');
  for (let i = 0; i < w.lawn.N; i++) if (w.arena.grass[i] && !w.lawn.home[i]) w.lawn.set(i, 1, 1);
  const home = w.lawn.home.reduce((s, v) => s + (v > 0), 0);
  run(w, 10);
  const grown = w.lawn.count[0], r = 36 * 0.15;
  assert.ok(grown > 4 * Math.PI * r * r * 4 * 0.75, 'wild cells ' + grown);
  assert.equal(w.lawn.home.reduce((s, v, i) => s + (v > 0 && w.lawn.own[i] === v), 0), home);
});
test('ducks: bump one and the goose is yours, nobody loses a feather', () => {
  const { w, m } = stage('moat');
  run(w, 3);
  const duck = w.movers.find((o) => o.kind === 'duck');
  assert.equal(w.movers.filter((o) => o.kind === 'duckling').length, 7);
  put(m, duck.x + 0.5, duck.z);
  const seen = run(w, 0.2);
  assert.ok(seen.some((e) => e.type === 'bump' && e.slot === 0) && seen.some((e) => e.type === 'goose' && e.to === 0) && m.stat.ducks === 1);
  assert.equal(duck.state, 2);
});
test('golf balls hit like a ram and miss who moves on', () => {
  const { w, m } = stage('greens');
  m.pack = Array(10).fill(BALE_GRASS);
  let hits = 0, lost = 0;
  const seen = run(w, 13, () => {
    const o = w.movers.find((q) => q.kind === 'golfball' && !q.state && q.y < 3);
    if (o && !hits) put(m, o.x, o.z);
    if (m.stun > 0 && !hits) (hits = 1), (lost = 10 - m.pack.length);
  });
  assert.ok(hits && lost >= 2 && seen.some((e) => e.type === 'ram' && e.how === 5 && e.to === 0 && e.by === -1));
  assert.equal(seen.filter((e) => e.type === 'arena' && e.state === 0)[0].data, 14);
  assert.ok(live(w).every((q) => Object.keys(q.stat.by).length <= 9 && q.stat.by.length === 8));
});
test('sheep eat a lane and bounce off', () => {
  const { w, m } = stage('ridge', 6);
  for (let i = 0; i < w.lawn.N; i++) if (w.arena.grass[i] && !w.lawn.home[i]) w.lawn.set(i, 2, 1);
  let bumped = 0;
  const seen = run(w, 18, () => {
    const o = w.movers.find((q) => q.kind === 'sheep' && Math.abs(q.x) < 10 && !q.aside && q.wait < 0);
    if (o && !bumped) put(m, o.x, o.z + 1), (bumped = 1);
  });
  assert.ok(seen.some((e) => e.type === 'bump' && e.slot === 0) && m.stat.sheep >= 1 && !m.stat.hit);
  assert.ok(w.lawn.count[0] > 68 * 4 * 4 * 0.8, 'eaten ' + w.lawn.count[0]);
});
test('blizzard: more ice, snowballs that knock you over', () => {
  const { w, m } = stage('glacier', 6), ice = () => w.arena.what.reduce((s, v) => s + (v === WHAT.ice), 0), before = ice();
  m.pack = Array(6).fill(BALE_GRASS);
  let hit = 0;
  run(w, 14, () => {
    const o = w.movers.find((q) => q.kind === 'snowball' && q.age > 1);
    if (o && !hit) put(m, o.x + 0.4, o.z), (hit = 1);
  });
  assert.ok(ice() > before * 1.25 && ice() < before * 1.45);
  assert.equal(surfaceAt(w.arena, 7.6, 0), WHAT.ice);
  assert.ok(m.pack.length <= 4 && m.stat.lost >= 2);
});
test('the lava river throws you out, blocks the way and leaves gold on its banks', () => {
  const { w, m } = stage('lava', 6), k = w.arena.props.findIndex((p) => p.kind === 'river'), p = w.arena.props[k];
  put(m, p.x, p.z);
  m.pack = Array(6).fill(BALE_GRASS);
  assert.ok(distAt(w.arena, p.x, p.z) > 1);
  run(w, 4.3);
  assert.ok(p.solid && m.air > 0 && m.pack.length === 4 && distAt(w.arena, p.x, p.z) < 0);
  assert.equal(surfaceAt(w.arena, p.x, p.z), WHAT.lava);
  run(w, 1.2);
  assert.ok(distAt(w.arena, m.x, m.z) > 0.5, 'thrown clear of the lava');
  run(w, 9);
  assert.ok(!p.solid && surfaceAt(w.arena, p.x, p.z) === WHAT.grass);
  assert.ok(w.lawn.count[GOLDEN] > 100, 'gold ' + w.lawn.count[GOLDEN]);
});

test('BOOST breaks hay walls for three bales and snowmen for an item', () => {
  for (const [id, kind] of [['ridge', 'hay'], ['glacier', 'snowman']]) {
    const w = open(id, 6, { people: [0, 1, 2, 3, 4, 5] }), [m] = w.mowers, index = w.arena.props.findIndex((p) => p.kind === kind), p = w.arena.props[index];
    run(w, 1);
    put(m, p.x, p.z + p.rz + 0.9, Math.PI);
    run(w, 0.2);
    assert.ok(p.solid, 'just leaning on it does nothing');
    m.dash = 0.4;
    const seen = run(w, 0.1);
    assert.ok(!p.solid && seen.some((e) => e.type === 'prop' && e.index === index && e.solid === 0 && e.by === 0));
    assert.ok(distAt(w.arena, p.x, p.z) > 0.3, 'the way is free');
    if (kind === 'hay') assert.equal(w.loose.length, 3);
    else assert.ok(m.item > 0 && seen.some((e) => e.type === 'item' && e.item === m.item - 1));
  }
});
