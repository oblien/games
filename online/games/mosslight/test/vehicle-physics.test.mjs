import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { empty, floor, spawn, validPose } from '../mosslight/island.js';
import { deltaAngle, drive, garage, seatPlayer } from '../mosslight/drive.js';
import { gates, jumps, onJumpRoad } from '../mosslight/county.js';
import { coupe, particles } from '../mosslight/vehicle.js';

const world = empty();
function car(q, speed = 0) {
  const p = spawn();
  seatPlayer(p, q, 1);
  p.speed = speed;
  return p;
}
function advance(p, frames, gas, steer = 0, brake = false) {
  for (let i = 0; i < frames; i++) drive(p, 1 / 60, gas, steer, brake, world, []);
}

test('Hills change acceleration, while a stationary car holds on a grade', () => {
  const downhill = car({ x: -2, z: 50, yaw: 0 }, 20);
  const uphill = car({ x: -2, z: 50, yaw: Math.PI }, 20);
  const stopped = car(downhill);
  advance(stopped, 60, 0);
  assert.ok(stopped.speed === 0);
  assert.equal(stopped.z, 50);
  advance(downhill, 20, 1);
  advance(uphill, 20, 1);
  assert.ok(downhill.speed - uphill.speed > 0.5);
  advance(downhill, 240, 0);
  assert.ok(downhill.speed === 0);
});

test('A handbrake turn breaks traction, countersteering recovers it', () => {
  const drift = car(garage[1], 19);
  const normal = car(garage[1], 19);
  advance(drift, 21, 1, 1, true);
  advance(normal, 21, 1, 1, false);
  const slip = (p) => Math.abs(deltaAngle(p.yaw, p.slip));
  assert.ok(slip(drift) > 0.4 && slip(normal) < 0.2);
  assert.ok(drift.speed > 0 && drift.speed < normal.speed);
  advance(drift, 9, 1, -1, false);
  assert.ok(slip(drift) < 0.1);
});

test('Bridge rails let a glancing strike slide and reject a head-on impact', () => {
  const glancing = car({ x: 1.08, z: 58, yaw: Math.PI - 0.24 }, 20);
  const direct = car({ ...glancing, yaw: Math.PI / 2 }, 20);
  advance(direct, 1, 1);
  assert.ok(direct.speed < 0 && direct.x <= 1.12);
  for (let i = 0; i < 20; i++) {
    advance(glancing, 1, 1);
    assert.ok(glancing.x <= 1.12 && glancing.speed > 17);
  }
  assert.ok(glancing.z > 64);
});

test('Throttle, steering and braking in flight conserve the launch trajectory', () => {
  const p = car({ x: -2, z: 51, yaw: Math.PI }, 16);
  p.y += 2;
  p.grounded = false;
  p.vy = 2;
  const { y } = p;
  const clean = { ...p };
  advance(clean, 15, 1);
  advance(p, 15, -1, 1, true);
  assert.equal(clean.x, p.x);
  assert.equal(clean.z, p.z);
  assert.equal(p.speed, 16);
  assert.ok(Math.abs(p.y - (y + 2 * 0.25 - 10.5 * 0.25 ** 2)) < 1e-8);
  assert.ok(p.yaw > clean.yaw);
  for (let i = 0; i < 40 && !p.grounded; i++) {
    advance(p, 1, 0, 1, true);
    advance(clean, 1, 1);
  }
  assert.ok(p.grounded && clean.grounded);
  assert.equal(p.y, floor(p.x, p.z));
  assert.ok(p.speed < clean.speed);
});

test('Jump-pad takeoff and landing stay aligned across simulation rates', () => {
  function landed(fps) {
    const p = car(garage[3]);
    let launch = -1;
    for (let i = 0; i < fps * 3; i++) {
      const trick = drive(p, 1 / fps, 1, 0, false, world, [], true);
      assert.ok(validPose(p));
      if (trick >= 0) {
        assert.equal(launch, -1);
        assert.equal(trick, 0);
        launch = i;
      }
      if (launch >= 0 && p.grounded) {
        assert.ok((i - launch) / fps > 0.9);
        return p;
      }
    }
    assert.fail('Expected a jump and a landing');
  }
  const a = landed(60),
    b = landed(120);
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.12);
});

test('Every cruise start passes parked cars and clears its full circuit', () => {
  for (const [slot, start] of garage.entries()) {
    const p = spawn();
    seatPlayer(p, start, slot);
    const traffic = garage.filter((_, i) => i !== slot);
    const inner = onJumpRoad(start);
    const visited = new Set();
    for (let frame = 0; frame < 60 * 42; frame++) {
      const jump = drive(p, 1 / 60, 1, 0, false, world, traffic, true);
      assert.ok(p.speed > 0, `Car ${slot} stopped at frame ${frame}`);
      if (inner) {
        if (jump >= 0) visited.add(jump);
      } else {
        for (const [i, gate] of gates.entries()) {
          if (Math.hypot(gate.x - p.x, gate.z - p.z) < 5.63) visited.add(i);
        }
      }
    }
    assert.equal(
      visited.size,
      inner ? jumps.length : gates.length,
      `Car ${slot} missed part of the circuit`,
    );
  }
});

test('Suspension settles after touchdown and spent skid marks disappear', () => {
  const scene = new T.Scene();
  const paint = {
    solid: new T.MeshBasicMaterial(),
    flat: new T.MeshBasicMaterial(),
    leaf: new T.PointsMaterial(),
  };
  const draw = coupe(scene, paint, 1);
  const carRoot = scene.children[0],
    chassis = carRoot.children[0];
  const fx = particles(scene, paint);
  const marks = scene.children.find((obj) => obj.geometry?.attributes.birth);
  const p = car(garage[1], 18);
  draw(p, p, 1 / 60);
  p.grounded = false;
  p.y += 0.16;
  p.vy = -9;
  draw(p, p, 1 / 60);
  p.grounded = true;
  p.y = floor(p.x, p.z);
  p.vy = 0;
  p.brake = true;
  draw(p, p, 1 / 60);
  assert.ok(chassis.position.y < -0.01);
  for (let i = 0; i < 10; i++) {
    advance(p, 1, 1, 1, true);
    draw(p, p, 1 / 60);
    fx.update(1 / 60, p);
  }
  assert.ok(marks.visible);
  assert.ok(marks.geometry.attributes.position.array.every(Number.isFinite));
  p.brake = false;
  p.speed = 0;
  for (let i = 0; i < 150; i++) {
    draw(p, p, 1 / 30);
    fx.update(1 / 30, p);
  }
  assert.ok(Math.abs(chassis.position.y) < 0.001);
  assert.equal(marks.visible, false);
});
