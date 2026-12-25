// Skills and ultimates of Kira, Nova, Zane and the Warden from set scenes, with the way to beat each of them. Owner: powers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENAS } from '../src/data/arenas.js';
import { HEROES } from '../src/data/heroes.js';
import { ZONE } from '../src/protocol.js';
import { foreseePower } from '../src/sim/powers/index.js';
import { gap, scene } from './powers-scene.mjs';

const N = Math.PI, inside = (b) => Math.abs(b.x) <= 19 && Math.abs(b.z) < 26 && Math.abs(b.x) + Math.abs(b.z) < 19 + 26 - 4.2 + 0.1;

test('FROST DASH takes the ball 7.5 m along and leaves slippery ground', () => {
  const s = scene({ 0: 'kira' });
  s.put(0, { x: 0, z: 5, yaw: N }); s.give(0);
  assert.ok(s.press(0, 'skill'));
  s.run(0.7);
  assert.ok(Math.abs(s.b(0).z + 2.5) < 0.6, 'z ' + s.b(0).z);
  assert.equal(s.ball.owner, 0);
  const lane = s.w.zones.find((z) => z.type === ZONE.iceLane);
  assert.ok(lane && Math.abs(lane.d - 3.75) < 0.1);
  assert.equal(s.press(0, 'skill'), false, 'cooldown');
  s.put(4, { x: 0, z: 1 }); s.run(0.05);
  assert.ok(s.b(4).dyn.grip < 0.2, 'a rival slips');
  s.put(4, { x: 0, z: 1, y: 0.5, vy: 1 }); s.run(0.02);
  assert.equal(s.b(4).dyn.grip, 1, 'in the air he does not');
  s.run(4); assert.equal(s.w.zones.length, 0);
});
test('VOID BLINK goes through people, keeps the ball, and the guest foresees the same spot', () => {
  const s = scene({ 0: 'nova' });
  s.put(0, { x: 0, z: 5, yaw: N }); s.put(4, { x: 0, z: 3 }); s.give(0);
  const guess = foreseePower('nova', 'skill', s.b(0), N, 1);
  s.press(0, 'skill', { a: N, d: 1 });
  assert.ok(gap(s.b(0), guess.jumpTo) < 0.01);
  assert.ok(Math.abs(s.b(0).z + 0.5) < 0.05);
  s.run(0.2); assert.equal(s.ball.owner, 0);
});
test('VOID BLINK never leaves the pitch', () => {
  for (let i = 0; i < 400; i++) {
    const s = i % 40 ? test.s : (test.s = scene({ 0: 'nova' })), a = ARENAS.colosseum;
    const x = Math.sin(i * 1.7) * (a.halfW - 0.5), z = Math.cos(i * 2.3) * (a.halfL - 0.5);
    s.put(0, { x, z, skillAt: 0, status: 0, dash: null });
    s.press(0, 'skill', { a: i * 0.41, d: (i % 11) / 10 });
    assert.ok(inside(s.b(0)), `${i}: ${s.b(0).x} ${s.b(0).z}`);
    s.run(1 / 60); assert.ok(inside(s.b(0)));
  }
});
test('VOID BLINK next to a carrier robs him after 0.35 s, a quick pass saves the ball', () => {
  for (const passes of [false, true]) {
    const s = scene({ 0: 'nova' });
    s.put(0, { x: 0, z: 0 }); s.put(4, { x: 0, z: -5.2 }); s.put(5, { x: 8, z: -5 }); s.give(4);
    s.press(0, 'skill', { a: N, d: 0.8 });
    s.run(0.2);
    assert.equal(s.ball.owner, 4, 'not at once');
    assert.equal(s.seen('skill')[0].prey, 4, 'everybody sees whom she wants to rob');
    if (passes) s.press(4, 'pass', { to: 5 });
    s.run(0.25);
    assert.equal(s.seen('steal').length, passes ? 0 : 1);
    if (!passes) assert.equal(s.ball.owner, 0);
  }
});
test('VOLT SURGE runs 12.5 m/s for free and zaps two rivals at most', () => {
  const s = scene({ 0: 'zane' });
  s.put(0, { x: 0, z: 14, yaw: N, flux: 40 });
  s.put(4, { x: 0.2, z: 8 }); s.put(5, { x: 0.2, z: 3 }); s.put(6, { x: 0.2, z: -2 }); s.give(4);
  s.press(0, 'skill', { a: N });
  let top = 0;
  s.run(1.9, { 0: { x: 0, z: -1, sprint: true } }, () => { top = Math.max(top, Math.hypot(s.b(0).vx, s.b(0).vz)); });
  assert.ok(top > 12.2 && top < 13, 'top speed ' + top);
  assert.ok(s.b(0).flux >= 39, 'no energy lost');
  assert.equal(s.seen('boom', (d) => d.k === 'zap').length, 2);
  assert.equal(s.seen('steal', (d) => d.how === 'power' && d.from === 4).length, 1);
  assert.notEqual(s.ball.owner, 4);
  s.run(0.3, { 0: { x: 0, z: -1, sprint: false } });
  assert.equal(s.b(0).surge, null);
  assert.ok(s.b(0).dyn.spd === 1);
});
test('Hop over VOLT SURGE and nothing happens', () => {
  const s = scene({ 0: 'zane' });
  s.put(0, { x: 0, z: 5, yaw: N }); s.put(4, { x: 0.3, z: 0 }); s.give(4);
  s.press(0, 'skill', { a: N });
  s.run(0.1, { 0: { x: 0, z: -1 } }); s.press(4, 'hop'); s.run(0.6, { 0: { x: 0, z: -1 } });
  assert.equal(s.ball.owner, 4); assert.ok(s.is(4, 'none'));
});
test('CRYO VORTEX freezes who stays, spares who leaves in the wind-up, and brings the loose ball', () => {
  const s = scene({ 0: 'kira' });
  s.put(0, { x: 0, z: 0, ult: 100 }); s.put(4, { x: 4, z: 0 }); s.put(5, { x: -6.9, z: 0, yaw: -N / 2 }); s.put(1, { x: 2, z: 2 });
  Object.assign(s.ball, { x: 3, z: 3 });
  assert.ok(s.press(0, 'ult'));
  const up = s.seen('ult'); s.run(0.45, { 5: { x: -1, z: 0, sprint: true } });
  assert.ok(s.is(4, 'none'), 'nothing before the wind-up is over'); assert.equal(up.length, 0);
  s.run(0.12, { 5: { x: -1, z: 0, sprint: true } });
  assert.ok(s.is(4, 'frozen')); assert.ok(s.is(5, 'none'), 'he ran out of the circle'); assert.ok(s.is(1, 'none'), 'friends stay warm');
  assert.equal(s.ball.owner, 0);
  assert.ok(s.w.zones.some((z) => z.type === ZONE.iceFloor));
  s.run(2.1); assert.ok(s.is(4, 'none'), 'thawed after 2 s');
});
test('VOID SINGULARITY pulls, robs, throws out, and the ball goes to Nova', () => {
  const s = scene({ 0: 'nova' });
  s.put(0, { x: 0, z: 10, ult: 100 }); s.put(4, { x: 1.5, z: 0 }); s.put(5, { x: -5, z: 2 }); s.give(4, 2);
  s.press(0, 'ult', { a: N, d: 10 / 12 });
  s.run(0.6);
  const hole = s.w.zones.find((z) => z.type === ZONE.singularity);
  assert.ok(hole && Math.hypot(hole.x, hole.z) < 0.2, 'where the marker was');
  const d = gap(s.b(5), hole); s.run(0.7);
  assert.ok(gap(s.b(5), hole) < d - 2, 'pulled'); assert.equal(s.ball.owner, -1, 'the ball is torn away');
  s.run(0.65); assert.ok(s.is(5, 'knocked') && s.is(4, 'knocked'), 'thrown out');
  s.run(0.8);
  assert.equal(s.ball.owner, 0, 'ends at her feet'); assert.equal(s.ball.charge, 2, 'with its charge');
  assert.equal(s.seen('boom', (e) => e.k === 'collapse').length, 1);
});
test('A Flux Leap carries you out of the hole, walking does not', () => {
  const far = [false, true].map((leap) => {
    const s = scene({ 0: 'nova' });
    s.put(0, { x: 0, z: 11, ult: 100 }); s.put(4, { x: 4.5, z: 0, yaw: N / 2 });
    s.press(0, 'ult', { a: N, d: 11 / 12 }); s.run(0.45, { 4: {} });
    const stick = { 4: { x: 1, z: 0, sprint: leap } };
    s.run(0.1, stick); if (leap) s.press(4, 'hop'); s.run(1.25, stick);
    return s.b(4).x;
  });
  assert.ok(far[1] > far[0] + 2.5 && far[1] > 8, far.join());
});
test('THUNDERSTRIKE: faster, not knocked by slides, one shot of 38 m/s that zaps the Warden', () => {
  const s = scene({ 0: 'zane' });
  s.put(0, { x: 0, z: -6, yaw: N, ult: 100 }); s.give(0);
  s.press(0, 'ult'); s.run(0.4);
  assert.ok(s.b(0).dyn.spd > 1.25);
  s.press(0, 'kick', { a: N, h: 0.3 });
  const kick = s.w.events.findLast(([n]) => n === 'kick')[1], v = Math.hypot(kick.v[0], kick.v[2]);
  assert.ok(Math.abs(v - 38) < 0.1 && kick.th, 'the event tells the true speed ' + v);
  s.run(0.8);
  assert.ok(s.seen('boom', (d) => d.k === 'zap' && d.hit === 7).length === 1 || s.seen('goal').length, 'the Warden feels it');
  s.give(0); s.press(0, 'kick', { a: N, h: 0.3 });
  const next = s.w.events.findLast(([n]) => n === 'kick')[1];
  assert.ok(Math.hypot(next.v[0], next.v[2]) < 32, 'only one');
});
test('An interrupted wind-up gives most of the charge back', () => {
  const s = scene({ 0: 'kira' });
  s.put(0, { x: 0, z: 0, ult: 100 }); s.press(0, 'ult'); s.run(0.2);
  s.w.bodies[0].status = 1; s.w.bodies[0].statusUntil = s.w.time + 500; s.run(0.5);
  assert.ok(s.b(0).ult >= 60 && s.b(0).casting === null && s.w.zones.length === 0);
});
test('ROCKET FIST punches a rival over or the ball away, GIANT MITTS hold a hot ball', () => {
  const s = scene();
  s.put(3, { x: 0, z: 24 }); s.put(4, { x: 0, z: 18 }); s.give(4);
  s.press(3, 'skill', { a: N });
  s.run(0.15); assert.ok(s.is(4, 'none')); s.run(0.4);
  assert.ok(s.is(4, 'knocked')); assert.notEqual(s.ball.owner, 4);
  const t = scene();
  Object.assign(t.ball, { x: 0, y: 0.4, z: 19, looseAt: 0 }); t.put(3, { x: 0, z: 24 }); t.press(3, 'skill', { a: N }); t.run(0.45);
  assert.ok(t.ball.vz < -12, 'away from the goal');
  const m = scene();
  m.put(3, { x: 0, z: 24.4, ult: 100 }); m.press(3, 'ult'); m.run(0.3);
  assert.ok(m.b(3).mittsUntil > m.w.time && m.w.zones.some((z) => z.type === ZONE.mitts && z.by === 3));
  Object.assign(m.ball, { x: 0.5, y: 0.8, z: 14, vx: 0, vy: 1, vz: 19, shot: { by: 4, charge: 2, at: m.w.time, x: 0, z: 8, els: ['frost'], flight: null, impact: null, from: -1, kmh: 70 }, last: 4, looseAt: m.w.time });
  m.run(0.9); assert.equal(m.ball.owner, 3, 'held');
});
test('After a status you are immune for a second', () => {
  const s = scene({ 0: 'kira', 1: 'zane' });
  s.put(0, { x: 0, z: 0, ult: 100 }); s.put(4, { x: 4, z: 0 });
  s.press(0, 'ult'); s.run(0.6); assert.ok(s.is(4, 'frozen'));
  for (let i = 0; i < 8; i++) s.press(4, 'mash');
  s.run(1.5); assert.ok(s.is(4, 'none'), 'mashing helps');
  s.put(1, { x: 0, z: 0, skillAt: 0, yaw: N / 2 }); s.put(4, { x: 2.5, z: 0 });
  s.press(1, 'skill', { a: N / 2 }); s.run(0.4, { 1: { x: 1, z: 0 } });
  assert.ok(s.is(4, 'none'), 'the surge runs past him');
});
test('Every skill and ultimate has an instant part for the guest', () => {
  for (const id of [...Object.keys(HEROES), 'warden']) for (const kind of ['skill', 'ult']) { const f = foreseePower(id, kind, { x: 0, z: 0, yaw: 0 }, 0, 1); assert.ok(f && f.act > 0 && f.seconds > 0, id + ' ' + kind); }
});
