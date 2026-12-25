// Checks of the wasps. Run: node --test games/ants-of-empire/tests/fly.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, info, isUnit } from '../assets/rules.js';
import { suggestedFence, sections } from '../assets/fence.js';
import { LIMIT, canHit, weakSpot, wasps } from '../assets/fly.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const mine = (s, kind) => s.entities.filter((e) => e.team === 0 && e.kind === kind);
function run(s, seconds, each) {
  const end = s.time + seconds;
  while (s.time < end && s.winner === undefined) {
    advance(s, 0.05);
    if (each?.(s.time)) break;
  }
  return s.time;
}
function add(s, team, kind, x, z, more = {}) {
  const { hp, r } = info(kind);
  const u = { id: s.nextId++, team, kind, x, z, r, hp, maxHp: hp, angle: 0, action: 'idle', ...more };
  s.entities.push(u);
  return u;
}
// A battle without units, where the rival does nothing.
function quiet(map = 1) {
  const s = createBattle(map, 'Normal');
  s.sides[1].ai.next = 1e9;
  s.entities = s.entities.filter((e) => !isUnit(e.kind));
  return s;
}

test('wasps need Age III, and a colony has six at most', () => {
  const s = quiet(),
    me = s.sides[0],
    [barracks] = mine(s, 'barracks');
  Object.assign(me, { food: 5000, leaf: 5000, amber: 5000 });
  assert.equal(command(s, { type: 'produce', id: barracks.id, kind: 'wasp' }), 'Requires Age III');
  me.age = 3;
  for (let i = 0; i < LIMIT; i++) assert.equal(command(s, { type: 'produce', id: barracks.id, kind: 'wasp' }), undefined);
  assert.equal(me.food, 5000 - 6 * 90);
  run(s, 60);
  assert.ok(mine(s, 'wasp').length >= 3);
  assert.equal(command(s, { type: 'produce', id: barracks.id, kind: 'wasp' }), 'Only 6 wasps per colony');
  run(s, 60);
  assert.equal(mine(s, 'wasp').length, LIMIT);
});

for (const map of [1, 2, 3])
  test('a wasp flies straight over a fence, trees and water on map ' + map, () => {
    const s = quiet(map);
    for (const p of suggestedFence(s)) {
      const kind = p.gate ? 'gate' : 'fence';
      s.entities.push({ id: s.nextId++, team: 0, kind, ...p, r: 1.1, hp: 1e6, maxHp: 1e6, progress: 1, level: 3, action: 'idle' });
    }
    // Everything that shoots is away, so only the way counts.
    s.entities = s.entities.filter((e) => e.kind !== 'nest' || e.team === 1);
    const u = add(s, 1, 'wasp', 70, 40, { hp: 1e5, maxHp: 1e5 }),
      goal = { x: 20, z: 70 },
      long = far(u, goal);
    Object.assign(u, { order: 'move', dest: goal });
    const start = s.time,
      took = run(s, 40, () => far(u, goal) < 0.5) - start;
    assert.ok(took < long / 5.6 + 1, took + ' s for ' + long);
    assert.ok(sections(s).every((e) => e.hp === e.maxHp), 'it touched nothing');
  });

test('high wasps are safe from soldiers, not from spitters and towers', () => {
  const s = quiet(),
    wasp = add(s, 1, 'wasp', 50, 60),
    kinds = Object.fromEntries(['worker', 'soldier', 'guardian', 'beetle', 'spitter', 'tower', 'nest', 'wasp'].map((k) => [k, canHit(s, { kind: k }, wasp)]));
  assert.deepEqual(kinds, { worker: false, soldier: false, guardian: false, beetle: false, spitter: true, tower: true, nest: true, wasp: true });
  wasp.stung = s.time;
  assert.ok(canHit(s, { kind: 'soldier' }, wasp), 'low enough while it stings');

  const alone = quiet(),
    u = add(alone, 1, 'wasp', 55, 62);
  Object.assign(u, { order: 'move', dest: { x: 44, z: 82 } });
  for (let i = 0; i < 4; i++) add(alone, 0, 'soldier', 48 + i * 1.6, 68);
  run(alone, 3.2);
  assert.equal(u.hp, u.maxHp);
  add(alone, 0, 'spitter', 47, 76);
  run(alone, 1.5);
  assert.ok(u.hp < u.maxHp, 'the spitter hits it');
});

