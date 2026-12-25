import test from 'node:test';
import assert from 'node:assert/strict';
import { ACT, CFG } from '../src/config.js';
import { getMap } from '../src/data/maps.js';
import { newBody, moveBody, placeBody } from '../src/sim/move.js';
import { act, freshField, spawn, spawnPoint } from '../src/sim/world.js';
import { hatError, makeHat } from '../src/sim/hats.js';
import { botMatch, range, run } from './helpers.mjs';

const still = { mx: 0, mz: 0, yaw: 0, pitch: 0 };
const env = (map, extra) => ({ map: getMap(map), cut: 0, mods: {}, now: 1e6, status: 1, zones: [], slot: 0, team: 0, walk: 4.4, ...extra });
/** Aim from archer a at a height on archer b and let go after ms of drawing. */
function shot(w, a, b, up, ms = 400, extra = {}) {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) - CFG.BOW_OUT;
  return act(w, a, 'shot', { n: 1, t: w.time, v: w.time, x: a.x, y: a.y, z: a.z, a: Math.atan2(dz, dx), p: Math.atan2(b.y + up - a.y - CFG.BOW_Y, d), d: ms, k: '', ...extra });
}

test('body, head and tower hits', () => {
  const w = range(), [a, b] = w.archers;
  run(w, 1);
  shot(w, a, b, 1);
  run(w, 0.8); // 0.3 s pause plus 0.4 s to draw again
  assert.equal(b.hp, 100 - 34);
  assert.equal(b.hats.length, 1);
  shot(w, a, b, 1.6);
  run(w, 0.5);
  assert.equal(b.alive, false, '34 + 72 is a defeat');
  assert.equal(w.loose.length, 1);
  assert.equal(hatError(w), 0);
  run(w, CFG.RESPAWN);
  assert.equal(b.alive, true);
  spawn(w, b, { x: 32, z: 16.5 }, { safe: 0 });
  for (let i = 0; i < 4; i++) b.hats.push(makeHat(w, i, 0));
  run(w, 0.1);
  shot(w, a, b, CFG.BODY_H + 2.5 * CFG.HAT.SIZE);
  run(w, 0.4);
  assert.equal(b.hp, 100, 'an arrow through the tower does no damage');
  assert.equal(b.hats.length, 2, 'everything above the hole falls');
  assert.equal(hatError(w), 0);
});
test('a tap is weak, a late release is not golden, a golden headshot pops two hats', () => {
  const w = range(), [a, b] = w.archers;
  run(w, 1);
  shot(w, a, b, 1, 0);
  run(w, 0.5);
  assert.equal(b.hp, 100 - Math.round(34 * CFG.TAP));
  b.hp = 1000;
  for (let i = 0; i < 3; i++) b.hats.push(makeHat(w, i, 0));
  run(w, 1);
  assert.equal(shot(w, a, b, 1.6, 900).golden, false);
  run(w, 0.6);
  assert.equal(b.hats.length, 3);
  run(w, 1);
  assert.equal(shot(w, a, b, 1.6, 500).golden, true);
  run(w, 0.6);
  assert.equal(b.hats.length, 1);
});
test('impossible shots are refused or corrected', () => {
  const w = range(), [a, b] = w.archers;
  run(w, 1);
  shot(w, a, b, 1);
  assert.equal(shot(w, a, b, 1), null, 'too fast');
  run(w, 0.5);
  const far = shot(w, a, b, 1, 9000, { x: 30, z: 16.5 });
  assert.ok(Math.abs(far.x - (a.x + CFG.BOW_OUT)) < 0.1, 'started from the known place');
  assert.ok(far.part <= 1);
  assert.equal(shot(w, a, b, NaN), null);
});
test('a roll dodges, rolling has a pause', () => {
  const w = range(), b = w.archers[1];
  run(w, 1);
  let roll = true, hits = 0;
  run(w, 0.05, (_, x) => ({ ...still, mz: x === b ? -1 : 0, roll: x === b && roll }));
  assert.equal(b.act, ACT.ROLL);
  const z = b.z;
  shot(w, w.archers[0], b, 1);
  run(w, 0.4, () => still, (x) => (hits += x.events.filter((e) => e[0] === 'hit').length));
  assert.equal(hits, 0);
  assert.ok(z - b.z > 2, 'moved ' + (z - b.z));
  const before = b.x;
  run(w, 0.2, (_, x) => ({ ...still, mx: x === b ? 1 : 0, roll: true }));
  assert.notEqual(b.act, ACT.ROLL);
  assert.ok(b.x > before);
});
test('movement: speed, walls, vault, drum pad to the top of the keep, walking off', () => {
  const b = placeBody(newBody(), 12, 0, 16.5), e = env('sunCourt');
  const go = (seconds, it) => {
    const seen = [];
    for (let i = 0; i < seconds * 60; i++) (e.now += 1000 / 60), seen.push(...moveBody(b, { ...still, ...it }, 1 / 60, e));
    return seen;
  };
  go(1, { mx: 1 });
  assert.ok(b.x > 17.8 && b.x < 18.7, 'ran to ' + b.x);
  placeBody(b, 22, 0, 12);
  assert.ok(go(1, { mz: 1 }).includes('vault'));
  assert.ok(b.z > 15, 'over the low wall: ' + b.z);
  placeBody(b, 12, 0, 10.2);
  go(1, { mx: 1 });
  assert.ok(b.x < 14 - CFG.BODY_R + 0.01, 'tall walls stop: ' + b.x);
  placeBody(b, 32, 0, 13);
  const seen = go(1.25, { mz: 1 });
  assert.ok(seen.includes('pad') && seen.includes('land'));
  assert.equal(b.y, 4);
  const down = go(1.5, { mx: 1 });
  assert.ok(down.includes('air') && b.y === 0, 'height ' + b.y);
});
test('Aqueduct: walking stops at the rim, rolling goes over, a fallen segment drops you', () => {
  const b = placeBody(newBody(), 5, 0, 3), e = env('aqueduct');
  const step = (n, it) => { for (let i = 0; i < n; i++) (e.now += 1000 / 60), moveBody(b, { ...still, ...it }, 1 / 60, e); };
  step(60, { mz: 1 });
  assert.ok(b.y === 0 && b.z <= 4.5 && b.teeter);
  step(1, { mz: 1, roll: true });
  step(90, {});
  assert.ok(b.y < -8, 'fell to ' + b.y);
  placeBody(b, 20, 0, 0);
  e.cut = 1;
  step(60, {});
  assert.ok(b.y < -5);
});
test('bank and rob', () => {
  const w = botMatch({ maxSeconds: 0.1 }), a = w.archers[0], b = w.archers[1];
  for (let i = 0; i < 3; i++) a.hats.push(makeHat(w, 1, 1));
  spawn(w, a, w.stands[0]);
  run(w, 1.5);
  assert.equal(w.stands[0].hats.length, 3);
  assert.equal(w.stands[0].open, true);
  for (let i = 0; i < 2; i++) w.stands[1].hats.push(makeHat(w, 2, 0));
  spawn(w, b, w.stands[0]);
  spawn(w, a, { x: 32, z: 10 });
  run(w, 4.2);
  assert.equal(w.stands[0].hats.length, 2, 'the gate closes as soon as the team is not in the lead any more');
  assert.equal(hatError(w), 0);
});
test('hats are never lost or doubled in whole matches', () => {
  let worst = 0;
  for (let seed = 1; seed <= 4; seed++) botMatch({ seed, size: 1 + (seed % 4), each: (w) => (worst = Math.max(worst, Math.abs(hatError(w)))) });
  assert.equal(worst, 0);
});

