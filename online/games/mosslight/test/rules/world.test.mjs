import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  activity,
  apply,
  beacons,
  bridges,
  ducklings,
  duckPosition,
  empty,
  floor,
  flock,
  nest,
  river,
  shards,
  site,
  spawn,
  step,
  surface,
  valid,
  validPose,
} from '../../src/rules/island.js';

import { countyValid, garage } from '../../src/rules/drive.js';
import { seaLimit } from '../../src/rules/sky.js';

const at = ([x, z]) => ({ x, z, y: floor(x, z) });
test('The three bridges can be walked in both directions without jumping', () => {
  for (const z of bridges)
    for (const dir of [-1, 1]) {
      const x = river(z) - 9 * dir,
        p = { ...spawn(), ...at([x, z]) };
      for (let i = 0; i < 148; i++) step(p, dir, 0, 1 / 60, false, false, empty());
      assert.ok((p.x - x) * dir > 18);
    }
});

test('Eight unique spawn points, walking, swimming, jumping and gliding', () => {
  const avatars = Array.from({ length: 8 }, (_, i) => spawn(i));
  assert.equal(new Set(avatars.map((p) => [p.x, p.z].join())).size, 8);
  assert.ok(avatars.every(validPose));
  const diver = spawn(),
    glider = spawn(),
    data = empty();
  for (let i = 0; i < 37; i++) {
    step(diver, 0, -1, 1 / 60, i === 0, false, data);
    step(glider, 0, -1, 1 / 60, i === 0, true, data);
  }
  assert.equal(glider.glide, true);
  assert.ok(glider.y > diver.y);
  for (let i = 0; i < 120; i++) step(glider, 0, 0, 1 / 60, false, false, data);
  assert.ok(glider.grounded);
  const swimmer = { ...spawn(), ...at([river(0), 0]), y: -0.36 };
  step(swimmer, 0, -1, 1 / 60, false, false, data);
  assert.ok(swimmer.z < 0 && swimmer.y === -0.36);
  for (const pose of [{ x: seaLimit + 1 }, { y: Infinity }, { yaw: 1e50 }, { walk: -1 }])
    assert.ok(!validPose({ ...diver, ...pose }));
});

test('Shard pickup and shared shrine costs are checked once per action', () => {
  let data = empty();
  const pickup = { kind: 'gem', id: 0 };
  assert.equal(activity(data, spawn()).kind, 'gem');
  assert.equal(apply(data, pickup, at([30, 31])), undefined);
  const shrine = { kind: 'light', id: 0 };
  assert.equal(apply(data, shrine, at(beacons[0])), undefined);
  for (let i = 0; i < 9; i++) {
    const cmd = { kind: 'gem', id: i };
    data = apply(data, cmd, at(shards[i]));
    assert.ok(valid(data));
    assert.equal(apply(data, cmd, at(shards[i])), undefined);
  }
  for (let i = 0; i < 3; i++) {
    const cmd = { kind: 'light', id: i };
    data = apply(data, cmd, at(beacons[i]));
    assert.equal(apply(data, cmd, at(beacons[i])), undefined);
  }
  assert.ok(valid(data));
  assert.equal(data.lights.length, 3);
});

test('Fishing requires water and limits species and quantities', () => {
  const shore = at([river(0), 0]);
  assert.equal(activity(empty(), shore).kind, 'cast');
  const cmd = { kind: 'catch', id: 2 };
  assert.equal(apply(empty(), cmd, spawn()), undefined);
  assert.equal(apply(empty(), { ...cmd, id: 9 }, shore), undefined);
  assert.deepEqual(apply(empty(), cmd, shore).fish, [0, 0, 1]);
  assert.equal(apply({ ...empty(), fish: [0, 0, 999] }, cmd, shore), undefined);
});