test('soldiers bite back when a wasp stings', () => {
  const s = quiet(),
    wasp = add(s, 1, 'wasp', 52, 61),
    soldiers = [0, 1, 2].map((i) => add(s, 0, 'soldier', 50 + i * 1.6, 60));
  run(s, 25, () => wasp.hp <= 0);
  assert.ok(wasp.hp <= 0, 'three soldiers win');
  assert.ok(soldiers.some((u) => u.hp < u.maxHp), 'it stung');
});

test('ants do not leave the fence for a wasp above them', () => {
  const s = quiet();
  const guard = add(s, 0, 'soldier', 40, 66),
    u = add(s, 1, 'wasp', 60, 50);
  Object.assign(u, { order: 'move', dest: { x: 38, z: 90 } });
  run(s, 12);
  assert.ok(far(guard, { x: 40, z: 66 }) < 1);
});

test('wasps in an army keep its speed and arrive together', () => {
  const s = quiet(),
    ids = [];
  for (let i = 0; i < 8; i++) ids.push(add(s, 0, i % 2 ? 'soldier' : 'guardian', 24 + (i % 4) * 1.7, 76 + (i >> 2) * 1.7).id);
  for (let i = 0; i < 3; i++) ids.push(add(s, 0, 'wasp', 24 + i * 1.7, 80).id);
  assert.equal(command(s, { type: 'move', ids, point: { x: 46, z: 88 } }), undefined);
  const all = s.entities.filter((e) => ids.includes(e.id)),
    middle = (list) => ({ x: list.reduce((n, u) => n + u.x, 0) / list.length, z: list.reduce((n, u) => n + u.z, 0) / list.length });
  let apart = 0;
  run(s, 20, () => {
    apart = Math.max(apart, far(middle(all.filter((u) => u.kind === 'wasp')), middle(all.filter((u) => u.kind !== 'wasp'))));
  });
  assert.ok(apart < 9, 'never far from each other: ' + apart.toFixed(1));
  assert.ok(all.every((u) => far(u, { x: 46, z: 88 }) < 8), 'all arrived');
});

test('the rival picks a place without towers', () => {
  const s = quiet(),
    { r, hp } = info('farm'),
    tower = info('tower');
  s.entities = s.entities.filter((e) => e.team === 1 || e.kind === 'nest');
  const farm = (x, z) => ({ id: s.nextId++, team: 0, kind: 'farm', x, z, r, hp, maxHp: hp, progress: 1, level: 1, queue: [], action: 'idle' });
  const guarded = farm(40, 60),
    open = farm(16, 82);
  s.entities.push(guarded, open);
  s.entities.push({ ...farm(43, 62), kind: 'tower', r: tower.r, hp: tower.hp, maxHp: tower.hp });
  assert.equal(weakSpot(s), open);
});

test('the rival sends wasps over your fence in Age III, but not on Easy', () => {
  for (const [level, most] of [['Normal', 3], ['Easy', 0]]) {
    const s = createBattle(1, level),
      nest = mine(s, 'nest')[0];
    Object.assign(s.sides[1], { age: 3, food: 3000, leaf: 3000, amber: 3000 });
    let warned, over;
    run(s, 230, (t) => {
      nest.hp = nest.maxHp;
      if (s.events.some((e) => e.message === 'Wasps are flying to your colony!')) warned ??= t;
      s.events.length = 0;
      assert.ok(wasps(s, 1) <= most);
      if (s.entities.some((e) => e.team === 1 && e.kind === 'wasp' && far(e, nest) < 24)) over ??= t;
      return over;
    });
    if (most) assert.ok(warned && over > warned, `warned at ${warned}, over the colony at ${over}`);
    else assert.equal(warned ?? over, undefined);
  }
});

test('a battle with wasps can be saved and continued', () => {
  const s = quiet();
  const u = add(s, 0, 'wasp', 40, 70);
  command(s, { type: 'move', ids: [u.id], point: { x: 60, z: 80 } });
  run(s, 1);
  const copy = JSON.parse(JSON.stringify(s));
  run(s, 3);
  run(copy, 3);
  const twin = copy.entities.find((e) => e.id === u.id);
  assert.ok(far(twin, u) < 1e-6);
});
