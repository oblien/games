// The toy bodies. Every kind is one geometry: each vertex knows its bone, its colour slot and whether only some people have it.
// Shapes and sizes start from buildPerson of the original (L859), with a bigger head so that faces read from the camera above.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { B, SPEC } from './rig.js';
import { FACE_UP, GATE, SLOT } from './material.js';
import { HAT_VERTICES } from './hats.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), V = new THREE.Vector3(), N3 = new THREE.Matrix3(), K = new THREE.Color();

/** Collects parts into one geometry */
export class Kit {
  constructor() {
    Object.assign(this, { p: [], n: [], c: [], part: [], f: [], i: [] });
  }
  /**
   * @param {THREE.BufferGeometry} geo
   * @param {{bone?:number, slot?:number, color?:string, gate?:number, at?:number[], rot?:number[], scale?:number|number[], ao?:number[], face?:'head'|number|null, lit?:number}} o
   *   color: the colour itself in slot FIXED, else a shade on top of the person's colour. ao: [y0, v0, y1, v1] darker towards y0. face: 'head' for a round head, 2 picture of the apron, 3 badge (needs uv)
   */
  add(geo, { bone = B.BODY, slot = SLOT.FIXED, color = '#ffffff', gate = 0, at = [0, 0, 0], rot = [0, 0, 0], scale = 1, ao = null, face = null } = {}) {
    const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
    M.compose(P.set(...at), Q.setFromEuler(E.set(...rot)), S.set(...s));
    N3.getNormalMatrix(M);
    K.set(color);
    const from = this.p.length / 3, { position, normal, uv } = geo.attributes, flip = s[0] * s[1] * s[2] < 0;
    for (let i = 0; i < position.count; i++) {
      V.fromBufferAttribute(position, i);
      let fx = 0, fy = 0, fz = -9;
      if (face === 'head') {
        const l = V.length() || 1, y = V.y / l, z = V.z / l, c = Math.cos(FACE_UP), d = Math.sin(FACE_UP);
        (fx = V.x / l), (fy = y * c - z * d), (fz = y * d + z * c);
      } else if (face) (fx = uv.getX(i)), (fy = uv.getY(i)), (fz = face);
      V.applyMatrix4(M);
      const shade = ao ? ao[1] + (ao[3] - ao[1]) * Math.max(0, Math.min(1, (V.y - ao[0]) / (ao[2] - ao[0]))) : 1;
      this.p.push(V.x, V.y, V.z);
      this.c.push(K.r * shade, K.g * shade, K.b * shade);
      this.f.push(fx, fy, fz);
      V.fromBufferAttribute(normal, i).applyMatrix3(N3).normalize();
      this.n.push(V.x, V.y, V.z);
      this.part.push(bone, slot, gate, -1);
    }
    const index = geo.index?.array ?? Array.from({ length: position.count }, (_, i) => i);
    for (let i = 0; i < index.length; i += 3) this.i.push(from + index[i], from + index[i + (flip ? 2 : 1)], from + index[i + (flip ? 1 : 2)]);
    return this;
  }
  /** Room for a hat. Its vertices come from the hat texture, so everybody can wear a different one in the same draw call */
  hat() {
    const from = this.p.length / 3;
    for (let i = 0; i < HAT_VERTICES; i++) {
      this.p.push(0, 0, 0), this.n.push(0, 1, 0), this.c.push(1, 1, 1), this.f.push(0, 0, -9), this.part.push(B.HAT, 0, 0, i);
      this.i.push(from + i);
    }
    return this;
  }
  get triangles() {
    return this.i.length / 3;
  }
  geometry() {
    const g = new THREE.InstancedBufferGeometry(), put = (name, list, size) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(list), size));
    put('position', this.p, 3), put('normal', this.n, 3), put('aShade', this.c, 3), put('aPart', this.part, 4), put('aFace', this.f, 3);
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    return g;
  }
}

// ---------------------------------------------------------------------------------------------- shapes

export const lathe = (points, seg = 12, start = 0, length = Math.PI * 2) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(Math.max(0.0004, r), y)), seg, start, length);
export const ball = (w = 10, h = 7) => new THREE.SphereGeometry(1, w, h);
export const dome = (w = 12, h = 5, to = Math.PI / 2) => new THREE.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, to);
export const tube = (top, bottom, height, seg = 8, open = false) => new THREE.CylinderGeometry(top, bottom, height, seg, 1, open);
export const ring = (r, t, seg = 14, side = 6, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, side, seg, arc);
export const cone = (r, h, seg = 8) => new THREE.ConeGeometry(r, h, seg);
export const brick = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const soft = (w, h, d, r = 0.03) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

