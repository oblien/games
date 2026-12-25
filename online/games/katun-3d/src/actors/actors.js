// ACTORS. Everything alive, everything carried, homes and stations. SKELETON: one villager model, one sheep, one dog, plain goods.
// docs/PLAN.md section 6 lists the templates, the dye slots and the poses for every entry of BODY_MODES, ANIMAL_MODES and BEAST_MODES.
import { InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from 'three';
import { createRigBatch } from './rig-batch.js';
import { FINISH, lcg, MeshBuilder } from '../engine/kit.js';
import { makeAnimal } from '../engine/animal.js';
import { makePerson } from '../engine/person.js';
import { addHaystack } from '../engine/buildings.js';
import { LOADS } from '../data/rules.js';

const UP = new Vector3(0, 1, 0);

/** @param {import('../world/world.js').World} world */
export function createActors(world) {
  const { ink } = world, land = { winter: false, summer: true, autumn: false, rand: lcg(3), hues: [0xd7b45a, 0xc49a45, 0xe6cb7a], light: 0xe6cb7a };
  const people = createRigBatch(ink, () => makePerson(new Object3D(), ink, false, false, 0xb23a2a, true), { max: 12 });
  const ewes = createRigBatch(ink, () => makeAnimal(new Object3D(), ink, false, 0), { max: 22 });
  const lambs = createRigBatch(ink, () => makeAnimal(new Object3D(), ink, false, 1, true), { max: 8 });
  const dogs = createRigBatch(ink, () => makeAnimal(new Object3D(), ink, true, 0), { max: 12 });
  const cast = { bodies: new Map(), animals: new Map(), beasts: new Map() };
  const goods = Object.fromEntries(['hay', 'log', 'stone', 'wheel', 'milk', 'snowball'].map((kind) => [kind, goodsMesh(ink, kind, land)]));
  const m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3();
  let clock = 0;

  /** Put rows of the view onto members of a batch. Members of vanished rows go back. */
  function dress(rows, batchOf, map, scaleOf, view, dt) {
    for (const [id, one] of map) if (!rows.has(id)) {
      one.batch.remove(one.rig);
      map.delete(id);
    }
    for (const [id, row] of rows) {
      const batch = batchOf(row);
      let one = map.get(id);
      if (one && one.batch !== batch) {
        one.batch.remove(one.rig);
        one = null;
      }
      if (!one) {
        const rig = batch.add();
        if (!rig) continue;
        map.set(id, (one = { batch, rig }));
      }
      const { root } = one.rig;
      root.scale.setScalar(scaleOf(row));
      root.position.set(row.x, view.ground.walk(row.x, row.z, view.el) + row.up, row.z);
      root.rotation.set(row.mode === 'down' || row.mode === 'air' ? -1.4 : 0, row.yaw, 0, 'YXZ');
      one.rig.show = row.mode !== 'lost';
      if (dt) one.rig.pose(clock, 0, 0);
    }
  }
  function put(kind, x, y, z, yaw, size = 1) {
    const mesh = goods[kind];
    if (!mesh || mesh.count >= 64) return;
    mesh.setMatrixAt(mesh.count++, m.compose(p.set(x, y, z), q.setFromAxisAngle(UP, yaw), s.setScalar(size)));
  }
  return {
    /** @param {import('../net/client.js').View} view @param {number} dt seconds, 0 while the picture is frozen */
    update(view, dt) {
      clock += dt;
      dress(view.bodies, () => people, cast.bodies, (r) => (r.info.v === 0 ? 0.88 : r.info.v === 1 ? 1.16 : 1), view, dt);
      dress(view.animals, (r) => (r.info.kind === 'lamb' ? lambs : ewes), cast.animals, (r) => (r.info.kind === 'bato' ? 1.35 : r.info.kind === 'zvonko' ? 1.15 : 1), view, dt);
      dress(view.beasts, () => dogs, cast.beasts, (r) => (r.kind === 'bear' ? 2.6 : r.kind === 'grey' ? 1.5 : 1.1), view, dt);
      for (const mesh of Object.values(goods)) mesh.count = 0;
      for (const i of view.items.values()) put(i.kind, i.x, view.ground.walk(i.x, i.z, view.el) + i.up, i.z, i.yaw);
      for (const b of view.bodies.values()) if (b.n && !LOADS[b.load]?.alive) {
        const y = view.ground.walk(b.x, b.z, view.el) + b.up;
        for (let i = 0; i < b.n; i++) put(b.load, b.x - Math.sin(b.yaw) * 0.42, y + 1 + i * 0.42, b.z - Math.cos(b.yaw) * 0.42, b.yaw + i, 0.8);
      }
      for (const mesh of Object.values(goods)) {
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
      }
      for (const b of [people, ewes, lambs, dogs]) b.update();
    },
    /** @param {string} name one of EVENTS @param {any} data @param {import('../net/client.js').View} view */
    event(name, data, view) {},
    /** Head of a villager in the world, for name tags and bubbles */
    head(row, view, out = {}) {
      out.x = row.x;
      out.y = view.ground.walk(row.x, row.z, view.el) + row.up + 1.95;
      out.z = row.z;
      return out;
    },
    quality(level) {},
  };
}
function goodsMesh(ink, kind, land) {
  const b = new MeshBuilder();
  if (kind === 'hay') addHaystack(b, land, 0.32);
  else if (kind === 'log') {
    b.finish = FINISH.plank;
    b.rod([-0.55, 0.2, 0], [0.55, 0.2, 0], 0.17, 0.16, 0x7b5434, 9, 0xd8b27c);
  } else if (kind === 'wheel') {
    b.finish = FINISH.plaster;
    b.rod([-0.16, 0.42, 0], [0.16, 0.42, 0], 0.42, 0.42, 0xe9bd55, 18, 0xf4d98a);
  } else if (kind === 'milk') {
    b.finish = FINISH.plank;
    b.rod([0, 0, 0], [0, 0.4, 0], 0.17, 0.21, 0x9a6a3c, 11, 0xf6f1e2);
  } else {
    b.finish = FINISH.limestone;
    b.oval(0, 0.2, 0, 0.3, 0.24, 0.27, kind === 'snowball' ? 0xf4f8fb : 0xaaa79c, 8, 5);
  }
  const made = b.mesh(new Object3D(), ink.mat.stone), mesh = new InstancedMesh(made.geometry, ink.mat.stone, 64);
  mesh.frustumCulled = false;
  mesh.count = 0;
  ink.cast.add(mesh);
  return mesh;
}
/** @typedef {ReturnType<typeof createActors>} Actors */
