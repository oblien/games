// Shoves, immunity, spills, stumbling mates, rewound presses, shouts, tug of sheep.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, dist } from './helpers.mjs';
import { lift, take } from '../src/sim/acts.js';

test('a shove throws a rival about 2.6 m, his hay bursts, he is spared for 1.5 s', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: 0, z: 1.8, house: 1, yaw: 0 });
  for (let i = 0; i < 4; i++) take(s.g, t, 'hay');
  s.tap(b, 'shove').until(() => t.mode === 'air', 400);
  const from = { x: t.x, z: t.z };
  assert.equal(t.load, 'none');
  assert.equal(s.m.items.filter((i) => i.kind === 'hay').length, 4);
  assert.equal(s.of('spill')[0].n, 4);
  assert.equal(b.stats.hits, 1);
  s.until(() => t.mode === 'down', 1000);
  assert.ok(Math.abs(dist(t, from) - 2.6) < 0.7, 'flew ' + dist(t, from).toFixed(2));
  const lay = s.until(() => t.mode === 'go', 2000);
  assert.ok(lay > 400 && lay < 900, 'lay for ' + lay);
  assert.ok(t.safe, 'blinks');
  s.run(1300);
  Object.assign(b, { x: t.x, z: t.z - 1.5, yaw: 0, shoveAt: 0 });
  t.safeAt = s.now + 500;
  s.clear().tap(b, 'shove').run(250);
  assert.equal(s.of('hit').length, 0, 'immune');
  s.run(1300);
  b.shoveAt = 0;
  Object.assign(b, { x: t.x, z: t.z - 1.5, yaw: 0 });
  s.tap(b, 'shove').run(250);
  assert.equal(s.of('hit').length, 1, 'and then not any more');
});

test('a mate only stumbles and keeps the load', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: 0, z: 1.6 });
  take(s.g, t, 'wheel');
  s.tap(b, 'shove').run(200);
  assert.equal(t.load, 'wheel');
  assert.equal(s.of('stumble').length, 1);
  assert.equal(s.of('hit').length, 0);
});

test('one lunge per 1.2 s, but a press a moment too early still counts', () => {
  const s = arena(), b = s.man({ x: 0, z: 0 });
  s.tap(b, 'shove').run(400).tap(b, 'shove').run(100);
  assert.equal(s.of('shove').length, 1);
  s.run(520).tap(b, 'shove').run(300);
  assert.equal(s.of('shove').length, 2);
});

test('a shove is judged by what the player saw, at most 150 ms ago', () => {
  for (const [behind, hits] of [[140, 1], [0, 0]]) {
    const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: -1.5, z: 3.1, house: 1 });
    s.stick(t, 1, 0).run(500);
    Object.assign(t, { x: 1.62, z: 3.15 });
    s.g.past.bodies.record(s.now - 200, [[t.id, { x: 0.7, z: 3.1 }]]);
    s.stick(t, 0, 0);
    Object.assign(t, { vx: 0, vz: 0 });
    const past = s.g.past.bodies.at;
    s.g.past.bodies.at = (time) => (s.now - time > 100 ? new Map([[t.id, { x: 0.7, z: 3.1 }]]) : past(time));
    s.tap(b, 'shove', { at: s.now - behind }).run(250);
    assert.equal(s.of('hit').length, hits, behind + ' ms behind');
  }
});

test('hit while milking or hammering: the work is lost', () => {
  const s = arena({ season: 1 }), t = s.man({ x: 0, z: 2, house: 1, yaw: 0 }), b = s.man({ x: 0, z: 0.2, yaw: 0 }), a = s.sheep({ x: 0, z: 3.1, full: true });
  s.stick(t, 0, 0, 1).run(400);
  assert.equal(t.mode, 'milk');
  assert.ok(t.prog > 0.2 && t.prog < 0.7, String(t.prog));
  s.tap(b, 'shove').run(150);
  assert.equal(t.work, null);
  assert.equal(t.prog, 0);
  assert.equal(a.full, true);
});

test('walking away cancels work, a tap finishes one unit', () => {
  const s = arena({ season: 1 }), b = s.man({ x: 0, z: 0, yaw: 0 }), a = s.sheep({ x: 0, z: 1.1, full: true });
  s.tap(b, 'use').run(300).stick(b, 0, -1).run(300).stick(b, 0, 0).run(700);
  assert.equal(b.load, 'none');
  assert.equal(a.full, true);
  Object.assign(b, { x: a.x, z: a.z - 1.1, yaw: 0 });
  s.tap(b, 'use').run(900);
  assert.equal(b.load, 'milk');
  assert.equal(b.n, 1);
});

test('a shout scares sheep in front for 1.6 s, not the ones behind, once per 2.5 s', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), front = s.sheep({ x: 0.5, z: 5 }), back = s.sheep({ x: 0, z: -5 });
  s.tap(b, 'shout').run(200);
  assert.equal(front.mode, 'flee');
  assert.notEqual(back.mode, 'flee');
  const z = front.z;
  s.run(1200);
  assert.ok(front.z - z > 3, 'ran ' + (front.z - z).toFixed(1));
  s.tap(b, 'shout').run(100);
  assert.equal(s.of('shout').length, 1);
});

test('two rivals grab the same ewe: a tug, whoever taps more wins, the loser sits', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: 0, z: 2.2, yaw: Math.PI, house: 1 }), a = s.sheep({ x: 0, z: 1.1 });
  s.g.press(b, 'use');
  s.run(100);
  assert.equal(a.by, b.id);
  s.tap(t, 'use');
  assert.equal(a.mode, 'tug');
  assert.equal(b.mode, 'tug');
  assert.equal(s.of('tug').length, 1);
  for (let i = 0; i < 8; i++) s.tap(t, 'use').run(100);
  assert.ok(t.prog > 0.6 && b.prog < 0.4);
  s.until(() => a.mode === 'carried', 2000);
  assert.equal(a.by, t.id);
  assert.equal(b.mode, 'down');
  assert.equal(s.of('tug').at(-1).won, t.id);
  s.run(1500);
  assert.equal(b.mode, 'go');
});

test('a tug ends well when one of them is knocked over', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: 0, z: 2.2, yaw: Math.PI, house: 1 }), a = s.sheep({ x: 0, z: 1.1 }), c = s.man({ x: -2, z: 0, yaw: 1.57, house: 2 });
  s.g.press(b, 'use');
  s.run(66).tap(t, 'use').tap(c, 'shove').run(300);
  assert.ok(['down', 'air'].includes(b.mode), b.mode);
  assert.equal(a.by, t.id);
  assert.equal(t.load, 'ewe');
});

test('a rival grabs the ewe out of my arms only within 0.3 s', () => {
  const s = arena(), b = s.man({ x: 0, z: 0, yaw: 0 }), t = s.man({ x: 0, z: 1.6, yaw: Math.PI, house: 1 }), a = s.sheep({ x: 0, z: 0.8 });
  lift(s.g, b, a);
  s.run(500).tap(t, 'use').run(100);
  assert.equal(a.by, b.id);
  assert.equal(b.mode, 'go');
});
