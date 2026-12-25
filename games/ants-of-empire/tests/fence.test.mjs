// Checks the fence and its gate without a browser. Run from the repo folder:
//   node --test games/ants-of-empire/tests/fence.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createBattle, advance, command, info, findPath, isUnit } from '../assets/rules.js';
import {
  suggestedFence,
  nextLevel,
  mendPrice,
  drawnFence,
  brokenFence,
  fencePrice,
  sections,
  addFences,
  isFence,
} from '../assets/fence.js';

const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const run = (s, seconds, each) => {
  for (let t = 0; t < seconds - 1e-6; t += 0.05) {
    advance(s, 0.05);
    if (each?.(t)) return t;
    s.events.length = 0;
  }
  return seconds;
};
const theirs = (s, kind) => s.entities.filter((e) => e.team === 1 && e.kind === kind);
const mine = (s, kind) => s.entities.filter((e) => e.team === 0 && e.kind === kind);
const worlds = (s) => {
  const w = {
    blocks: [...s.obstacles, ...s.entities.filter((e) => !isUnit(e.kind) && !isFence(e.kind) && e.kind !== 'lodge')],
  };
  addFences(w, s);
  return w;
};
// A battle where the suggested fence already stands and the enemy does nothing.
function fenced(map, { fighters = false } = {}) {
  const s = createBattle(map, 'Normal');
  s.sides[1].ai.next = 1e9;
  if (!fighters) s.entities = s.entities.filter((e) => !isUnit(e.kind) || e.kind === 'worker');
  const plan = suggestedFence(s);
  assert.equal(command(s, { type: 'fence', ids: [], sections: plan }), undefined);
  for (const e of sections(s)) ((e.progress = 1), (e.hp = e.maxHp));
  for (const w of mine(s, 'worker')) command(s, { type: 'stop', ids: [w.id] });
  return s;
}
function enemies(s, n, at = { x: 60, z: 50 }) {
  const { hp, r } = info('soldier');
  return Array.from({ length: n }, (_, i) => {
    const u = {
      id: s.nextId++, team: 1, kind: 'soldier', x: at.x + (i % 3) * 1.6, z: at.z + Math.floor(i / 3) * 1.6,
      r, hp, maxHp: hp, angle: 0, action: 'idle', order: 'march', dest: { x: 26, z: 64 },
    };
    s.entities.push(u);
    return u;
  });
}

for (const map of [1, 2, 3]) {
  test('the suggested fence closes the colony on map ' + map, () => {
    const s = fenced(map),
      w = worlds(s),
      nest = mine(s, 'nest')[0],
      gates = mine(s, 'gate');
    assert.equal(gates.length, 1);
    const price = fencePrice(suggestedFence(createBattle(map, 'Normal'))).leaf;
    assert.ok(price > 150 && price < 235, 'it costs most of the leaves you start with, ' + price);
    for (const from of [{ x: 60, z: 50 }, { x: 40, z: 8 }, { x: 92, z: 92 }, { x: 14, z: 27 }]) {
      const inWay = findPath(from, nest, 0.52, w.solid[1], { x: nest.x, z: nest.z, r: 6 }).at(-1);
      assert.ok(far(inWay, nest) > 12, 'an enemy cannot walk in from ' + from.x + ',' + from.z);
      const out = findPath({ x: 27, z: 70 }, from, 0.82, w.solid[0]).at(-1);
      assert.ok(far(out, from) < 2, 'your ants can walk out to ' + from.x + ',' + from.z);
    }
  });

  test('enemies break the fence and then come in on map ' + map, () => {
    const s = fenced(map),
      nest = mine(s, 'nest')[0],
      group = enemies(s, 5),
      count = sections(s).length;
    nest.hp = nest.maxHp = 1e6;
    for (const u of group) u.hp = u.maxHp = 1e5;
    let hit, hole, arrived;
    run(s, 90, (t) => {
      if (sections(s).some((e) => e.hp < e.maxHp)) hit ??= t;
      if (sections(s).length < count) hole ??= t;
      if (group.some((u) => far(u, nest) < 7)) arrived ??= t;
      return arrived;
    });
    assert.ok(hit !== undefined && hole !== undefined, 'they attacked the fence');
    assert.ok(hole - hit > 2 && hole - hit < 12, 'it held for a while: ' + (hole - hit).toFixed(1) + ' s');
    assert.ok(arrived > hole, 'they came in only after breaking it');
    assert.ok(count - sections(s).length <= 2, 'they do not waste time on the rest');
  });
}

