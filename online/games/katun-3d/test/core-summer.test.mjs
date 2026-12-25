// Clover, milk, cheese on its way down, and the bear in the way.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist } from './helpers.mjs';
import { spawnItem, take } from '../src/sim/acts.js';
import { spawnBear, spawnWolves } from '../src/sim/beasts.js';
import { aimUse, paysAt } from '../src/sim/aim.js';

const at = (s, p) => s.g.ground.map.homes[p];

test('milk to star: 5 s of clover, 0.8 s of milking, two milks in the vat, 4 s, a wheel, the larder pays 4', () => {
  const s = arena({ season: 1, t: 5000 }), c = s.g.ground.map.clover[0], a = s.sheep({ x: c.x, z: c.z, until: 0, id: 0 }), b = s.man({ x: c.x, z: c.z + 1.2, yaw: Math.PI });
  s.run(4600);
  assert.equal(a.full, false);
  s.run(700);
  assert.equal(a.full, true);
  const milk = () => {
    Object.assign(b, { x: a.x, z: a.z + 1, yaw: Math.PI });
    s.tap(b, 'use').run(900);
  };
  milk();
  assert.equal(b.load, 'milk');
  assert.equal(b.stats.milked, 1);
  assert.equal(a.full, false);
  const again = s.until(() => a.full, 20000);
  assert.ok(again > 8000 && again < 11500, 'the second time takes ten seconds: ' + again);
  milk();
  assert.equal(b.n, 2);
  assert.equal(paysAt(s.g.scene, b).spot, 'vat');
  Object.assign(b, { x: at(s, 0).vat.x + 1.2, z: at(s, 0).vat.z });
  s.run(400);
  assert.equal(b.load, 'none');
  s.run(3400);
  assert.equal(s.m.homes[0].rack, 0);
  s.run(700);
  assert.equal(s.m.homes[0].rack, 1);
  assert.equal(s.of('cheese').length, 1);
  Object.assign(b, { x: at(s, 0).rack.x + 1.1, z: at(s, 0).rack.z, yaw: -1.57 });
  s.tap(b, 'use').run(400);
  assert.equal(b.load, 'wheel');
  Object.assign(b, { x: at(s, 0).larder.x + 1, z: at(s, 0).larder.z });
  s.run(300);
  assert.equal(s.m.homes[0].larder, 1);
  assert.deepEqual(s.of('bank').map((e) => [e.h, e.n, e.why, e.b]), [[0, 4, 'wheel', b.id]]);
});

test('anybody milks any ewe, rivals lift wheels off a rack in one second', () => {
  const s = arena({ season: 1 }), r = at(s, 0).rack, t = s.man({ x: r.x + 1.1, z: r.z, yaw: -1.57, house: 1 });
  s.m.homes[0].rack = 2;
  assert.equal(aimUse(s.g.scene, t).what, 'stealWheel');
  s.tap(t, 'use').run(850);
  assert.equal(t.load, 'none');
  s.run(250);
  assert.equal(t.load, 'wheel');
  assert.equal(s.m.homes[0].rack, 1);
  assert.equal(s.of('take')[0].k, 'wheel');
});

test('a wheel thrown into the gully rolls down by itself at 7 to 9 m/s, bounces and lies down in the valley', () => {
  const s = arena({ season: 1 }), b = s.man({ x: 0, z: -20.5, yaw: 0 });
  take(s.g, b, 'wheel');
  s.tap(b, 'shove');
  const w = s.m.items[0];
  let top = 0, side = 0;
  s.until(() => w.z > -11, 4000, () => {
    if (s.g.ground.rampAt(w.x, w.z)?.kind === 'gully') (top = Math.max(top, Math.hypot(w.vx, w.vz))), (side = Math.max(side, Math.abs(w.x)));
  });
  assert.ok(top > 7 && top < 9.6, 'speed ' + top.toFixed(1));
  assert.ok(side < 1.6, 'stays in its bed');
  s.until(() => !w.move || !s.m.items.includes(w), 15000);
  assert.ok(w.z > -9 && Math.abs(s.g.ground.height(w.x, w.z)) < 0.6, 'in the valley at ' + w.x.toFixed(1) + ',' + w.z.toFixed(1));
});

test('rolling cheese bowls people over, also its own thrower, and pays when it rolls into the own larder', () => {
  const s = arena({ season: 1 }), b = s.man({ x: 0, z: -20.5, yaw: 0 }), t = s.man({ x: 0.2, z: -9, house: 1 });
  take(s.g, b, 'wheel');
  s.tap(b, 'shove');
  s.until(() => t.mode === 'air', 6000);
  assert.equal(s.of('hit')[0].why, 'wheel');
  assert.equal(t.stats.bowled, 1);
  assert.equal(b.stats.hits, 1);
  const r = arena({ season: 1 }), l = at(r, 0).larder, c = r.man({ x: l.x + 4, z: l.z, yaw: -1.5 });
  take(r.g, c, 'wheel');
  r.tap(c, 'shove').run(2500);
  assert.equal(r.m.homes[0].larder, 1);
  assert.equal(r.m.houseList[0].banked, 4);
  assert.equal(c.stats.wheels, 1);
});