/** Radius of a lathe profile at a height */
function radiusAt(profile, y) {
  for (let i = 1; i < profile.length; i++)
    if (y <= profile[i][1]) {
      const [r0, y0] = profile[i - 1], [r1, y1] = profile[i];
      return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0 || 1);
    }
  return profile.at(-1)[0];
}
/** Cloth on a round body. rows: [height, half angle in radians] from top to bottom. turn: where its middle looks */
export function wrap(profile, rows, nu, out, { turn = 0, flat = 0.92 } = {}) {
  const pos = [], uv = [], index = [];
  rows.forEach(([y, half], v) => {
    for (let u = 0; u <= nu; u++) {
      const a = turn + (u / nu - 0.5) * 2 * half, r = radiusAt(profile, y) + out;
      pos.push(Math.sin(a) * r, y, Math.cos(a) * r * flat), uv.push(u / nu, 1 - v / (rows.length - 1));
      if (v && u) {
        const k = v * (nu + 1) + u;
        index.push(k - 1, k, k - nu - 2, k, k - nu - 1, k - nu - 2);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)), g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** The pear of the original, a little shorter and rounder */
export const PEAR = [[0, 0.1], [0.15, 0.105], [0.225, 0.15], [0.258, 0.23], [0.262, 0.32], [0.245, 0.43], [0.214, 0.55], [0.176, 0.66], [0.12, 0.735], [0, 0.765]];
const HEAD = [0.302, 0.288, 0.296];

function limbs(kit, { shoes, sole, glove, cuff, leg = SLOT.BODY, legColor = '#ffffff', fine = 1 }) {
  for (const [side, L, A, H] of [[1, B.LEG_L, B.ARM_L, B.HAND_L], [-1, B.LEG_R, B.ARM_R, B.HAND_R]]) {
    kit.add(tube(0.082, 0.07, 0.17, 6 + fine, true), { bone: L, slot: leg, color: legColor, at: [0, -0.09, 0] });
    kit.add(ball(7 + fine, 4), { bone: L, ...shoes, at: [0, -0.193, 0.04], scale: [0.088, 0.056, 0.138] });
    if (sole) kit.add(tube(1, 0.94, 0.03, 8, true), { bone: L, color: sole, at: [0, -0.234, 0.04], scale: [0.091, 1, 0.142] });
    kit.add(tube(0.06, 0.055, 0.94, 5 + fine, true), { bone: A, slot: SLOT.BODY, at: [0, -0.47, 0] });
    kit.add(ball(5 + fine, 3), { bone: A, slot: SLOT.BODY, scale: [0.066, 0.21, 0.066] });
    kit.add(ball(7 + fine, 4 + fine), { bone: H, ...glove, scale: [0.083, 0.088, 0.08] });
    if (fine) kit.add(ball(5, 3), { bone: H, ...glove, at: [-side * 0.012, 0.012, 0.074], scale: 0.038 });
    if (cuff) kit.add(tube(0.07, 0.082, 0.05, 8, true), { bone: H, ...cuff, at: [0, 0.07, 0] });
  }
}

export function clerkKit() {
  const kit = new Kit(), accent = { slot: SLOT.ACCENT }, apron = { slot: SLOT.APRON };
  kit.add(lathe(PEAR, 14), { slot: SLOT.BODY, scale: [1, 1, 0.92] });
  kit.add(ball(18, 11), { bone: B.HEAD, slot: SLOT.BODY, at: [0, SPEC.doll.head, 0], scale: HEAD, face: 'head' });
  limbs(kit, { shoes: accent, sole: '#ffffff', glove: accent, cuff: { slot: SLOT.ACCENT, color: '#cfcfcf' } });
  // apron: bib, skirt, band, straps, a bow on the back
  kit.add(wrap(PEAR, [[0.645, 0.5], [0.6, 0.62], [0.52, 0.66], [0.42, 0.72]], 6, 0.022), apron);
  kit.add(wrap(PEAR, [[0.43, 1.25], [0.34, 1.36], [0.24, 1.42], [0.165, 1.4]], 10, 0.026), { ...apron, ao: [0.14, 0.82, 0.4, 1] });
  kit.add(wrap(PEAR, [[0.445, Math.PI], [0.4, Math.PI]], 14, 0.036), { ...apron, color: '#c2c2c2' });
  for (const s of [-1, 1]) {
    kit.add(tube(0.024, 0.024, 0.2, 4, true), { ...apron, color: '#dcdcdc', at: [s * 0.095, 0.7, 0.125], rot: [-0.72, 0, s * 0.12] });
    kit.add(ball(6, 4), { ...apron, at: [s * 0.075, 0.425, -0.292], rot: [0, 0, s * 0.35], scale: [0.078, 0.05, 0.034] });
    kit.add(brick(0.045, 0.15, 0.02), { ...apron, color: '#cccccc', at: [s * 0.04, 0.33, -0.288], rot: [0.08, 0, s * 0.22] });
  }
  kit.add(ball(5, 3), { ...apron, color: '#dddddd', at: [0, 0.425, -0.3], scale: 0.032 });
  kit.add(wrap(PEAR, [[0.605, 0.4], [0.47, 0.32]], 3, 0.032), { ...apron, face: 3 });
  kit.add(wrap(PEAR, [[0.365, 0.4], [0.21, 0.4]], 4, 0.036), { ...apron, color: '#d4d4d4', face: 2 });
  // sash of the leader
  kit.add(ring(0.275, 0.03, 15, 3), { color: '#ffc21f', gate: GATE.SASH, at: [0, 0.46, 0.012], rot: [Math.PI / 2, 0.72, 0], scale: [1.02, 0.98, 1.6] });
  kit.add(ball(6, 3), { color: '#fff1b0', gate: GATE.SASH, at: [-0.19, 0.31, 0.2], rot: [0, -0.7, 0], scale: [0.07, 0.07, 0.025] });
  // helper bots carry a little lamp, everybody a torch in the dark
  kit.add(tube(0.012, 0.012, 0.16, 4, true), { bone: B.HAT, color: '#4a4d57', gate: GATE.BOTLAMP, at: [0, 0.4, 0] });
  kit.add(ball(6, 4), { bone: B.HAT, color: '#ff4f4f', gate: GATE.BOTLAMP, at: [0, 0.5, 0], scale: 0.055 });
  kit.add(tube(0.05, 0.066, 0.06, 6, true), { bone: B.HAT, color: '#3a3d48', gate: GATE.LAMP, at: [0, 0.2, 0.25], rot: [1.2, 0, 0] });
  kit.add(ball(6, 3), { bone: B.HAT, color: '#fff6c8', gate: GATE.LAMP, at: [0, 0.21, 0.275], scale: [0.05, 0.05, 0.03] });
  return kit.hat();
}

export function shopperKit() {
  const kit = new Kit(), trim = { slot: SLOT.TRIM }, body = { slot: SLOT.BODY };
  kit.add(lathe(PEAR, 11), { ...body, scale: [1, 1, 0.92], ao: [0.1, 0.72, 0.42, 1] });
  kit.add(ball(15, 9), { bone: B.HEAD, ...body, at: [0, SPEC.doll.head, 0], scale: HEAD, face: 'head' });
  limbs(kit, { shoes: trim, glove: body, leg: SLOT.BODY, legColor: '#b4b4b4', fine: 0 });
  // collar, and a skirt for some
  kit.add(ring(0.142, 0.034, 10, 3), { ...trim, at: [0, 0.69, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.9] });
  kit.add(lathe([[0.27, 0.3], [0.255, 0.43], [0.24, 0.45]], 11), { ...trim, color: '#ffffff', gate: GATE.SKIRT, scale: [1, 1, 0.95] });
  kit.add(lathe([[0.36, 0.17], [0.31, 0.26], [0.262, 0.36]], 11), { ...trim, color: '#e2e2e2', gate: GATE.SKIRT, scale: [1, 1, 0.95] });
  basket(kit);
  return kit.hat();
}
function basket(kit) {
  const b = { bone: B.AUX, gate: GATE.BASKET };
  kit.add(ring(0.125, 0.014, 6, 3, Math.PI), { ...b, color: '#2c2a36', at: [0, -0.125, 0], scale: [1.05, 1, 1] });
  kit.add(lathe([[0.115, -0.31], [0.12, -0.31], [0.165, -0.135]], 4, Math.PI / 4), { ...b, color: '#ff5a4a', scale: [1.36, 1, 1] });
  kit.add(lathe([[0.165, -0.15], [0.18, -0.15], [0.18, -0.125], [0.165, -0.125]], 4, Math.PI / 4), { ...b, color: '#ffffff', scale: [1.36, 1, 1] });
  const put = (gate, geo, color, at, rot = [0, 0, 0], scale = 1) => kit.add(geo, { bone: B.AUX, gate, color, at, rot, scale });
  put(GATE.GOODS1, brick(0.12, 0.17, 0.07), '#ff7a3d', [-0.07, -0.13, 0.03], [0.1, 0.3, 0.12]);
  put(GATE.GOODS2, tube(0.05, 0.055, 0.16, 5), '#ffffff', [0.06, -0.13, -0.03], [0, 0, -0.14]);
  put(GATE.GOODS3, brick(0.11, 0.14, 0.09), '#4fc3ff', [0.09, -0.11, 0.05], [0.2, -0.4, -0.2]);
  put(GATE.GOODS4, ball(6, 4), '#3f9b46', [-0.02, -0.06, -0.04], [0, 0, 0], 0.08);
  put(GATE.GOODS5, tube(0.085, 0.085, 0.05, 7), '#ffc83d', [0.03, 0.0, 0.03], [0.5, 0, 0.35]);
}
/** The big shopper pushes a mountain of shopping in front. Drawn with the same row as the shopper */
export function cartKit() {
  const kit = new Kit(), c = { bone: B.BODY }, wire = '#e9eef2';
  kit.add(tube(0.018, 0.018, 0.44, 5), { ...c, color: '#ff4f9a', at: [0, 0.72, 0.47], rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) {
    kit.add(brick(0.025, 0.025, 0.2), { ...c, color: wire, at: [s * 0.2, 0.68, 0.55], rot: [0.35, 0, 0] });
    kit.add(brick(0.03, 0.03, 0.6), { ...c, color: '#8d95a3', at: [s * 0.19, 0.2, 0.93] });
    for (const z of [0.68, 1.18]) kit.add(tube(0.055, 0.055, 0.04, 8), { ...c, color: '#23222b', at: [s * 0.19, 0.055, z], rot: [0, 0, Math.PI / 2] });
    kit.add(brick(0.025, 0.24, 0.025), { ...c, color: '#8d95a3', at: [s * 0.19, 0.3, 0.72] });
  }
  kit.add(lathe([[0.26, 0.36], [0.27, 0.36], [0.33, 0.68], [0.345, 0.68], [0.345, 0.72], [0.32, 0.72]], 4, Math.PI / 4), { ...c, color: wire, at: [0, 0, 0.93], scale: [0.95, 1, 1.3] });
  kit.add(brick(0.3, 0.3, 0.2), { ...c, color: '#ff7a3d', at: [-0.05, 0.74, 0.76], rot: [0.1, 0.2, 0.1] });
  kit.add(tube(0.1, 0.1, 0.3, 9), { ...c, color: '#ffffff', at: [0.1, 0.76, 0.98], rot: [0.1, 0, -0.15] });
  kit.add(ball(9, 6), { ...c, color: '#3f9b46', at: [-0.09, 0.8, 1.13], scale: 0.15 });
  kit.add(brick(0.24, 0.24, 0.14), { ...c, color: '#4fc3ff', at: [0.06, 0.94, 0.86], rot: [0.4, -0.5, 0.25] });
  return kit;
}

export function thiefKit() {
  const kit = new Kit(), dark = '#33363f', white = '#f4f1ea', skin = '#ffd0ad';
  // a striped shirt, the oldest uniform in the trade
  for (let i = 1; i < PEAR.length; i++) {
    const cut = [], y0 = PEAR[i - 1][1], y1 = PEAR[i][1];
    cut.push([radiusAt(PEAR, y0 + 1e-6), y0], [radiusAt(PEAR, y1), y1]);
    kit.add(lathe(cut, 14), { color: y0 < 0.2 ? dark : i % 2 ? white : dark, scale: [1, 1, 0.92] });
  }
  kit.add(ball(18, 12), { bone: B.HEAD, color: skin, at: [0, SPEC.doll.head, 0], scale: HEAD, face: 'head' });
  limbs(kit, { shoes: { color: '#1c1b22' }, glove: { color: skin }, leg: SLOT.FIXED, legColor: dark, fine: 1, cuff: { color: dark } });
  // scarf with loose ends
  for (let i = 0; i < 8; i++) kit.add(ring(0.165, 0.055, 2, 6, Math.PI / 4), { color: i % 2 ? '#ff4f5e' : white, at: [0, 0.71, 0], rot: [Math.PI / 2, 0, (i * Math.PI) / 4] });
  for (let i = 0; i < 4; i++) kit.add(brick(0.1, 0.075, 0.03), { color: i % 2 ? white : '#ff4f5e', at: [0.13 + i * 0.012, 0.67 - i * 0.072, -0.17 - i * 0.03], rot: [0.35, 0.4, 0.1] });
  // the sack over the shoulder
  const sack = { bone: B.AUX, gate: GATE.SACK };
  kit.add(lathe([[0, -0.32], [0.17, -0.31], [0.26, -0.2], [0.27, -0.06], [0.2, 0.08], [0.09, 0.16], [0.07, 0.2]], 11), { ...sack, color: '#c79a63', ao: [-0.3, 0.75, 0.1, 1] });
  kit.add(ring(0.082, 0.024, 8, 5), { ...sack, color: '#7a5230', at: [0, 0.185, 0], rot: [Math.PI / 2, 0, 0] });
  kit.add(lathe([[0.07, 0.2], [0.13, 0.27]], 8), { ...sack, color: '#d9ae78' });
  kit.add(lathe([[0.13, 0.27], [0.07, 0.2]], 8), { ...sack, color: '#8f6a40' });
  return kit.hat();
}

/** Egg in a plum suit */
const EGG = [[0, 0.2], [0.25, 0.205], [0.38, 0.27], [0.45, 0.4], [0.465, 0.55], [0.44, 0.72], [0.385, 0.88], [0.31, 1.01], [0.22, 1.1], [0, 1.15]];
export function bossKit() {
  const kit = new Kit(), skin = '#ffc9a3', hair = '#2b1c24', suit = { slot: SLOT.BODY };
  kit.add(lathe(EGG, 18), { ...suit, ao: [0.2, 0.7, 0.5, 1] });
  kit.add(wrap(EGG, [[1.08, 0.75], [0.98, 0.62], [0.85, 0.42], [0.72, 0.24], [0.6, 0.06]], 6, 0.012, { flat: 1 }), { color: '#fffaf0' });
  for (const s of [-1, 1]) {
    kit.add(wrap(EGG, [[1.07, 0.2], [0.96, 0.2], [0.82, 0.15], [0.66, 0.05]], 3, 0.03, { flat: 1, turn: s * 0.72 }), { ...suit, color: '#cfc4e0' });
    kit.add(ball(8, 5), { bone: B.HEAD, color: hair, at: [s * 0.25, 0.27, -0.06], scale: [0.075, 0.1, 0.11] });
    kit.add(ball(8, 5), { bone: B.HEAD, color: skin, at: [s * 0.285, 0.2, 0.02], scale: [0.045, 0.07, 0.05] });
  }
  // tie, buttons, a flower
  kit.add(ball(6, 4), { color: '#ff4040', at: [0, 1.015, 0.325], scale: [0.05, 0.045, 0.04] });
  kit.add(wrap(EGG, [[1.0, 0.06], [0.86, 0.13], [0.72, 0.12], [0.63, 0.005]], 2, 0.03, { flat: 1 }), { color: '#ff4040' });
  for (const y of [0.55, 0.42]) kit.add(ball(7, 4), { color: '#ffc83d', at: [0, y, radiusAt(EGG, y) + 0.004], scale: [0.034, 0.034, 0.016] });
  // head sunk into the collar
  kit.add(ball(18, 11), { bone: B.HEAD, color: skin, at: [0, SPEC.boss.head, 0.02], scale: [0.285, 0.275, 0.27], face: 'head' });
  kit.add(ball(9, 6), { bone: B.HEAD, color: '#ff9f86', at: [0, 0.215, 0.292], scale: [0.068, 0.06, 0.06] });
  // THE MOUSTACHE
  const m = { bone: B.AUX, color: hair };
  for (const s of [-1, 1])
    [[0.07, -0.012, 0.0, 0.088, 0.07], [0.17, -0.034, -0.012, 0.095, 0.07], [0.27, -0.012, -0.04, 0.08, 0.055], [0.35, 0.045, -0.07, 0.058, 0.042], [0.39, 0.12, -0.085, 0.036, 0.036]].forEach(([x, y, z, w, h]) =>
      kit.add(ball(8, 5), { ...m, at: [s * x, y, z], rot: [0, 0, s * (x > 0.25 ? 0.8 : -0.2)], scale: [w, h, 0.06] }));
  for (const [side, L, A, H] of [[1, B.LEG_L, B.ARM_L, B.HAND_L], [-1, B.LEG_R, B.ARM_R, B.HAND_R]]) {
    kit.add(tube(0.085, 0.07, 0.16, 8, true), { bone: L, ...suit, color: '#9a8fb0', at: [0, -0.08, 0] });
    kit.add(ball(9, 5), { bone: L, color: '#17161c', at: [0, -0.17, 0.05], scale: [0.092, 0.055, 0.15] });
    kit.add(tube(0.09, 0.072, 0.94, 8, true), { bone: A, ...suit, at: [0, -0.47, 0] });
    kit.add(ball(8, 5), { bone: A, ...suit, scale: [0.1, 0.2, 0.1] });
    kit.add(tube(0.076, 0.082, 0.06, 9), { bone: H, color: '#fffaf0', at: [0, 0.08, 0] });
    kit.add(ball(9, 6), { bone: H, color: skin, scale: [0.082, 0.085, 0.08] });
    if (side < 0) kit.add(tube(0.028, 0.024, 0.12, 6), { bone: H, color: skin, at: [0, -0.11, 0.0] }); // the finger
  }
  // clipboard
  const c = { bone: B.HAND_L };
  kit.add(soft(0.34, 0.03, 0.44, 0.012), { ...c, color: '#b57a45', at: [-0.1, 0.0, 0.1], rot: [0.5, 0, 0] });
  kit.add(brick(0.28, 0.012, 0.36), { ...c, color: '#ffffff', at: [-0.1, 0.024, 0.09], rot: [0.5, 0, 0] });
  kit.add(brick(0.13, 0.03, 0.05), { ...c, color: '#c9ccd6', at: [-0.1, 0.13, -0.09], rot: [0.5, 0, 0] });
  for (const z of [0.0, 0.08, 0.16]) kit.add(brick(0.2, 0.01, 0.025), { ...c, color: '#ff8a7a', at: [-0.1, 0.066 - z * 0.52, 0.03 + z * 0.88], rot: [0.5, 0, 0] });
  return kit.hat();
}

/** Henrietta: an inflatable costume. The clerk looks out of the window in the chest */
const HEN = [[0, 0.2], [0.24, 0.205], [0.4, 0.28], [0.49, 0.42], [0.5, 0.56], [0.44, 0.74], [0.33, 0.92], [0.26, 1.06], [0.245, 1.14]];
export function henKit() {
  const kit = new Kit(), pink = '#ff8fb8', white = '#fff8f4', orange = '#ff9a2e';
  kit.add(lathe(HEN, 18), { color: white, ao: [0.2, 0.8, 0.55, 1] });
  // pink belly rolls, as if tied off with ropes
  for (const [y, r, t] of [[0.34, 0.455, 0.05], [0.68, 0.475, 0.035], [0.95, 0.318, 0.03]]) kit.add(ring(r, t, 16, 4), { color: pink, at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });
  // the window with the clerk in it
  kit.add(ball(16, 10), { slot: SLOT.BODY, at: [0, 0.6, 0.235], scale: [0.275, 0.265, 0.275], face: 'head' });
  kit.add(ring(0.262, 0.04, 16, 5), { slot: SLOT.ACCENT, at: [0, 0.622, 0.378], rot: [-0.2, 0, 0] });
  // tail feathers
  for (const [x, r] of [[-0.13, -0.4], [0, 0], [0.13, 0.4]]) kit.add(ball(8, 6), { bone: B.AUX, color: x ? pink : white, at: [x, 0.13, -0.04], rot: [-0.6, 0, -r], scale: [0.1, 0.2, 0.07] });
  // head of the hen: wobbles on top
  const h = { bone: B.HEAD };
  kit.add(ball(14, 9), { ...h, color: white, at: [0, 0.19, 0.02], scale: [0.27, 0.27, 0.27] });
  for (const [z, y, s] of [[0.13, 0.46, 0.085], [0.0, 0.51, 0.1], [-0.13, 0.45, 0.08]]) kit.add(ball(8, 6), { ...h, color: '#ff3f5e', at: [0, y, z], scale: [0.05, s, s * 0.85] });
  kit.add(cone(0.085, 0.2, 9), { ...h, color: orange, at: [0, 0.2, 0.36], rot: [Math.PI / 2, 0, 0], scale: [1.15, 1, 0.7] });
  kit.add(ball(8, 6), { ...h, color: '#ff3f5e', at: [0, 0.055, 0.29], scale: [0.05, 0.085, 0.04] });
  for (const s of [-1, 1]) {
    kit.add(ball(9, 6), { ...h, color: '#17161c', at: [s * 0.14, 0.27, 0.215], scale: [0.045, 0.06, 0.03] });
    kit.add(ball(5, 4), { ...h, color: '#ffffff', at: [s * 0.13, 0.295, 0.243], scale: 0.016 });
    kit.add(ball(7, 5), { ...h, color: pink, at: [s * 0.21, 0.17, 0.17], scale: [0.05, 0.035, 0.03] });
  }
  for (const [side, L, A, H] of [[1, B.LEG_L, B.ARM_L, B.HAND_L], [-1, B.LEG_R, B.ARM_R, B.HAND_R]]) {
    // wings: the arm is the front edge, the feathers hang behind
    kit.add(ball(9, 6), { bone: A, color: white, at: [0, -0.5, -0.05], scale: [0.09, 0.62, 0.2] });
    for (const [y, z] of [[-0.55, -0.2], [-0.8, -0.15], [-1.0, -0.06]]) kit.add(ball(7, 5), { bone: A, color: pink, at: [0, y, z], scale: [0.05, 0.22, 0.1] });
    kit.add(ball(7, 5), { bone: H, color: white, scale: [0.085, 0.09, 0.09] });
    kit.add(tube(0.05, 0.04, 0.24, 7, true), { bone: L, color: orange, at: [0, -0.12, 0] });
    kit.add(ball(7, 5), { bone: L, color: pink, at: [0, -0.02, 0], scale: [0.12, 0.08, 0.12] });
    for (const a of [-0.45, 0, 0.45]) kit.add(ball(6, 4), { bone: L, slot: SLOT.ACCENT, at: [Math.sin(a) * 0.1, -0.272, 0.05 + Math.cos(a) * 0.075], rot: [0, a, 0], scale: [0.045, 0.03, 0.13] });
    void side;
  }
  return kit;
}

export function goatKit() {
  const kit = new Kit(), wool = '#fffdf6', horn = '#c98e55', dark = '#4a3b34';
  kit.add(ball(14, 9), { color: wool, at: [0, 0.52, -0.05], scale: [0.235, 0.225, 0.36], ao: [0.3, 0.76, 0.6, 1] });
  for (const [x, y, z, s] of [[0.13, 0.62, 0.05, 0.13], [-0.13, 0.62, 0.05, 0.13], [0, 0.68, -0.12, 0.15], [0.12, 0.6, -0.26, 0.12], [-0.12, 0.6, -0.26, 0.12], [0, 0.62, 0.2, 0.13]]) kit.add(ball(8, 5), { color: wool, at: [x, y, z], scale: s });
  kit.add(tube(0.09, 0.13, 0.26, 9), { color: wool, at: [0, 0.65, 0.25], rot: [0.6, 0, 0] });
  const h = { bone: B.HEAD };
  kit.add(ball(15, 10), { ...h, color: wool, at: [0, 0.12, 0.33], scale: [0.165, 0.165, 0.175], face: 'head' });
  kit.add(ball(10, 7), { ...h, color: '#ffd9c2', at: [0, 0.03, 0.47], scale: [0.105, 0.09, 0.115] });
  for (const s of [-1, 1]) {
    kit.add(ball(5, 4), { ...h, color: dark, at: [s * 0.04, 0.06, 0.578], scale: 0.017 });
    kit.add(ball(8, 5), { ...h, color: wool, at: [s * 0.21, 0.15, 0.27], rot: [0, 0, s * -0.5], scale: [0.11, 0.045, 0.06] });
    for (let i = 0; i < 4; i++) kit.add(tube(0.034 - i * 0.007, 0.04 - i * 0.007, 0.09, 6), { ...h, color: i % 2 ? '#b57a45' : horn, at: [s * (0.075 + i * 0.012), 0.29 + i * 0.066 - i * i * 0.008, 0.28 - i * i * 0.026], rot: [-0.2 - i * 0.42, 0, s * -0.16] });
  }
  kit.add(cone(0.05, 0.17, 6), { ...h, color: '#efe6d6', at: [0, -0.095, 0.47], rot: [Math.PI, 0, 0] });
  // the bell
  kit.add(ring(0.12, 0.02, 12, 5), { color: '#ff4f5e', at: [0, 0.68, 0.3], rot: [1.1, 0, 0] });
  kit.add(ball(8, 6), { color: '#ffc83d', at: [0, 0.57, 0.4], scale: 0.05 });
  for (const b of [B.LEG_L, B.LEG_R]) kit.add(tube(0.05, 0.036, 0.3, 7), { bone: b, color: wool, at: [0, -0.15, -0.22] }), kit.add(tube(0.042, 0.048, 0.07, 7), { bone: b, color: dark, at: [0, -0.325, -0.22] });
  for (const [a, hand] of [[B.ARM_L, B.HAND_L], [B.ARM_R, B.HAND_R]]) kit.add(tube(0.05, 0.036, 0.95, 7), { bone: a, color: wool, at: [0, -0.48, 0.16] }), kit.add(tube(0.048, 0.042, 0.07, 7), { bone: hand, color: dark, at: [0, 0.0, 0.16] });
  kit.add(ball(7, 5), { bone: B.AUX, color: wool, at: [0, 0.06, -0.03], scale: [0.045, 0.1, 0.06] });
  return kit;
}

export function raccoonKit() {
  const kit = new Kit(), fur = '#8d92a0', dark = '#2b2d36', light = '#e8e6e0';
  kit.add(ball(13, 9), { color: fur, at: [0, 0.34, -0.03], scale: [0.18, 0.175, 0.27], ao: [0.16, 0.78, 0.4, 1] });
  kit.add(ball(9, 6), { color: light, at: [0, 0.3, 0.03], scale: [0.13, 0.15, 0.22] });
  const h = { bone: B.HEAD };
  kit.add(ball(15, 10), { ...h, color: fur, at: [0, 0.1, 0.2], scale: [0.185, 0.155, 0.165], face: 'head' });
  kit.add(ball(9, 6), { ...h, color: light, at: [0, 0.045, 0.335], scale: [0.075, 0.055, 0.075] });
  kit.add(ball(6, 4), { ...h, color: '#17161c', at: [0, 0.068, 0.405], scale: 0.026 });
  for (const s of [-1, 1]) {
    kit.add(ball(8, 5), { ...h, color: dark, at: [s * 0.125, 0.235, 0.17], scale: [0.062, 0.07, 0.03] });
    kit.add(ball(6, 4), { ...h, color: '#ffc9d8', at: [s * 0.125, 0.23, 0.19], scale: [0.036, 0.045, 0.02] });
  }
  for (let i = 0; i < 6; i++) kit.add(ball(9, 5), { bone: B.AUX, color: i % 2 ? dark : fur, at: [0, 0.03 + i * 0.06, -0.05 - i * 0.055 + i * i * 0.004], scale: [0.078 - i * 0.004, 0.055, 0.082 - i * 0.004] });
  for (const b of [B.LEG_L, B.LEG_R]) kit.add(ball(7, 5), { bone: b, color: dark, at: [0, -0.13, -0.13], scale: [0.055, 0.12, 0.065] });
  for (const [a, hand] of [[B.ARM_L, B.HAND_L], [B.ARM_R, B.HAND_R]]) kit.add(tube(0.045, 0.036, 0.95, 6), { bone: a, color: dark, at: [0, -0.48, 0.1] }), kit.add(ball(6, 4), { bone: hand, color: '#17161c', at: [0, 0.01, 0.12], scale: [0.045, 0.034, 0.058] });
  return kit;
}

export function gooseKit() {
  const kit = new Kit(), white = '#ffffff', orange = '#ff9a2e';
  kit.add(ball(14, 9), { color: white, at: [0, 0.38, -0.04], rot: [-0.2, 0, 0], scale: [0.19, 0.185, 0.29], ao: [0.2, 0.8, 0.45, 1] });
  const h = { bone: B.HEAD };
  for (let i = 0; i < 5; i++) kit.add(ball(9, 5), { ...h, color: white, at: [0, -0.02 + i * 0.09, 0.14 + Math.sin(i * 0.8) * 0.05], scale: [0.075 - i * 0.004, 0.07, 0.078 - i * 0.004] });
  kit.add(ball(13, 9), { ...h, color: white, at: [0, 0.44, 0.17], scale: [0.115, 0.11, 0.125], face: 'head' });
  kit.add(cone(0.062, 0.17, 8), { ...h, color: orange, at: [0, 0.42, 0.34], rot: [Math.PI / 2, 0, 0], scale: [1.25, 1, 0.62] });
  for (const [a, hand] of [[B.ARM_L, B.HAND_L], [B.ARM_R, B.HAND_R]]) kit.add(ball(8, 6), { bone: a, color: '#f0f2f8', at: [0, -0.55, -0.05], scale: [0.04, 0.6, 0.14] }), kit.add(ball(6, 4), { bone: hand, color: '#dfe4f0', scale: [0.03, 0.09, 0.09] });
  for (const b of [B.LEG_L, B.LEG_R]) kit.add(tube(0.022, 0.02, 0.22, 5), { bone: b, color: orange, at: [0, -0.12, 0] }), kit.add(ball(7, 4), { bone: b, color: orange, at: [0, -0.24, 0.05], scale: [0.075, 0.02, 0.095] });
  kit.add(cone(0.09, 0.17, 7), { bone: B.AUX, color: white, at: [0, 0.05, -0.04], rot: [-1.0, 0, 0] });
  return kit;
}

/** A rough copy for the shadow and for the shape behind shelves: 250 triangles instead of 1,500 */
export function shadowKit() {
  const kit = new Kit();
  kit.add(lathe([[0, 0.11], [0.2, 0.14], [0.258, 0.27], [0.2, 0.58], [0, 0.75]], 8), { scale: [1, 1, 0.92] });
  kit.add(ball(9, 6), { bone: B.HEAD, at: [0, SPEC.doll.head, 0], scale: [0.302, 0.292, 0.298] });
  for (const [L, A, H] of [[B.LEG_L, B.ARM_L, B.HAND_L], [B.LEG_R, B.ARM_R, B.HAND_R]]) {
    kit.add(tube(0.08, 0.075, 0.2, 4, true), { bone: L, at: [0, -0.1, 0] });
    kit.add(ball(5, 3), { bone: L, at: [0, -0.193, 0.04], scale: [0.088, 0.054, 0.136] });
    kit.add(tube(0.058, 0.055, 1, 4, true), { bone: A, at: [0, -0.5, 0] });
    kit.add(ball(5, 3), { bone: H, scale: 0.082 });
  }
  return kit;
}
