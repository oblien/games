// Gates, collars, thieves, full folds, herding that feels generous.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist, shepherd } from './helpers.mjs';
import { FLOCK } from '../src/data/rules.js';
import { aimUse } from '../src/sim/aim.js';

const at = (s, p) => s.g.ground.map.homes[p];

test('the own gate takes 0.3 s, a foreign one 1.2 s with a bell, behind a stone wall 3 s', () => {
  const s = arena(), gate = at(s, 0).gate, b = s.man({ x: gate.x + 1.2, z: gate.z, yaw: -1.57 }), t = s.man({ x: gate.x + 1.2, z: gate.z + 0.8, yaw: -1.9, house: 1 });
  assert.equal(s.m.homes[0].open, true);
  assert.equal(aimUse(s.g.scene, b).what, 'gate');
  s.tap(b, 'use');
  const own = s.until(() => !s.m.homes[0].open, 1000);
  assert.ok(own < 350, 'own ' + own);
  assert.equal(s.of('alarm').length, 0);
  s.clear().stick(t, 0, 0, 0).tap(t, 'use');
  assert.equal(s.of('alarm').length, 1, 'the bell rings at the first touch');
  const rival = s.until(() => s.m.homes[0].open, 3000);
  assert.ok(rival > 1000 && rival < 1300, 'rival ' + rival);
  s.m.homes[0].built.push('wall');
  s.tap(t, 'use');
  const wall = s.until(() => !s.m.homes[0].open, 5000);
  assert.ok(wall > 2800 && wall < 3100, 'wall ' + wall);
});

test('one second inside gives a collar, a rival takes her over: stolen', () => {
  const s = arena(), f = at(s, 0).fold, a = s.sheep({ x: f.x, z: f.z }), b = s.man({ x: f.x + 1.5, z: f.z, house: 1, yaw: -1.57 });
  s.m.homes[0].open = false;
  s.run(700);
  assert.equal(a.collar, 0);
  s.run(500);
  assert.equal(a.collar, 1);
  assert.equal(s.of('collar')[0].from, -1);
  Object.assign(b, { x: a.x + 1, z: a.z, yaw: -1.57 });
  s.tap(b, 'use');
  assert.equal(b.load, 'ewe');
  Object.assign(b, { x: at(s, 1).fold.x, z: at(s, 1).fold.z });
  s.run(1500);
  assert.equal(b.load, 'none', 'put down in the own fold by itself');
  assert.equal(a.collar, 2);
  const e = s.of('collar').at(-1);
  assert.deepEqual([e.h, e.from, e.b], [1, 0, b.id]);
  assert.equal(b.stats.stolen, 1);
});

test('taking a sheep out of the own fold does not put her back at once', () => {
  const s = arena(), f = at(s, 0).fold, a = s.sheep({ x: f.x, z: f.z, collar: 1 }), b = s.man({ x: f.x, z: f.z - 1, yaw: 0 });
  s.run(300);
  Object.assign(b, { x: a.x, z: a.z - 1, yaw: 0 });
  s.tap(b, 'use').run(400);
  assert.equal(b.load, 'ewe', 'still in the arms');
});

test('from outside a fence: 0.8 s and silent', () => {
  const s = arena(), f = at(s, 0).fold, a = s.sheep({ x: f.x, z: f.z + f.hz - 0.6 }), b = s.man({ x: f.x, z: f.z + f.hz + 0.6, yaw: Math.PI, house: 1 });
  s.m.homes[0].open = false;
  const aim = aimUse(s.g.scene, b);
  assert.ok(aim.over && aim.ms === 800);
  s.tap(b, 'use').run(500);
  assert.equal(b.load, 'none');
  s.run(400);
  assert.equal(b.load, 'ewe');
  assert.equal(a.by, b.id);
  assert.equal(s.of('alarm').length, 0);
});

test('a closed gate keeps sheep in and out, an open one lets a driven flock through', () => {
  const s = arena(), { gate, fold: f } = at(s, 0), herd = [];
  s.m.homes[0].open = false;
  for (let i = 0; i < 4; i++) herd.push(s.sheep({ x: f.x - 1.5 + i, z: f.z, collar: 1 }));
  const b = s.man({ x: f.x - 3, z: f.z, house: 1 });
  for (let i = 0; i < 90; i++) s.stick(b, Math.sin(i / 3), Math.cos(i / 4)).run(100);
  assert.ok(herd.every((a) => a.fold === 0), 'all inside');
  const out = s.sheep({ x: gate.x + 2, z: gate.z }), c = s.man({ x: gate.x + 5, z: gate.z });
  s.stick(c, -1, 0).run(1200);
  assert.equal(out.fold, -1);
});