test('An escort is exclusive. A lost connection releases the duck and only its current guide can bring it home', () => {
  const a = 'a'.repeat(20),
    b = 'b'.repeat(20),
    both = [a, b];
  let data = empty();
  for (let i = 0; i < 3; i++) {
    const p = at(ducklings[i]),
      cmd = activity(data, p, a, both);
    assert.equal(cmd.kind, 'guide');
    data = apply(data, cmd, p, a, both);
    assert.equal(apply(data, cmd, p, b, both), undefined);
    assert.equal(flock(data, [b])[i], 0);
    assert.ok(valid(data));
    data = apply(data, cmd, p, b, [b]);
    assert.ok(duckPosition(i, b, () => spawn()).every(Number.isFinite));
    const home = activity(data, at(nest), b, both);
    assert.equal(home.kind, 'return');
    assert.equal(apply(data, home, p, b, both), undefined);
    assert.equal(apply(data, home, at(nest), a, both), undefined);
    data = apply(data, home, at(nest), b, both);
  }
  assert.deepEqual(data.ducks, [1, 1, 1]);
  assert.ok(valid(data));
});
test('Building checks reach, stale actions, occupied tiles, decorations, collision, stacking and removal', () => {
  const p = spawn();
  let data = empty();
  const command = (kind = 'add', type = 0) => ({ ...site(data, p, 0, type), kind, yaw: 0 });
  const first = command();
  assert.equal(apply(data, { ...first, x: 10 }, p), undefined);
  assert.equal(apply(data, { ...first, type: 4 }, p), undefined);
  data = apply(data, first, p);
  assert.equal(apply(data, first, p), undefined);
  assert.ok(surface(data, -2, 14) > floor(-2, 14) + 0.9);
  const walker = spawn();
  for (let i = 0; i < 35; i++) step(walker, 0, -1, 1 / 60, false, false, data);
  assert.ok(walker.z >= 14.5);
  for (let i = 1; i < 7; i++) data = apply(data, command(), p);
  assert.equal(apply(data, command(), p), undefined);
  for (let i = 0; i < 7; i++) data = apply(data, command('remove'), p);
  assert.equal(data.blocks.length, 0);
  assert.equal(apply(data, command('remove'), p), undefined);
  for (const decoration of [2, 3]) {
    data = apply(data, command('add', decoration), p);
    assert.equal(apply(data, command(), p), undefined);
    data = apply(data, command('remove'), p);
  }
});

test('An island fits in the room snapshot and rejects malformed saves', () => {
  const full = {
    ...empty(),
    blocks: Array.from({ length: 330 }, (_, i) => [-125 + (i % 19), -125 + Math.floor(i / 19), 0, 3]),
    fleet: garage.map((c, i) => ({ ...c, driver: String(i).repeat(20) })),
    stamps: [0, 1, 2, 3, 4, 5, 6, 7],
    fed: [0, 1, 2, 3, 4, 5, 6, 7],
    tricks: [0, 1, 2],
    targets: [0, 1, 2, 3, 4],
    tags: garage.map((_, i) => [String(i).repeat(20), 999]),
    picked: shards.map((_, i) => i),
    lights: [0, 1, 2],
    fish: [999, 999, 999],
    rings: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    popped: [0, 1, 2, 3, 4, 5, 6],
    chests: [0, 1, 2],
    night: true,
    bolt: [-23.99999999999, 23.3333333333, 51.124234234234],
    songs: 9999,
    beat: 4,
    loops: 9999,
    rounds: 9999,
    ducks: ['a'.repeat(20), 'b'.repeat(20), 'c'.repeat(20)],
    sigils: [0, 1, 2, 3, 4, 5],
    parked: Array.from({ length: 8 }, (_, i) => [String(i).repeat(20), 2, -1219, 133, -1021, -314, -1]),
    wounds: Array.from({ length: 8 }, (_, i) => [
      String(i).repeat(20),
      ...[0, 1, 2].map(() => [95, 1800000000000]),
    ]),
    burns: Array.from({ length: 16 }, (_, i) => [1000 + i, 1800000000000]),
  };
  assert.ok(valid(full) && countyValid(full));
  assert.ok(Buffer.byteLength(JSON.stringify(full)) < 8192);
  assert.equal(apply(full, { ...site(full, spawn(), 0, 1), kind: 'add', yaw: 0 }, spawn()), undefined);
  for (const bad of [
    { ducks: ['a', 0, 0] },
    { blocks: [[1, 0, 8, 2]] },
    { picked: [0, 0] },
    { fish: [-1, 2, 1] },
    { lights: [1] },
  ]) {
    assert.ok(!valid({ ...empty(), ...bad }));
  }
});
