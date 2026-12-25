// Everything people wear on their heads. All hats live in one small float texture (a row per hat, two texels per vertex),
// so a crowd with twenty different hats is still one draw call. Origin: the middle of the head, radius 0.3, face towards +z.
import * as THREE from 'three';
import { HATS } from '../../data/people.js';
import { SLOT } from './material.js';
import { ball, brick, cone, dome, lathe, ring, tube } from './doll.js';

/** Room for one hat: 340 triangles. Two texels each must fit into the 2048 every phone can do */
export const HAT_VERTICES = 1020;
/** Rows of the texture: the 16 of the locker first (same order as HATS), then those of the shoppers */
export const HAT_ROWS = [...HATS, 'bow', 'bun', 'tophat', 'beret', 'hood', 'bowler', 'hairs'];
export const hatRow = (id) => Math.max(0, HAT_ROWS.indexOf(id));

const M = new THREE.Matrix4(), T = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), V = new THREE.Vector3(), N = new THREE.Matrix3(), K = new THREE.Color();
class HatKit {
  constructor() {
    this.v = [];
    this.tilt(0);
  }
  /** Everything added next leans back by this many radians around the middle of the head */
  tilt(x, z = 0, y = 0) {
    T.compose(P.set(0, y, 0), Q.setFromEuler(E.set(-x, 0, z)), S.set(1, 1, 1));
    this.t = T.clone();
    return this;
  }
  add(geo, { slot = SLOT.FIXED, color = '#ffffff', at = [0, 0, 0], rot = [0, 0, 0], scale = 1, facets = null, stripes = null } = {}) {
    const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
    M.compose(P.set(...at), Q.setFromEuler(E.set(...rot)), S.set(...s)).premultiply(this.t);
    N.getNormalMatrix(M);
    const { position, normal } = geo.attributes, index = geo.index?.array ?? Array.from({ length: position.count }, (_, i) => i);
    const code = (c) => (K.set(c), K.getHex(THREE.SRGBColorSpace)), plain = code(color);
    let stripe = plain;
    for (let i = 0; i < index.length; i++) {
      const k = index[i];
      if (stripes && i % 3 === 0) {
        const x = position.getX(index[i]) + position.getX(index[i + 1]) + position.getX(index[i + 2]), z = position.getZ(index[i]) + position.getZ(index[i + 1]) + position.getZ(index[i + 2]);
        stripe = code(stripes[Math.floor(((Math.atan2(x, z) / Math.PI + 1) / 2) * 20) % 2]);
      }
      V.fromBufferAttribute(position, k).applyMatrix4(M);
      const p = V.toArray();
      V.fromBufferAttribute(normal, k).applyMatrix3(N).normalize();
      this.v.push([p[0], p[1], p[2], slot, V.x, V.y, V.z, facets ? code(facets[Math.floor(i / 6) % facets.length]) : stripe]);
    }
    return this;
  }
}

const A = { slot: SLOT.ACCENT }, SHADE = { slot: SLOT.ACCENT, color: '#bdbdbd' }, INK = '#1b1a22';
/** Half a ball that covers the top of the head */
const cover = (k, o, r = 0.318, to = 1.22, w = 13, h = 5) => k.add(dome(w, h, to), { ...o, scale: [r, r * 0.97, r * 0.99] });
/** Head band at the rim of a cover */
const band = (k, o, r = 0.3, t = 0.03, y = 0.1, seg = 14) => k.add(ring(r, t, seg, 4), { ...o, at: [0, y, 0], rot: [Math.PI / 2, 0, 0] });

