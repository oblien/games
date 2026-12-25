// Furniture and cats in motion, without a browser: no NaN in any pose, one draw path for guilty and innocent, places are handed out once.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { KINDS } from '../../src/core/tables.js';
import { MOVER } from '../../src/core/space.js';
import { POSES } from '../../src/core/wire.js';
import { buildRound } from '../../src/core/dress.js';
import { HOP, LENGTH, applyMove, applyWaddle, hopTime, writePose } from '../../src/view/motion.js';
import { advance, createGait, footfall, point, poseCat, posePatrol, posePaws, recycle } from '../../src/view/catpose.js';
import { PART, PARTS, buildPart } from '../../src/view/catkit.js';
import { INNOCENTS, SLOTS, createPropField, slotOf } from '../../src/view/props.js';
import { createLightUniforms, surfaceMaterial } from '../../src/view/surface.js';
import * as greyboxModule from '../../src/worlds/greybox/index.js';

const greybox = greyboxModule.default ?? greyboxModule.greybox ?? Object.values(greyboxModule).find((v) => v?.layout), finite = (list) => list.every(Number.isFinite);
const zero = () => ({ x: 1, y: 2, z: 3, yaw: 0.4, roll: 0, pitch: 0, sx: 1, sy: 1 });

test('movements start and end exactly where the furniture stands', () => {
  for (const type of Object.keys(LENGTH))
    for (const kind of [0, 12, 20, KINDS.length - 1]) {
      const move = { type, t0: 0, back: 0.6, aside: 0.4, from: [0, 2, 3], to: [1, 2, 3], side: 1 };
      for (let t = 0; t < LENGTH[type]; t += 0.01) {
        const p = zero();
        assert.equal(applyMove(p, move, t, kind), true);
        assert.ok(finite(Object.values(p)), type);
        assert.ok(p.sy > 0.5 && p.sy < 1.3, type + ' ' + p.sy);
      }
      const end = zero(), later = zero();
      applyMove(end, move, LENGTH[type] - 1e-4, kind);
      assert.equal(applyMove(later, move, LENGTH[type], kind), false);
      assert.deepEqual(later, zero());
      assert.ok(Math.abs(end.x - 1) + Math.abs(end.y - 2) + Math.abs(end.z - 3) < 0.02 && Math.abs(end.sy - 1) < 0.03, type + ' jumps at the end ' + JSON.stringify(end));
    }
});
test('the wave of a stomp travels, and hops are lower for bigger things', () => {
  assert.equal(hopTime(1000, 0), 1700);
  assert.ok(Math.abs(hopTime(1000, 5) - 1850) < 0.01);
  assert.ok(HOP.tiny > HOP.small && HOP.large > HOP.huge);
});
test('a pose is a clean matrix, paws lift the thing', () => {
  const m = new Float32Array(16), p = zero();
  writePose(m, 0, p);
  assert.deepEqual([m[12], m[13], m[14], m[15]], [1, 2, 3, 1]);
  assert.ok(Math.abs(m[0] - Math.cos(0.4)) < 1e-6 && Math.abs(m[2] + Math.sin(0.4)) < 1e-6, 'yaw turns to the left like the rules');
  applyWaddle(p, 1, 0.5, 'walk');
  assert.ok(p.y >= 2.06 && Math.abs(p.roll) > 0.1);
});
test('paws push backwards on the ground and swing forwards in the air', () => {
  assert.ok(footfall(0, 0.6, 0.2, 0.05)[0] < footfall(0.5, 0.6, 0.2, 0.05)[0]);
  assert.equal(footfall(0.3, 0.6, 0.2, 0.05)[1], 0);
  assert.ok(footfall(0.8, 0.6, 0.2, 0.05)[1] > 0.03);
});
test('every pose of every form is finite, connected and stands on the ground', () => {
  for (const form of ['cat', 'patrol', 'ghost'])
    for (const pose of POSES)
      for (const speed of [0, 2, 6.5]) {
        const g = createGait(1.3);
        let bones = [];
        for (let i = 0; i < 40; i++) {
          const clock = 5 + i / 20, a = { x: i * speed * 0.05, y: 0, z: 0, yaw: 0.2 * i, pose, speed, form };
          advance(g, a, clock, 0.05);
          recycle();
          bones = [];
          const out = (name, m) => (assert.ok(PART[name], 'part ' + name), assert.ok(finite([...m]), form + ' ' + pose + ' ' + name), bones.push([name, [...m]])), o = { ...a, pitch: 0.4, t: clock, tank: 0.5, blaster: 1, market: true, fly: form === 'ghost' };
          if (form === 'patrol') posePatrol(out, g, o);
          else poseCat(out, g, o);
        }
        for (const [name, m] of bones) {
          const d = Math.hypot(m[9] - 39 * speed * 0.05, m[11]);
          assert.ok(d < 1.35 && m[10] > -0.45 && m[10] < 1.25, form + ' ' + pose + ': ' + name + ' is far away ' + d + ' ' + m[10]);
          const size = Math.hypot(m[0], m[1], m[2]);
          assert.ok(size > 0.01 && size < 2.2, name + ' has size ' + size);
        }
      }
});
test('soles of standing cats are on the floor', () => {
  const g = createGait(0.3), low = (form) => {
    let y = 9;
    advance(g, { x: 0, y: 0, z: 0, yaw: 0, pose: 'idle', speed: 0, form }, 1, 0);
    recycle();
    const out = (name, m) => { if (name === 'shin' || name === 'boot') y = Math.min(y, point(m, 0, name === 'boot' ? -0.147 : -0.16, 0)[1]); };
    form === 'patrol' ? posePatrol(out, g, { x: 0, y: 0, z: 0, yaw: 0, pose: 'idle', t: 1, tank: 1 }) : poseCat(out, g, { x: 0, y: 0, z: 0, yaw: 0, pose: 'idle', t: 1 });
    return y;
  };
  assert.ok(Math.abs(low('patrol')) < 0.02, 'boots ' + low('patrol'));
  assert.ok(Math.abs(low('cat')) < 0.03, 'paws ' + low('cat'));
});
test('paws of furniture say nothing about its owner', () => {
  const list = (id) => {
    const names = [];
    recycle();
    posePaws((n) => names.push(n), { x: 0, y: 0, z: 0, yaw: 0, k: KINDS[20], amount: 1, step: 0.4, act: 'walk', t: 1, id });
    return names.join();
  };
  assert.equal(list(1), list(7));
  assert.equal(list(1).split('sock').length - 1, 4);
});
test('parts have two details and stay inside the triangle budget', () => {
  const size = (names, detail) => names.reduce((n, name) => n + buildPart(name, detail).triangles, 0);
  const cat = ['head', 'ear', 'ear', 'eye', 'eye', 'chest', 'hips', 'thigh', 'thigh', 'arm', 'arm', 'shin', 'shin', 'shin', 'shin', ...Array.from({ length: 8 }, (_, i) => 'tail' + i)], patrol = ['hooded', 'ear', 'ear', 'eye', 'eye', 'coat', 'sleeve', 'sleeve', 'cuff', 'cuff', 'boot', 'boot', 'tank0', 'water', 'glass', 'gun00', ...Array.from({ length: 8 }, (_, i) => 'tail' + i)];
  assert.ok(size(cat, 0) <= 5000 && size(cat, 1) <= 1300, 'cat ' + size(cat, 0) + ' / ' + size(cat, 1));
  assert.ok(size(patrol, 0) <= 7000 && size(patrol, 1) <= 2300, 'patrol ' + size(patrol, 0) + ' / ' + size(patrol, 1));
  assert.equal(new Set(PARTS.map(([n]) => n)).size, PARTS.length);
});

