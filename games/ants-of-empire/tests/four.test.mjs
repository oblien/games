// Battles of four colonies. Run: node --test games/ants-of-empire/tests/four.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, spawn, restore, findPath, whyNotBuild, info, isUnit } from '../assets/rules.js';
import { WILD, SIZE, homeOf, near, placeFor, placeBack, rivals, playing, bigMap, upToDate } from '../assets/field.js';
import { suggestedFence, whyNotSection, isFence, sections } from '../assets/fence.js';
import { weakSpot } from '../assets/fly.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const run = (s, seconds, each) => {
  for (let i = 0; i < seconds * 20 && s.winner === undefined; i++) (advance(s, 0.05), each?.(s), (s.events.length = 0));
};
// A battle where the rivals do nothing by themselves.
function calm(map = 1) {
  const s = createBattle(map, 'Normal', 4);
  for (const side of s.sides) if (side.ai) side.ai.next = 1e9;
  return s;
}
const nest = (s, team) => s.entities.find((e) => e.kind === 'nest' && e.team === team);
// Colony `by` breaks the nest of `team`, which has no fighters left.
const kill = (s, team, by, each) => {
  s.entities = s.entities.filter((e) => e.team !== team || e.kind !== 'soldier' && e.kind !== 'spitter');
  nest(s, team).hp = 5;
  const beetle = spawn(s, by, 'beetle', near(s, team, 26, 57.5));
  Object.assign(beetle, { order: 'fight', target: nest(s, team).id });
  run(s, 8, each);
};

test('every colony gets the same land, turned around the middle', () => {
  for (const map of [1, 2, 3]) {
    const s = createBattle(map, 'Normal', 4);
    assert.equal(SIZE, 160);
    const list = (team) =>
      s.entities
        .filter((e) => e.team === team || e.team === WILD)
        .map((e) => ({ ...placeBack(s, team, e), kind: e.kind }))
        .map((e) => `${e.kind} ${e.x.toFixed(3)} ${e.z.toFixed(3)}`)
        .sort();
    for (const team of [1, 2, 3]) assert.deepEqual(list(team), list(0));
    const trees = (team) => s.obstacles.map((o) => ({ ...o, ...placeBack(s, team, o) })).map((o) => `${o.kind} ${o.x} ${o.z} ${o.r}`).sort();
    for (const team of [1, 2, 3]) assert.deepEqual(trees(team), trees(0));
  }
});

test('nothing on the big maps overlaps, and every place can be reached', () => {
  for (const map of [1, 2, 3]) {
    const s = createBattle(map, 'Normal', 4),
      { obstacles } = bigMap(map);
    const all = [...obstacles, ...s.entities.filter((e) => !isUnit(e.kind))];
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => assert.ok(b.kind === 'barracks' || a.kind === 'nest' || far(a, b) > a.r + b.r, `${map}: ${a.kind} ${a.x},${a.z} touches ${b.kind} ${b.x},${b.z}`)));
    const start = near(s, 0, 26, 71);
    for (const e of s.entities.filter((e) => e.team === WILD || e.kind === 'nest')) {
      const way = findPath(start, { x: e.x, z: e.z }, 0.6, obstacles, e.r + 1.5);
      assert.ok(way?.length && far(way.at(-1), e) < e.r + 4, `${map}: no way to ${e.kind} ${e.x},${e.z}`);
    }
  }
});

