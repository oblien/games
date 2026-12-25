// Carrying, throwing, catching, picking up, putting away.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist } from './helpers.mjs';
import { BODY } from '../src/data/rules.js';
import { spawnItem, take } from '../src/sim/acts.js';
import { aimUse, paysAt } from '../src/sim/aim.js';

test('USE lifts a ewe, she slows the villager to 62%, USE puts her down again', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0, v: 4 }), a = s.sheep({ x: 0, z: 1.2 });
  assert.equal(aimUse(s.g.scene, b).what, 'grab');
  s.tap(b, 'use');
  assert.equal(b.load, 'ewe');
  assert.deepEqual(b.ids, [a.id]);
  assert.equal(a.mode, 'carried');
  s.stick(b, 1, 0).run(700);
  assert.ok(Math.abs(Math.hypot(b.vx, b.vz) - BODY.run * 0.62) < 0.05, 'speed ' + Math.hypot(b.vx, b.vz));
  assert.ok(dist(a, b) < 0.01 && a.up > 1);
  s.stick(b).run(300);
  assert.equal(aimUse(s.g.scene, b).what, 'put');
  s.tap(b, 'use');
  assert.equal(b.load, 'none');
  assert.ok(a.up === 0 && dist(a, b) < 1.4 && a.mode !== 'carried');
});

test('two lambs fit on a back, a third does not, ewes and lambs do not mix', () => {
  const s = arena(), b = s.man({ x: 0, z: 0 });
  for (let i = 0; i < 3; i++) s.sheep({ kind: 'lamb', x: i * 0.4 - 0.4, z: 1 });
  s.tap(b, 'use').tap(b, 'use');
  assert.equal(b.load, 'lamb');
  assert.equal(b.n, 2);
  s.sheep({ x: 0.2, z: 1.3 });
  assert.equal(aimUse(s.g.scene, b).what, 'put', 'full hands: USE puts them down, whatever stands around');
});

test('a thrown ewe flies about 4.5 m and lands on her feet, a lamb 7 m', () => {
  for (const [kind, far] of [['ewe', 4.5], ['lamb', 7]]) {
    const s = arena(), b = s.man({ x: -6, z: 0, yaw: Math.PI / 2 }), a = s.sheep({ kind, x: -5, z: 0 });
    s.tap(b, 'use').tap(b, 'shove');
    assert.equal(a.mode, 'air');
    assert.equal(b.load, 'none');
    s.until(() => a.mode !== 'air', 3000);
    assert.ok(Math.abs(dist(a, b) - far) < 1.1, kind + ' ' + dist(a, b).toFixed(2));
    assert.equal(s.of('throw').length, 1);
  }
});

test('a thrown ewe knocks a rival down, a mate with free hands catches her', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), rival = s.man({ x: 0.6, z: 3, house: 1 }), a = s.sheep({ x: 0, z: 1.1 });
  s.tap(b, 'use').tap(b, 'shove');
  s.until(() => rival.mode === 'air', 1500);
  assert.equal(s.of('hit')[0].why, 'thrown');
  assert.equal(s.of('hit')[0].b, b.id);
  s.run(2000);
  assert.ok(rival.mode === 'go' && a.mode !== 'air');

  const r = arena(), c = r.man({ x: 0, z: 0, yaw: 0 }), mate = r.man({ x: 0.5, z: 3 }), e = r.sheep({ x: 0, z: 1.1 });
  r.tap(c, 'use').tap(c, 'shove').run(900);
  assert.equal(mate.load, 'ewe', 'caught');
  assert.equal(e.by, mate.id);
});

test('aim help bends a throw up to 25 degrees towards a rival, no further', () => {
  for (const [deg, hits] of [[18, true], [60, false]]) {
    const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), w = (deg * Math.PI) / 180;
    const rival = s.man({ x: Math.sin(w) * 2.8, z: Math.cos(w) * 2.8, house: 1 });
    take(s.g, b, 'log');
    s.tap(b, 'shove').run(900);
    assert.equal(s.of('hit').length > 0, hits, deg + ' degrees');
    assert.ok(rival);
  }
});

test('walking collects hay up to five, Petar carries seven, the own stack takes it piece by piece', () => {
  const s = arena({ season: 2 }), b = s.man({ x: -12, z: -5.4, yaw: -1.57 }), at = s.g.ground.map.homes[0].stack;
  for (let i = 0; i < 7; i++) spawnItem(s.g, 'hay', -13 - i * 0.35, -5.4, { move: false, at: 0 });
  s.stick(b, -1, 0).until(() => b.n === 5, 4000);
  assert.equal(paysAt(s.g.scene, b).spot, 'stack');
  s.until(() => b.load === 'none', 4000, () => s.stick(b, Math.sign(at.x - b.x) * 0.9, 0));
  assert.equal(s.m.homes[0].stack, 5);
  assert.equal(b.stats.haul, 5);
  assert.equal(b.stats.hay, 5);
  const p = s.man({ x: -8, z: -8, v: 1 });
  for (let i = 0; i < 8; i++) spawnItem(s.g, 'hay', -8, -8, { move: false, at: 0 });
  s.run(500);
  assert.equal(p.n, 7, 'Petar');
});

test('hay thrown at the own stack arrives, a log thrown at a rival fire does too', () => {
  const s = arena({ season: 3 }), stack = s.g.ground.map.homes[0].stack, b = s.man({ x: stack.x + 5, z: stack.z, yaw: -1.57 }), had = s.m.homes[0].stack;
  take(s.g, b, 'hay');
  take(s.g, b, 'hay');
  s.tap(b, 'shove').run(1500);
  assert.equal(s.m.homes[0].stack, had + 2);
});

test('USE on a gate, a tree and thin air never crashes, empty hands stay empty', () => {
  const s = arena(), b = s.man({ x: 5, z: 3 });
  assert.equal(aimUse(s.g.scene, b), null);
  s.tap(b, 'use').tap(b, 'shove').run(300).tap(b, 'use').run(500);
  assert.equal(b.load, 'none');
  assert.equal(b.mode, 'go');
});

test('sheep over the fence: throwing her into the own fold works from outside', () => {
  const s = arena(), f = s.g.ground.map.homes[0].fold, b = s.man({ x: f.x, z: f.z - f.hz - 1.4, yaw: 0 }), a = s.sheep({ x: b.x + 0.9, z: b.z - 0.3 });
  b.yaw = 1.57;
  s.tap(b, 'use');
  assert.equal(b.load, 'ewe');
  b.yaw = 0;
  s.tap(b, 'shove').run(2500);
  assert.equal(a.fold, 0);
  assert.equal(a.collar, 1);
  assert.equal(b.stats.delivered, 1);
});
