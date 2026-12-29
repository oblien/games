import test from 'node:test';
import assert from 'node:assert/strict';
import {
  base,
  blocked,
  empty,
  floor,
  resetMotion,
  spawn,
  step,
  trees,
  validPose,
} from '../mosslight/island.js';
import { takeOff, fold } from '../mosslight/sky.js';

function at(x, z) {
  return { ...spawn(), x, z, y: Math.max(-0.36, floor(x, z)) };
}
function run(
  p,
  frames,
  dx = 0,
  dz = 0,
  { data = empty(), sprint = false, dt = 1 / 60, jump = false, glide = false } = {},
) {
  for (let i = 0; i < frames; i++) {
    step(p, dx, dz, dt, jump, glide, data, 0, sprint);
    assert.ok(validPose(p));
  }
}

test('Walking accelerates and reverses with inertia, then stops within one footstep', () => {
  const p = spawn();
  run(p, 1, 0, 1);
  assert.ok(p.runSpeed > 0 && p.runSpeed < 2);
  run(p, 24, 0, 1);
  assert.ok(p.runSpeed > 7.5);
  const start = p.z;
  run(p, 1, 0, -1);
  assert.ok(p.z > start);
  run(p, 24, 0, -1);
  assert.ok(p.z < start);
  const stop = p.z;
  run(p, 24);
  assert.ok(p.z < stop && p.z > stop - 0.35);
  assert.equal(p.runSpeed, 0);
  const walk = p.walk;
  run(p, 15);
  assert.equal(p.walk, walk);
});

test('Sprint uses the same speed on diagonals and across simulation frame rates', () => {
  const distances = [];
  for (const fps of [20, 60, 120]) {
    const p = spawn();
    run(p, fps, -1, -1, { sprint: true, dt: 1 / fps });
    assert.ok(p.sprinting);
    distances.push(Math.hypot(p.x + 2, p.z - 16));
  }
  const straight = at(-2, 22);
  run(straight, 60, 0, 1, { sprint: true });
  distances.push(straight.z - 22);
  assert.ok(Math.min(...distances) > 9.9 && Math.max(...distances) < 10.1);
  assert.ok(Math.max(...distances) - Math.min(...distances) < 0.03);
});

test('Direct contact stops the stride and a glancing sprint slides around a trunk', () => {
  const tree = trees[0];
  const direct = at(tree.x, tree.z + 3);
  run(direct, 36, 0, -1, { sprint: true });
  const stop = direct.z;
  run(direct, 18, 0, -1, { sprint: true });
  assert.equal(direct.z, stop);
  assert.equal(direct.runSpeed, 0);
  assert.ok(stop > tree.z + 0.6);
  const glancing = at(tree.x + 0.25, tree.z + 3);
  for (let i = 0; i < 50; i++) {
    run(glancing, 1, 0, -1, { sprint: true });
    assert.equal(blocked(glancing.x, glancing.z, glancing.y), false);
  }
  assert.ok(glancing.z < tree.z - 2 && glancing.x > tree.x + 0.6);
});

test('A sprint cannot tunnel through a placed wall during slow frames, but can jump over a single tile', () => {
  const p = spawn(),
    data = empty();
  data.blocks.push([-2, 14, 0, 0]);
  run(p, 4, 0, -1, { data, sprint: true, dt: 0.24 });
  assert.ok(p.z >= 14.75);
  run(p, 1, 0, -1, { data, sprint: true, jump: true });
  run(p, 40, 0, -1, { data, sprint: true });
  assert.ok(p.z < 13);
  run(p, 42, 0, 0, { data });
  assert.ok(p.grounded && p.y === floor(p.x, p.z));
});

test('Walking off a ledge gives a short, single-use grace period for jumping', () => {
  const data = empty();
  data.blocks.push([-2, 16, 0, 0], [-2, 16, 1, 0]);
  for (const delay of [3, 9]) {
    const p = spawn();
    p.y = base(-2, 16) + 2;
    run(p, 9, 0, -1, { data });
    assert.ok(p.grounded && p.z < 15.5);
    run(p, delay, 0, -1, { data });
    assert.ok(!p.grounded && p.vy < 0);
    run(p, 1, 0, -1, { data, jump: true });
    assert.equal(p.vy > 0, delay === 3);
    const v = p.vy;
    run(p, 1, 0, -1, { data });
    run(p, 1, 0, -1, { data, jump: true });
    assert.ok(p.vy < v);
  }
});

test('A jump pressed just before landing is buffered once, while an early press expires', () => {
  for (const height of [0.25, 3]) {
    const p = spawn();
    p.y += height;
    p.grounded = false;
    p.vy = -4;
    run(p, 1, 0, 0, { jump: true });
    assert.ok(p.vy < 0);
    run(p, 30);
    assert.equal(!p.grounded, height < 1);
    run(p, 60);
    assert.ok(p.grounded && p.vy === 0);
  }
});

