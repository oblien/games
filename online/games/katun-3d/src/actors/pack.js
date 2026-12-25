// Wolves, Old Grey, the bear and Šarko on screen.
import { createRigBatch } from './rig-batch.js';
import { BEAST_DYES, makeBeast } from './models/beasts.js';
import { followBeast, newBeastState, poseBeast } from './poses/beast.js';
import { HOUSES } from '../data/rules.js';

const MODEL = { wolf: 'wolf', grey: 'wolf', bear: 'bear', dog: 'dog' }, SIZE = { wolf: 1.08, grey: 1.5, bear: 1.34, dog: 1.12 };

export function createPack(ink, things) {
  const make = (kind, max) => { const cache = new Map(); return createRigBatch(ink, () => makeBeast(kind, cache), { max, name: kind }); };
  const batches = { wolf: make('wolf', 12), bear: make('bear', 2), dog: make('dog', 6) };
  /** @type {Map<number, any>} */
  const cast = new Map();
  function enter(id, row) {
    const batch = batches[MODEL[row.kind] ?? 'wolf'], rig = batch.add();
    if (!rig) return null;
    const one = { id, rig, batch, kind: row.kind, state: newBeastState((id * 0.377) % 1), house: -2, hurt: 0, hp: row.hp };
    BEAST_DYES[row.kind].forEach((c, i) => rig.dye(i + 1, c));
    if (row.kind === 'wolf' && id % 3 === 1) rig.dye(1, 0x8a7a6e).dye(2, 0x56483f);
    rig.extra.scar.visible = row.kind === 'grey' || row.kind === 'bear';
    rig.extra.mane.visible = row.kind === 'grey';
    if (row.kind === 'grey') rig.ears[0].scale.set(1, 0.55, 1);
    cast.set(id, one);
    return one;
  }
  return {
    batches: Object.values(batches), cast,
    event() {},
    /** @param {import('../net/client.js').View} view */
    update(view, dt, clock) {
      for (const [id, one] of cast) if (view.beasts.get(id)?.kind !== one.kind) {
        one.batch.remove(one.rig);
        cast.delete(id);
      }
      for (const [id, row] of view.beasts) {
        const one = cast.get(id) ?? enter(id, row);
        if (!one) continue;
        const { rig, state, kind } = one, { root } = rig, size = SIZE[kind];
        if (row.hp < one.hp) one.hurt = 1;
        one.hp = row.hp;
        let { x, z, yaw } = row;
        if (row.mode === 'drag') for (const a of view.animals.values()) if (a.mode === 'drag' && a.by === id) {
          // Walks backwards with the tail of the sheep between the teeth
          yaw = Math.atan2(a.x - x, a.z - z);
          x -= Math.sin(yaw) * 0.42 * size;
          z -= Math.cos(yaw) * 0.42 * size;
          break;
        }
        if (kind === 'dog') {
          // The scarf shows whose dog it is: the home it guards is the nearest one
          let best = 1e9, house = -1;
          view.ground.map.homes.forEach((h, p) => { const d = Math.hypot(h.gate.x - x, h.gate.z - z), o = view.shared?.homes?.[p]; if (o && d < best && (o.built?.includes('kennel') || one.house === -2)) { best = d; house = o.house; } });
          if (house !== one.house && best < 14) rig.dye(4, HOUSES[(one.house = house)]?.color ?? '#d9903a');
        }
        const y = view.ground.walk(x, z, view.el) + (row.mode === 'star' ? 0 : row.up);
        followBeast(state, { x, z }, rig.frame, size, yaw, dt);
        root.position.set(x, y, z);
        root.rotation.y = yaw;
        if (dt > 0 || !state.shown) poseBeast(rig, state, row, size, clock, dt);
        if (one.hurt > 0) {
          one.hurt = Math.max(0, one.hurt - dt * 4);
          root.scale.multiplyScalar(1 + 0.16 * Math.sin(one.hurt * Math.PI));
        }
        root.updateMatrixWorld(true);
        rig.fresh = true;
        if (row.mode === 'flinch') things.dizzy(x + Math.sin(yaw) * 0.5 * size, y + 1.15 * size, z + Math.cos(yaw) * 0.5 * size, clock, 0.3, 3);
      }
    },
    flush() {
      for (const k in batches) batches[k].update();
    },
  };
}
