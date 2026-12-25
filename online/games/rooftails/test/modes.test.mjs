import { test } from 'node:test';
import assert from 'node:assert/strict';
import { begin, advance, locomotion, reconcile, score, STEP } from '../src/match.js';
import { packet, decode, parseMove } from '../src/network.js';
import { defaults, objective, lanterns, parseRules } from '../src/rules.js';
import { clear } from '../src/district.js';
const options = { mode: 1, head: 5, chase: 120, flight: 10 };
const tick = (g, n = 1, cmd = new Map(), event) => {
  for (let i = 0; i < n; i++) advance(g, STEP, cmd, event);
};

test('locked during the head start, three consecutive lanterns are a team victory', () => {
  let g = begin(['a', 'b', 'c'], 'a', true, 1, options);
  const captures = [];
  const record = (key, c) => {
    if (key === 'light') captures.push(c.id);
  };
  Object.assign(g.cats[1], objective(g));
  tick(g, 299, new Map(), record);
  assert.equal(g.lit, 0);
  tick(g, 1, new Map(), record);
  assert.equal(g.lit, 1);
  assert.equal(g.time, 120);
  g = decode(packet(g, true));
  assert.deepEqual(g.rules, options);
  assert.equal(g.lit, 1);
  Object.assign(g.cats[2], objective(g));
  tick(g, 1, new Map(), record);
  assert.equal(g.lit, 2);
  Object.assign(g.cats[1], objective(g));
  tick(g, 1, new Map(), record);
  assert.deepEqual(captures, ['b', 'c', 'b']);
  assert.equal(g.winner, 'hide');
  assert.equal(g.phase, 'end');
  assert.equal(decode(packet(g)).lit, 3);
  assert.equal(objective(g), undefined);
});

test('intercepting a runner at the lantern takes priority over capture', () => {
  const g = begin(['a', 'b'], 'a', true, 1, options);
  g.phase = 'hunt';
  for (const c of g.cats) Object.assign(c, objective(g));
  tick(g);
  assert.equal(g.winner, 'seek');
  assert.equal(g.lit, 0);
});

test('all six routes are playable from spawn and bots know how to finish them', () => {
  for (const dest of lanterns) assert.ok(dest.y >= 0 && clear(dest.x, dest.y, dest.z));
  for (let i = 1; i <= 6; i++) {
    const g = begin(['a'], 'a', true, i, { ...defaults, mode: 1 });
    tick(g, 60 * 52);
    assert.equal(g.lit, 3, 'route ' + i);
    assert.equal(g.winner, 'hide');
    assert.ok(g.time > 0);
  }
});

test('a tag changes sides in Pack Hunt with a grace period that survives migration', () => {
  let g = begin(['a', 'b', 'c'], 'a', true, 1, { ...options, mode: 2 });
  g.phase = 'hunt';
  Object.assign(g.cats[0], { x: 1.12, z: 4 });
  const cues = [];
  tick(g, 1, new Map(), (type) => cues.push(type));
  assert.deepEqual(cues, ['turn']);
  assert.deepEqual(score(g), { seekers: 2, runners: 1 });
  g = decode(packet(g, true));
  assert.equal(g.cats[1].converted, true);
  assert.equal(g.cats[1].stun, 1.35);
  Object.assign(g.cats[2], { x: -1.1, z: 4 });
  tick(g, 66);
  assert.equal(g.phase, 'hunt');
  tick(g, 18);
  assert.equal(g.phase, 'end');
  assert.equal(g.winner, 'seek');
  assert.equal(g.cats[1].tags, 1);
  assert.equal(g.cats[0].tags, 1);
});
test('a two-person pack has another hider and room refreshes preserve bots', () => {
  const g = begin(['a', 'b'], 'a', true, 2, { ...defaults, mode: 2 });
  assert.deepEqual(score(g), { seekers: 1, runners: 2 });
  g.cats[2].seek = true;
  g.cats[2].converted = true;
  reconcile(g, ['a', 'b']);
  assert.equal(g.cats[2].converted, true);
  reconcile(g, ['a', 'b', 'c']);
  assert.deepEqual(
    g.cats.map((c) => c.id),
    ['a', 'b', 'c'],
  );
});
test('flight launches, levels off, rises, dives and forces landing when fuel runs out', () => {
  const g = begin(['a', 'b'], 'a', true, 1, options),
    b = g.cats[1];
  const send = (n, c) => tick(g, n, new Map([['b', c]]));
  send(1, { fly: true });
  send(81, {});
  assert.ok(b.flying && !b.grounded && b.y > 2 && b.fuel < 0.9);
  assert.ok(decode(packet(g, true)).cats[1].flying);
  const hover = b.y;
  send(30, {});
  assert.ok(Math.abs(hover - b.y) < 0.05);
  send(60, parseMove([1, 0, 0, 2]));
  assert.ok(b.y > hover + 1 && b.y <= 6.86);
  send(40, parseMove([1, 0, 0, 4]));
  assert.ok(b.y < 6);
  send(400, {});
  assert.ok(!b.flying && b.fuel < 0.32);
  send(1, { fly: true });
  assert.ok(!b.flying);
  send(210, {});
  assert.ok(b.grounded && b.fuel > 0.32);
  send(1, { fly: true });
  assert.ok(b.flying);
  send(1, { fly: true });
  assert.ok(!b.flying);
});
test('a running pounce reaches higher than jumping', () => {
  const g = begin(['a', 'b'], 'a', true, 1, options),
    b = g.cats[1];
  tick(g, 18, new Map([['b', parseMove([1, 0, -100, 1])]]));
  const other = structuredClone(b);
  locomotion(b, { dz: -1, sprint: true, jump: true }, STEP);
  locomotion(other, { dz: -1, jump: true }, STEP);
  assert.ok(b.vy > other.vy && b.vz < other.vz && b.stamina < other.stamina - 0.15);
  assert.ok(decode(packet(g, true)));
});
test('forged rule choices, movement and impossible progress are rejected', () => {
  const g = begin(['a', 'b'], 'a');
  assert.equal(parseMove([1, 5, 0, 3]), null);
  assert.equal(parseRules([0, 5, 120, '18']), undefined);
  for (const alter of [
    (a) => (a[8][0] = 42),
    (a) => (a[9][2] = -8),
    (a) => (a[10] = 1),
    (a) => (a[6][0][17] = 200),
    (a) => (a[6][1][8] |= 16),
  ]) {
    const a = packet(g, true);
    alter(a);
    assert.equal(decode(a), undefined);
  }
});
test('solo runners can complete all six lantern routes if left uncontested', () => {
  for (let round = 1; round <= 6; round++) {
    const g = begin(['host'], 'host', true, round, { ...defaults, mode: 1 });
    tick(g, 60 * (defaults.head + defaults.chase + 1));
    assert.equal(g.lit, 3, 'route ' + round);
    assert.equal(g.winner, 'hide');
  }
});
