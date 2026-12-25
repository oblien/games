// Hay towers, loose bales and bales in flight: one instanced mesh and its outline for the whole match.
// Tower: a lean that follows the mower like a heavy flag, handed from layer to layer with a delay, so the top lags behind.
import * as THREE from 'three';
import { box, group } from './kit.js';
import { flatten, hullMaterial } from '../bake.js';
import { baleColor, BALE_GOLD } from '../../content.js';

export const LAYER = 0.24, LAYERS = 16, MAX = 420;
const FLIGHTS = 72, W = 0.41, H = 0.235, D = 0.285;

/** One sway state. feed(ax, az, dt) with the acceleration in m/s², lean(k) gives metres per layer. No three.js, tested in Node. */
export class Sway {
  constructor() {
    this.x = new Float32Array(LAYERS + 1);
    this.z = new Float32Array(LAYERS + 1);
    this.vx = this.vz = this.hop = this.vhop = 0;
  }
  reset() {
    this.x.fill(0);
    this.z.fill(0);
    this.vx = this.vz = this.hop = this.vhop = 0;
  }
  /** tall: layers. Taller towers swing slower and further. */
  feed(ax, az, dt, tall) {
    const K = 70 / (1 + tall * 0.16), C = 4.2, limit = 0.62;
    for (let left = Math.min(dt, 0.1); left > 1e-5; ) {
      const h = Math.min(left, 1 / 60);
      left -= h;
      this.vx += (-K * this.x[0] - C * this.vx - ax * 0.42) * h;
      this.vz += (-K * this.z[0] - C * this.vz - az * 0.42) * h;
      this.x[0] += this.vx * h;
      this.z[0] += this.vz * h;
      const d = Math.hypot(this.x[0], this.z[0]);
      if (d > limit) { const k = limit / d; this.x[0] *= k; this.z[0] *= k; this.vx *= 0.6; this.vz *= 0.6; }
      const f = 1 - Math.exp(-h * 26);
      for (let i = 1; i <= LAYERS; i++) { this.x[i] += (this.x[i - 1] - this.x[i]) * f; this.z[i] += (this.z[i - 1] - this.z[i]) * f; }
      this.vhop += (-210 * this.hop - 13 * this.vhop) * h;
      this.hop = Math.max(-0.28, Math.min(0.34, this.hop + this.vhop * h));
    }
  }
}
/** Sideways offset of layer k for a lean, metres. */
export const offset = (lean, k) => lean * 0.052 * k * (1 + k * 0.16);

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), E = new THREE.Euler(), V = new THREE.Vector3(), AXIS = new THREE.Vector3();
const spread = (i, k) => (((i * 7919 + k * 104729) % 1000) / 1000 - 0.5) * 2;

