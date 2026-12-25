// The villagers on screen: rigs by villager, colours of the houses, tools, hats, loads on their backs, caps that fly off.
import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import { createRigBatch } from './rig-batch.js';
import { makeVillager, SHAPES } from './models/villager.js';
import { HAT_NAMES, makeHat, makeTool } from './models/gear.js';
import { follow, newBodyState, poseBody, TOOL_OF } from './poses/body.js';
import { HOUSES, LOADS } from '../data/rules.js';
import { HATS, VILLAGERS } from '../data/villagers.js';
import { mixColor, tint } from '../engine/kit.js';

/** Grown-ups of the design are about 1.9 m tall in the picture */
const SIZE = 1.02;
const T = new Matrix4(), R = new Matrix4(), S = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), one1 = new Vector3(1, 1, 1);
const local = (x, y, z, rx = 0, ry = 0, rz = 0) => T.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), one1);

export function createPeople(ink, things) {
  const batches = VILLAGERS.map((w) => {
    const cache = new Map();
    return createRigBatch(ink, () => makeVillager(w.id, cache), { max: 12, name: w.id });
  });
  const toolCache = new Map(), hatCache = new Map();
  const tools = createRigBatch(ink, () => makeTool(toolCache), { max: 24, dyes: 1, name: 'tools' }), hats = createRigBatch(ink, () => makeHat(hatCache), { max: 12, dyes: 1, name: 'hats' });
  /** @type {Map<number, any>} */
  const cast = new Map();

  function enter(id, row) {
    const w = VILLAGERS[row.info.v] ?? VILLAGERS[0], rig = batches[VILLAGERS.indexOf(w)].add();
    if (!rig) return null;
    const one = { id, rig, v: row.info.v, batch: batches[VILLAGERS.indexOf(w)], state: newBodyState((id * 0.618) % 1 * 5 + id * 0.31), house: -9, tool: null, bow: null, hat: null, lost: -9, lostAt: new Vector3(), drop: new Vector3() };
    rig.size = SIZE * SHAPES[w.id].scale;
    // The second Petar in the valley wears another shirt.
    const twin = [...cast.values()].filter((o) => o.v === one.v).length;
    rig.dye(2, twin ? mixColor(w.look.cloth, [0x6a7f9a, 0x9a6a5a, 0x7a8f5a][(twin - 1) % 3], 0.45) : w.look.cloth).dye(4, twin % 2 ? tint(w.look.accent, 0.3) : w.look.accent).dye(3, w.look.skin);
    rig.skin = (heat) => rig.dye(3, heat > 0 ? mixColor(w.look.skin, 0xd8402a, heat * 0.55) : mixColor(w.look.skin, 0x8fb4dd, -heat * 0.62));
    cast.set(id, one);
    return one;
  }
  function leave(id) {
    const one = cast.get(id);
    if (!one) return;
    one.batch.remove(one.rig);
    if (one.tool) tools.remove(one.tool);
    if (one.bow) tools.remove(one.bow);
    if (one.hat) hats.remove(one.hat);
    cast.delete(id);
  }
  function give(one, slot, name, matrix) {
    if (!name) {
      if (one[slot]) one[slot].show = false;
      return;
    }
    one[slot] ??= tools.add();
    if (!one[slot]) return;
    one[slot].show = one.rig.show;
    one[slot].pick(name);
    one[slot].at(matrix);
  }
  /** Goods on backs, in arms and in hands. They lean with every turn, high towers most of all. */
  function loads(one, row, clock) {
    const { hold } = one.rig, { state } = one, kind = row.load, n = row.n;
    if (kind === 'hay') {
      const tall = n >= (LOADS.hay.tilt ?? 4), soft = tall ? 0.5 : 0.26, wob = tall ? 0.035 * Math.sin(clock * 5.3 + one.id) : 0;
      S.copy(hold.pack.matrixWorld).multiply(local(0, 0, -0.12, 0.05));
      for (let i = 0; i < n; i++) {
        R.copy(S).multiply(local(0, 0, 0, 0, i * 1.9 + one.id));
        things.matrix('hay', R);
        S.multiply(local(0, 0.4, 0, state.swayX * soft + (tall ? -0.02 : 0), 0, state.swayZ * soft + wob * (i + 1) * 0.4));
      }
    } else if (kind === 'wheel') for (let i = 0; i < n; i++) things.matrix('wheel', R.copy(hold.pack.matrixWorld).multiply(local(0, 0.3, -0.03 - i * 0.3, -Math.PI / 2 + 0.06, 0.4 + state.swayZ * 0.4)));
    else if (kind === 'log') for (let i = 0; i < n; i++) things.matrix('log', R.copy(hold.lap.matrixWorld).multiply(local(((i * 7) % 3) * 0.05 - 0.05, -0.2 + (i >> 1) * 0.29 + (i & 1) * 0.12, 0.05 + (i & 1) * 0.24, 0, (i % 2 ? 0.09 : -0.06) + state.swayZ * 0.3)));
    else if (kind === 'stone') for (let i = 0; i < n; i++) things.matrix('stone', R.copy(hold.lap.matrixWorld).multiply(local((i % 2) * 0.05, -0.22 + i * 0.36, 0.08, 0, i * 2.1, state.swayZ * 0.3 * i)));
    else if (kind === 'milk') {
      const size = one.rig.size;
      for (let i = 0; i < Math.min(2, n); i++) {
        v.setFromMatrixPosition((i ? hold.left : hold.grip).matrixWorld);
        things.turn('milk', v.x, v.y - 0.5 * size, v.z, row.yaw + 1.57, state.swayZ * 0.5, state.swayX * 0.6, size);
      }
      if (n > 2) things.matrix('milk', R.copy(hold.crown.matrixWorld).multiply(local(0, 0, 0, state.swayX * 0.3, 0, state.swayZ * 0.3)));
    }
  }

  return {
    batches: [...batches, tools, hats], cast,
    /** @returns {any} the villager's hold nodes, up to date in world space after update() */
    of: (id) => cast.get(id),
    event(name, d, clock) {
      const one = cast.get(d.b);
      if (name === 'chop' || name === 'mine' || name === 'hammer') { if (one) one.state.strike = clock; }
      else if (name === 'put' && one) one.state.sv += 3;
      else if (name === 'hit') {
        const t = cast.get(d.t);
        if (!t) return;
        t.state.far = d.far ?? 0;
        t.lost = clock;
        t.lostAt.setFromMatrixPosition(t.rig.hat.matrixWorld).setComponent(1, t.rig.head.matrixWorld.elements[13]);
        t.drop.set(Math.sin(d.yaw ?? 0) * 0.6, 0, Math.cos(d.yaw ?? 0) * 0.6);
      } else if (name === 'shout' && one) one.state.sv += 2.5;
    },
    /** @param {import('../net/client.js').View} view */
    update(view, dt, clock) {
      for (const [id, one] of cast) {
        const row = view.bodies.get(id);
        if (!row || row.info.v !== one.v) leave(id);
      }
      for (let pass = 0; pass < 2; pass++) for (const [id, row] of view.bodies) {
        if ((row.mode === 'lifted') !== (pass === 1)) continue;
        const one = cast.get(id) ?? enter(id, row);
        if (!one) continue;
        const { rig, state } = one, { root } = rig, floor = view.ground.walk(row.x, row.z, view.el);
        if (one.house !== row.info.house) rig.dye(1, HOUSES[(one.house = row.info.house)]?.color ?? '#9a927f');
        let y = floor + row.up, x = row.x, z = row.z, yaw = row.yaw;
        if (row.mode === 'float') y = Math.max(y, view.ground.waterLevel(view.el) - 0.62 * rig.size + 0.04 * Math.sin(clock * 3 + id));
        if (pass) {
          // Up in somebody's arms
          let best = 2;
          for (const [other, r] of view.bodies) {
            const d = r.load === 'body' && r.n ? Math.hypot(r.x - row.x, r.z - row.z) : 9;
            if (d < best) {
              best = d;
              v.setFromMatrixPosition(cast.get(other)?.rig.hold.over.matrixWorld ?? root.matrixWorld);
              x = v.x;
              y = v.y - 0.08;
              z = v.z;
              yaw = r.yaw + Math.PI / 2;
            }
          }
        }
        follow(state, row, rig.shape, rig.size, dt);
        root.position.set(x, y, z);
        root.rotation.y = yaw;
        if (dt > 0 || !state.shown) poseBody(rig, state, row, clock, dt);
        // Just knocked down: untouchable, and it shows
        rig.show = !(row.safe && row.mode !== 'down' && (clock * 8) % 1 < 0.36);
        const gusle = row.mode === 'play' && rig.id !== 'vasilije';
        rig.back.visible = !gusle;
        const cap = row.nap || row.mode === 'sleep' ? HAT_NAMES.length - 1 : (row.info.hat ?? 0) - 1, fly = clock - one.lost;
        rig.hat.visible = cap < 0;
        rig.brows.forEach((o) => (o.visible = true));
        root.updateMatrixWorld(true);
        rig.fresh = true;
        if (cap < 0 && fly < 0.85 && fly >= 0) {
          // The cap has its own idea of the fall and lands on the head again.
          const back = Math.max(0, (fly - 0.55) / 0.3), here = v.setFromMatrixPosition(rig.head.matrixWorld);
          const hx = one.lostAt.x + one.drop.x * fly, hz = one.lostAt.z + one.drop.z * fly, hy = one.lostAt.y + 4.4 * fly - 6.5 * fly * fly;
          rig.hat.matrixWorld.compose(new Vector3(hx + (here.x - hx) * back, hy + (here.y - hy) * back, hz + (here.z - hz) * back), q.setFromEuler(e.set(fly * 9 * (1 - back), fly * 6, 0)), new Vector3(rig.size, rig.size, rig.size));
        }
        if (cap >= 0 && HAT_NAMES[cap]) {
          one.hat ??= hats.add();
          if (one.hat) {
            one.hat.show = rig.show;
            one.hat.pick(cap < HATS.length - 1 ? HATS[cap + 1].id : 'nightcap');
            one.hat.at(rig.hold.crown.matrixWorld);
          }
        } else if (one.hat) one.hat.show = false;
        const tool = row.mode === 'play' ? (gusle ? 'gusle' : 'flute') : TOOL_OF[row.mode] ?? (row.load === 'torch' && row.n ? 'torch' : row.load === 'snowball' && row.n ? 'ball' : null);
        give(one, 'tool', tool, gusle ? rig.hold.left.matrixWorld : rig.hold.grip.matrixWorld);
        give(one, 'bow', gusle ? 'bow' : null, rig.hold.grip.matrixWorld);
        if (row.load === 'torch' && row.n) things.matrix('flame', R.copy(rig.hold.grip.matrixWorld).multiply(local(0, 0.5, 0)).scale(v.setScalar(0.36 + 0.03 * Math.sin(clock * 17 + id))));
        if (row.n && !LOADS[row.load]?.alive) loads(one, row, clock);
      }
    },
    flush() {
      for (const b of batches) b.update();
      tools.update();
      hats.update();
    },
    /** Where the name tag goes */
    head(row, out) {
      const one = cast.get(row.id);
      if (!one) return false;
      const m = one.rig.head.matrixWorld.elements;
      out.x = m[12];
      out.y = m[13] + 0.86;
      out.z = m[14];
      return true;
    },
  };
}
