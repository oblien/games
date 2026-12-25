import { test } from 'node:test';
import assert from 'node:assert/strict';
import { byWater, river, empty, floor, spawn, validPose } from '../../src/rules/island.js';
import { onJumpRoad, arena, animals, targets, gates, jumps } from '../../src/rules/county.js';
import {
  countyValid,
  drive,
  driveAction,
  garage,
  nearCar,
  parked,
  releaseMissing,
  seatPlayer,
  spray,
  scoreSplash,
} from '../../src/rules/drive.js';

const [driver, rider, third] = ['a', 'b', 'c'].map((s) => s.repeat(20));
const team = [driver, rider, third];
const at = (x, z) => ({ ...spawn(), x, z, y: floor(x, z) });
const enter = (id, ride = false) => ({ kind: 'board', id, ride });
const solo = (data, cmd, p) => driveAction(data, cmd, p, 'solo', ['solo'], () => p);
const lookup = () => null;

test('Seats are exclusive, a passenger can leave, and a driver leaving parks the car', () => {
  const p = spawn(),
    q = spawn(1);
  const id = nearCar(garage, p, lookup);
  assert.equal(id, 0);
  const submit = (data, cmd, pose = p, who = driver) =>
    driveAction(data, cmd, pose, who, team, (who) => (who === driver ? p : q));
  assert.equal(submit(empty(), enter(2)), undefined);
  assert.equal(submit(empty(), enter(id, true)), undefined);
  const claimed = submit(empty(), enter(id));
  assert.equal(claimed.fleet[id].driver, driver);
  seatPlayer(p, garage[id], id);
  assert.equal(submit(claimed, enter(id), q, rider), undefined);
  p.speed = 11;
  assert.equal(submit(claimed, enter(id, true), q, rider), undefined);
  p.speed = 0;
  const shared = submit(claimed, enter(id, true), q, rider);
  assert.ok(countyValid(shared));
  assert.equal(submit(shared, enter(id, true), q, third), undefined);
  assert.equal(submit(shared, { kind: 'park' }, q, rider).fleet[id].driver, driver);
  assert.equal(releaseMissing(shared.fleet, [driver], lookup)[id].rider, null);
  Object.assign(p, { x: -2, z: 57, y: floor(-2, 57) });
  const abandoned = releaseMissing(shared.fleet, [rider], () => p);
  assert.deepEqual(abandoned[id], parked(p));
  assert.deepEqual(submit(shared, { kind: 'park' }).fleet[id], parked(p));
  assert.equal(shared.fleet[id].rider, rider);
});

test('Cruise crosses the village and sea bridges, reaches every arch and clears all three inner road jumps', () => {
  for (const id of [0, 1, 3]) {
    const c = garage[id],
      p = at(c.x, c.z);
    let data = solo(empty(), enter(id), p);
    const obstacles = garage.filter((_, i) => i !== id);
    seatPlayer(p, c, id);
    const ticks = 60 * (id === 0 ? 36 : id === 1 ? 32 : 21);
    for (let i = 0; i < ticks; i++) {
      const j = drive(p, 1 / 60, 1, 0, false, data, obstacles, true);
      assert.ok(validPose(p));
      assert.ok(p.speed > 0, 'Road blocked at ' + [p.x, p.z]);
      if (j >= 0) {
        assert.ok(!p.grounded);
        data = solo(data, { kind: 'trick', id: j }, p) ?? data;
      }
      for (const [k, g] of gates.entries())
        if (!data.stamps?.includes(k) && Math.hypot(g.x - p.x, g.z - p.z) < 5) {
          data = solo(data, { kind: 'stamp', id: k }, p);
          assert.equal(solo(data, { kind: 'stamp', id: k }, p), undefined);
        }
    }
    if (id === 3) assert.equal(data.tricks.length, jumps.length);
    else assert.equal(data.stamps.length, gates.length);
  }
});
test('Steering overrides the road guide, brakes reduce speed, and reverse is bounded', () => {
  const p = spawn(),
    data = empty();
  seatPlayer(p, garage[1], 1);
  for (let i = 0; i < 70; i++) drive(p, 1 / 60, 1, 0, false, data, []);
  const { yaw, speed } = p;
  for (let i = 0; i < 20; i++) drive(p, 1 / 60, 0, 1, true, data, []);
  assert.ok(p.yaw > yaw + 0.3 && p.speed < speed);
  for (let i = 0; i < 84; i++) drive(p, 1 / 60, -1, 0, false, data, []);
  assert.ok(p.speed < 0 && p.speed >= -10);
});

test('Water hits the closer player before a disk, stops at a wall and cannot score from a car', () => {
  const data = empty();
  const p = { ...at(arena.x, arena.z + 7), armed: true };
  const q = at(arena.x, arena.z - 1),
    dir = [0, 0, -1];
  const hit = (aim, world = data, pose = p) =>
    spray(world, pose, aim, driver, team, (id) => (id === rider ? q : null));
  assert.equal(hit(dir).target, rider);
  assert.deepEqual(scoreSplash(data, hit(dir), team).tags, [[driver, 1]]);
  assert.equal(hit(dir, { ...data, blocks: [[arena.x, arena.z + 4, 2, 0]] }).target, null);
  assert.equal(hit(dir, data, { ...p, vehicle: 0 }), undefined);
  assert.equal(hit(dir, data, { ...p, armed: false }), undefined);
  assert.equal(hit([1, 0, 1]), undefined);
  assert.equal(hit([0, NaN, -1]), undefined);
  let state = data;
  for (const [id, [x, z]] of targets.entries()) {
    const vector = [x - p.x, floor(x, z) + 0.33 - p.y, z - p.z];
    const aim = vector.map((v) => v / Math.hypot(...vector));
    const disk = spray(state, p, aim, driver, [driver], lookup);
    assert.equal(disk.target, id);
    state = scoreSplash(state, disk, [driver]);
    assert.equal(spray(state, p, aim, driver, [driver], lookup).target, null);
  }
  assert.equal(solo(state, { kind: 'refillRange' }, p).targets.length, 0);
});
test('Only nearby animals accept food, once per trail', () => {
  let data = empty();
  for (const [id, a] of animals.entries()) {
    const cmd = { kind: 'feed', id },
      p = at(a.x, a.z + 3.46);
    assert.equal(solo(data, cmd, spawn()), undefined);
    data = solo(data, cmd, p);
    assert.equal(solo(data, cmd, p), undefined);
  }
  assert.equal(data.fed.length, animals.length);
});
test('Invalid saved cars, double bookings and invalid scores are rejected', () => {
  const fleet = structuredClone(garage);
  assert.ok(countyValid({ fleet }));
  fleet[1].rider = rider;
  assert.equal(countyValid({ fleet }), false);
  fleet[1].driver = driver;
  fleet[2].driver = rider;
  assert.equal(countyValid({ fleet }), false);
  fleet[2].driver = null;
  fleet[1].x = Infinity;
  for (const bad of [
    { fleet },
    { tags: [[driver, 1000]] },
    { tricks: [99] },
    { fed: [0, 0] },
    { targets: [-1] },
    { stamps: '8' },
  ])
    assert.equal(countyValid(bad), false);
});

test('The dashboard distinguishes the jump road from the coast and the bridge approach', () => {
  assert.ok(onJumpRoad(garage[3]));
  assert.ok(!onJumpRoad(garage[1]));
  assert.ok(!onJumpRoad({ x: -2, z: 87, yaw: Math.PI }));
  assert.equal(byWater({ x: river(86), z: 86 }), false);
});
