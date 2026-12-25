import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, empty, valid, validPose, footing } from '../../src/rules/island.js';
import { dragons, atNest, shrines, nextShrine, dragonCeiling } from '../../src/rules/dragon-lands.js';
import { saddle, rush, flap, breath, awaken, dragonStep } from '../../src/rules/dragon-flight.js';

const start = (i) => ({ ...spawn(), x: dragons[i].x, y: 11, z: dragons[i].z + 7.26 });
function simulate(p, n, data, x = 0, z = 0, vertical = 0) {
  for (let i = 0; i < n; i++) {
    dragonStep(p, x, z, 1 / 60, vertical, data);
    assert.ok(validPose(p));
  }
}
test('Mounting requires a roost. All three dragons climb, turn, dash, hover and land', () => {
  const data = empty();
  assert.equal(saddle(spawn()), false);
  assert.equal(saddle({ ...start(1), vehicle: 0 }), false);
  for (const [i, d] of dragons.entries()) {
    const p = start(i);
    assert.equal(atNest(p), i);
    assert.ok(saddle(p));
    assert.equal(p.dragon, i);
    assert.equal(atNest(p), -1);
    simulate(p, 100, data);
    assert.ok(Math.abs(p.y - d.y - 10) < 0.1);
    simulate(p, 360, data, 0, 0, 1);
    assert.ok(p.y <= dragonCeiling && p.y > dragonCeiling - 0.1);
    assert.ok(rush(p));
    assert.equal(rush(p), false);
    simulate(p, 21, data, 1, 0);
    assert.ok(p.x > d.x && p.bank < 0);
    flap(p);
    simulate(p, 510, data);
    assert.ok(!p.flying && p.grounded);
    assert.ok(Math.abs(p.y - Math.max(0.04, footing(data, p.x, p.z, p.y))) < 0.02);
    flap(p);
    simulate(p, 75, data);
    assert.ok(p.flying && !p.grounded);
  }
});
test('Flying to both shrines in each district activates all six once and forms a continuous ice crossing', () => {
  let data = empty();
  assert.ok(footing(data, 0, -300, 15) < 0);
  for (const [i] of dragons.entries()) {
    const p = start(i);
    saddle(p);
    simulate(p, 110, data);
    const cast = () => {
      const expected = nextShrine(data, p);
      const shot = breath(data, p, 0, 0.23);
      assert.equal(shot.mark, expected);
      data = awaken(data, shot);
      assert.ok(valid(data));
      assert.equal(awaken(data, shot), undefined);
    };
    cast();
    simulate(p, 145, data, 0, -1);
    simulate(p, 31, data);
    cast();
    assert.equal(nextShrine(data, p), -1);
  }
  assert.equal(data.sigils.length, shrines.length);
  for (let z = -275; z >= -325; z -= 0.25) assert.ok(footing(data, 0, z, 12) >= 10);
});
test('The host checks direction, range, the dragon element, obstacles and hostile input', () => {
  const p = start(0),
    data = empty();
  assert.equal(breath(data, p, 0, 0), undefined);
  saddle(p);
  assert.equal(breath(data, p, NaN, 0), undefined);
  assert.equal(breath(data, p, 0, Infinity), undefined);
  assert.equal(breath(data, p, Math.PI, 0).mark, -1);
  assert.equal(breath(data, { ...p, z: -210 }, 0, 0).mark, -1);
  assert.equal(breath(data, { ...p, dragon: 1 }, 0, 0).mark, -1);
  const towerShot = breath(data, { ...p, x: -16, z: -294, y: 2 }, 0, 0);
  assert.equal(towerShot.mark, -1);
  assert.ok(towerShot.end[2] > -300);
  for (const bad of [
    { dragon: 3 },
    { dragon: 1.9 },
    { wingSpeed: -1 },
    { vehicle: 0 },
    { armed: true },
    { y: 90 },
    { x: 360 },
  ])
    assert.ok(!validPose({ ...p, ...bad }));
  for (const ids of [[0, 0], [-1], [6], ['1'], 0]) assert.equal(valid({ ...data, sigils: ids }), false);
});