test('workers build the fence and go back to work', () => {
  const s = createBattle(1, 'Normal'),
    leaf = s.sides[0].leaf,
    plan = suggestedFence(s),
    worker = mine(s, 'worker')[0];
  assert.equal(command(s, { type: 'fence', ids: [worker.id], sections: plan }), undefined);
  assert.equal(s.sides[0].leaf, leaf - fencePrice(plan).leaf);
  assert.equal(mine(s, 'worker').filter((w) => w.order === 'build').length, 4);
  const time = run(s, 90, () => sections(s).every((e) => e.progress === 1));
  assert.ok(time < 60, 'it is ready after ' + time.toFixed(0) + ' s');
  run(s, 1);
  assert.ok(mine(s, 'worker').every((w) => w.order === 'gather'));
  assert.equal(suggestedFence(s).length < 3, true);
});

test('a fence without enough leaves is refused and costs nothing', () => {
  const s = createBattle(1, 'Normal');
  s.sides[0].leaf = 20;
  assert.equal(command(s, { type: 'fence', ids: [], sections: suggestedFence(s) }), 'Not enough leaves');
  assert.equal(s.sides[0].leaf, 20);
  assert.equal(sections(s).length, 0);
});

test('your army marches through the gate together', () => {
  const s = fenced(1, { fighters: true }),
    army = s.entities.filter((e) => e.team === 0 && isUnit(e.kind) && e.kind !== 'worker');
  command(s, { type: 'order', ids: army.map((u) => u.id), point: { x: 58, z: 60 } });
  run(s, 40);
  for (const u of army) assert.ok(far(u, { x: 58, z: 60 }) < 5);
  assert.ok(sections(s).every((e) => e.hp === e.maxHp));
});

test('a short fence is walked around, a long one is attacked', () => {
  for (const [size, broken] of [[3, false], [24, true]]) {
    const s = createBattle(1, 'Normal');
    s.sides[1].ai.next = 1e9;
    s.entities = s.entities.filter((e) => ['nest', 'relic'].includes(e.kind));
    s.obstacles = [];
    s.sides[0].leaf = 900;
    const plan = drawnFence(s, { x: 40, z: 50 - size }, { x: 40, z: 50 + size });
    command(s, { type: 'fence', ids: [], sections: plan });
    for (const e of sections(s)) ((e.progress = 1), (e.hp = e.maxHp));
    const [u] = enemies(s, 1, { x: 52, z: 50 });
    u.dest = { x: 28, z: 50 };
    u.hp = u.maxHp = 1e5;
    run(s, 60, () => far(u, { x: 28, z: 50 }) < 1.5);
    assert.ok(u.x < 32, 'it got to the other side');
    assert.equal(sections(s).length < plan.length, broken);
  }
});

test('enemies at the fence turn on your ants outside it', () => {
  const s = fenced(1),
    [foe] = enemies(s, 1);
  run(s, 40, () => foe.breach !== undefined && foe.action === 'attack');
  assert.ok(foe.breach !== undefined, 'it reached the fence');
  const { hp, r } = info('soldier');
  const friend = {
    id: s.nextId++, team: 0, kind: 'soldier', x: foe.x + 3, z: foe.z, r, hp, maxHp: hp, angle: 0, action: 'idle',
  };
  s.entities.push(friend);
  run(s, 6, () => friend.hp < friend.maxHp);
  assert.ok(friend.hp < friend.maxHp);
});

test('one order rebuilds and repairs the fence', () => {
  const s = fenced(1);
  const [a, b] = mine(s, 'fence');
  s.entities.splice(s.entities.indexOf(a), 1);
  b.hp = 100;
  s.sides[0].leaf = 300;
  assert.equal(brokenFence(s).length, 1);
  const { leaf } = mendPrice(s);
  assert.ok(leaf > 9 && leaf < 18, 'one section and a half: ' + leaf);
  assert.equal(command(s, { type: 'mend' }), undefined);
  run(s, 40, () => sections(s).every((e) => e.progress === 1 && e.hp === e.maxHp));
  assert.ok(sections(s).every((e) => e.progress === 1 && e.hp === e.maxHp));
  assert.equal(brokenFence(s).length, 0);
  assert.equal(command(s, { type: 'mend' }), 'The fence is in good shape');
});

test('any section can become a gate, and be removed', () => {
  const s = fenced(1),
    e = mine(s, 'fence')[4];
  assert.equal(command(s, { type: 'gate', id: e.id }), undefined);
  assert.equal(e.kind, 'gate');
  assert.equal(command(s, { type: 'gate', id: e.id }), undefined);
  assert.equal(e.kind, 'fence');
  command(s, { type: 'removeFence', id: e.id });
  assert.ok(!s.entities.includes(e));
  assert.equal(brokenFence(s).length, 0, 'it is not offered again');
});

