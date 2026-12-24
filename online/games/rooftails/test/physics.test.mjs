import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  spots,
  bridges,
  dist,
  floor,
  roofs,
  sight,
  approach,
  exitPoint,
  clear,
  blocked,
} from '../src/district.js';
import { route } from '../src/routes.js';
import { player, STEP, locomotion } from '../src/match.js';
import { Scene, InstancedMesh, PlaneGeometry, MeshBasicMaterial, Matrix4 } from 'three';
import { Batch, geometryDetail } from '../src/render.js';
import { stickVector } from '../src/controls.js';
import { clearView, cameraPath } from '../src/view.js';
test('the patrol graph reaches every container using real controller steps', () => {
  assert.equal(roofs.length, 6);
  assert.equal(spots.length, 30);
  for (const spot of spots) {
    const c = player('me', true);
    const path = route(c, spot);
    assert.ok(path.length);
    let steps = 0;
    while (path.length && steps++ < 1500) {
      const next = path[0],
        d = dist(c, next);
      if (d < 0.28) {
        path.shift();
        continue;
      }
      assert.ok(!locomotion(c, { dx: (next.x - c.x) / d, dz: (next.z - c.z) / d }, STEP));
    }
    assert.equal(path.length, 0, 'path to ' + spot.index);
    assert.ok(dist(c, spot) < 1.65);
    assert.equal(approach(c), spot.index, 'approach ' + spot.index);
    const p = exitPoint(spot.index, c);
    assert.ok(p && clear(p.x, p.y, p.z, 0.23));
    assert.equal(approach({ ...c, flying: true }), -1);
  }
});
test('all bridges can be run across uphill and downhill', () => {
  assert.equal(bridges.length, 13);
  for (const b of bridges)
    for (const d of [1, -1]) {
      const c = Object.assign(player('me'), { x: b.x, z: b.z });
      c[b.axis] -= d * (b.len / 2 + 0.24);
      c.y = floor(c.x, c.z);
      const cmd = { ['d' + b.axis]: d, sprint: true };
      for (let i = 0; i < 50 && (c[b.axis] - b[b.axis]) * d < b.len / 2 + 0.2; i++)
        assert.ok(!locomotion(c, cmd, STEP));
      assert.ok(d * (c[b.axis] - b[b.axis]) > b.len / 2, 'crossing ' + [b.x, b.z, d]);
      assert.ok(Math.abs(c.y - (d > 0 ? b.to : b.from)) < 0.08);
    }
});
test('jump, landing, stamina, roof-edge recovery and camera obstruction', () => {
  const c = player('me', true);
  locomotion(c, { jump: true }, STEP);
  assert.equal(c.grounded, false);
  for (let i = 0; i < 19; i++) locomotion(c, {}, STEP);
  assert.ok(c.y > 1.1);
  for (let i = 0; i < 50; i++) locomotion(c, {}, STEP);
  assert.equal(c.y, 0);
  for (let i = 0; i < 80; i++) locomotion(c, { dz: 1 }, STEP);
  assert.ok(c.z < 12.83 && c.y === 0);
  Object.assign(c, { x: 6.4, y: 0, z: -3 });
  let returned = false;
  for (let i = 0; i < 100; i++)
    if (locomotion(c, { dx: 1 }, STEP)) {
      returned = true;
      break;
    }
  assert.ok(returned && c.grounded && c.z < 13 && c.stun > 0);
  const a = { x: 1.9, z: 5.4, y: 0 },
    b = { x: 3.47, z: 5.4, y: 0 };
  assert.equal(sight(a, b), false);
  const raised = cameraPath(a, -Math.PI / 2, 0, 1.5);
  assert.ok(raised.amount > 0.5 && raised.pitch > 0.5);
  for (let i = 1; i <= 38; i++) {
    const t = i / 38;
    assert.ok(
      !blocked(
        a.x + (raised.x - a.x) * t,
        0.49 + (raised.y - 0.49) * t,
        a.z + (raised.z - a.z) * t,
        0.085,
        true,
      ),
    );
  }
  const wall = cameraPath({ x: -3.35, z: 2.9, y: 0 }, Math.PI / 2, 0, 1.5);
  assert.ok(wall.x > -3.8, 'camera stays on the near side of a tall shop');
  assert.equal(cameraPath(player('me', true), 0, 0.055, 1.8).amount, 1);
});

test('decorative light between camera and cat disappears and restores as one group', () => {
  const mesh = new InstancedMesh(new PlaneGeometry(), new MeshBasicMaterial(), 2);
  const lamp = {
    x: 0,
    y: 3,
    z: 2,
    radius: 0.4,
    hidden: false,
    parts: [0, 1].map((index) => ({
      mesh,
      index,
      matrix: new Matrix4().makeTranslation(0, 3 + index * 0.1, 2),
    })),
  };
  const eye = { x: 0, y: 4, z: 4 },
    cat = { x: 0, y: 1.75, z: 0 };
  assert.equal(clearView([lamp], eye, cat), true);
  assert.ok(lamp.hidden && mesh.instanceMatrix.array[13] === -500 && mesh.instanceMatrix.array[29] === -500);
  assert.equal(clearView([lamp], eye, cat), false);
  assert.equal(clearView([lamp], { ...eye, x: 6 }, cat), true);
  assert.ok(!lamp.hidden && mesh.instanceMatrix.array[13] === 3 && mesh.instanceMatrix.array[29] > 3);
});
test('stick cancels drift, walks at partial travel and clamps sprint diagonals', () => {
  assert.deepEqual(stickVector(3, 3, 44), { x: 0, y: 0, sprint: false });
  const walk = stickVector(0, 25, 44);
  assert.ok(!walk.sprint && walk.y > 0 && walk.y < 1);
  const run = stickVector(55, -56, 44);
  assert.ok(run.sprint && Math.abs(Math.hypot(run.x, run.y) - 1) < 1e-8);
});

test('adaptive geometry keeps instance attributes and restores original models at high quality', () => {
  const scene = new Scene();
  const b = new Batch(scene, {}, true);
  for (const shape of ['fur', 'tube', 'cable', 'orb', 'drum']) b.put(shape, 1, 1, 1, 1, 1, 1, 0xdeadbb);
  for (const mesh of scene.children) {
    const orig = mesh.geometry;
    geometryDetail(mesh, true);
    assert.ok(mesh.geometry.index.count <= orig.index.count * 0.6);
    for (const key of ['tint', 'detail'])
      assert.equal(mesh.geometry.getAttribute(key), orig.getAttribute(key));
    const cheap = mesh.geometry;
    geometryDetail(mesh, false);
    assert.equal(mesh.geometry, orig);
    geometryDetail(mesh, true);
    assert.equal(mesh.geometry, cheap);
  }
});