export function createHay(scene, toon) {
  const g = group({ add() {} }, [0, 0, 0]);
  box(g, '#ffffff', [0, 0, 0], [W, H, D], { cut: 0.045, ink: 0.036 });
  for (const x of [-0.11, 0.11]) box(g, '#7d6a86', [x, 0, 0], [0.036, H + 0.014, D + 0.014], { cut: 0.03, ink: 0 }); // two strings
  for (const x of [-1, 1]) box(g, '#e6dbe0', [x * (W / 2 - 0.004), 0, 0], [0.014, H * 0.62, D * 0.62], { cut: 0.006, ink: 0 }); // cut ends
  const f = flatten(g), geometry = new THREE.BufferGeometry(), lines = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(f.position, 3)).setAttribute('normal', new THREE.BufferAttribute(f.normal, 3)).setAttribute('color', new THREE.BufferAttribute(f.color, 3)).setIndex(new THREE.BufferAttribute(f.index, 1));
  lines.setAttribute('position', geometry.attributes.position).setAttribute('aHull', new THREE.BufferAttribute(f.hull, 3)).setIndex(new THREE.BufferAttribute(f.ink, 1));
  const mesh = new THREE.InstancedMesh(geometry, toon({ vertexColors: true }), MAX), outline = new THREE.InstancedMesh(lines, hullMaterial('instanced'), MAX);
  outline.instanceMatrix = mesh.instanceMatrix;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0, new THREE.Color());
  mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
  mesh.name = 'hay';
  for (const m of [mesh, outline]) { m.frustumCulled = false; m.renderOrder = 2; m.count = 0; scene.add(m); }

  const tints = Array.from({ length: 16 }, (_, v) => new THREE.Color(baleColor(v))), prism = [], shine = new THREE.Color(), white = new THREE.Color('#ffffff');
  for (let i = 0; i < 12; i++) prism.push(new THREE.Color().setHSL(i / 12, 0.95, 0.68));
  const towers = Array.from({ length: 8 }, () => ({ sway: new Sway(), n: 0, pack: '', born: new Float32Array(64).fill(-9), px: 0, pz: 0, vx: 0, vz: 0, ax: 0, az: 0, seen: false, top: new THREE.Vector3(), took: -9 }));
  const flights = Array.from({ length: FLIGHTS }, () => ({ t: 1, time: 0.5, value: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), high: 1.5, spin: 0, turn: 0, follow: -1, start: 1, end: 0, id: -1, wait: 0, hit: null })), loose = new Map();
  let n = 0, glitter = 0;

  function put(p, q, size, value, flash = 0, rainbow = -1) {
    if (n >= MAX) return;
    M.compose(p, q, S.setScalar(size));
    M.toArray(mesh.instanceMatrix.array, n * 16);
    const c = rainbow >= 0 ? prism[rainbow % 12] : tints[value] ?? tints[9];
    if (flash > 0) (shine.copy(c).lerp(white, flash)), shine.toArray(mesh.instanceColor.array, n * 3);
    else c.toArray(mesh.instanceColor.array, n * 3);
    n++;
  }
  const free = () => flights.find((q) => q.t >= 1 && q.wait <= 0) ?? flights.reduce((a, b) => (b.t > a.t ? b : a));
  const hay = {
    mesh, outline, towers,
    /** Bale through the air. to: Vector3, or follow: slot whose tower it lands on. end: size on arrival. done(x, y, z) */
    fly(from, to, { value = 9, time = 0.5, high = 1.6, follow = -1, start = 1, end = 1, wait = 0, id = -1, done = null } = {}) {
      const q = free();
      q.from.copy(from);
      q.to.copy(to);
      Object.assign(q, { t: 0, value, time, high, follow, start, end, wait, id, hit: done, spin: 7 + Math.random() * 7, turn: Math.random() * 6 });
      return q;
    },
    begin: () => (n = 0),
    /**
     * @param {object} m MowerView @param {Float32Array} e world matrix of the pack anchor, bottom centre of the tower @param {object} o { dt, time, glow, show, frozen, deck: place of the saw, new bales hop from there onto the tower }
     */
    tower(m, e, { dt, time, glow = false, show = true, frozen = false, deck = null }) {
      const T = towers[m.slot], count = Math.min(m.bales, 63), tall = Math.ceil(count / 4), moved = Math.hypot(m.x - T.px, m.z - T.pz);
      if (!T.seen || moved > 3) { T.sway.reset(); T.vx = T.vz = T.ax = T.az = 0; T.n = count; T.born.fill(-9); T.seen = true; }
      else if (dt > 0 && !frozen) {
        // Speed and acceleration from what is drawn, so your own mower and all others sway alike.
        const vx = (m.x - T.px) / dt, vz = (m.z - T.pz) / dt, k = 1 - Math.exp(-dt * 14), lim = (a) => Math.max(-48, Math.min(48, a));
        const ax = lim(((vx - T.vx) * k) / dt), az = lim(((vz - T.vz) * k) / dt);
        T.vx += (vx - T.vx) * k;
        T.vz += (vz - T.vz) * k;
        T.sway.feed(ax, az, dt, tall);
      }
      T.px = m.x;
      T.pz = m.z;
      if (count > T.n) {
        const own = deck && show && time - T.took > 0.6; // not picked up from the lawn
        for (let i = T.n; i < count; i++) {
          const wait = (i - T.n) * 0.06;
          T.born[i] = time + wait + (own ? 0.24 : 0.06);
          if (own && i - T.n < 6) hay.fly(deck, T.top, { value: parseInt(m.pack[i] ?? '9', 16), time: 0.26, high: 1.5, follow: m.slot, start: 0.35, wait });
        }
        T.sway.vhop -= 1.6;
      }
      T.n = count;
      T.pack = m.pack;
      // Frame of the anchor: x axis, y axis, z axis and place.
      const hop = 1 + T.sway.hop, sx = T.sway.x, sz = T.sway.z;
      Q.setFromRotationMatrix(M.fromArray(e));
      T.top.set(e[12], e[13], e[14]);
      if (!count) return;
      for (let i = 0; i < count; i++) {
        const k = i >> 2, side = i & 1 ? 0.215 : -0.215, back = i & 2 ? -0.15 : 0.15, h = (0.12 + k * LAYER) * hop, wob = spread(i, 3) * 0.016;
        const late = Math.min(k + 1, LAYERS), ox = offset(sx[late], k + 1), oz = offset(sz[late], k + 1);
        P.set(e[0] * (side + wob) + e[4] * h + e[8] * back + e[12] + ox, e[1] * side + e[5] * h + e[9] * back + e[13] - (ox * ox + oz * oz) * 0.12, e[2] * side + e[6] * h + e[10] * back + e[14] + oz);
        // Every layer tips into the lean.
        const tip = Math.min(0.55, Math.hypot(ox, oz) * 0.5);
        Q2.copy(Q);
        if (tip > 0.01) Q2.premultiply(Q3.setFromAxisAngle(AXIS.set(oz, 0, -ox).normalize(), tip));
        Q2.multiply(Q4.setFromAxisAngle(UP, spread(i, 1) * 0.07));
        const age = (time - T.born[i]) / 0.24, size = age < 0 ? 0 : age < 1 ? (age < 0.5 ? age * 2.8 : 1.4 - (age - 0.5) * 0.8) : 1, value = parseInt(m.pack[i] ?? '9', 16);
        if (i >= count - 4) T.top.copy(P);
        if (size > 0.01 && show) put(P, Q2, size, value, age < 1 && age >= 0 ? (1 - age) * 0.6 : 0, glow ? Math.floor(time * 9 + k * 1.4) : -1);
      }
      T.top.y += 0.13;
    },
    gone(slot) { towers[slot].seen = false; },
    /**
     * Bales on the lawn. New ones come flying out of the tower they were knocked from.
     * @param {object[]} list frame.loose @param {number} time @param {boolean} fresh a new world: no flights
     */
    lying(list, time, fresh) {
      for (const L of loose.values()) L.here = false;
      for (const b of list) {
        let L = loose.get(b.id);
        if (!L || L.x !== b.x || L.z !== b.z) {
          loose.set(b.id, (L = { x: b.x, z: b.z, value: b.value, land: time, here: true, turn: (b.id * 2.4) % 6.28, at: time }));
          const T = b.from ? towers[b.from - 1] : null;
          if (!fresh && T?.seen && Math.hypot(T.px - b.x, T.pz - b.z) < 14) {
            L.land = time + 0.42 + (b.id % 5) * 0.035;
            V.copy(T.top);
            V.y = Math.max(1, V.y - (b.id % 4) * LAYER);
            hay.fly(V, P.set(b.x, 0.32, b.z), { value: b.value, time: L.land - time, high: 1.5 + (b.id % 3) * 0.7 });
          } else if (!fresh) L.land = time;
        }
        L.here = true;
      }
      for (const [id, L] of loose) if (!L.here) loose.delete(id);
      for (const L of loose.values()) {
        const age = time - L.land;
        if (age < 0) continue;
        const bounce = age < 0.45 ? Math.abs(Math.sin(age * 14)) * 0.35 * (1 - age / 0.45) : Math.max(0, Math.sin(time * 3 + L.turn)) * 0.05, old = time - L.at > 8.2 ? 0.75 + 0.25 * Math.sin(time * 18) : 1;
        put(P.set(L.x, 0.34 + bounce, L.z), Q2.setFromAxisAngle(UP, L.turn + (age < 0.45 ? age * 4 : 1.8)), 1.12 * old, L.value);
      }
    },
    /** Where a loose bale of that value lies next to a point, for pick-ups. */
    near(x, z, reach = 2.5) {
      let best = null, d = reach;
      for (const L of loose.values()) { const q = Math.hypot(L.x - x, L.z - z); if (q < d) (d = q), (best = L); }
      return best;
    },
    end(dt) {
      for (const q of flights) {
        if (q.wait > 0) { q.wait -= dt; continue; }
        if (q.t >= 1) continue;
        q.t = Math.min(1, q.t + dt / q.time);
        if (q.follow >= 0) { const T = towers[q.follow]; if (T.seen) q.to.copy(T.top); }
        P.lerpVectors(q.from, q.to, q.t);
        P.y += Math.sin(q.t * Math.PI) * q.high;
        E.set(q.turn + q.t * q.spin, q.turn * 2 + q.t * q.spin * 0.6, 0);
        put(P, Q2.setFromEuler(E), q.start + (q.end - q.start) * q.t * q.t, q.value);
        if (q.t >= 1 && q.hit) (q.hit(q.to), (q.hit = null));
      }
      mesh.count = outline.count = n;
      mesh.visible = outline.visible = n > 0;
      if (!n) return;
      for (const [a, size] of [[mesh.instanceMatrix, 16], [mesh.instanceColor, 3]]) (a.clearUpdateRanges(), a.addUpdateRange(0, n * size), (a.needsUpdate = true));
    },
    /** A random golden bale on a back, for glitter. @returns {THREE.Vector3|null} */
    golden(slot) {
      const T = towers[slot];
      if (!T.seen || !T.pack) return null;
      const g = T.pack.indexOf(BALE_GOLD.toString(16), (glitter = (glitter + 5) % 24) % Math.max(1, T.pack.length));
      return g < 0 ? null : V.set(T.top.x + (Math.random() - 0.5) * 0.7, Math.max(0.9, T.top.y - 0.13 - ((T.n >> 2) - (g >> 2)) * LAYER), T.top.z + (Math.random() - 0.5) * 0.6);
    },
    clear() {
      loose.clear();
      for (const q of flights) (q.t = 1), (q.wait = 0), (q.hit = null);
      for (const T of towers) (T.seen = false), (T.n = 0);
    },
    count: () => n,
    dispose() {
      for (const m of [mesh, outline]) (m.removeFromParent(), m.dispose());
      geometry.dispose();
      lines.dispose();
      mesh.material.dispose();
    },
  };
  return hay;
}
const UP = new THREE.Vector3(0, 1, 0), Q3 = new THREE.Quaternion(), Q4 = new THREE.Quaternion();