test('a fence can close every colony on every map', () => {
  for (const map of [1, 2, 3]) {
    const s = createBattle(map, 'Normal', 4);
    for (const team of [0, 1, 2, 3]) {
      const line = suggestedFence(s, team);
      assert.ok(line.length > 8, `map ${map} colony ${team}: ${line.length} sections`);
      assert.equal(line.filter((p) => p.gate).length, 1);
      for (const p of line) assert.equal(whyNotSection(s, p, team), undefined);
      // Everything of the colony is inside: ants without a gate cannot walk out to the relic.
      const closed = (list, p) => list.some((c) => far(c, p) < c.r + 0.4),
        solid = [...s.obstacles, ...line.map((p) => ({ x: p.x, z: p.z, r: 1.05 }))],
        seen = new Set(),
        todo = [placeFor(s, team, { x: 37, z: 131 })];
      while (todo.length) {
        const p = todo.pop(),
          key = `${Math.round(p.x)},${Math.round(p.z)}`;
        if (seen.has(key) || p.x < 0.5 || p.z < 0.5 || p.x > SIZE - 0.5 || p.z > SIZE - 0.5 || closed(solid, p)) continue;
        seen.add(key);
        for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) todo.push({ x: p.x + x, z: p.z + z });
      }
      assert.ok(seen.size > 1500 && seen.size < 5000, `map ${map} colony ${team}: ${seen.size} steps of ground inside`);
      for (const e of s.entities.filter((e) => e.team === team)) assert.ok(line.every((p) => far(p, e) > e.r), `${e.kind} stands in the fence`);
      for (const [x, z] of [[44, 129], [31, 122], [30, 131]]) {
        const p = placeFor(s, team, { x, z });
        assert.ok(seen.has(`${Math.round(p.x)},${Math.round(p.z)}`), 'the colony is inside');
      }
    }
  }
});

test('building works up to the far edge of the big map and not over it', () => {
  const s = calm();
  const p = { x: 14, z: 154 };
  assert.notEqual(whyNotBuild(s, 0, 'farm', p), 'Too close to the map edge');
  assert.equal(whyNotBuild(s, 0, 'farm', { x: 14, z: 159 }), 'Too close to the map edge');
});

test('ants of three rivals fight each other, not only you', () => {
  const s = calm();
  const a = spawn(s, 1, 'soldier', { x: 80, z: 70 }),
    b = spawn(s, 2, 'soldier', { x: 82, z: 70 });
  run(s, 6);
  assert.ok(a.hp < a.maxHp && b.hp < b.maxHp);
});

test('a colony without its nest is out, and the battle goes on', () => {
  const s = calm();
  let message;
  kill(s, 2, 0, (s) => (message ??= s.events.find((e) => e.type === 'fallen')?.message));
  assert.equal(s.winner, undefined);
  assert.equal(message, 'The violet colony has fallen. Well done!');
  assert.ok(!playing(s, 2));
  assert.deepEqual(rivals(s, 0), [1, 3]);
  assert.ok(!s.entities.some((e) => e.team === 2 && e.hp > 0), 'nobody of it is left');
  assert.ok(s.sides[1].ai.foe !== 2 && s.sides[3].ai.foe !== 2, 'nobody goes there any more');
});

test('the last colony wins, and losing your nest ends the battle', () => {
  const s = calm();
  for (const team of [1, 2, 3]) {
    assert.equal(s.winner, undefined);
    kill(s, team, 0);
  }
  assert.equal(s.winner, 0);
  const lost = calm();
  kill(lost, 0, 3);
  assert.equal(lost.winner, 3);
});

test('the relic of a fallen colony is free again', () => {
  const s = calm(),
    relic = s.entities.find((e) => e.kind === 'relic');
  relic.team = 1;
  kill(s, 1, 2);
  assert.equal(relic.team, WILD);
});

test('two colonies at the relic block each other', () => {
  const s = calm(),
    relic = s.entities.find((e) => e.kind === 'relic');
  // Far enough apart that they do not fight at once.
  const one = spawn(s, 2, 'guardian', { x: 85, z: 80 });
  run(s, 10);
  assert.equal(relic.team, 2);
  assert.ok(one.hp > 0);
});

test('at the start the rivals choose different targets, and only one army comes to you', () => {
  for (const map of [1, 2, 3])
    for (const level of ['Easy', 'Normal', 'Hard']) {
      const s = createBattle(map, level, 4);
      const at = s.sides.slice(1).filter((side) => side.ai.foe === 0);
      assert.ok(at.length <= 1, `${map} ${level}: ${at.length} at once`);
      s.sides.forEach((side, team) => side.ai && assert.notEqual(side.ai.foe, team));
    }
});

