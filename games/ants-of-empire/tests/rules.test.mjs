// Checks the battle rules without a browser. Run from the repo folder:
//   node --test games/ants-of-empire/tests/rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, info, whyNotBuild, nearestSpot } from '../assets/rules.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const run = (s, seconds, each) => {
  for (let t = 0; t < seconds - 1e-6; t += 0.05) if ((advance(s, 0.05), each?.(t))) return t;
  return seconds;
};
// An empty battlefield with only the ants a test asks for. Both nests stay far away.
function field(ants, map = 1) {
  const s = createBattle(map, 'Easy');
  s.entities = s.entities.filter((e) => ['nest', 'food', 'leaf', 'amber', 'relic'].includes(e.kind));
  s.sides[1].ai.next = 1e9;
  const made = ants.map(([kind, x, z, team = 0]) => {
    const { hp, r } = info(kind);
    const u = { id: s.nextId++, team, kind, x, z, r, hp, maxHp: hp, angle: 0, action: 'idle' };
    s.entities.push(u);
    return u;
  });
  return [s, ...made];
}
const squad = (n, x = 30, z = 66) =>
  Array.from({ length: n }, (_, i) => [
    i % 3 === 2 ? 'spitter' : 'soldier',
    x + (i % 5) * 1.6 + ((i * 7) % 3) * 0.2,
    z + Math.floor(i / 5) * 1.7,
  ]);

test('an ant told to walk ignores an enemy that hits it', () => {
  const [s, mine, enemy] = field([['soldier', 37, 71], ['soldier', 40, 71, 1]]);
  command(s, { type: 'order', ids: [mine.id], point: { x: 52, z: 66 } });
  run(s, 3);
  assert.ok(mine.hp < mine.maxHp, 'it was hit');
  assert.equal(mine.order, 'move');
  assert.equal(enemy.hp, enemy.maxHp);
});

test('a group told to walk ignores enemies too', () => {
  const [s, ...all] = field([...squad(6, 36, 70), ['soldier', 44, 66, 1]]);
  const enemy = all.pop();
  command(s, { type: 'order', ids: all.map((u) => u.id), point: { x: 54, z: 60 } });
  run(s, 3);
  assert.ok(all.some((u) => u.hp < u.maxHp), 'someone was hit');
  assert.equal(enemy.hp, enemy.maxHp);
});

test('a resting ant hits back, then returns to its place', () => {
  const [s, mine, enemy] = field([['soldier', 30, 70], ['spitter', 36, 70, 1]]);
  const home = { x: mine.x, z: mine.z };
  run(s, 14, () => enemy.hp <= 0);
  assert.ok(enemy.hp <= 0, 'the enemy was beaten');
  run(s, 6);
  assert.ok(far(mine, home) < 1.2, 'it went back');
});

test('a working ant hits back and then keeps working', () => {
  const [s, worker, enemy] = field([['worker', 24, 71], ['soldier', 25, 70, 1]]);
  enemy.hp = 9;
  const food = s.entities.find((e) => e.kind === 'food' && e.x === 24);
  command(s, { type: 'order', ids: [worker.id], target: food.id, point: food });
  run(s, 8, () => enemy.hp <= 0);
  assert.ok(enemy.hp <= 0);
  run(s, 1);
  assert.equal(worker.order, 'gather');
});

test('resting fighters help an ant that is attacked close by', () => {
  const [s, worker, guard, enemy] = field([['worker', 44, 66], ['soldier', 55, 66], ['soldier', 42.5, 66, 1]]);
  run(s, 12, () => enemy.hp <= 0);
  assert.ok(worker.hp < worker.maxHp, 'it was hit');
  assert.ok(enemy.hp <= 0 && guard.hp > 0, 'the fighter came and won');
});

for (const map of [1, 2, 3])
  test('an army arrives together in straight rows on map ' + map, () => {
    const [s, ...army] = field(squad(20), map);
    command(s, { type: 'order', ids: army.map((u) => u.id), point: { x: 55, z: 48 } });
    const arrived = new Map();
    run(s, 40, (t) => {
      for (const u of army) if (!u.order && !arrived.has(u.id)) arrived.set(u.id, t);
      return arrived.size === army.length;
    });
    const times = [...arrived.values()];
    assert.equal(times.length, 20);
    assert.ok(Math.max(...times) - Math.min(...times) < 0.5, 'everyone arrives at the same time');
    assert.equal(new Set(army.map((u) => u.angle)).size, 1, 'everyone faces the same way');
    for (const a of army) for (const b of army) if (a !== b) assert.ok(far(a, b) > a.r + b.r);
  });

test('part of an army can leave without stopping the rest', () => {
  const [s, ...army] = field(squad(10));
  command(s, { type: 'order', ids: army.map((u) => u.id), point: { x: 55, z: 48 } });
  run(s, 2);
  const half = army.slice(0, 5);
  command(s, { type: 'order', ids: half.map((u) => u.id), point: { x: 24, z: 84 } });
  run(s, 25);
  for (const u of half) assert.ok(far(u, { x: 24, z: 84 }) < 5);
  for (const u of army.slice(5)) assert.ok(far(u, { x: 55, z: 48 }) < 5);
  assert.equal(s.marches.length, 0);
});

test('an attacking army stops to fight and then goes on', () => {
  const [s, ...all] = field([...squad(12), ['soldier', 45, 57, 1], ['soldier', 46, 58, 1]]);
  const [a, b] = all.splice(-2);
  command(s, { type: 'attackMove', ids: all.map((u) => u.id), point: { x: 60, z: 50 } });
  run(s, 40);
  assert.ok(a.hp <= 0 && b.hp <= 0);
  for (const u of all) assert.ok(far(u, { x: 60, z: 50 }) < 6);
});

test('a battle can be saved in the middle of a march', () => {
  const [s, ...army] = field(squad(8));
  command(s, { type: 'order', ids: army.map((u) => u.id), point: { x: 55, z: 48 } });
  run(s, 2);
  const copy = JSON.parse(JSON.stringify(s));
  run(copy, 20);
  assert.equal(copy.marches.length, 0);
});

test('the building helper finds a free place next to a blocked one', () => {
  const s = createBattle(1, 'Easy');
  const nest = s.entities.find((e) => e.kind === 'nest' && e.team === 0);
  assert.ok(whyNotBuild(s, 0, 'nursery', nest));
  const spot = nearestSpot(s, 'nursery', nest, 12);
  assert.equal(whyNotBuild(s, 0, 'nursery', spot), undefined);
});

for (const level of ['Easy', 'Normal'])
  test('the first attack on ' + level + ' comes after two and a half minutes', () => {
    const s = createBattle(1, level);
    let first;
    run(s, 160, (t) => {
      if (s.events.some((e) => e.message?.startsWith('Scouts report a rival war party'))) first ??= t;
      s.events.length = 0;
    });
    assert.ok(first > 148 && first < 156, 'it came at ' + first);
  });