const make = {
  cap(k) {
    k.tilt(0.5);
    cover(k, A);
    k.tilt(0);
    k.add(tube(1, 1, 0.034, 14), { ...A, color: '#d8d8d8', at: [0, 0.262, 0.272], rot: [-0.66, 0, 0], scale: [0.205, 1, 0.135] });
    k.add(ball(7, 4), { ...A, at: [0, 0.277, -0.155], scale: [0.045, 0.04, 0.045] });
  },
  paper(k) {
    k.tilt(0.32);
    k.add(cone(0.36, 0.36, 4), { color: '#fffdf4', at: [0, 0.36, 0], rot: [0, Math.PI / 4, 0], scale: [1.3, 1, 0.62] });
    for (const s of [-1, 1]) k.add(brick(0.56, 0.12, 0.03), { ...(s > 0 ? A : { color: '#ece6d4' }), at: [0, 0.235, s * 0.16], rot: [s * -0.24, 0, 0] });
    for (const s of [-1, 1]) k.add(brick(0.03, 0.12, 0.3), { color: '#f7f2e4', at: [s * 0.27, 0.235, 0], rot: [0, 0, s * 0.24] });
  },
  beanie(k) {
    k.tilt(0.46);
    cover(k, A, 0.322, 1.26);
    band(k, SHADE, 0.3, 0.043, 0.1);
    k.add(ball(9, 6), { color: '#ffffff', at: [0, 0.365, 0], scale: 0.092 });
  },
  visor(k) {
    k.tilt(0.46);
    k.add(lathe([[0.312, 0.05], [0.325, 0.06], [0.313, 0.14], [0.3, 0.145]], 16), A);
    k.add(ball(10, 6), { slot: SLOT.BODY, at: [0, 0.16, -0.02], scale: [0.27, 0.17, 0.27] });
    k.tilt(0);
    k.add(tube(1, 1, 0.03, 14), { ...A, at: [0, 0.255, 0.29], rot: [-0.66, 0, 0], scale: [0.25, 1, 0.19] });
  },
  chef(k) {
    k.tilt(0.4);
    k.add(tube(0.262, 0.252, 0.13, 14, true), { ...A, at: [0, 0.235, 0] });
    k.add(ball(9, 4), { color: '#ffffff', at: [0, 0.44, 0], scale: [0.235, 0.19, 0.235] });
    for (let i = 0; i < 5; i++) k.add(ball(6, 5), { color: i % 2 ? '#f3f5fb' : '#ffffff', at: [Math.sin(i * 1.257) * 0.19, 0.4, Math.cos(i * 1.257) * 0.19], scale: [0.135, 0.13, 0.135] });
  },
  melon(k) {
    k.tilt(0.46);
    k.add(dome(20, 4, 1.3), { stripes: ['#2f8a3a', '#7ccb4e'], scale: [0.33, 0.325, 0.33] });
    band(k, { color: '#fff3e0' }, 0.313, 0.018, 0.088, 13);
    k.add(tube(0.012, 0.02, 0.07, 5), { ...A, at: [0, 0.345, 0] });
    k.add(ball(6, 4), { ...A, at: [0.045, 0.37, 0], rot: [0, 0, 0.5], scale: [0.06, 0.02, 0.04] });
  },
  shower(k) {
    k.tilt(0.46);
    k.add(ball(11, 7), { color: '#c9efff', at: [0, 0.175, 0], scale: [0.355, 0.225, 0.355] });
    k.add(lathe([[0.3, 0.02], [0.385, 0.045], [0.33, 0.1]], 16), { color: '#ffffff' });
    for (let i = 0; i < 6; i++) k.add(ball(5, 3), { ...A, at: [Math.sin(i * 1.05) * 0.25, 0.33, Math.cos(i * 1.05) * 0.25], rot: [Math.cos(i * 1.05) * 0.75, 0, -Math.sin(i * 1.05) * 0.75], scale: [0.045, 0.018, 0.045] });
  },
  headset(k) {
    k.add(ring(0.325, 0.03, 10, 4, Math.PI), { color: INK, at: [0, 0.03, -0.06], scale: [1, 1.03, 1.6] });
    k.add(ring(0.33, 0.017, 9, 4, Math.PI), { ...A, at: [0, 0.055, -0.06], scale: [1, 1.03, 1.5] });
    for (const s of [-1, 1]) k.add(tube(0.115, 0.115, 0.08, 8), { ...A, at: [s * 0.325, 0.02, -0.05], rot: [0, 0, Math.PI / 2] }), k.add(tube(0.07, 0.07, 0.09, 6), { color: '#ffffff', at: [s * 0.33, 0.02, -0.05], rot: [0, 0, Math.PI / 2] });
    k.add(tube(0.014, 0.014, 0.26, 4, true), { color: INK, at: [-0.3, -0.1, 0.09], rot: [1.15, 0, 0] });
    k.add(ball(6, 4), { color: INK, at: [-0.28, -0.155, 0.215], scale: 0.04 });
  },
  box(k) {
    k.tilt(0.3, 0.06);
    const c = '#d59a5e';
    k.add(brick(0.52, 0.3, 0.52), { color: c, at: [0, 0.365, 0] });
    k.add(brick(0.525, 0.31, 0.1), { ...A, at: [0, 0.365, 0] });
    for (const [x, z, a] of [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]]) k.add(brick(a ? 0.22 : 0.5, 0.02, a ? 0.5 : 0.22), { color: '#e8b47c', at: [x * 0.33, 0.55, z * 0.33], rot: [z * -0.55, 0, x * 0.55] });
  },
  disco(k) {
    k.tilt(0.3);
    band(k, A, 0.29, 0.032, 0.12);
    k.add(tube(0.05, 0.08, 0.06, 7), { color: '#c9ccd6', at: [0, 0.3, 0] });
    k.add(new THREE.SphereGeometry(1, 11, 8).toNonIndexed(), { at: [0, 0.5, 0], scale: 0.215, facets: ['#ffffff', '#9fb4d8', '#e7f0ff', '#ff9ad0', '#c6d3ec', '#8fe6ff', '#f7fbff', '#7f90b8', '#ffe28a'] });
  },
  cone(k) {
    k.tilt(0.26);
    const o = '#ff7a1f';
    k.add(brick(0.46, 0.045, 0.46), { color: o, at: [0, 0.27, 0] });
    k.add(tube(0.135, 0.19, 0.16, 12), { color: o, at: [0, 0.37, 0] });
    k.add(tube(0.092, 0.135, 0.13, 12), { color: '#ffffff', at: [0, 0.515, 0] });
    k.add(tube(0.045, 0.092, 0.14, 12), { color: o, at: [0, 0.65, 0] });
    k.add(lathe([[0.19, 0.29], [0.205, 0.29], [0.198, 0.335], [0.176, 0.335]], 12), A);
  },
  goose(k) {
    k.tilt(0.22);
    k.add(ball(9, 6), { color: '#ffffff', at: [0, 0.38, -0.05], scale: [0.175, 0.14, 0.235] });
    k.add(tube(0.045, 0.06, 0.2, 6, true), { color: '#ffffff', at: [0, 0.53, 0.12], rot: [0.15, 0, 0] });
    k.add(ball(8, 5), { color: '#ffffff', at: [0, 0.65, 0.15], scale: 0.085 });
    k.add(cone(0.045, 0.12, 6), { color: '#ff9a2e', at: [0, 0.64, 0.26], rot: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) k.add(ball(4, 3), { color: INK, at: [s * 0.062, 0.68, 0.2], scale: 0.022 }), k.add(ball(5, 4), { color: '#e6ebf6', at: [s * 0.165, 0.4, -0.07], scale: [0.03, 0.08, 0.15] });
    k.add(ring(0.062, 0.022, 8, 3), { ...A, at: [0, 0.505, 0.115], rot: [Math.PI / 2 - 0.2, 0, 0] });
    k.add(cone(0.06, 0.12, 5), { color: '#ffffff', at: [0, 0.43, -0.29], rot: [-1.1, 0, 0] });
  },
  fox(k) {
    k.tilt(0.46);
    cover(k, { color: '#ff8a3d' }, 0.32, 1.2, 12, 4);
    band(k, A, 0.3, 0.03, 0.11, 12);
    k.tilt(0.1);
    for (const s of [-1, 1]) {
      k.add(cone(0.115, 0.26, 7), { color: '#ff8a3d', at: [s * 0.185, 0.38, -0.02], rot: [0, 0, s * -0.32], scale: [1, 1, 0.6] });
      k.add(cone(0.07, 0.17, 6), { color: '#fff3e6', at: [s * 0.18, 0.35, 0.035], rot: [0, 0, s * -0.32], scale: [1, 1, 0.5] });
      k.add(cone(0.05, 0.1, 6), { color: INK, at: [s * 0.216, 0.475, -0.02], rot: [0, 0, s * -0.32], scale: [1, 1, 0.62] });
    }
  },
  crown(k) {
    k.tilt(0.3);
    const gold = '#ffc21f';
    k.add(lathe([[0.235, 0.2], [0.262, 0.2], [0.285, 0.33], [0.262, 0.33], [0.235, 0.2]], 13), { color: gold });
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      k.add(cone(0.075, 0.19, 5), { color: gold, at: [Math.sin(a) * 0.27, 0.41, Math.cos(a) * 0.27], rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12] });
      k.add(ball(5, 3), { ...A, at: [Math.sin(a) * 0.285, 0.52, Math.cos(a) * 0.285], scale: 0.04 });
    }
    k.add(ball(6, 4), { ...A, at: [0, 0.27, 0.28], scale: [0.05, 0.045, 0.025] });
  },
  propeller(k) {
    k.tilt(0.46);
    for (let i = 0; i < 6; i++) k.add(new THREE.SphereGeometry(1, 2, 4, (i * Math.PI) / 3, Math.PI / 3, 0, 1.24), { ...(i % 2 ? { color: '#ffffff' } : A), scale: [0.322, 0.315, 0.322] });
    band(k, SHADE, 0.303, 0.03, 0.105, 10);
    k.add(tube(0.02, 0.028, 0.12, 5), { color: INK, at: [0, 0.36, 0] });
    const spin = SLOT.FIXED + SLOT.SPIN;
    k.tilt(0);
    // turns around the upright axis of the head, see material.js
    for (const s of [-1, 1]) k.add(ball(6, 3), { slot: spin, color: s > 0 ? '#ff4f5e' : '#ffc83d', at: [s * 0.14, 0.375, 0], rot: [s * 0.5, 0, 0], scale: [0.15, 0.018, 0.055] });
    k.add(ball(6, 4), { slot: spin, color: INK, at: [0, 0.38, 0], scale: 0.035 });
  },
  none(k) {
    // no hat, but a proud crest
    for (const [y, z, s, x] of [[0.31, 0.1, 0.075, 0.5], [0.345, 0.0, 0.092, 0.1], [0.325, -0.11, 0.085, -0.4], [0.25, -0.2, 0.07, -0.9]]) k.add(ball(8, 5), { ...A, at: [0, y, z], rot: [x, 0, 0], scale: [0.045, s * 1.25, s] });
  },
  bow(k) {
    k.tilt(0.5);
    band(k, A, 0.302, 0.034, 0.1, 11);
    k.add(ball(10, 5), { slot: SLOT.TRIM, color: '#7a5a52', at: [0, 0.08, -0.05], scale: [0.305, 0.25, 0.29] });
    k.add(ball(6, 4), { slot: SLOT.TRIM, color: '#7a5a52', at: [0, 0.12, -0.34], scale: [0.1, 0.16, 0.12] });
    k.tilt(0.12);
    for (const s of [-1, 1]) k.add(ball(7, 4), { ...A, at: [s * 0.13, 0.36, 0.05], rot: [0, 0, s * 0.45], scale: [0.125, 0.078, 0.06] });
    k.add(ball(5, 4), { ...SHADE, at: [0, 0.345, 0.055], scale: 0.05 });
  },
  bun(k) {
    k.tilt(0.52);
    k.add(ball(11, 6), { color: '#f7f4ff', at: [0, 0.06, -0.03], scale: [0.322, 0.29, 0.31] });
    k.add(ball(8, 5), { color: '#ffffff', at: [0, 0.36, -0.02], scale: [0.145, 0.13, 0.145] });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      k.add(tube(0.045, 0.045, 0.13, 6), { ...A, at: [Math.sin(a) * 0.26, 0.225, Math.cos(a) * 0.26], rot: [0, a, Math.PI / 2] });
    }
  },
  tophat(k) {
    k.tilt(0.3, 0.08);
    k.add(tube(0.36, 0.36, 0.035, 16), { ...A, at: [0, 0.2, 0] });
    k.add(tube(0.235, 0.205, 0.36, 14), { ...A, at: [0, 0.4, 0] });
    k.add(tube(0.218, 0.214, 0.075, 14, true), { color: '#ffc83d', at: [0, 0.255, 0] });
  },
  beret(k) {
    k.tilt(0.3, 0.3);
    k.add(ball(13, 7), { ...A, at: [0, 0.24, -0.03], scale: [0.345, 0.115, 0.335] });
    k.add(ring(0.24, 0.03, 13, 5), { color: INK, at: [0, 0.175, 0], rot: [Math.PI / 2, 0, 0] });
    k.add(tube(0.012, 0.018, 0.08, 5), { ...A, at: [0, 0.37, -0.03] });
  },
  hood(k) {
    k.tilt(0.8);
    k.add(dome(14, 7, 1.72), { slot: SLOT.BODY, scale: [0.342, 0.35, 0.345] });
    k.add(ring(0.335, 0.032, 14, 4), { slot: SLOT.BODY, color: '#b8b8b8', at: [0, -0.045, 0], rot: [Math.PI / 2, 0, 0] });
  },
  bowler(k) {
    k.tilt(0.32);
    k.add(dome(13, 5, 1.5), { ...A, at: [0, 0.18, 0], scale: [0.255, 0.23, 0.255] });
    k.add(ring(0.285, 0.036, 16, 5), { ...A, at: [0, 0.18, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.75] });
    k.add(tube(0.258, 0.258, 0.055, 13, true), { color: '#ffc83d', at: [0, 0.225, 0] });
  },
  hairs(k) {
    for (const [x, r] of [[-0.05, 0.5], [0, 0], [0.05, -0.5]]) k.add(ring(0.09, 0.009, 7, 4, 2.4), { color: '#2b1c24', at: [x - 0.04, 0.3, 0], rot: [0, r + 0.4, 0.2] });
  },
};

/** @returns {{data:Float32Array, width:number, height:number, used:Record<string,number>}} used: triangles per hat */
export function bakeHats() {
  const width = HAT_VERTICES * 2, height = HAT_ROWS.length, data = new Float32Array(width * height * 4), used = {};
  HAT_ROWS.forEach((id, row) => {
    const k = new HatKit();
    make[id](k);
    used[id] = k.v.length / 3;
    if (k.v.length > HAT_VERTICES) k.v.length = HAT_VERTICES; // the test counts them: used must stay below 340
    k.v.forEach((v, i) => data.set(v, (row * width + i * 2) * 4));
  });
  return { data, width, height, used };
}
export function createHatTexture() {
  const { data, width, height } = bakeHats(), map = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.FloatType);
  map.needsUpdate = true;
  return map;
}