test('herding is generous: a bunch of six is home in ten seconds, for every home', () => {
  for (const p of [0, 1, 2]) for (const seed of [1, 2]) {
    const s = arena({ seed, t: 1000 }), herd = [];
    for (let i = 0; i < 6; i++) herd.push(s.sheep({ x: -2 + (i % 3) * 1.3, z: -2 + (i >> 1) * 1.4, until: 0 }));
    const b = s.man({ x: p === 0 ? 4 : p === 1 ? -4 : 0, z: p === 2 ? -6 : 1, house: p });
    s.run(11000, () => shepherd(s, b, herd, p));
    const home = herd.filter((a) => a.fold === p).length;
    assert.ok(home >= 5, 'home ' + p + ': ' + home + ' of 6');
    assert.ok(herd.filter((a) => a.collar === p + 1).length >= 4);
  }
});

test('a thief drives sheep out through the open gate, a closed one stops him', () => {
  for (const open of [true, false]) {
    const s = arena(), f = at(s, 0).fold, herd = [0, 1, 2, 3].map((i) => s.sheep({ x: f.x - 1 + (i % 2), z: f.z - 1 + (i >> 1) * 1.5, collar: 1 })), t = s.man({ x: f.x - 3.2, z: f.z, yaw: 1.57, house: 1 });
    s.m.homes[0].open = open;
    s.run(200).tap(t, 'shout');
    s.run(5000, () => shepherd(s, t, herd, 1));
    const out = herd.filter((a) => a.fold !== 0).length;
    assert.ok(open ? out >= 3 : out === 0, (open ? 'open ' : 'closed ') + out);
  }
});

test('one too many and somebody hops out every three seconds, never more', () => {
  const s = arena(), f = at(s, 0).fold;
  s.m.homes[0].open = false;
  for (let i = 0; i < FLOCK.fold[0] + 2; i++) s.sheep({ x: f.x - 3 + (i % 6) * 1.1, z: f.z - 2 + Math.floor(i / 6) * 1.6 });
  const inside = () => s.m.animals.filter((a) => a.fold === 0).length;
  s.run(2500);
  assert.equal(inside(), 14);
  s.run(1500);
  assert.equal(inside(), 13);
  s.run(3000);
  assert.equal(inside(), 12);
  s.run(6000);
  assert.equal(inside(), 12);
});

test('ewes follow Zvonko, also while he is carried, and lambs follow whoever carried them', () => {
  const s = arena(), z = s.sheep({ kind: 'zvonko', x: 0, z: -1 }), a = s.sheep({ x: 2, z: -3 }), b = s.man({ x: 0, z: -2, yaw: 0 }), l = s.sheep({ kind: 'lamb', x: -8, z: 1 });
  s.tap(b, 'use');
  assert.equal(b.load, 'zvonko');
  s.stick(b, -0.7, 0).run(5000);
  assert.equal(z.mode, 'carried');
  assert.ok(dist(a, b) < 6.5 && b.x < -6, 'she came along: ' + dist(a, b).toFixed(1));
  const c = s.man({ x: -8, z: 5, yaw: Math.PI });
  Object.assign(l, { x: -8, z: 4, mode: 'graze' });
  s.tap(c, 'use');
  assert.equal(c.load, 'lamb');
  s.tap(c, 'use').stick(c, 1, 0).run(1500).stick(c, 0, 0).run(1500);
  assert.ok(dist(l, c) < 2.5, 'the lamb trots behind: ' + dist(l, c).toFixed(1));
});

test('nobody walks in the cliffs or the gully', () => {
  const s = arena({ season: 1, flock: true, t: 500 }), men = [0, 1, 2].map((h) => s.man({ house: h, x: h * 6 - 6, z: -16 + h, v: h }));
  s.run(30000, (t) => men.forEach((b, i) => s.stick(b, Math.sin(t / 900 + i), Math.cos(t / 700 + i * 2))));
  for (const a of s.m.animals) if (!['carried', 'air', 'hop', 'lost'].includes(a.mode)) assert.ok(!s.g.ground.onCliff(a.x, a.z) && s.g.ground.rampAt(a.x, a.z)?.kind !== 'gully', a.kind + a.id + ' at ' + a.x.toFixed(1) + ',' + a.z.toFixed(1) + ' ' + a.mode);
});
