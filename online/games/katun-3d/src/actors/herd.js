// The flock on screen: ewes, lambs, Zvonko, Bato, the giant ewes of the Shear Derby and the golden lamb. Carried ones follow the arms that hold them.
import { Vector3 } from 'three';
import { createRigBatch } from './rig-batch.js';
import { coatOf, FRAMES, makeSheep } from './models/sheep.js';
import { followSheep, newSheepState, poseSheep } from './poses/sheep.js';
import { HOUSES } from '../data/rules.js';
import { clamp, lerp } from '../engine/kit.js';

const MODEL = { ewe: 'ewe', zvonko: 'ewe', lamb: 'lamb', bato: 'bato' }, SIZE = { ewe: 1.08, zvonko: 1.22, lamb: 1.08, bato: 1.18 };
const GIANT = 2.4, STRAY = 0x8e9aa0;
const v = new Vector3();

export function createHerd(ink, things) {
  const make = (kind, max) => { const cache = new Map(); return createRigBatch(ink, () => makeSheep(kind, cache), { max, dyes: 3, name: kind }); };
  const batches = { ewe: make('ewe', 26), lamb: make('lamb', 12), bato: make('bato', 2) };
  /** @type {Map<number, any>} */
  const cast = new Map(), order = new Map();

  function enter(id, row) {
    const kind = row.info?.kind ?? 'ewe', batch = batches[MODEL[kind] ?? 'ewe'], rig = batch.add();
    if (!rig) return null;
    const one = { id, rig, batch, kind, name: row.info?.name ?? '', state: newSheepState((id * 0.618) % 1), collar: -1, size: SIZE[kind] ?? 1.08, golden: row.info?.name === 'Zlatka', flash: 0, wool: 1 };
    const [wool, face] = kind === 'bato' ? [0x6a5a50, 0x2c2628] : one.golden ? [0xffc93a, 0xfff0b8] : coatOf(one.name, id);
    rig.dye(3, wool).dye(2, face);
    cast.set(id, one);
    return one;
  }
  function leave(id) {
    const one = cast.get(id);
    if (one) one.batch.remove(one.rig);
    cast.delete(id);
  }
  return {
    batches: Object.values(batches), cast,
    event(name, d) {
      const one = cast.get(d.a);
      if (name === 'collar' && one) one.flash = 1;
      if ((name === 'milk' || name === 'grab') && one) one.state.sv += 4;
      if (name === 'contest' && d.what === 'bolt' && one) one.state.sv += 7;
    },
    /** @param {import('../net/client.js').View} view @param {ReturnType<typeof import('./people.js').createPeople>} people */
    update(view, dt, clock, people) {
      for (const [id, one] of cast) {
        const row = view.animals.get(id);
        if (!row || (row.info?.kind ?? one.kind) !== one.kind || (row.info?.name ?? one.name) !== one.name) leave(id);
      }
      order.clear();
      const contest = view.shared?.contest, giants = contest?.id === 'shear' ? contest.data?.ewes : null;
      for (const [id, row] of view.animals) {
        const one = cast.get(id) ?? enter(id, row);
        if (!one) continue;
        const { rig, state, kind } = one, { root } = rig;
        rig.show = row.mode !== 'lost';
        if (!rig.show) {
          state.shown = null;
          continue;
        }
        const giant = giants?.find((e) => e.a === id), full = row.full && kind !== 'bato' && !giant;
        let size = one.size * (giant ? GIANT / 1.08 : 1), x = row.x, z = row.z, y = view.ground.walk(x, z, view.el) + row.up, yaw = row.yaw, lean = 0;
        if (one.collar !== row.collar) {
          one.collar = row.collar;
          rig.dye(1, HOUSES[row.collar - 1]?.color ?? STRAY);
        }
        if (row.mode === 'float') y = Math.max(y, view.ground.waterLevel(view.el) - 0.5 * size + 0.05 * Math.sin(clock * 3.3 + id));
        const holder = row.mode === 'carried' && row.by != null ? people.of(row.by) : null;
        if (holder?.rig.show !== undefined && row.mode === 'carried' && holder) {
          const nth = order.get(row.by) ?? 0, { hold } = holder.rig, h = holder.state;
          order.set(row.by, nth + 1);
          yaw = holder.rig.root.rotation.y;
          if (kind === 'lamb') {
            // One under each arm
            const side = nth % 2 ? 1 : -1;
            v.setFromMatrixPosition((nth % 2 ? hold.left : hold.grip).matrixWorld);
            x = v.x - Math.sin(yaw) * 0.12 + Math.cos(yaw) * side * 0.05;
            z = v.z - Math.cos(yaw) * 0.12 - Math.sin(yaw) * side * 0.05;
            y = v.y - 0.36 * size;
            yaw += side * 0.35;
          } else {
            v.setFromMatrixPosition(hold.over.matrixWorld);
            x = v.x;
            z = v.z;
            y = v.y - 0.2 * size + nth * 0.62;
            yaw += Math.PI / 2;
            lean = h.swayZ * 0.35;
          }
        } else if (row.mode === 'drag') {
          // Pulled by the tail: looks back at its fold
          yaw += Math.PI;
          x += Math.sin(yaw) * 0.42;
          z += Math.cos(yaw) * 0.42;
          y = view.ground.walk(x, z, view.el) + row.up;
        }
        followSheep(state, row, rig.frame, size, dt);
        if (dt > 0) one.flash = Math.max(0, one.flash - dt * 1.8);
        one.wool = lerp(one.wool, giant ? giant.wool / 12 : 1, 1 - Math.exp(-dt * 9));
        root.position.set(x, y, z);
        root.rotation.set(0, yaw, 0);
        if (dt > 0 || !state.shown) poseSheep(rig, state, row, { full, size: size * (1 + 0.22 * Math.sin(one.flash * Math.PI)) }, clock, dt);
        if (lean) root.rotation.x = -lean;
        const bare = kind === 'ewe' && (giant ? giant.wool <= 0 : row.info?.shorn);
        rig.coat.visible = !bare;
        rig.tail.visible = !bare;
        if (rig.extra.bald) {
          rig.extra.bald.visible = bare || (giant && one.wool < 0.72);
          rig.extra.sweater.visible = bare;
          rig.extra.udder.visible = full && !bare;
        }
        if (giant && !bare) rig.coat.scale.multiplyScalar(lerp(0.66, 1.06, clamp(one.wool)));
        rig.marks.forEach((m, i) => (m.visible = row.collar > 0 && row.collar - 1 === i && !bare));
        if (rig.extra.bell) rig.extra.bell.visible = kind !== 'ewe';
        root.updateMatrixWorld(true);
        rig.fresh = true;
        if (row.mode === 'dazed') things.dizzy(x + Math.sin(yaw) * 0.5 * size, y + 1.05 * size, z + Math.cos(yaw) * 0.5 * size, clock + id);
        if (one.golden) for (let i = 0; i < 6; i++) {
          const a = clock * 1.6 + i * 1.047, s = 0.5 + 0.5 * Math.sin(clock * 6 + i * 2.1);
          things.turn('spark', x + Math.sin(a) * 0.62, y + 0.5 + 0.42 * Math.sin(clock * 2 + i * 1.7), z + Math.cos(a) * 0.62, a, 0, 0, 0.09 + 0.12 * s);
        }
        if (one.flash > 0) for (let i = 0; i < 5; i++) things.turn('spark', x + Math.sin(i * 1.257) * (1.4 - one.flash) * 0.8, y + 0.7 + (1 - one.flash) * 0.7, z + Math.cos(i * 1.257) * (1.4 - one.flash) * 0.8, i, 0, clock * 4, 0.24 * one.flash);
      }
    },
    flush() {
      for (const k in batches) batches[k].update();
    },
    frames: FRAMES,
  };
}
