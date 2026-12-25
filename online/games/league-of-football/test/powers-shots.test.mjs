// Flight and impact of charged shots, ice blocks, cards with own rules, bots and zones. Owner: powers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTS, HEROES } from '../src/data/heroes.js';
import { FLIGHTS, ZONE, encodeSnapshot } from '../src/protocol.js';
import { createWorld, fillTeams, snapshotOf, startMatch, step } from '../src/sim/index.js';
import { MAX_ZONES, addZone, onImpact } from '../src/sim/powers/index.js';
import { phased } from '../src/sim/powers/flight.js';
import { gap, scene } from './powers-scene.mjs';

const N = Math.PI;
/** A shot of slot 0 with the given elements in the ball, straight at the middle of the goal. */
function shot(hero, els, o = {}) {
  const s = scene({ 0: hero });
  s.put(0, { x: 0, z: o.z ?? 0, yaw: N }); s.give(0, els.length, els);
  for (const [slot, v] of Object.entries(o.put ?? {})) s.put(+slot, v);
  s.press(0, 'kick', { a: N, p: 1, h: o.h ?? 0.3 });
  return s;
}
test('BLACK ICE leaves strips under the shot, frozen floor for 3 s', () => {
  const s = shot('kira', ['void', 'frost'], { z: 5, put: { 7: { x: 8 } } });
  s.run(0.5);
  const strips = s.w.zones.filter((z) => z.type === ZONE.iceLane);
  assert.ok(strips.length >= 1 && strips.length <= 4, 'strips ' + strips.length);
  assert.ok(strips.reduce((n, z) => n + z.d * 2, 0) > 10, 'long enough');
  s.run(4); assert.equal(s.w.zones.filter((z) => z.type === ZONE.iceLane).length, 0);
});
test('PHASE: nobody can touch the ball for 0.3 s, then everybody can', () => {
  const s = shot('kira', ['frost', 'void'], { z: 8, put: { 4: { x: 0, z: -1.5 } } });
  let through = false;
  s.run(0.5, {}, () => { if (phased(s.ball)) { through = true; assert.equal(s.ball.owner, -1); } });
  assert.ok(through && s.seen('block').length === 0, 'flew through him');
  const t = shot('kira', ['frost', 'volt'], { z: 8, put: { 4: { x: 0, z: 3 } } });
  t.run(0.5); assert.equal(t.seen('block').length, 1, 'another element does not');
});
test('ZIGZAG jinks to both sides and still arrives', () => {
  const s = shot('kira', ['frost', 'volt'], { z: 0, put: { 7: { x: 8 } } });
  let left = 0, right = 0;
  s.run(1.2, {}, () => { left = Math.min(left, s.ball.x); right = Math.max(right, s.ball.x); });
  assert.ok(right - left > 0.6, `${left} ${right}`);
  assert.equal(s.seen('goal').length, 1);
});
test('LASER flies flat, faster, at the same corner', () => {
  const s = shot('kira', ['frost', 'rune'], { z: -4, put: { 7: { x: 8 } } }), k = s.w.events.findLast(([n]) => n === 'kick')[1];
  assert.ok(Math.hypot(k.v[0], k.v[2]) > 33 && k.f === FLIGHTS.indexOf('rune'));
  s.run(0.8); assert.equal(s.seen('goal').length, 1);
});
test('every element has an impact, once per shot, and only rivals suffer', () => {
  for (const [id, h] of Object.entries(HEROES)) {
    const near = { 4: { x: 1.2, z: -24.6 }, 5: { x: -2.5, z: -23.5 }, 1: { x: 0, z: -22 }, 7: { x: 1.5, z: -25 } };
    const s = shot(id, ['frost', 'volt', 'rune'], { z: -8, h: 1.6, put: near });
    s.run(1.2);
    const hits = s.seen('impact');
    assert.equal(hits.length, 1, id + ' impacts ' + hits.length);
    assert.equal(hits[0].el, h.element); assert.equal(hits[0].fl, 'rune'); assert.equal(hits[0].s, 0);
    assert.ok(hits[0].hit.length >= 2 && hits[0].hit.every((x) => x > 3), id + ' ' + hits[0].hit);
    assert.ok(s.is(1, 'none'), 'no friendly fire');
  }
});
test('impact fires once although the ball hits the post, the wall and the net', () => {
  const s = shot('zane', ['frost', 'frost', 'frost'], { z: -5 });
  s.ball.shot.impact = 'volt';
  for (let i = 0; i < 5; i++) onImpact(s.w, s.ball, null);
  assert.equal(s.w.events.filter(([n]) => n === 'impact').length, 1);
});
test('CANNONBALL runs over a blocker and goes on', () => {
  const s = shot('kira', ['frost', 'quake'], { z: 0, put: { 4: { x: 0, z: -7 }, 7: { x: 8 } } });
  s.run(1);
  assert.ok(s.seen('status', (d) => d.s === 4 && d.st === 1).length); assert.equal(s.seen('goal').length, 1);
});
test('SPLIT sends two fakes that vanish after half a second', () => {
  const s = shot('kira', ['frost', 'boom'], { z: 6 });
  assert.equal(s.w.balls.filter((o) => o.fake).length, 2);
  s.run(0.6); assert.equal(s.w.balls.length, 1);
});
test('a frozen rival is a curling stone: shoved, he slides and knocks his friend over', () => {
  const s = scene();
  s.put(4, { x: 0, z: 0, status: 2, statusUntil: s.w.time + 2000 }); s.put(5, { x: 0, z: -4 }); s.put(0, { x: 0, z: 3 });
  s.run(1.4, { 0: { x: 0, z: -1, sprint: true } });
  assert.ok(s.b(4).z < -3.5, 'slides ' + s.b(4).z); assert.ok(s.seen('status', (d) => d.s === 5 && d.st === 1).length, 'and bowls');
  assert.ok(s.b(0).stats.shove > 2);
});
test('a friend thaws you by standing next to you', () => {
  const s = scene();
  s.put(0, { x: 0, z: 0, status: 2, statusUntil: s.w.time + 2000 }); s.put(1, { x: 1, z: 0 });
  s.run(0.6); assert.ok(s.is(0, 'none'));
});
test('cards: DOUBLE STAMP, HEAVY METAL, BANANA BOOTS, LAST LAUGH, GOLDEN SOCK', () => {
  const s = scene();
  s.put(0, { x: 0, z: 0, yaw: N, boosts: ['stamp'] }); s.put(1, { x: 0, z: -8 }); s.give(0);
  s.press(0, 'pass', { to: 1 }); s.run(1.2);
  assert.equal(s.ball.owner, 1); assert.equal(s.ball.charge, 2);
  s.press(1, 'pass', { to: 0 }); s.run(1.2); assert.equal(s.ball.charge, 3, 'the other boot counts once');
  const h = scene();
  h.put(0, { x: 0, z: 5, yaw: N, boosts: ['heavy'] }); h.put(4, { x: 0, z: 0, yaw: N }); h.give(4); h.b(4).graceUntil = 0;
  h.run(0.9, { 0: { x: 0, z: -1, sprint: true } });
  assert.equal(h.seen('boom', (d) => d.k === 'ram').length, 1); assert.notEqual(h.ball.owner, 4);
  const b = scene();
  b.put(0, { x: 0, z: 0, yaw: N, boosts: ['banana'] }); b.give(0); b.press(0, 'kick', { a: N });
  const v = b.w.events.findLast(([n]) => n === 'kick')[1].v; assert.ok(Math.abs(Math.abs(v[0] / v[2]) - Math.tan((2 * N) / 180)) < 0.01, 'drifts 2 degrees');
  const l = scene();
  l.put(4, { x: 1, z: 0, boosts: ['lastLaugh'] }); l.put(0, { x: 0, z: 0 }); l.b(4).status = 1; l.b(4).statusAt = l.w.time; l.b(4).statusUntil = l.w.time + 900; l.run(0.05);
  assert.ok(l.is(0, 'knocked'));
  const g = scene();
  g.put(0, { x: 0, z: 0, yaw: N, boosts: ['sock'] }); g.put(4, { x: 0, z: -1.1, yaw: 0 }); g.give(0); g.b(0).graceUntil = 0; g.run(0.05); assert.equal(g.b(0).sock, true);
  g.press(4, 'tackle', { a: 0 }); g.run(0.1);
  assert.ok(g.b(4).boosts.includes('sock') && !g.b(0).boosts.includes('sock'), 'the thief wears it now');
});
test('the zone list never outgrows the snapshot', () => {
  const s = scene();
  const hole = addZone(s.w, { type: ZONE.singularity, x: 0, z: 0, r: 8, seconds: 9 });
  for (let i = 0; i < 60; i++) addZone(s.w, { type: i % 2 ? ZONE.scorch : ZONE.iceLane, x: i % 9, z: 0, r: 1, d: 2, seconds: 9 });
  assert.equal(s.w.zones.length, MAX_ZONES); assert.ok(s.w.zones.includes(hole), 'important things stay');
  assert.ok(encodeSnapshot(snapshotOf(s.w)).length < 900);
});
for (const level of ['rookie', 'pro', 'legend']) test(level + ' bots use their powers, twice in the same way, and nothing breaks', () => {
  const run = () => {
    const w = createWorld({ seed: 5, time: 1e5, perTeam: 3, level }), n = {};
    fillTeams(w); startMatch(w);
    for (let i = 0; i < 60 * 70; i++) {
      step(w, 1 / 60);
      if (i % 400 === 0) for (const b of w.bodies) if (b) b.ult = 100;
      assert.ok(w.zones.length <= MAX_ZONES && w.balls.length <= 7);
      for (const [k, d] of w.events.splice(0)) if (k === 'skill' || k === 'ult') n[k + d.h] = (n[k + d.h] ?? 0) + 1;
      for (const b of w.bodies) if (b) assert.ok(Number.isFinite(b.x + b.z + b.y + b.vx + b.vz) && Math.abs(b.x) < 20 && Math.abs(b.z) < 28.6);
      for (const o of w.balls) assert.ok(Number.isFinite(o.x + o.y + o.z + o.vx + o.vy + o.vz));
    }
    return [JSON.stringify(n), encodeSnapshot(snapshotOf(w))];
  };
  const [n, text] = run();
  assert.equal(run()[1], text, 'deterministic');
  assert.ok(Object.keys(JSON.parse(n)).length >= 4, n);
});
export { ELEMENTS, gap };
