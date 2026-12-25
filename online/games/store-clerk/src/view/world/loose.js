// Everything that lies around, flies or rolls: loose goods and boxes, pallets, belts, carts with their load, fridge and piano, puddles.
import * as THREE from 'three';
import { BIGS, GOODS, SPILLS, THING, THINGS, WET } from '../../data/goods.js';
import { C, rgb } from './kit.js';
import { hot } from './store.js';

const HALF = Math.PI / 2, GOLD = 2.39996;
/** These lie on their side after a throw, every second one stays upright */
const ROLLS = new Set([0, 1, 4, 5, 7, 10, THING.MUG]);
const sizeOf = (t) => (GOODS[t] ?? THINGS[t])?.size ?? [0.4, 0.4, 0.4];

/** @param {{layout:any, theme:any, model:any, stock:any, soft:any, movers:any, lamps:any, bars:any, carts:any, bigs:any[], splats:any}} o pools of index.js */
export function createLoose({ layout, theme, model, stock, soft, movers, lamps, bars, carts, bigs, splats, built }) {
  const M = new THREE.Matrix4(), N = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), S = new THREE.Vector3(), AXIS = new THREE.Vector3();
  const place = (x, y, z, yaw = 0, pitch = 0, roll = 0, sx = 1, sy = sx, sz = sx) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(pitch, yaw, roll)), S.set(sx, sy, sz));
  /** Memory per thing, found by id. Rows of the model are reused, so everything lives here */
  const items = new Map(), spare = [], puddles = new Map();
  let turn = 0;
  const flat = (x, z, w, d, yaw, alpha, blur = 0.13) => soft.add(place(x, 0.012 + (turn = (turn + 1) % 7) * 0.0006, z, yaw), w, d, blur, alpha);

  // ------------------------------------------------------------ loose goods
  function showItems(dt, now) {
    for (const it of model.items.values()) {
      let m = items.get(it.id);
      if (!m) {
        m = spare.pop() ?? {};
        Object.assign(m, { t: it.t, x: it.x, y: it.y, z: it.z, spin: 0, age: 0, land: 9, air: it.fly, ax: 1, az: 0, seen: 0, lie: ROLLS.has(it.t) && it.id % 3 !== 0, speed: 0, roll: 0 });
        items.set(it.id, m);
      }
      m.seen = turnOf;
      m.age += dt;
      const vx = (it.x - m.x) / Math.max(dt, 0.004), vz = (it.z - m.z) / Math.max(dt, 0.004), v = Math.hypot(vx, vz), size = sizeOf(it.t);
      m.speed += (Math.min(v, 14) - m.speed) * Math.min(1, dt * 14);
      if (v > 0.6 && it.fly) (m.ax = vz / v), (m.az = -vx / v);
      (m.x = it.x), (m.y = it.y), (m.z = it.z);
      const inAir = it.fly && it.y > 0.06;
      if (m.air && !inAir) (m.land = 0), (m.lie = ROLLS.has(it.t) && it.id % 3 !== 0);
      m.air = inAir;
      m.land += dt;
      const round = it.t === 8 || (it.t === 6 && it.fly);
      let sy = 1, sx = 1;
      if (m.land < 0.3) { const w = Math.exp(-m.land * 14) * Math.cos(m.land * 30) * 0.32; (sy = 1 - w), (sx = 1 + w * 0.6); }
      if (m.age < 0.12) { const k = 0.6 + (0.4 * m.age) / 0.12; (sx *= k), (sy *= k); }
      const mid = size[1] / 2;
      if (it.fly && (inAir || round)) {
        // spin around the axis across the way it flies, through its middle
        m.spin += round && !inAir ? (v * dt) / Math.max(0.12, mid) : dt * (it.t === THING.BOX ? 5 : it.t === THING.MOP ? 11 : 9 + (it.id % 5));
        Q.setFromAxisAngle(AXIS.set(m.ax, 0, m.az), m.spin), R.setFromAxisAngle(AXIS.set(0, 1, 0), it.r), Q.multiply(R);
        const cheese = it.t === 6;
        if (cheese) Q.setFromAxisAngle(AXIS.set(m.ax, 0, m.az), m.spin), R.setFromEuler(E.set(0, Math.atan2(m.ax, m.az), HALF)), Q.multiply(R);
        T.makeTranslation(0, -mid, 0);
        M.compose(P.set(it.x, it.y + (cheese ? size[0] / 2 : mid), it.z), Q, S.setScalar(sx)).multiply(T);
      } else {
        m.spin = 0;
        let y = it.y, pitch = 0, roll = 0, yaw = it.r;
        if (it.t === 9) { // the fish does not give up
          const beat = now * 5 + it.id * 1.7, hop = Math.max(0, Math.sin(beat));
          (y += hop * 0.16 + size[2] / 2), (roll = 0), (pitch = HALF * 0.86 * Math.sign(Math.sin(it.id * 9 + Math.floor(beat / Math.PI) * 0) || 1)), (yaw += Math.sin(beat * 0.5) * 0.7), (sx *= 1 + 0.1 * Math.sin(beat * 3));
          M.compose(P.set(it.x, y, it.z), Q.setFromEuler(E.set(pitch, yaw, Math.sin(beat * 2) * 0.3)), S.set(sx, sy, sx));
        } else if (it.t === THING.MOP) {
          const home = layout.mops.find((h) => Math.abs(h.x - it.x) < 0.45 && Math.abs(h.z - it.z) < 0.45);
          if (home && !it.fly) M.compose(P.set(home.x - 0.18, 0.62, home.z - 0.18), Q.setFromEuler(E.set(-1.36, 0.6, 0)), S.setScalar(1)); // stands in its bucket
          else place(it.x, it.y + 0.02, it.z, it.r, 0, 0, sx, sy, sx);
        } else if (m.lie && it.t !== THING.BOX) {
          const wide = Math.min(size[0], size[2]) / 2;
          Q.setFromEuler(E.set(it.t === 5 || it.t === 4 || it.t === 0 || it.t === 10 ? HALF : -HALF * 0.98, it.r, 0));
          T.makeTranslation(0, -mid, 0);
          M.compose(P.set(it.x, it.y + wide * sy, it.z), Q, S.set(sx, sx, sy)).multiply(T);
        } else place(it.x, y, it.z, yaw, pitch, roll, sx, sy, sx);
      }
      stock.add(it.t, M, 1, 1, 1, it.a);
      const high = Math.min(1, it.y / 2.4), grow = 1 + high * 0.9;
      if (!(it.t === THING.MOP && !it.fly)) flat(it.x, it.z, Math.max(0.1, size[0] * 0.46) * grow, Math.max(0.1, (m.lie && !inAir ? size[1] : size[2]) * 0.46) * grow, it.r, 0.5 - high * 0.3, 0.1 + high * 0.16);
    }
    for (const [id, m] of items) if (m.seen !== turnOf) items.delete(id), spare.length < 64 && spare.push(m);
  }
  let turnOf = 0;

  // ------------------------------------------------------------ pallets
  const stacks = layout.pallets.map(() => ({ n: -1, age: new Float32Array(8).fill(9) }));
  function showPallets(dt) {
    for (let i = 0; i < layout.pallets.length; i++) {
      const spot = layout.pallets[i], row = model.pallets[i], m = stacks[i];
      if (!row) continue;
      const n = row.stack.length;
      if (m.n >= 0) for (let k = m.n; k < n; k++) m.age[k] = -0.12 * (k - m.n);
      m.n = n;
      for (let k = 0; k < n; k++) {
        const age = (m.age[k] += dt);
        if (age < 0) continue;
        const a = Math.min(1, age / 0.26), w = a < 1 ? 0 : Math.exp(-(age - 0.26) * 11) * Math.cos((age - 0.26) * 28) * 0.22;
        place(spot.x + Math.sin(i * 3.1 + k * 2.3) * 0.035, 0.135 + k * 0.5 + (1 - a * a) * 1.7, spot.z + Math.cos(i * 1.7 + k * 4.1) * 0.035, Math.sin(i * 5.3 + k * 1.9) * 0.13, 0, 0, 1 + w * 0.5, 1 - w, 1 + w * 0.5);
        stock.add(THING.BOX, M, 1, 1, 1, row.stack[k]);
      }
    }
  }

  // ------------------------------------------------------------ tills
  const till = layout.tills.map(() => ({ belt: 0, flash: 0, good: 1, was: 0, slide: 0, item: 0, bag: 9 }));
  const off = [model.on('scan', (d) => { const m = till[d.till]; if (m) (m.flash = 1), (m.good = d.q ?? 1), (m.bag = 0); })];
  const slat = rgb('#33323f'), red = hot('#ff2f2f', 2.2), glow = [hot('#ff5a4d', 1.6), hot('#7be86a', 1.5), hot('#ffe14d', 2.3)];
  function showTills(dt, now) {
    for (let i = 0; i < built.tills.length; i++) {
      const t = built.tills[i], row = model.tills[t.i], m = till[t.i];
      if (!row || !m) continue;
      const busy = row.cashier >= 0 && row.npc >= 0 && !row.jam, d = t.dir, y = 0.925, from = t.x + d * (t.w / 2 - 0.12), to = t.x - d * 0.42, run = from - to;
      if (busy) m.belt = (m.belt + dt * 0.7) % 0.34;
      for (let k = 0; k < Math.floor(Math.abs(run) / 0.34); k++) {
        const x = from - d * (((k * 0.34 + m.belt) % Math.abs(run)) + 0.02);
        movers.add(place(x, 0.916, t.z + 0.04, 0, 0, 0, 0.05, 0.012, 0.6), slat[0], slat[1], slat[2]);
      }
      // red line at the scanner, it flares up with every scan
      m.flash = Math.max(0, m.flash - dt * 3.2);
      const k = m.flash, c = glow[m.good] ?? glow[1], on = row.cashier >= 0 ? 1 : 0.35;
      bars.add(place(t.x, 0.945, t.z + 0.04, 0, 0, 0, 0.035 + k * 0.05, 0.012, 0.6 + k * 0.08), red[0] * on + c[0] * k * 2, red[1] * on + c[1] * k * 2, red[2] * on + c[2] * k * 2);
      // the thing on the belt, dashes to the bag after its scan. p 0.5 is the line
      if (row.cur > 0) {
        const p = row.p, x = t.x + d * (t.w / 2 - 0.3) * (1 - 2 * p), q = row.cur - 1, hop = p < 0.06 ? 1 - p / 0.06 : 0;
        place(x, y + hop * 0.25, t.z + 0.04, i + q * 0.4 + 0.4, 0, row.jam ? Math.sin(now * 20) * 0.2 : 0, 1.12);
        stock.add(q, M, 1, 1, 1);
        // what still waits: up to three more behind it at the start of the belt
        for (let n = 1; n < Math.min(4, row.left); n++) {
          const o = Math.min(0.92, 0.26 * n) + (d * (x - t.x) > t.w / 2 - 0.62 ? 0 : 0);
          void o;
        }
      }
      // lamp on the pole: green staffed, red and blinking when somebody waits for a clerk
      const wait = row.cashier < 0 && row.npc >= 0, blink = Math.sin(now * 8) > 0;
      place(t.lampX, 1.74, t.lampZ, 0, 0, 0, 0.13 + (wait && blink ? 0.03 : 0));
      if (row.jam) lamps.add(M, blink ? 2.4 : 0.6, blink ? 1.3 : 0.3, 0.1);
      else if (wait) lamps.add(M, blink ? 2.8 : 0.7, 0.14, 0.1);
      else if (row.cashier >= 0) lamps.add(M, 0.35, 1.7, 0.4);
      else lamps.add(M, 0.5, 0.46, 0.5);
      m.bag += dt;
    }
  }

  // ------------------------------------------------------------ carts
  const cartMind = new Map();
  /** Places of a load in the basket: three goods wide, two layers. Boxes stack along the cart */
  const LOAD = [[-0.13, 0, 0.18], [0.13, 0, 0.2], [-0.12, 0, -0.14], [0.13, 0, -0.12], [0, 0.3, 0.1], [0.02, 0.32, -0.14]];
  function showCarts(dt) {
    for (const k of model.carts.values()) {
      let m = cartMind.get(k.id);
      if (!m) cartMind.set(k.id, (m = { tip: 0, x: k.x, z: k.z, yaw: k.yaw, jolt: 0, n: k.load.length, roll: 0, v: 0 }));
      const v = Math.hypot(k.x - m.x, k.z - m.z) / Math.max(dt, 0.004);
      let dy = k.yaw - m.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      m.v += (Math.min(v, 12) - m.v) * Math.min(1, dt * 8);
      m.roll += (Math.max(-0.22, Math.min(0.22, (dy / Math.max(dt, 0.004)) * m.v * 0.012)) - m.roll) * Math.min(1, dt * 8);
      (m.x = k.x), (m.z = k.z), (m.yaw = k.yaw);
      m.tip += ((k.tip ? 1 : 0) - m.tip) * Math.min(1, dt * 10);
      if (k.load.length !== m.n) (m.n = k.load.length), (m.jolt = 1);
      m.jolt = Math.max(0, m.jolt - dt * 4);
      const j = 1 + Math.sin(m.jolt * 9) * 0.05 * m.jolt;
      place(k.x, m.tip * 0.3, k.z, k.yaw, 0, m.roll + m.tip * HALF * 0.96, 1, j, 1);
      N.copy(M);
      carts.add(M);
      for (let i = 0; i < k.load.length; i++) {
        const code = k.load[i], box = code >= 16;
        const q = LOAD[i % 6];
        if (box) T.compose(P.set(0, 0.46 + Math.floor(i / 2) * 0.5, i % 2 ? -0.18 : 0.26), Q.setFromEuler(E.set(0, i * 0.2 - 0.1, 0)), S.setScalar(0.86));
        else T.compose(P.set(q[0], 0.46 + q[1], q[2] + 0.04), Q.setFromEuler(E.set(Math.sin(i * 3) * 0.2, i * GOLD, Math.cos(i * 5) * 0.22)), S.setScalar(0.92));
        M.multiplyMatrices(N, T);
        box ? stock.add(THING.BOX, M, 1, 1, 1, code - 16) : stock.add(code, M);
      }
      flat(k.x, k.z, 0.3, 0.46, k.yaw, 0.42, 0.14);
    }
    for (const id of cartMind.keys()) if (!model.carts.has(id)) cartMind.delete(id);
  }

  // ------------------------------------------------------------ fridge, piano, cake, statue
  const bigMind = new Map();
  function showBigs(dt, now) {
    for (const b of model.bigs.values()) {
      let m = bigMind.get(b.id);
      if (!m) bigMind.set(b.id, (m = { x: b.x, z: b.z, v: 0, lift: 0, k: b.k }));
      const v = Math.hypot(b.x - m.x, b.z - m.z) / Math.max(dt, 0.004), held = b.a >= 0 && b.b >= 0, one = (b.a >= 0) !== (b.b >= 0);
      (m.x = b.x), (m.z = b.z), (m.v += (Math.min(6, v) - m.v) * Math.min(1, dt * 8));
      const goalLift = held ? 0.2 + Math.abs(Math.sin(now * 9)) * 0.05 * Math.min(1, m.v / 2) : 0;
      m.lift += (goalLift - m.lift) * Math.min(1, dt * 9);
      const lean = b.lean * 0.42 * (Math.floor(b.id) % 2 ? 1 : -1), shake = b.lean > 0.55 ? Math.sin(now * 26) * 0.05 * b.lean : 0;
      place(b.x, m.lift, b.z, b.yaw, (one ? 0.05 : 0) + lean + shake, one ? (b.a >= 0 ? -0.09 : 0.09) : Math.sin(now * 9) * 0.02 * Math.min(1, m.v / 2));
      bigs[b.k]?.add(M);
      const size = BIGS[b.k]?.size ?? [1, 1, 1];
      flat(b.x, b.z, size[0] * 0.5, size[2] * 0.5, b.yaw, 0.5 - m.lift * 0.5, 0.18);
    }
    for (const id of bigMind.keys()) if (!model.bigs.has(id)) bigMind.delete(id);
  }

  // ------------------------------------------------------------ puddles
  const inner = SPILLS.map((s) => rgb(s.color)), edge = SPILLS.map((s) => rgb(s.edge));
  function showSpills(dt) {
    for (const s of model.spills) {
      let m = puddles.get(s.id);
      if (!m) puddles.set(s.id, (m = { grow: 0, r: s.r, seen: 0, k: s.k }));
      m.seen = turnOf;
      m.grow = Math.min(1, m.grow + dt / 0.25);
      m.r += (s.r - m.r) * Math.min(1, dt * 12);
      const e = 1 - (1 - m.grow) ** 3, over = 1 + Math.sin(m.grow * Math.PI) * 0.14, a = inner[s.k] ?? inner[0], b = edge[s.k] ?? edge[0];
      place(s.x, 0.02 + (s.id % 9) * 0.0012, s.z, (s.id * GOLD) % 6.28, 0, 0, Math.max(0.05, m.r) * 1.42 * (0.35 + 0.65 * e) * over, 1, Math.max(0.05, m.r) * 1.42 * (0.35 + 0.65 * e) * over);
      splats.add(M, a, b, (s.id * 1.37) % 6.28, s.k === WET ? 1 : 0, 0.55 + 0.45 * e);
    }
    for (const [id, m] of puddles) if (m.seen !== turnOf) puddles.delete(id);
  }

  void theme, C;
  return {
    update(dt, now) {
      turnOf++;
      turn = 0;
      showItems(dt, now), showPallets(dt), showTills(dt, now), showCarts(dt), showBigs(dt, now), showSpills(dt);
    },
    dispose: () => off.forEach((f) => f?.()),
  };
}