test('a tall tower drops one hat per roll, a new hero counts from the next life, modes may take over actions', () => {
  const w = range(), [a, b] = w.archers;
  run(w, 0.5);
  while (a.hats.length < CFG.HAT.ROLL_DROP) a.hats.push(makeHat(w, 1, 1));
  act(w, a, 'roll', { t: w.time, x: 1, z: 0 });
  assert.equal(a.hats.length, CFG.HAT.ROLL_DROP - 1);
  assert.equal(a.c.rolledOff, 1);
  run(w, CFG.ROLL_CD + 0.1);
  act(w, a, 'roll', { t: w.time, x: 1, z: 0 });
  assert.equal(a.hats.length, CFG.HAT.ROLL_DROP - 1, 'four hats are safe');
  assert.equal(hatError(w), 0);

  b.nextHero = 'bear';
  const before = b.hero;
  run(w, 0.2);
  assert.equal(b.hero, before);
  spawn(w, b, { x: 32, z: 16.5 });
  assert.equal(b.nextHero, null);

  const seen = [];
  w.mode = { onAction: (_, who, name) => (seen.push([who.slot, name]), name === 'tomato') };
  b.out = true;
  act(w, b, 'tomato', { a: 0, p: 0 });
  act(w, b, 'roll', { t: w.time, x: 1, z: 0 });
  assert.deepEqual(seen, [[1, 'tomato'], [1, 'roll']]);
  assert.ok(!w.events.some((e) => e[0] === 'roll' && e[1].i === 1), 'a heckler does not roll');
});

test('a fresh field on another map keeps hats and counters and loses nothing silently', () => {
  const w = range(), [a, b] = w.archers;
  run(w, 0.5);
  a.hats.push(makeHat(w, 2, 1), makeHat(w, 3, 1));
  a.c.defeats = 3;
  b.hp = 1;
  shot(w, a, b, 1);
  run(w, 0.3);
  assert.equal(b.alive, false);
  assert.ok(w.loose.length > 0);
  freshField(w, { map: 'aqueduct' });
  assert.equal(hatError(w), 0);
  assert.equal(w.map.id, 'aqueduct');
  assert.equal(a.hats.length, 3);
  assert.equal(a.c.defeats, 4, 'the three from before and this one');
  run(w, 5);
  assert.equal(a.alive, false, 'nobody comes back before the mode spawns him');
  for (const x of w.archers) spawn(w, x, spawnPoint(w, x));
  run(w, 1);
  assert.ok(a.alive && b.alive && a.y === 0 && hatError(w) === 0);
});