test('a fence that is still being built stops nobody and can be cancelled', () => {
  const s = createBattle(1, 'Normal'),
    leaf = s.sides[0].leaf;
  command(s, { type: 'fence', ids: [], sections: suggestedFence(s) });
  const w = worlds(s);
  assert.equal(w.walls[1].length, 0);
  command(s, { type: 'cancelBuild', id: sections(s)[0].id });
  assert.equal(sections(s).length, 0);
  assert.equal(Math.round(s.sides[0].leaf), leaf);
  run(s, 1);
  assert.ok(mine(s, 'worker').every((u) => u.order === 'gather'));
});

test('a battle with a fence can be saved', () => {
  const s = JSON.parse(JSON.stringify(fenced(2)));
  enemies(s, 3);
  run(s, 12);
  const copy = JSON.parse(JSON.stringify(s));
  run(copy, 5);
  assert.ok(sections(copy).length > 0);
});

/* ---- Levels ---- */

test('the whole fence grows to level 3 with the ages', () => {
  const s = fenced(1),
    me = s.sides[0],
    any = sections(s)[3];
  Object.assign(me, { leaf: 2000, amber: 2000 });
  assert.equal(command(s, { type: 'improve', id: any.id }), 'Requires Age II');
  for (const age of [2, 3]) {
    me.age = age;
    const before = { ...me },
      { cost, level } = nextLevel(s),
      hp = any.maxHp;
    assert.equal(level, age);
    assert.ok(cost.leaf > 100 && cost.amber > 60);
    assert.equal(command(s, { type: 'improve', id: any.id }), undefined);
    assert.equal(command(s, { type: 'improve', id: any.id }), 'Upgrade already in progress');
    assert.equal(Math.round(before.leaf - me.leaf), cost.leaf);
    assert.equal(Math.round(before.amber - me.amber), cost.amber);
    let said = 0;
    run(s, 30, () => void (said += s.events.filter((e) => /^Fence reached level/.test(e.message)).length));
    assert.equal(said, 1, 'the message comes once');
    assert.ok(sections(s).every((e) => e.level === age && e.hp === e.maxHp && !e.improvement));
    assert.ok(any.maxHp > hp * 1.6);
  }
  assert.equal(command(s, { type: 'improve', id: any.id }), 'Maximum level reached');
});

test('an upgrade can be cancelled and is paid back', () => {
  const s = fenced(1);
  Object.assign(s.sides[0], { leaf: 500, amber: 500, age: 2 });
  command(s, { type: 'improve', id: sections(s)[0].id });
  assert.equal(command(s, { type: 'cancelImprove', id: sections(s)[5].id }), undefined);
  assert.equal(Math.round(s.sides[0].leaf), 500);
  assert.equal(Math.round(s.sides[0].amber), 500);
  assert.ok(sections(s).every((e) => !e.improvement && e.level === 1));
});

test('a broken section comes back at its level, for its full price', () => {
  const s = fenced(1);
  Object.assign(s.sides[0], { leaf: 900, amber: 900, age: 2 });
  command(s, { type: 'improve', id: sections(s)[0].id });
  run(s, 20);
  const e = mine(s, 'fence')[4];
  s.entities.splice(s.entities.indexOf(e), 1);
  assert.deepEqual(fencePrice(brokenFence(s)), { leaf: 16, amber: 4 });
  command(s, { type: 'mend' });
  run(s, 60, () => sections(s).every((x) => x.progress === 1));
  assert.ok(sections(s).every((x) => x.level === 2 && x.maxHp > 400));
});

test('a stronger fence holds longer', () => {
  const time = [1, 2, 3].map((level) => {
    const s = fenced(1),
      group = enemies(s, 6);
    for (const e of sections(s)) ((e.level = level), (e.hp = e.maxHp = e.maxHp * [1, 2, 3.7][level - 1]));
    for (const u of group) u.hp = u.maxHp = 1e5;
    const count = sections(s).length;
    let hit;
    return run(s, 90, (t) => (sections(s).some((e) => e.hp < e.maxHp) && (hit ??= t), sections(s).length < count)) - hit;
  });
  assert.ok(time[0] < time[1] && time[1] < time[2], time.map((t) => t.toFixed(1)).join(' < '));
  assert.ok(time[2] < 40, 'even the strongest one falls');
});