test('propfield: every thing has its own place, a hidden cat takes the same path as an innocent', () => {
  const scene = new THREE.Scene(), light = createLightUniforms(), field = createPropField(scene, light, surfaceMaterial(light));
  for (const share of field.build(greybox.kit)) assert.ok(share > 0 && share <= 1);
  const round = buildRound(greybox, 5, greybox.layout.zones.map(() => true)), frame = { moved: new Map(), drips: new Map(), movers: [], time: 1000, round }, eye = new THREE.Vector3(0, 1, 0), shown = () => field.mesh._instanceInfo.filter((i) => i.visible).length;
  field.load(round);
  field.update(frame, 1, 0.016, eye);
  assert.equal(shown(), round.props.length);
  // A cat takes the place of innocent number 7: same matrix, same geometry, same data.
  const q = round.props[7], M = field.mesh._matricesTexture.image.data, C = field.mesh._colorsTexture.image.data, info = field.mesh._instanceInfo, row = (slot) => [...M.slice(slot * 16, slot * 16 + 16), ...C.slice(slot * 4, slot * 4 + 4), info[slot].geometryIndex], before = row(7), shades = [...field.shade.instanceMatrix.array.slice(0, field.shade.count * 16)].sort();
  frame.moved.set(7, { ...q, gone: true });
  frame.movers = [{ id: 3, kind: q.kind, color: q.color, x: q.x, y: q.y, z: q.z, yaw: q.yaw, act: 'still', speed: 0, me: false }];
  field.update(frame, 1, 0.016, eye);
  assert.equal(shown(), round.props.length);
  assert.equal(info[7].visible, false);
  assert.deepEqual(row(slotOf(MOVER + 3)), before);
  assert.deepEqual([...field.shade.instanceMatrix.array.slice(0, field.shade.count * 16)].sort(), shades);
  // Water runs off both the same way.
  frame.drips.set(MOVER + 3, 4000).set(9, 4000);
  field.update(frame, 1, 0.016, eye);
  assert.equal(C[slotOf(MOVER + 3) * 4 + 2], C[9 * 4 + 2]);
  // A stomp makes both hop, hanging things do not.
  const hit = field.stomp([q.x, q.y, q.z], 1000, 5, 1.2, (ms) => ms / 1000);
  assert.ok(hit.some(([p]) => p === field.at(MOVER + 3)) && hit.every(([p]) => !p.hook));
  frame.movers = [];
  field.update(frame, 2, 0.016, eye);
  assert.equal(info[slotOf(MOVER + 3)].visible, false);
  assert.ok(INNOCENTS + 48 < SLOTS);
  field.dispose();
  assert.equal(scene.children.length, 0);
});
