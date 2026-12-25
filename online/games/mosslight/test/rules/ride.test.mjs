import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, empty } from '../../src/rules/island.js';
import { drive, garage, seatPlayer } from '../../src/rules/drive.js';
import { acceptDrive, advanceDrive, driveSample, followCar, needsDrive } from '../../src/rules/ride.js';
import { makeDrive, replay } from './ride-replay.mjs';

const world = empty();
const input = { throttle: 1, wheel: 0, slide: false, cruise: true };
function sample(time = 1) {
  const p = spawn();
  seatPlayer(p, garage[1], 1);
  p.speed = 21;
  return driveSample(p, time, input, true);
}

test('Remote car follows the road and jumps despite burst delivery at 30, 60 and 120 fps', () => {
  for (const car of [1, 3]) {
    const trip = makeDrive({ car }),
      previous = makeDrive({ car, physics: false });
    assert.ok(trip.samples.length < previous.samples.length / 2);
    for (const fps of [30, 60, 120]) {
      const current = replay(trip, fps),
        baseline = replay(previous, fps);
      assert.equal(current.jumping, car === 3);
      assert.ok(current.p95SpeedError < 0.4);
      assert.ok(current.p95SpeedError < baseline.p95SpeedError / 10);
      assert.ok(current.maxPositionError < 0.2);
      assert.ok(current.p95BehindDriverMs < 170);
      assert.ok(current.peakYawRate < 1);
    }
  }
});

test('Control changes, a collision, pausing and stopping are immediate. A parked car stays quiet.', () => {
  const q = sample();
  const next = { ...q, at: 1.07 };
  assert.ok(!needsDrive(q, next));
  assert.ok(needsDrive(q, { ...next, at: 1.2 }));
  for (const field of [
    { throttle: -1 },
    { wheel: -0.5 },
    { slide: true },
    { cruise: false },
    { brake: true },
    { grounded: false },
    { speed: -2 },
    { vehicle: 2 },
  ])
    assert.ok(needsDrive(q, { ...next, ...field }));
  const stopped = driveSample(q, 1.08, input, false);
  assert.ok(needsDrive(q, stopped));
  assert.equal(stopped.speed, 0);
  assert.equal(stopped.throttle, 0);
  assert.ok(!needsDrive(stopped, { ...stopped, at: 10 }));
  assert.ok(needsDrive(stopped, { ...q, at: 11 }));
});

test('Passenger mirrors one pose, keeps the sample immutable and holds when the driver goes away', () => {
  const peer = { pose: spawn() },
    passenger = spawn(1);
  const original = Object.freeze(sample());
  assert.ok(acceptDrive(peer, original, 121));
  const pending = structuredClone(peer.pending);
  for (let i = 0; i < 120; i++) {
    advanceDrive(peer, 1 / 60, world);
    followCar(passenger, peer.pose);
    for (const k of ['x', 'y', 'z', 'yaw', 'steer', 'speed', 'brake', 'grounded', 'vy', 'vehicle'])
      assert.equal(passenger[k], peer.pose[k]);
  }
  assert.deepEqual(pending, peer.pending);
  const { x, z, y, yaw } = passenger;
  const travelled = Math.hypot(x - pending.x, z - pending.z);
  assert.ok(travelled > 6 && travelled < 9);
  assert.ok(passenger.speed < 0.01);
  for (let i = 0; i < 60; i++) advanceDrive(peer, 1 / 60, world);
  for (const [k, v] of Object.entries({ x, y, z, yaw })) assert.ok(Math.abs(peer.pose[k] - v) < 0.00001);
  const next = { ...sample(3.1), x: 30, z: 70 };
  assert.ok(acceptDrive(peer, next, 124.1));
  assert.equal(peer.pose.x, next.x);
  assert.equal(peer.pose.z, next.z);
});