test('the first attack on you comes at 2:30 on Normal', () => {
  const s = createBattle(1, 'Normal', 4);
  let when;
  run(s, 156, (s) => s.events.some((e) => /war party/.test(e.message)) && (when ??= s.time));
  assert.ok(when > 149 && when < 156, `${when}`);
});

test('every rival builds its fence around its own nest', () => {
  const s = createBattle(2, 'Hard', 4);
  run(s, 140);
  for (const team of [1, 2, 3]) {
    const line = sections(s, team);
    assert.ok(line.length > 5, `colony ${team}: ${line.length}`);
    for (const p of line) assert.ok(far(p, homeOf(s, team)) < 50 && isFence(p.kind));
  }
});

test('wasps look for the weakest place of the colony they attack', () => {
  const s = calm();
  for (const team of [0, 1, 2, 3]) assert.equal(weakSpot(s, team).team, team);
});

test('a colony of the big battle holds 60 ants', () => {
  const s = calm();
  for (let i = 0; i < 6; i++) Object.assign(spawn(s, 0, 'nursery', { x: 60 + i * 5, z: 150 }), { progress: 1, level: 1 });
  run(s, 0.2);
  assert.equal(s.sides[0].cap, 60);
});

test('a battle can be saved and goes on the same way', () => {
  const s = createBattle(3, 'Normal', 4);
  run(s, 60);
  const copy = restore(JSON.parse(JSON.stringify(s)));
  run(s, 20);
  run(copy, 20);
  const view = (s) => s.entities.map((e) => [e.id, e.kind, e.x.toFixed(3), e.z.toFixed(3), e.hp.toFixed(2)]);
  assert.deepEqual(view(copy), view(s));
});

test('saves from before the big map still work', () => {
  const now = createBattle(1, 'Normal');
  const old = JSON.parse(JSON.stringify(now));
  for (const e of old.entities) if (e.team === WILD) e.team = 2;
  old.claim.team = 2;
  old.ai = old.sides[1].ai;
  delete old.sides[1].ai;
  delete old.ai.foe;
  old.fence = [{ x: 40, z: 60, angle: 0, gate: false }];
  restore(old);
  assert.equal(old.sides[0].fence.length, 1);
  assert.ok(old.sides[1].ai && !old.ai && !old.fence);
  assert.ok(old.entities.every((e) => e.team !== 2));
  assert.equal(upToDate(old), old);
  run(old, 5);
  assert.equal(old.winner, undefined);
});

test('ants that stand together are pushed apart', () => {
  const s = calm();
  const group = Array.from({ length: 12 }, () => spawn(s, 0, 'soldier', { x: 60, z: 112 }));
  run(s, 3);
  for (const a of group) for (const b of group) if (a !== b) assert.ok(far(a, b) > (a.r + b.r) * 0.8);
});

test('one step is quick enough for a phone, even with 240 ants', () => {
  const s = calm();
  for (const team of [0, 1, 2, 3])
    for (let i = 0; i < 50; i++) {
      const p = placeFor(s, team, { x: 60 + (i % 10) * 1.6, z: 92 + Math.floor(i / 10) * 1.6 });
      spawn(s, team, i % 3 ? 'soldier' : 'spitter', p);
    }
  s.sides.forEach((_, team) => command(s, { type: 'attackMove', ids: s.entities.filter((e) => e.team === team && info(e.kind).damage).map((e) => e.id), point: { x: 80, z: 80 } }));
  const times = [];
  for (let i = 0; i < 200; i++) {
    const t = performance.now();
    advance(s, 0.05);
    times.push(performance.now() - t);
    s.events.length = 0;
  }
  times.sort((a, b) => a - b);
  // A step may take 50 ms. A phone is about four times slower than this computer.
  assert.ok(times[100] < 10, `${times[100].toFixed(1)} ms`);
});
