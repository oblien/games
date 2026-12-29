import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { actor } from '../mosslight/actor.js';
import { spawn } from '../mosslight/island.js';
import { createTrails } from '../mosslight/trails.js';

function setup() {
  const scene = new T.Scene();
  const contacts = [];
  const model = actor(scene, 0, {
    contact(p, side, impact, speed) {
      contacts.push({ side, impact, speed });
    },
  });
  const pose = spawn();
  const update = (t) => model.update(Object.freeze({ ...pose }), pose.y, t, true);
  update(0);
  return { scene, contacts, model, pose, update };
}

test('Steps follow actual travel and stop against a wall at both 30 and 120 fps', () => {
  for (const fps of [30, 120]) {
    const { pose, update, contacts, model } = setup();
    for (let i = 1; i <= fps; i++) {
      pose.z -= 11 / fps;
      update(i / fps);
    }
    assert.deepEqual(
      contacts.map((c) => c.side),
      [-1, 1, -1, 1, -1],
    );
    assert.ok(contacts.every((c) => Math.abs(c.speed - 11) < 0.001));
    const torso = model.root.getObjectByName('torso');
    assert.ok(torso.rotation.x < -0.2);
    for (let i = 1; i <= fps; i++) update(1 + i / fps);
    assert.equal(contacts.length, 5);
    assert.ok(Math.abs(torso.rotation.x) < 0.001);
  }
});

test('Planted boots hold still while the body passes over them', () => {
  const { pose, update, model } = setup();
  const right = model.root.getObjectByName('rightBoot');
  const foot = new T.Vector3();
  const positions = [];
  for (let i = 1; i <= 160; i++) {
    pose.z -= 7.6 / 240;
    update(i / 240);
    const phase = (i / 240) * (4.5 + 7.6 * 1.1);
    if (Math.abs(phase - 2 * Math.PI) < 0.3) positions.push(right.getWorldPosition(foot).z);
  }
  assert.ok(positions.length > 8);
  assert.ok(Math.max(...positions) - Math.min(...positions) < 0.005);
});

test('A hard landing compresses then recovers once. Warps and vehicle changes never produce impacts', () => {
  const { pose, update, model, contacts, scene } = setup();
  const torso = model.root.getObjectByName('torso');
  pose.grounded = false;
  pose.vy = -10;
  pose.y += 0.5;
  update(0.05);
  pose.grounded = true;
  pose.vy = 0;
  pose.y -= 0.5;
  update(0.1);
  update(0.18);
  assert.equal(contacts[0].impact, 1);
  assert.ok(torso.position.y < 0.6);
  update(0.37);
  assert.equal(torso.position.y, 0.68);
  pose.z += 110;
  update(0.39);
  pose.vehicle = 0;
  update(0.45);
  assert.equal(model.root.visible, false);
  pose.vehicle = -1;
  pose.z -= 110;
  update(0.46);
  assert.equal(model.root.visible, true);
  assert.equal(contacts.length, 1);
  model.destroy();
  assert.equal(scene.children.length, 0);
});

test('A splash ripples on the water. Crowded effects reuse their buffers and expire', () => {
  const scene = new T.Scene();
  const trails = createTrails(scene);
  const p = { x: 120, y: -0.36, z: 110, yaw: 0 };
  trails.update(p, 0);
  trails.contact(p, 1, 1, 7);
  trails.update(p, 0.08);
  const rings = scene.children.find((c) => c.geometry.type === 'RingGeometry');
  const flecks = scene.children.find((c) => c.geometry.type === 'IcosahedronGeometry');
  assert.equal(rings.count, 2);
  assert.ok(flecks.count > 10);
  const radius = rings.instanceMatrix.getX(0);
  trails.update(p, 0.18);
  assert.ok(rings.instanceMatrix.getX(0) > radius);
  const slots = [...scene.children];
  for (let i = 0; i < 80; i++) trails.contact(p, 1, 1, 8);
  trails.update(p, 0.2);
  assert.deepEqual(scene.children, slots);
  assert.ok(scene.children.every((mesh) => mesh.count <= mesh.instanceMatrix.count));
  trails.update(p, 2);
  assert.ok(scene.children.every((mesh) => !mesh.visible));
});

test('Sliding lowers the hips and braces the boots, then blends back into a run', () => {
  const { pose, update, model } = setup();
  const torso = model.root.getObjectByName('torso');
  pose.sliding = true;
  for (let i = 1; i <= 17; i++) {
    pose.z -= 11 / 60;
    update(i / 60);
  }
  assert.ok(torso.position.y < 0.37 && torso.rotation.x > 0.25);
  for (const name of ['leftBoot', 'rightBoot']) {
    const boot = model.root.getObjectByName(name).getWorldPosition(new T.Vector3());
    assert.ok(Math.abs(boot.y - pose.y - 0.13) < 0.08);
    assert.ok(boot.z < pose.z - 0.12);
  }
  pose.sliding = false;
  for (let i = 18; i <= 38; i++) {
    pose.z -= 11 / 60;
    update(i / 60);
  }
  assert.ok(torso.position.y > 0.59 && torso.rotation.x < -0.2);
});

test('The victory crown follows the head, remains optional and reuses a single mesh', () => {
  const a = setup(),
    b = setup();
  const crown = ({ scene }) => scene.getObjectByName('Victory crown');
  assert.equal(crown(a), undefined);
  a.pose.crown = b.pose.crown = true;
  a.update(0.2);
  b.update(0.2);
  assert.ok(crown(a).visible);
  assert.equal(crown(a).geometry, crown(b).geometry);
  assert.equal(crown(a).material, crown(b).material);
  assert.ok(crown(a).geometry.attributes.position.count < 600);
  assert.ok(crown(a).geometry.attributes.position.array.every(Number.isFinite));
  const before = crown(a);
  a.pose.crown = false;
  a.update(0.4);
  assert.equal(crown(a).visible, false);
  assert.equal(crown(b).visible, true);
  a.pose.crown = true;
  a.update(0.5);
  assert.equal(crown(a), before);
});
