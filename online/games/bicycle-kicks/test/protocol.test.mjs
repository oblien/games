import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encodeSnap, decodeSnap, packLaunch, unpackLaunch, roundLaunch, KID_STATES, KEEPER_STATES, LAUNCHES, PHASES, NOBODY } from '../src/protocol.js';

const kid = (i) => ({ i, x: -12.34 + i, z: 7.89 - i, yaw: i, st: 12, t: 0.42, cool: 5, hold: 9 });
const keeper = (who) => ({ who, x: -12.9, z: 1.2, st: 2, t: 0.2, dir: 1, h: 2 });
const ball = { own: NOBODY, heat: 2, dead: false, id: 77, age: 0.61, p: { x: 1.2, y: 0.3, z: -4 }, v: { x: 12.5, y: 7.1, z: -3.3 }, kind: 9, by: 3, q: 3 };
test('a full snapshot is small and survives the trip', () => {
  const s = { ph: 1, clock: 123.4, kids: [0, 1, 2, 3, 4, 5, 6, 7].map(kid), keepers: [keeper(0), keeper(1)], ball, bike: { x: 1, z: 2, yaw: 1, lean: 0.2, pop: 0.5, by: 4, speed: 8 } };
  const text = encodeSnap(s), back = decodeSnap(text);
  assert.ok(text.length < 240, text.length + ' characters');
  assert.equal(back.kids.length, 8);
  assert.ok(Math.abs(back.kids[3].x - s.kids[3].x) < 0.006 && Math.abs(back.ball.v.x - 12.5) < 0.011 && back.ball.by === 3 && back.bike.by === 4 && back.ball2 === null);
  assert.equal(decodeSnap('nonsense"'), null);
  console.log('snapshot characters, 8 kids: ' + text.length + ', 4 kids: ' + encodeSnap({ ...s, kids: s.kids.slice(0, 4), bike: null }).length);
});
test('tables fit their bits', () => {
  assert.ok(KID_STATES.length <= 32 && KEEPER_STATES.length <= 32 && LAUNCHES.length <= 32 && PHASES.length <= 16);
});
test('launches are identical on every machine', () => {
  const l = { id: 3, t0: 123456.7, p: [1.234, 0.3, -5.551], v: [22.013, 3.33, -1], kind: 'bicycle', by: 2, q: 3 }, r = roundLaunch(l);
  assert.deepEqual(unpackLaunch(JSON.parse(JSON.stringify(packLaunch(r)))), r);
  assert.ok(JSON.stringify(packLaunch(l)).length < 60);
});
