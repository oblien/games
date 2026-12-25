// Mowing, towers of hay, gusts and standing still, rain, stacks at the bell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena } from './helpers.mjs';
import { spawnItem, take } from '../src/sim/acts.js';
import { MAPS } from '../src/data/maps.js';

const W = MAPS.kuci.meadows[0];

test('hold USE and walk: a 2.2 m swath at 60% speed, six cells make a bundle on the back', () => {
  const s = arena({ season: 2 }), b = s.man({ x: W.x - 5.5, z: W.z, yaw: 1.57 });
  s.stick(b, 1, 0, 1).run(1200);
  assert.equal(b.mode, 'mow');
  assert.ok(Math.abs(Math.hypot(b.vx, b.vz) - 5.6 * 0.6 * (b.n ? 0.96 * 0.96 ** (b.n - 1) : 1)) < 0.15, 'speed ' + Math.hypot(b.vx, b.vz).toFixed(2));
  s.run(2200);
  const cut = s.m.mown.reduce((n, v) => n + v, 0);
  assert.ok(cut >= 16 && cut <= 34, cut + ' cells');
  assert.equal(b.load, 'hay');
  assert.equal(b.n, Math.floor(cut / 6));
  assert.equal(s.of('mown').length, b.n);
  s.stick(b, 0, 0, 0).run(500);
  assert.equal(b.mode, 'go');
});

test('the whole valley gives 53 bundles, give or take the last cells', () => {
  const s = arena({ season: 2 }), per = MAPS.kuci.meadows.map((m) => Math.floor((m.cols * m.rows) / m.per));
  assert.equal(per.reduce((n, v) => n + v, 0), 53);
  assert.equal(s.m.mown.length, 276);
});

test('from four bundles on a sharp turn drops the top one, a wide curve does not', () => {
  for (const [sharp, lost] of [[true, 1], [false, 0]]) {
    const s = arena({ season: 2 }), b = s.man({ x: -5, z: 0, yaw: 1.57 });
    for (let i = 0; i < 4; i++) take(s.g, b, 'hay');
    s.stick(b, 1, 0).run(900);
    if (sharp) s.stick(b, -0.9, 0.4).run(700);
    else for (let i = 0; i < 20; i++) s.stick(b, Math.cos(i / 14), Math.sin(i / 14)).run(100);
    assert.equal(4 - b.n, lost, sharp ? 'sharp' : 'wide');
  }
});

test('a gust pushes walkers 1.5 m east and takes a tower, unless you stand still', () => {
  const run = (o, stick) => {
    const s = arena({ season: 2, t: 49500, cues: true }), b = s.man({ x: -3, z: 0, yaw: 0, ...o });
    for (let i = 0; i < (o.hay ?? 0); i++) take(s.g, b, 'hay');
    s.stick(b, 0, stick).run(1700);
    return { x: b.x + 3, n: b.n, calls: s.of('call').map((c) => c.id) };
  };
  const walks = run({}, 1);
  assert.ok(Math.abs(walks.x - 1.5) < 0.3, 'pushed ' + walks.x.toFixed(2));
  assert.ok(walks.calls.includes('gust'));
  assert.equal(run({ hay: 4 }, 1).n, 0, 'the tower falls');
  assert.equal(run({ hay: 4 }, 0).n, 4, 'standing still helps');
  assert.equal(run({ hay: 3 }, 1).n, 3, 'three are safe');
  assert.ok(run({ v: 0, hay: 4 }, 1).n === 4, 'Baba Stana does not notice');
  assert.ok(run({}, 0).x < 0.05);
});

test('firs keep the wind away from the house', () => {
  const s = arena({ season: 2, t: 49500, cues: true }), h = s.g.ground.map.homes[0].house, b = s.man({ x: h.x + 6, z: h.z, yaw: 0 });
  s.m.homes[0].built.push('firs');
  for (let i = 0; i < 5; i++) take(s.g, b, 'hay');
  s.stick(b, 0, 0.7).run(1600);
  assert.ok(b.n >= 4, 'still ' + b.n);
  assert.ok(Math.abs(b.x - h.x - 6) < 0.2);
});

test('rain: loose hay shrinks and is gone at the bell, the stack stays', () => {
  const s = arena({ season: 2, t: 66500, cues: true });
  for (let i = 0; i < 12; i++) spawnItem(s.g, 'hay', 8 + i * 0.7, 0, { move: false });
  s.m.homes[0].stack = 3;
  s.run(4500);
  const left = s.m.items.length;
  assert.ok(left < 11 && left > 2, 'after four seconds ' + left);
  s.until(() => s.m.kind === 'count', 6000);
  assert.equal(s.m.items.length, 0);
  assert.equal(s.m.homes[0].stack, 3);
});

test('the bell pays one star per bundle and five for the tallest stack', () => {
  const s = arena({ season: 2, t: 74000 });
  s.m.homes[0].stack = 7;
  s.m.homes[1].stack = 4;
  s.run(1200);
  assert.equal(s.m.kind, 'count');
  assert.deepEqual(s.m.houseList.map((h) => h.banked), [12, 4, 0]);
  assert.deepEqual(s.m.count, [12, 4, 0]);
  assert.equal(s.m.mown, null);
});

test('a rival pulls one bundle per second out of a stack', () => {
  const s = arena({ season: 2 }), k = MAPS.kuci.homes[0].stack, t = s.man({ x: k.x + 1.9, z: k.z, yaw: -1.57, house: 1 });
  s.m.homes[0].stack = 4;
  s.stick(t, 0, 0, 1).run(3400);
  assert.equal(t.n, 3);
  assert.equal(s.m.homes[0].stack, 1);
  assert.equal(s.of('take').length, 3);
});
