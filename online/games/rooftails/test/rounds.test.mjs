import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  begin,
  advance,
  practice,
  reconcile,
  score,
  STEP,
  HIDE,
  HUNT,
  SEARCH_TIME,
  locomotion,
} from '../src/match.js';
import { spots, dist, approach, exitPoint } from '../src/district.js';
const round = () => begin(['host', 'friend'], 'host');
const run = (g, n, commands = {}, cue) => {
  const cmd = new Map(Object.entries(commands));
  for (let i = 0; i < Math.round(n / STEP); i++) advance(g, STEP, cmd, cue);
};
test('head start freezes seekers while sprint drains stamina, without any tracker', () => {
  const g = round(),
    [s, h] = g.cats;
  run(g, 1, { host: { dz: -1, fly: true, jump: true, power: true }, friend: { dz: -1, sprint: true } });
  assert.ok(s.z === 10 && !s.flying && s.search === 0);
  assert.ok(h.z < 0 && h.stamina < 1);
  assert.equal('tracks' in g, false);
  assert.equal('scan' in s, false);
  run(g, HIDE);
  assert.equal(g.phase, 'hunt');
  const c = practice(['host']).cats[0];
  for (let i = 0; i < 225; i++) locomotion(c, { dx: 1, sprint: true }, STEP);
  assert.ok(c.exhausted);
  for (let i = 0; i < 150; i++) locomotion(c, {}, STEP);
  assert.ok(!c.exhausted && c.stamina > 0.25);
});
test('real cover stays occupied until an explicit exit or a completed inspection of that exact item', () => {
  const g = begin(['host', 'friend', 'another'], 'host'),
    [s, h, k] = g.cats;
  for (const c of [h, k]) Object.assign(c, exitPoint(0));
  const cues = [];
  run(g, STEP, { friend: { power: true }, another: { power: true } }, (v, c) => cues.push([v, c.id]));
  assert.deepEqual(cues, [
    ['hide', 'friend'],
    ['full', 'another'],
  ]);
  assert.equal(h.hidden, 0);
  assert.equal(h.x, spots[0].x);
  assert.equal(k.hidden, -1);
  assert.equal(approach(k), 0);
  Object.assign(k, { x: 0, z: 0 });
  run(g, HIDE + 15, { friend: { jump: true, fly: true, dx: -1 } });
  assert.equal(h.hidden, 0);
  Object.assign(s, exitPoint(1));
  run(g, STEP, { host: { power: true } });
  assert.equal(s.checking, 1);
  run(g, SEARCH_TIME - 0.1, { host: { dx: 1, fly: true } });
  assert.ok(s.search > 0 && !s.flying);
  run(g, 0.15, {}, (v) => cues.push([v]));
  assert.equal(cues.at(-1)[0], 'empty');
  assert.ok(!s.flying && s.cool > 0 && h.hidden === 0);
  Object.assign(s, exitPoint(0));
  run(g, STEP, { host: { power: true } });
  assert.equal(s.checking, -1);
  run(g, 1.4);
  assert.ok(!h.out && h.hidden === 0);
  run(g, STEP, { host: { power: true } });
  run(g, SEARCH_TIME - 0.1);
  assert.ok(!h.out && s.search > 0);
  run(g, 0.15);
  assert.ok(h.out && h.hidden === -1);
  assert.equal(score(g).runners, 1);
  assert.equal(s.tags, 1);
});
test('no expiry, drive-by tag or accidental ejection from cover', () => {
  const g = round(),
    [s, h] = g.cats;
  Object.assign(h, exitPoint(0));
  run(g, STEP, { friend: { power: true } });
  Object.assign(s, exitPoint(0));
  run(g, HIDE + HUNT + 1, { friend: { dx: 1, jump: true, fly: true } });
  assert.equal(h.hidden, 0);
  assert.equal(g.winner, 'hide');
  const next = round(),
    p = next.cats[1];
  Object.assign(p, exitPoint(0));
  run(next, STEP, { friend: { power: true } });
  run(next, STEP, { friend: { power: true } });
  assert.equal(p.hidden, -1);
  assert.ok(p.cool > 0);
  run(next, STEP, { friend: { power: true } });
  assert.equal(p.hidden, -1);
});
test('bot patrol decisions stay independent of concealed positions', () => {
  const worlds = [0, 1].map((i) => {
    const g = begin(['one'], 'one', false);
    Object.assign(g.cats[0], exitPoint(i));
    run(g, STEP, { one: { power: true } });
    run(g, HIDE + 2);
    assert.equal(g.cats[0].hidden, i);
    return g.cats[1];
  });
  const [a, b] = worlds.map((s) => [s.x, s.z, s.mind.target?.index]);
  assert.deepEqual(a, b);
});
test('a tag requires proximity, visibility and the same elevation', () => {
  const g = round(),
    [s, h] = g.cats;
  run(g, HIDE);
  Object.assign(s, { x: 2.208, z: 5.4 });
  Object.assign(h, { x: 3.49, z: 5.4 });
  run(g, STEP);
  assert.ok(!h.out);
  Object.assign(h, { x: 1.75, y: 1.14, grounded: false });
  run(g, STEP);
  assert.ok(!h.out);
  h.y = 0;
  run(g, STEP);
  assert.equal(g.winner, 'seek');
  assert.equal(g.phase, 'end');
  assert.equal(s.tags, 1);
});
test('solo opponents patrol and hide, or chase and catch an idle player', () => {
  const seek = begin(['p'], 'p', true);
  const events = [];
  run(seek, HIDE + HUNT + 1, {}, (e) => events.push(e));
  assert.ok(events.includes('hide') && events.includes('leave'));
  assert.equal(seek.winner, 'hide');
  const hide = begin(['p'], 'p', false);
  run(hide, 14);
  assert.equal(hide.winner, 'seek');
});
test('players replace practice bots, late arrivals balance sides, departures keep the game alive', () => {
  const g = begin(['p'], 'p');
  reconcile(g, ['p', 'q']);
  assert.deepEqual(
    g.cats.map((c) => c.id),
    ['p', 'q'],
  );
  const ids = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w'];
  reconcile(g, ids);
  assert.equal(score(g).runners, 5);
  assert.equal(score(g).seekers, 3);
  reconcile(g, ['q']);
  assert.equal(score(g).seekers, 1);
  assert.equal(score(g).runners, 1);
  assert.ok(g.cats.some((c) => c.id === 'bot-echo'));
  const b = begin(['p'], 'p');
  run(b, HIDE + HUNT + 1);
  reconcile(b, ids);
  assert.equal(b.cats.length, 8);
  const swapped = begin(ids, 'p', false, 2);
  assert.equal(swapped.cats[0].seek, false);
  assert.ok(dist(swapped.cats[0], swapped.cats[1]) > 3);
});
test('a hider who sees a search starting can exit and escape before it finishes', () => {
  const g = round(),
    [s, h] = g.cats;
  Object.assign(h, exitPoint(0));
  run(g, STEP, { friend: { power: true } });
  Object.assign(s, exitPoint(0));
  run(g, HIDE);
  run(g, STEP, { host: { power: true } });
  assert.equal(s.checking, 0);
  run(g, STEP, { friend: { power: true } });
  run(g, STEP, { friend: { fly: true } });
  run(g, SEARCH_TIME, { friend: { dx: 1 } });
  assert.ok(s.cool > 0 && h.flying && !h.out && g.phase === 'hunt');
});
test('solo patrols search different containers across rematches and can catch a motionless hider', () => {
  const results = [];
  for (const round of [1, 2]) {
    const g = begin(['human'], 'human', false, round);
    Object.assign(g.cats[0], exitPoint(0));
    run(g, STEP, { human: { power: true } });
    const checks = [];
    run(g, HIDE + HUNT + 1, {}, (event, c) => {
      if (event === 'search') checks.push(c.checking);
    });
    assert.equal(new Set(checks).size, checks.length);
    results.push([g.winner, checks.includes(0)]);
  }
  assert.deepEqual(results, [
    ['hide', false],
    ['seek', true],
  ]);
});
