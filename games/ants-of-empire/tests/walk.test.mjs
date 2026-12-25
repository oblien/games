// Ants must never be locked in. Run: node --test games/ants-of-empire/tests/walk.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, info, isUnit, nearestSpot, whyNotBuild, findPath } from '../assets/rules.js';
import { WILD } from '../assets/field.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const KINDS = ['worker', 'soldier', 'spitter', 'guardian', 'beetle'];
function add(s, team, kind, x, z, more = {}) {
  const { hp, r } = info(kind);
  const u = { id: s.nextId++, team, kind, x, z, r, hp, maxHp: hp, angle: 0, action: 'idle', ...more };
  s.entities.push(u);
  return u;
}
const house = (s, kind, x, z) => add(s, 0, kind, x, z, { progress: 1, level: 1, queue: [] });
// A battle without units, trees or resources, where the rival does nothing.
function empty() {
  const s = createBattle(1, 'Normal');
  s.sides[1].ai.next = 1e9;
  s.obstacles = [];
  s.entities = s.entities.filter((e) => e.kind === 'nest' || e.kind === 'relic');
  Object.assign(s.sides[0], { age: 3, food: 1e6, leaf: 1e6, amber: 1e6 });
  return s;
}
// Buildings in a ring, as close to each other as the game allows. The place inside is free.
function ring(s, x, z, n = 6, kind = 'nursery') {
  const r = info(kind).r,
    wide = (r + 0.36) / Math.sin(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return house(s, kind, x + Math.cos(a) * wide, z + Math.sin(a) * wide);
  });
}
function run(s, seconds, each) {
  const end = s.time + seconds;
  while (s.time < end && s.winner === undefined) {
    advance(s, 0.05);
    if (each?.()) return true;
  }
  return false;
}
const inBuilding = (s, u) => s.entities.some((b) => b.queue && far(b, u) < b.r);

test('the ring is a place where the player may really build', () => {
  const s = createBattle(1, 'Normal'),
    a = nearestSpot(s, 'nursery', { x: 30, z: 74 }, 9);
  house(s, 'nursery', a.x, a.z);
  const r = info('nursery').r;
  s.obstacles = [];
  assert.equal(whyNotBuild(s, 0, 'nursery', { x: a.x, z: a.z + 2 * r + 0.72 }), undefined);
});
for (const kind of KINDS)
  test(`a ${kind} inside a ring of buildings walks out, but not through a building`, () => {
    const s = empty();
    ring(s, 40, 70);
    const u = add(s, 0, kind, 40, 70),
      point = { x: 55, z: 58 };
    command(s, { type: 'order', ids: [u.id], point });
    let through = false;
    run(s, 25, () => ((through ||= inBuilding(s, u)), far(u, point) < 1));
    assert.ok(far(u, point) < 1, `it stopped at ${u.x.toFixed(1)}, ${u.z.toFixed(1)}`);
    assert.ok(!through, 'it went through a building');
    assert.ok(!u.neck, 'normal size again');
  });
