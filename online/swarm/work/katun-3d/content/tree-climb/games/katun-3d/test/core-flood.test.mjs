// The brook in Spring: it carries people and sheep, planks are safe, whoever saves a sheep and brings her home is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist } from './helpers.mjs';
import { take } from '../src/sim/acts.js';
import { timetable } from '../src/data/seasons.js';

const FLOOD = 48000;

test('people float for 2.5 s, lose their load and sit on dry land', () => {
  for (const map of ['kuci', 'durmitor']) {
    const s = arena({ t: FLOOD, map }), spot = map === 'kuci' ? { x: -8, z: 8.5 } : { x: 3, z: -8 }, b = s.man({ ...spot });
    take(s.g, b, 'hay');
    s.run(100);
    assert.equal(b.mode, 'float', map);
    assert.equal(b.load, 'none');
    assert.equal(b.stats.wet, 1);
    const t = s.until(() => b.mode !== 'float', 4000);
    assert.ok(t > 1200 && t <= 2600, map + ' ashore after ' + t);
    assert.ok(!s.g.ground.inFlood(b.x, b.z, s.g.el), map + ' dry at ' + b.x.toFixed(1) + ',' + b.z.toFixed(1));
    s.run(600);
    assert.equal(b.mode, 'go');
  }
});

test('sheep in the flood leave the valley at the river, unless somebody pulls them out', () => {
  const s = arena({ t: 45500 }), a = s.sheep({ x: 24, z: 9.9 }), saved = s.sheep({ x: -10, z: 8.7, collar: 2 }), b = s.man({ x: -8, z: 11.2, yaw: Math.PI });
  s.run(1500);
  assert.equal(a.mode, 'float');
  assert.equal(saved.mode, 'float');
  s.until(() => dist(saved, b) < 2.2, 3000);
  b.yaw = Math.atan2(saved.x - b.x, saved.z - b.z);
  s.tap(b, 'use');
  assert.equal(b.load, 'ewe', 'pulled out');
  assert.equal(b.stats.saved, 1);
  s.until(() => a.mode === 'lost', 9000);
  assert.ok(s.of('washed').some((e) => e.a === a.id));
  // Brought back to the fold of its owner: four stars for the rescuer.
  Object.assign(b, { x: s.g.ground.map.homes[1].fold.x, z: s.g.ground.map.homes[1].fold.z, yaw: 0 });
  s.tap(b, 'use').run(1500);
  assert.equal(saved.fold, 1);
  assert.equal(saved.collar, 2);
  assert.deepEqual(s.of('bank').map((e) => [e.h, e.n, e.why, e.b]), [[0, 4, 'neighbour', b.id]]);
});

test('the plank bridge is safe, dry sheep do not walk into the water by themselves', () => {
  const s = arena({ t: 46000 }), b = s.man({ x: 0, z: 8 }), near = [0, 1, 2, 3].map((i) => s.sheep({ x: 10 + i * 1.5, z: 5, until: 0 }));
  s.run(9000);
  assert.notEqual(b.mode, 'float');
  assert.ok(near.every((a) => a.mode !== 'float' && a.mode !== 'lost'));
});

test('hay on the ground swims away', () => {
  const s = arena({ t: 46500 }), n = s.m.items.length;
  s.m.items.push({ id: 90, kind: 'log', x: 20, z: 9.5, up: 0, yaw: 0, move: false, vx: 0, vz: 0, vy: 0, by: -1, at: 0, hot: 0, until: 0 });
  s.run(8000);
  assert.equal(s.m.items.length, n);
});

test('six lambs drop out of ewes at 20 and 35 seconds and follow nobody yet', () => {
  const s = arena({ t: 19000, flock: true, cues: true });
  s.run(3000);
  assert.equal(s.m.animals.filter((a) => a.kind === 'lamb').length, 3);
  assert.equal(s.of('born').length, 3);
  s.run(15000);
  assert.equal(s.m.animals.filter((a) => a.kind === 'lamb').length, 6);
  assert.ok(s.of('call').some((e) => e.id === 'lambs'));
  assert.equal(timetable(0).filter((r) => r.id === 'lambs').length, 2);
});