test('wheels left alone on a slope start to roll, on flat ground they stay', () => {
  const s = arena({ season: 1 }), flat = spawnItem(s.g, 'wheel', 5, -1, { move: false }), steep = spawnItem(s.g, 'wheel', 0, -15, { move: false });
  s.run(3000);
  assert.ok(dist(flat, { x: 5, z: -1 }) < 0.3);
  assert.ok(steep.z > -11);
});

test('Petar carries two wheels, everybody else one', () => {
  const s = arena({ season: 1 }), p = s.man({ x: 5, z: 0, v: 1 }), o = s.man({ x: -5, z: 0, v: 2 });
  for (const x of [5, 5.2, -5, -5.2]) spawnItem(s.g, 'wheel', x, 0.3, { move: false, at: 0 });
  s.run(300);
  assert.equal(p.n, 2);
  assert.equal(o.n, 1);
});

test('the bear sits on a trail, swats people 5 m, eats wheels, and only two houses together scare him', () => {
  const s = arena({ season: 1, t: 29900, cues: true });
  s.run(300);
  const w = s.m.beasts.find((o) => o.kind === 'bear');
  s.until(() => w.mode === 'sit', 9000);
  assert.ok(s.g.ground.rampAt(w.x, w.z)?.kind === 'trail');
  s.run(600);
  const b = s.man({ x: w.x, z: w.z + 1.8 }), from = { x: b.x, z: b.z };
  s.until(() => b.mode === 'air', 2500);
  s.until(() => b.mode !== 'air', 2500);
  assert.ok(dist(b, from) > 3.5, 'flew ' + dist(b, from).toFixed(1));
  assert.equal(s.of('hit')[0].why, 'bear');
  s.run(2500);
  const wheel = spawnItem(s.g, 'wheel', w.x + 1.4, w.z, { move: false });
  s.run(2500);
  assert.ok(!s.m.items.includes(wheel), 'yummy');
  assert.ok(s.of('bear').some((e) => e.what === 'eat'));
  s.run(2700);
  const c = s.man({ x: w.x - 1, z: w.z + 6, yaw: Math.PI, house: 1 });
  Object.assign(b, { x: w.x + 1, z: w.z + 6, yaw: Math.PI, mode: 'go' });
  s.clear().tap(b, 'shout').run(1700).tap(c, 'shout').run(100);
  assert.equal(s.m.houseList[0].banked + s.m.houseList[1].banked, 0, 'too far apart');
  s.run(2600);
  Object.assign(b, { x: w.x + 1, z: w.z + 6, yaw: Math.PI });
  Object.assign(c, { x: w.x - 1, z: w.z + 6, yaw: Math.PI });
  s.tap(b, 'shout').run(700).tap(c, 'shout').run(100);
  assert.deepEqual(s.m.houseList.map((h) => h.banked), [3, 3, 0]);
  s.run(3500);
  assert.ok(!s.m.beasts.includes(w), 'gone');
});

test('two shouts of one house do not impress him', () => {
  const s = arena({ season: 1 });
  spawnBear(s.g);
  const w = s.m.beasts[0];
  s.until(() => w.mode === 'sit', 9000);
  const b = s.man({ x: w.x + 1, z: w.z + 6, yaw: Math.PI }), c = s.man({ x: w.x - 1, z: w.z + 6, yaw: Math.PI });
  s.tap(b, 'shout').tap(c, 'shout').run(500);
  assert.equal(w.mode, 'sit');
  assert.equal(s.of('bank').length, 0);
});

test('nobody scares him: he gets up after 26 s and waves', () => {
  const s = arena({ season: 1, t: 30000 });
  spawnBear(s.g);
  s.until(() => s.of('bear').some((e) => e.what === 'leave'), 45000);
  assert.equal(s.m.beasts.length, 0);
});

test('at dusk every collared flock comes home by itself, for every home', () => {
  const s = arena({ season: 1, t: 59900, cues: true }), all = [[], [], []];
  for (let h = 0; h < 3; h++) for (let i = 0; i < 5; i++) {
    const c = s.g.ground.map.clover[i % 3];
    all[h].push(s.sheep({ x: c.x - 1 + h, z: c.z - 1 + i * 0.4, collar: h + 1 }));
  }
  s.g.cues = s.g.cues.filter((c) => c.id !== 'wolves');
  s.run(19800);
  const home = all.map((l, h) => l.filter((a) => a.fold === h).length);
  assert.ok(home.every((n) => n >= 4), 'home: ' + home);
});

test('two wolves hunt what is still up on the pasture', () => {
  const s = arena({ season: 1, t: 62000 }), a = s.sheep({ x: 0, z: -25 });
  spawnWolves(s.g, 2, { wild: true });
  s.run(17000);
  assert.ok(['drag', 'lost'].includes(a.mode) || s.of('wolf').some((e) => e.what === 'grab'), a.mode);
});