test('resting fighters stay behind the fence and spitters shoot over it', () => {
  const s = fenced(1),
    gate = mine(s, 'gate')[0],
    nest = mine(s, 'nest')[0],
    at = (k) => ({ x: gate.x + (nest.x - gate.x) * k, z: gate.z + (nest.z - gate.z) * k }),
    add = (kind, p) => {
      const { hp, r } = info(kind);
      const u = { id: s.nextId++, team: 0, kind, ...p, r, hp, maxHp: hp, angle: 0, action: 'idle' };
      s.entities.push(u);
      return u;
    };
  s.entities = s.entities.filter((e) => !isUnit(e.kind));
  const guards = [add('soldier', at(0.55)), add('soldier', at(0.6))],
    spitter = add('spitter', at(0.5));
  for (const e of sections(s)) e.hp = e.maxHp = 1e5;
  const group = enemies(s, 3),
    walls = () => sections(s);
  for (const u of group) u.hp = u.maxHp = 1e4;
  let shots = 0;
  run(s, 40, () => {
    shots += s.events.filter((e) => e.type === 'shot' && e.kind === 'spitter').length;
    s.events.length = 0;
    for (const u of guards) assert.ok(far(u, nest) < far(gate, nest), 'a soldier ran out');
  });
  assert.ok(shots > 5, 'the spitter shot ' + shots + ' times');
  assert.ok(far(spitter, nest) < 30);
  // When the enemy breaks in, they fight.
  for (const e of walls()) if (e.hp < 1e5) e.hp = 1;
  const before = group.reduce((n, u) => n + u.hp, 0);
  run(s, 25, () => guards.some((u) => u.action === 'attack'));
  assert.ok(guards.some((u) => u.action === 'attack'), 'nobody defends the hole');
  assert.ok(before > 0);
});

/* ---- The rival's fence ---- */

for (const map of [1, 2, 3])
  test('the rival builds its own fence and still attacks on map ' + map, () => {
    const s = createBattle(map, 'Normal'),
      nest = mine(s, 'nest')[0];
    let built, attacked;
    run(s, 330, (t) => {
      nest.hp = nest.maxHp;
      const f = sections(s, 1);
      if (f.length > 10 && f.every((e) => e.progress === 1)) built ??= t;
      if (s.sides[1].ai.waves >= 2 && s.entities.some((e) => e.team === 1 && isUnit(e.kind) && far(e, nest) < 26)) attacked ??= t;
      return built && attacked;
    });
    assert.ok(built > 125 && built < 230, 'ready at ' + built);
    assert.ok(attacked < 330, 'the second attack got out through the gate, at ' + attacked);
    assert.equal(theirs(s, 'gate').length, 1);
    const w = worlds(s),
      rival = theirs(s, 'nest')[0],
      inWay = findPath({ x: 40, z: 50 }, rival, 0.52, w.solid[0], { x: rival.x, z: rival.z, r: 6 }).at(-1);
    assert.ok(far(inWay, rival) > 12, 'you cannot walk in');
  });

test('your army breaks the rival fence, whatever the order', () => {
  for (const type of ['attackMove', 'order']) {
    const s = createBattle(1, 'Normal');
    s.sides[1].ai.next = 1e9;
    s.entities = s.entities.filter((e) => !isUnit(e.kind) || e.team === 0);
    for (const p of suggestedFence(s, 1)) {
      const hp = info(p.gate ? 'gate' : 'fence').hp;
      s.entities.push({ id: s.nextId++, team: 1, kind: p.gate ? 'gate' : 'fence', ...p, r: 1.1, hp, maxHp: hp, progress: 1, action: 'idle' });
    }
    const army = s.entities.filter((e) => e.team === 0 && isUnit(e.kind) && e.kind !== 'worker'),
      count = sections(s, 1).length,
      goal = { x: 66, z: 46 };
    for (const u of army) u.hp = u.maxHp = 1e5;
    command(s, { type, ids: army.map((u) => u.id), point: goal });
    run(s, 80, () => army.every((u) => far(u, goal) < 8));
    assert.ok(sections(s, 1).length < count, type + ' broke a section');
    assert.ok(army.every((u) => far(u, goal) < 12), type + ' got in');
  }
});

test('the rival comes out when you attack its fence', () => {
  const s = createBattle(1, 'Normal');
  run(s, 210, () => sections(s, 1).length > 10 && sections(s, 1).every((e) => e.progress === 1));
  const target = theirs(s, 'fence')[8],
    { hp, r } = info('soldier'),
    [u] = [{ id: s.nextId++, team: 0, kind: 'soldier', x: target.x - 1.6, z: target.z + 1.6, r, hp: 1e5, maxHp: 1e5, angle: 0, action: 'idle' }];
  s.entities.push(u);
  command(s, { type: 'order', ids: [u.id], target: target.id, point: target });
  assert.ok(hp);
  run(s, 25, () => u.hp < 1e5);
  assert.ok(u.hp < 1e5, 'someone fights back');
});
