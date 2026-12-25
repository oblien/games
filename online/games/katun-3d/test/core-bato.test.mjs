// The ram: temper, line, charge, and everything that can stand in his way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist } from './helpers.mjs';
import { anger } from '../src/sim/bato.js';
import { spawnBear, spawnWolves } from '../src/sim/beasts.js';

const what = (s) => s.of('bato').map((e) => e.what);

test('a shout makes him angry: scrape 0.9 s, line locked after 0.6 s, charge, the villager flies 5 m', () => {
  const s = arena(), a = s.sheep({ kind: 'bato', x: 0, z: 6 - 4 }), b = s.man({ x: 0, z: -3, yaw: 0 });
  s.tap(b, 'shout').run(100);
  assert.equal(a.mode, 'scrape');
  assert.equal(what(s)[0], 'angry');
  const from = { x: b.x, z: b.z };
  s.until(() => a.mode === 'charge', 1500);
  s.until(() => b.mode === 'air', 1500);
  s.until(() => b.mode === 'down', 1500);
  const far = dist(b, from);
  assert.ok(far > 3.8 && far < 6.3, 'flew ' + far.toFixed(1));
  assert.equal(s.of('hit')[0].why, 'ram');
  s.until(() => a.mode === 'dazed', 3000);
  s.run(2100);
  assert.notEqual(a.mode, 'dazed');
  assert.equal(anger(s.g, a, b), false, 'calm for four seconds');
  s.run(4100);
  assert.equal(anger(s.g, a, b), true);
});

test('stepping aside after the line is locked works', () => {
  const s = arena(), a = s.sheep({ kind: 'bato', x: 0, z: 2 }), b = s.man({ x: 0, z: -4, yaw: 0 });
  anger(s.g, a, b);
  s.run(650).stick(b, 1, 0).run(700).stick(b).run(1200);
  assert.equal(s.of('hit').length, 0);
});

test('he counts for whoever shouted: three bundles fly out of the stack, a shed keeps eight', () => {
  for (const [stack, shed, left] of [[6, false, 3], [9, true, 8], [5, true, 5]]) {
    const s = arena({ season: 2 }), at = s.g.ground.map.homes[1].stack, a = s.sheep({ kind: 'bato', x: at.x - 6, z: at.z }), b = s.man({ x: at.x - 1.6, z: at.z - 0.2 });
    s.m.homes[1].stack = stack;
    if (shed) s.m.homes[1].built.push('shed');
    anger(s.g, a, b);
    s.run(850).stick(b, 0, -1).run(2200);
    assert.equal(s.m.homes[1].stack, left);
    assert.equal(s.m.items.filter((i) => i.kind === 'hay').length + (b.load === 'hay' ? b.n : 0), stack - left);
    assert.equal(a.mode === 'charge', false);
  }
});

test('a fence gets a hole for eight seconds, sheep pass through it, then it is whole again', () => {
  const s = arena(), f = s.g.ground.map.homes[0].fold, a = s.sheep({ kind: 'bato', x: f.x, z: f.z - f.hz - 3.5 }), b = s.man({ x: f.x, z: f.z + 1 }), g0 = s.m.homes[0];
  g0.open = false;
  anger(s.g, a, b);
  s.until(() => g0.holes.length, 3000);
  const hole = g0.holes[0], moving = s.g.moving;
  assert.ok(Math.hypot(hole.x - f.x, hole.z - (f.z - f.hz)) < 1.2, JSON.stringify(hole));
  s.run(200);
  assert.ok(s.g.ground.free(hole.x, f.z - f.hz, 0.3, 2, moving), 'open for sheep');
  s.run(10500);
  assert.equal(g0.holes.length, 0, 'he may leave through the other side, both holes are closed again');
  assert.ok(!s.g.ground.free(hole.x, f.z - f.hz, 0.3, 2, s.g.moving));
});

test('a closed gate bursts open', () => {
  const s = arena(), { gate, fold: f } = s.g.ground.map.homes[0], a = s.sheep({ kind: 'bato', x: gate.x + 4, z: gate.z }), b = s.man({ x: f.x, z: f.z });
  s.m.homes[0].open = false;
  anger(s.g, a, b);
  s.run(1800);
  assert.equal(s.m.homes[0].open, true);
});

test('a wolf in the way becomes a star, Old Grey only sits down', () => {
  const s = arena({ season: 3 }), a = s.sheep({ kind: 'bato', x: 0, z: 2 }), b = s.man({ x: 0, z: -7, yaw: 0 });
  spawnWolves(s.g, 1, { home: 0 });
  const w = s.m.beasts[0];
  anger(s.g, a, b);
  s.run(950, () => Object.assign(w, { x: 0, z: -2, mode: 'flinch', until: s.now + 500, vx: 0, vz: 0 }));
  s.run(700);
  assert.ok(what(s).includes('star'));
  s.run(1500);
  assert.equal(s.m.beasts.length, 0);
  assert.equal(b.stats.wolves, 1);
});

test('the bear and Bato: both sit down', () => {
  const s = arena({ season: 1 }), a = s.sheep({ kind: 'bato', x: -9.5, z: -8 }), b = s.man({ x: -14, z: -20 });
  spawnBear(s.g);
  const w = s.m.beasts[0];
  s.until(() => w.mode === 'sit', 15000);
  Object.assign(a, { x: w.x + 1.5, z: w.z + 4 });
  s.run(1500);
  Object.assign(b, { x: w.x - 1.5, z: w.z - 4, safeAt: s.now + 9000 });
  anger(s.g, a, b);
  s.run(2500);
  assert.ok(what(s).includes('bonk'), what(s).join());
  assert.ok(['sit', 'swat'].includes(w.mode) && a.mode === 'dazed');
});

test('Baba Stana does not fall to rams', () => {
  const s = arena(), a = s.sheep({ kind: 'bato', x: 0, z: 2 }), b = s.man({ x: 0, z: -3, yaw: 0, v: 0 });
  anger(s.g, a, b);
  s.run(2500);
  assert.equal(b.stats.falls ?? 0, 0);
  assert.ok(what(s).includes('bonk'));
});