test('Invalid values and older samples leave the last good anchor intact', () => {
  const peer = { pose: spawn() };
  assert.ok(acceptDrive(peer, sample(), 1));
  const current = peer.pending;
  for (const patch of [
    { at: 0.98 },
    { at: Infinity },
    { slip: NaN },
    { speed: 80 },
    { wheel: 2 },
    { throttle: -5 },
    { vehicle: -1 },
    { vy: 100 },
    { moving: 1 },
    { slide: 'no' },
    { cruise: null },
    { x: 9000 },
  ]) {
    assert.ok(!acceptDrive(peer, { ...sample(1.05), ...patch }, 1.05));
    assert.equal(peer.pending, current);
  }
  for (let i = 1; i < 50; i++) assert.ok(acceptDrive(peer, sample(1 + i * 0.01), 1.05));
  assert.ok(peer.ride.future.length <= 8);
});

test('Slow render frames trigger earlier checkpoints and a bounded prediction window', () => {
  const q = sample();
  const next = { ...q, at: 1.13 };
  assert.equal(needsDrive(q, next, 1 / 60), false);
  assert.equal(needsDrive(q, next, 0.13), true);
  const peer = { pose: spawn() };
  acceptDrive(peer, q, 5);
  acceptDrive(peer, sample(1.3), 5.3);
  assert.equal(peer.ride.horizon, 0.46);
  for (let i = 0; i < 10; i++) advanceDrive(peer, 0.2, world);
  assert.ok(peer.ride.clock <= 1.3 + 0.46);
});

test('Handbrake turn, reverse and release converge to the driver’s parked pose', () => {
  const car = spawn(),
    peer = { pose: spawn() },
    queue = [];
  seatPlayer(car, garage[1], 1);
  let last,
    turned = false,
    reversed = false,
    braking = false,
    lastSample;
  for (let frame = 0; frame < 360; frame++) {
    const dt = 1 / 60,
      now = frame * dt;
    const slide = frame >= 70 && frame < 90;
    const stick = {
      throttle: frame < 70 ? 1 : frame >= 90 && frame < 150 ? -1 : 0,
      wheel: slide ? 1 : 0,
      slide,
      cruise: false,
    };
    car.brake = slide || stick.throttle * Math.sign(car.speed) < 0;
    drive(car, dt, stick.throttle, stick.wheel, stick.slide, world, []);
    if (frame % 4 === 0) {
      const q = driveSample(car, now, stick, true);
      if (needsDrive(last, q)) {
        queue.push({ due: frame + 4, q });
        last = q;
        lastSample = now;
      }
    }
    while (queue[0]?.due <= frame) assert.ok(acceptDrive(peer, queue.shift().q, now - dt));
    if (!peer.pending) continue;
    advanceDrive(peer, dt, world);
    turned ||= peer.pose.steer > 0.6;
    braking ||= peer.pose.brake;
    reversed ||= peer.pose.speed < -2;
    assert.ok(Math.hypot(peer.pose.x - car.x, peer.pose.z - car.z) < 4);
  }
  assert.ok(turned && reversed && braking);
  assert.ok(lastSample < 4.5);
  assert.ok(Math.hypot(peer.pose.x - car.x, peer.pose.z - car.z) < 0.001);
  assert.ok(Math.abs(peer.pose.speed) < 0.01);
});

test('A stalled driver lets the passenger coast to the distance limit without a sudden stop', () => {
  const peer = { pose: spawn() };
  acceptDrive(peer, sample(), 1);
  const steps = [];
  for (let frame = 0; frame < 60; frame++) {
    const { x, z } = peer.pose;
    advanceDrive(peer, 1 / 60, world);
    steps.push(Math.hypot(peer.pose.x - x, peer.pose.z - z));
  }
  assert.ok(steps[17] > 0.3);
  assert.ok(steps[22] < steps[20] && steps[22] > 0.05);
  assert.ok(steps[32] < 0.01);
  assert.ok(steps[59] < 0.0001);
  assert.ok(peer.ride.clock <= 1.32);
});
