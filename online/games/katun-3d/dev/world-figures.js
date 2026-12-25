// WORLD. Stand-ins for src/actors: one villager, one sheep, one dog. Used by dev/world-look.mjs with --plain, so the stage can be
// photographed and measured while the real figures are being rebuilt.
import { Object3D } from 'three';
import { createRigBatch } from '../src/actors/rig-batch.js';
import { makeAnimal } from '../src/engine/animal.js';
import { makePerson } from '../src/engine/person.js';

export function createActors(world) {
  const { ink } = world, sets = {
    bodies: createRigBatch(ink, () => makePerson(new Object3D(), ink, false, false, 0xb23a2a, true), { max: 12 }),
    animals: createRigBatch(ink, () => makeAnimal(new Object3D(), ink, false, 0), { max: 32 }),
    beasts: createRigBatch(ink, () => makeAnimal(new Object3D(), ink, true, 0), { max: 12 }),
  }, shown = { bodies: new Map(), animals: new Map(), beasts: new Map() };
  let clock = 0;
  return {
    update(view, dt) {
      clock += dt;
      for (const key of Object.keys(sets)) {
        for (const [id, rig] of shown[key]) if (!view[key].has(id)) {
          sets[key].remove(rig);
          shown[key].delete(id);
        }
        for (const [id, row] of view[key]) {
          let rig = shown[key].get(id);
          if (!rig) {
            if (!(rig = sets[key].add())) continue;
            shown[key].set(id, rig);
          }
          rig.root.scale.setScalar(key === 'bodies' ? 1.2 : row.info?.kind === 'lamb' ? 0.65 : row.kind === 'bear' ? 2.6 : 1);
          rig.root.position.set(row.x, view.ground.walk(row.x, row.z, view.el) + row.up, row.z);
          rig.root.rotation.set(row.mode === 'down' || row.mode === 'air' ? -1.4 : 0, row.yaw, 0, 'YXZ');
          rig.pose(clock, 0, 0);
        }
        sets[key].update();
      }
    },
    event() {},
    head: (row, view, out = {}) => Object.assign(out, { x: row.x, y: view.ground.walk(row.x, row.z, view.el) + row.up + 1.9, z: row.z }),
    quality() {},
  };
}