test('ants also find the way into a ring', () => {
  const s = empty();
  ring(s, 40, 70);
  const u = add(s, 0, 'soldier', 55, 58);
  command(s, { type: 'order', ids: [u.id], point: { x: 40, z: 70 } });
  run(s, 25, () => far(u, { x: 40, z: 70 }) < 1);
  assert.ok(far(u, { x: 40, z: 70 }) < 1);
});
test('a whole group gets out of a ring', () => {
  const s = empty();
  ring(s, 40, 70, 7);
  const ants = Array.from({ length: 9 }, (_, i) => add(s, 0, KINDS[i % 4], 39 + (i % 3) * 1.1, 69 + Math.floor(i / 3) * 1.1)),
    point = { x: 60, z: 56 };
  command(s, { type: 'order', ids: ants.map((u) => u.id), point });
  run(s, 45, () => ants.every((u) => !u.order));
  for (const u of ants) assert.ok(far(u, point) < 7, `${u.kind} is ${far(u, point).toFixed(1)} steps away`);
});
test('a worker inside a ring still builds and gathers outside', () => {
  const s = empty();
  ring(s, 40, 70);
  const u = add(s, 0, 'worker', 40, 70);
  assert.equal(command(s, { type: 'build', ids: [u.id], kind: 'tower', point: { x: 52, z: 62 } }), undefined);
  const tower = s.entities.at(-1);
  assert.ok(run(s, 60, () => tower.progress >= 1), 'the tower is finished');
  Object.assign(u, { x: 40, z: 70 });
  const food = add(s, WILD, 'food', 54, 70, { amount: 100 });
  command(s, { type: 'order', ids: [u.id], target: food.id, point: { x: 54, z: 70 } });
  assert.ok(run(s, 60, () => u.carry), 'it carries food');
});
test('new ants hatch on a side that leads out', () => {
  const s = empty(),
    b = house(s, 'barracks', 45, 65);
  // Closed on the usual side, open on the other.
  for (const [x, z] of [[50.4, 65], [49.6, 60.6], [49.6, 69.4], [53.6, 62.6], [53.6, 67.4], [45, 70.2]]) house(s, 'nursery', x, z);
  for (let i = 0; i < 6; i++) {
    b.queue.push({ kind: ['soldier', 'guardian', 'spitter'][i % 3], left: 0.01, total: 1 });
    advance(s, 0.05);
    const u = s.entities.at(-1);
    assert.ok(isUnit(u.kind));
    const out = { x: 15, z: 40 },
      way = findPath(u, out, u.r, s.entities.filter((e) => !isUnit(e.kind)));
    assert.ok(far(way.at(-1), out) < 1, `it is locked in at ${u.x.toFixed(1)}, ${u.z.toFixed(1)}`);
    u.hp = 0;
  }
});
test('ants that fall behind finish the way', () => {
  const s = empty();
  ring(s, 24, 84, 6);
  const near = [0, 1, 2].map((i) => add(s, 0, 'soldier', 58 + i * 1.6, 60)),
    late = add(s, 0, 'guardian', 24, 84),
    point = { x: 64, z: 58 };
  command(s, { type: 'order', ids: [...near, late].map((u) => u.id), point });
  run(s, 60, () => !late.order);
  assert.ok(far(late, point) < 6, `still ${far(late, point).toFixed(1)} steps away`);
});
// A crowded colony on every map, built the way the green ground allows.
for (const map of [1, 2, 3])
  test(`nobody is stuck in a crowded colony on map ${map}`, () => {
    const s = createBattle(map, 'Normal'),
      nest = s.entities.find((e) => e.kind === 'nest' && e.team === 0);
    s.sides[1].ai.next = 1e9;
    s.entities = s.entities.filter((e) => !isUnit(e.kind));
    Object.assign(s.sides[0], { age: 3, food: 1e6, leaf: 1e6, amber: 1e6 });
    const kinds = ['nursery', 'barracks', 'farm', 'tower', 'barracks', 'nursery', 'shrine', 'farm', 'nursery', 'tower', 'nursery', 'barracks'];
    kinds.forEach((kind, i) => {
      const a = i * 2.4 + map,
        p = nearestSpot(s, kind, { x: nest.x + 6 + Math.cos(a) * 6, z: nest.z + Math.sin(a) * 6 }, 9);
      if (p) house(s, kind, p.x, p.z);
    });
    for (const b of s.entities) if (b.kind === 'barracks') b.queue = ['soldier', 'spitter', 'guardian', 'soldier'].map((kind) => ({ kind, left: 0.05, total: 1 }));
    run(s, 1);
    const ants = s.entities.filter((e) => isUnit(e.kind) && e.team === 0);
    assert.ok(ants.length >= 8);
    const point = { x: 52, z: 55 };
    for (const u of ants) command(s, { type: 'order', ids: [u.id], point });
    let through = false;
    run(s, 45, () => ((through ||= ants.some((u) => inBuilding(s, u))), ants.every((u) => !u.order)));
    for (const u of ants) assert.ok(far(u, point) < 9, `${u.kind} stopped at ${u.x.toFixed(1)}, ${u.z.toFixed(1)}`);
    assert.ok(!through);
  });
test('no enemy squeezes past the end of a closed fence', () => {
  const s = empty();
  // A fence from edge to edge, with a building of yours as one piece of it.
  for (let x = 1; x < 100; x += 2) if (Math.abs(x - 41) > 3) add(s, 0, 'fence', x, 52, { progress: 1, level: 1, hp: 1e6, maxHp: 1e6 });
  house(s, 'nursery', 41, 52);
  s.entities.at(-1).hp = 1e9;
  const foes = [0, 1, 2].map((i) => add(s, 1, 'soldier', 40 + i * 1.6, 40));
  for (const u of foes) Object.assign(u, { order: 'move', dest: { x: 41, z: 70 } });
  run(s, 20);
  assert.ok(foes.every((u) => u.z < 52), foes.map((u) => u.z.toFixed(1)).join(' '));
});