test('Swimming has longer braking distance and gliding eases a fall without cancelling it', () => {
  const swimmer = at(0, 200);
  run(swimmer, 60, 1);
  assert.ok(swimmer.swimming && swimmer.runSpeed > 4 && swimmer.runSpeed < 5);
  const start = swimmer.x;
  run(swimmer, 30);
  assert.ok(swimmer.x > start + 0.5 && swimmer.x < start + 0.85);
  const glider = spawn();
  glider.y += 12;
  glider.grounded = false;
  glider.vy = -14;
  run(glider, 1, 0, 0, { glide: true });
  assert.ok(glider.glide && glider.vy > -14 && glider.vy < -2);
  run(glider, 36, 0, -1, { glide: true });
  assert.ok(glider.glide && Math.abs(glider.vy + 1.25) < 0.01 && glider.runSpeed > 8.5);
  run(glider, 100);
  assert.ok(glider.grounded && !glider.glide);
});

test('Travel, focus resets and flight transitions discard planar speed and queued jumps', () => {
  for (const transition of ['travel', 'focus', 'flight']) {
    const p = spawn();
    run(p, 24, 0, 1, { sprint: true });
    if (transition === 'travel') Object.assign(p, at(0, 22));
    if (transition === 'focus') resetMotion(p);
    if (transition === 'flight') {
      takeOff(p);
      run(p, 8);
      fold(p);
    }
    const before = [p.x, p.z];
    run(p, 30);
    assert.deepEqual([p.x, p.z], before);
    assert.equal(p.runSpeed, 0);
    assert.equal(p.sprinting, false);
  }
  const q = spawn();
  q.y += 0.1;
  q.grounded = false;
  q.vy = -4;
  run(q, 1, 0, 0, { jump: true });
  resetMotion(q);
  run(q, 10);
  assert.ok(q.grounded);
});

test('Steep banks slow the climb while the player stays planted in both directions', () => {
  const uphill = at(20, -32),
    downhill = at(24, -32);
  assert.ok(downhill.y > uphill.y + 2);
  for (let frame = 0; frame < 31; frame++) {
    run(uphill, 1, 1);
    run(downhill, 1, -1);
    for (const p of [uphill, downhill]) {
      assert.ok(p.grounded);
      assert.equal(p.y, floor(p.x, p.z));
    }
  }
  assert.ok(uphill.runSpeed > 5 && uphill.runSpeed < 7.6 && downhill.runSpeed > 7.6);
});

test('Slides need sprint momentum, keep direction, and cannot repeat on a held key', () => {
  const finishes = [];
  for (const fps of [15, 30, 60, 120]) {
    const p = spawn(),
      data = empty(),
      dt = 1 / fps;
    step(p, 0, 1, dt, false, false, data, 0, true, true);
    assert.equal(p.sliding, false);
    run(p, fps / 3 - 1, 0, 1, { sprint: true, dt });
    const start = p.z;
    for (let i = 0; i < fps; i++) {
      step(p, 0, i === 0 ? -1 : 1, dt, false, false, data, 0, true, true);
      if (i < fps / 2) assert.equal(p.sliding, true);
      if (i > fps * 0.7) assert.equal(p.sliding, false);
      assert.ok(p.z > start);
    }
    finishes.push(p.z);
    for (let i = 0; i < fps / 2; i++) step(p, 0, 1, dt, false, false, data, 0, true, true);
    assert.equal(p.sliding, false);
    assert.ok(validPose(p));
  }
  assert.ok(Math.max(...finishes) - Math.min(...finishes) < 0.045);
});

test('A slide lifts into a long jump and stops when the player hits a tree or warps', () => {
  const data = empty();
  const p = spawn();
  run(p, 20, 0, 1, { sprint: true });
  step(p, 0, 1, 0.1, false, false, data, 0, true, true);
  assert.ok(p.sliding && p.runSpeed > 12.5);
  step(p, 0, 1, 1 / 60, true, false, data, 0, true, false);
  assert.ok(p.vy > 9 && p.runSpeed > 12 && !p.sliding);
  const t = trees[0],
    q = at(t.x, t.z + 5);
  run(q, 16, 0, -1, { sprint: true });
  step(q, 0, -1, 0.1, false, false, data, 0, true, true);
  assert.equal(q.sliding, true);
  step(q, 0, -1, 0.26, false, false, data, 0, true, false);
  assert.ok(!q.sliding && q.z > t.z + 0.6 && !blocked(q.x, q.z, q.y));
  const r = spawn();
  run(r, 16, 0, 1, { sprint: true });
  step(r, 0, 1, 0.1, false, false, data, 0, true, true);
  assert.ok(r.sliding);
  resetMotion(r);
  assert.equal(r.sliding, false);
  step(r, 0, 0, 0.1, false, false, data);
  assert.equal(r.runSpeed, 0);
});
