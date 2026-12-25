// Geometry made in code: panorama dome, stands, barrel, drumstick, totem, flames, cloth, grass. All small and merged, one draw call each.
import * as THREE from 'three';
import { PANO, panoDegrees } from './shaders.js';
import { dice, STANDS, TAU } from './layout.js';

const RAD = Math.PI / 180;

/** One quarter turn of the painted landscape. Its corners sit on a ball around the middle of the arena, so walking gives a little parallax. */
export function panoQuarter(k, radius = 430) {
  const wide = 18, rows = [-62];
  for (let i = 0; i <= 16; i++) rows.push(panoDegrees((i / 16) * PANO.share));
  for (let i = 1; i <= 5; i++) rows.push(panoDegrees(PANO.share + (i / 5) * (1 - PANO.share)));
  const pos = [], uv = [], index = [];
  rows.forEach((deg, j) => {
    const row = Math.max(0, j - 1), v = j <= 17 ? (row / 16) * PANO.share : PANO.share + ((j - 17) / 5) * (1 - PANO.share);
    for (let i = 0; i <= wide; i++) {
      const az = (k * 90 + (i / wide) * 90) * RAD, el = deg * RAD;
      pos.push(PANO.eye[0] + Math.sin(az) * Math.cos(el) * radius, PANO.eye[1] + Math.sin(el) * radius, PANO.eye[2] - Math.cos(az) * Math.cos(el) * radius);
      uv.push(0.5 / 2048 + (i / wide) * (2047 / 2048), 0.5 / 1024 + v * (1023 / 1024));
      if (i && j) {
        const a = (j - 1) * (wide + 1) + i - 1, b = a + wide + 1;
        index.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  });
  return finish({ pos, uv }, index);
}

function finish({ pos, uv, nor, col, glow }, index) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (col) g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 4));
  if (glow) g.setAttribute('aGlow', new THREE.Float32BufferAttribute(glow, 1));
  g.setIndex(index);
  if (!nor) g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/** Collects simple shapes with a colour (alpha 0 = wood texture, 1 = plain colour) and a glow into one geometry. */
export class Shapes {
  constructor() {
    Object.assign(this, { pos: [], uv: [], nor: [], col: [], glow: [], index: [] });
  }
  /** @param {THREE.BufferGeometry} g @param {{ color?: string, plain?: number, glow?: number, at?: number[], turn?: number[], scale?: number|number[], uv?: number }} o */
  add(g, { color = '#ffffff', plain = 0, glow = 0, at = [0, 0, 0], turn = [0, 0, 0], scale = 1, uv = 1, matrix = null } = {}) {
    const m = matrix ?? new THREE.Matrix4().compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, 'YXZ')), new THREE.Vector3(...(Array.isArray(scale) ? scale : [scale, scale, scale])));
    const { position, normal, uv: map } = g.attributes, n = new THREE.Matrix3().getNormalMatrix(m), p = new THREE.Vector3(), q = new THREE.Vector3(), c = new THREE.Color(color), start = this.pos.length / 3;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m);
      q.fromBufferAttribute(normal, i).applyMatrix3(n).normalize();
      this.pos.push(p.x, p.y, p.z), this.nor.push(q.x, q.y, q.z), this.uv.push((map?.getX(i) ?? 0) * uv, (map?.getY(i) ?? 0) * uv), this.col.push(c.r, c.g, c.b, plain), this.glow.push(glow);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.index.push(start + g.index.getX(i));
    else for (let i = 0; i < position.count; i++) this.index.push(start + i);
    g.dispose();
    return this;
  }
  box(w, h, d, o) {
    return this.add(new THREE.BoxGeometry(w, h, d), o);
  }
  done() {
    return finish(this, this.index);
  }
}

/** Wooden stands behind the fence, one mesh per side. */
export function standsGeometry(arena, side) {
  const s = new Shapes(), stone = arena === 'lion', wood = stone ? '#6d7f9d' : '#ffffff', dark = stone ? '#47587a' : '#b98d63', rows = STANDS[arena].rows;
  for (const [from, to] of STANDS[arena].blocks) {
    const steps = Math.max(2, Math.round((to - from) * 22));
    rows.forEach((row, r) => {
      for (let i = 0; i < steps; i++) {
        const a = (from + (i / steps) * (to - from)) * Math.PI, b = (from + ((i + 1) / steps) * (to - from)) * Math.PI;
        const x0 = Math.sin(a) * row.rx * side, z0 = Math.cos(a) * row.rz, x1 = Math.sin(b) * row.rx * side, z1 = Math.cos(b) * row.rz, l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(x1 - x0, z1 - z0), at = (y, out = 0) => [(x0 + x1) / 2 + Math.cos(yaw) * out * side, y, (z0 + z1) / 2 - Math.sin(yaw) * out * side];
        s.box(1.7, 0.14, l + 0.06, { at: at(row.y - 0.08, 0.1), turn: [0, yaw, 0], color: wood, uv: 1.3 });
        s.box(0.1, 0.62, l + 0.04, { at: at(row.y - 0.42, -0.72), turn: [0, yaw, 0], color: dark, uv: 1.3 });
        if (r === 1) {
          s.box(0.08, 0.13, l + 0.05, { at: at(row.y + 0.95, 0.95), turn: [0, yaw, 0], color: dark });
          if (i % 2 === 0) s.box(0.16, row.y + 1.3, 0.16, { at: [x0 + Math.cos(yaw) * 0.9 * side, row.y / 2 + 0.3, z0 - Math.sin(yaw) * 0.9 * side], turn: [0, yaw, 0], color: dark });
        }
      }
    });
  }
  return s.done();
}

/** Lies on its side along x and rolls along z. */
export function barrelGeometry() {
  const s = new Shapes(), profile = [[0, -0.78], [0.5, -0.78], [0.5, -0.72], [0.63, -0.36], [0.68, 0], [0.63, 0.36], [0.5, 0.72], [0.5, 0.78], [0, 0.78]].map(([x, y]) => new THREE.Vector2(x, y));
  s.add(new THREE.LatheGeometry(profile, 16), { turn: [0, 0, Math.PI / 2], uv: 2.2, color: '#ffd9a8' });
  for (const [x, r] of [[-0.55, 0.575], [-0.24, 0.665], [0.24, 0.665], [0.55, 0.575]]) s.add(new THREE.CylinderGeometry(r, r, 0.1, 16, 1, true), { turn: [0, 0, Math.PI / 2], at: [x, 0, 0], color: '#3a3a42', plain: 1 });
  // A white skull patch on one side makes the rolling visible.
  for (const x of [-0.79, 0.79]) s.add(new THREE.CircleGeometry(0.2, 12), { turn: [0, Math.sign(x) * 90 * RAD, 0], at: [x, 0.12, 0.1], color: '#e9dcc0', plain: 1 }).box(0.02, 0.2, 0.2, { at: [x, -0.1, 0.1], color: '#e9dcc0', plain: 1 });
  for (const a of [0, 2.1, 4.2]) s.box(0.34, 0.05, 0.16, { at: [0, Math.cos(a) * 0.665, Math.sin(a) * 0.665], turn: [a, 0, 0], color: '#e2452e', plain: 1 });
  return s.done();
}
export function drumstickGeometry() {
  const s = new Shapes(), meat = [[0, -0.62], [0.2, -0.56], [0.36, -0.36], [0.4, -0.12], [0.33, 0.14], [0.2, 0.36], [0.12, 0.5], [0, 0.52]].map(([x, y]) => new THREE.Vector2(x, y));
  s.add(new THREE.LatheGeometry(meat, 14), { color: '#a34a12', plain: 1, glow: 0.05 });
  s.add(new THREE.SphereGeometry(0.2, 8, 6), { at: [0.2, -0.2, 0.22], scale: [1, 1.4, 0.7], color: '#d98533', plain: 1, glow: 0.08 });
  s.add(new THREE.CylinderGeometry(0.075, 0.085, 0.5, 8), { at: [0, 0.7, 0], color: '#f6e9cf', plain: 1 });
  for (const x of [-0.08, 0.08]) s.add(new THREE.SphereGeometry(0.115, 8, 6), { at: [x, 0.98, 0], color: '#fff6e2', plain: 1 });
  return s.done();
}
/** Stacked carved heads with horns. Eyes and mouth glow in the colour of the team. */
export function totemGeometry() {
  const s = new Shapes(), n = 8;
  s.add(new THREE.CylinderGeometry(0.42, 0.55, 0.3, n), { at: [0, 0.15, 0], color: '#8f8a84', plain: 1 });
  s.add(new THREE.CylinderGeometry(0.36, 0.4, 0.8, n), { at: [0, 0.68, 0], color: '#ffe0b8', uv: 1.4 });
  s.add(new THREE.CylinderGeometry(0.44, 0.36, 0.12, n), { at: [0, 1.12, 0], color: '#8a2f1c', plain: 1 });
  s.add(new THREE.CylinderGeometry(0.4, 0.36, 0.72, n), { at: [0, 1.52, 0], color: '#f0c794', uv: 1.4 });
  s.add(new THREE.ConeGeometry(0.46, 0.4, n), { at: [0, 2.06, 0], color: '#8a2f1c', plain: 1 });
  for (const [y, k] of [[0.72, 1], [1.56, 1.1]]) for (const x of [-1, 1]) {
    s.box(0.15 * k, 0.1 * k, 0.1, { at: [x * 0.15 * k, y + 0.1, 0.35 * k], turn: [0, 0, x * 0.35], plain: 1, glow: 1 });
    s.box(0.05, 0.12, 0.08, { at: [x * 0.1, y - 0.17, 0.38], color: '#fff2d8', plain: 1 });
  }
  for (const y of [0.72, 1.56]) s.box(0.34, 0.06, 0.1, { at: [0, y - 0.1, 0.35], plain: 1, glow: 0.8 });
  for (const x of [-1, 1]) {
    s.add(new THREE.ConeGeometry(0.1, 0.62, 6), { at: [x * 0.56, 1.76, 0], turn: [0, 0, x * -0.8], color: '#f1e3c6', plain: 1 });
    s.box(0.5, 0.05, 0.22, { at: [x * 0.52, 1.0, -0.02], turn: [0, 0, x * 0.35], color: '#c9632d', plain: 1 });
  }
  return s.done();
}

/** Cloth: u across, v downwards. */
export function clothGeometry(wide = 6, long = 11) {
  const pos = [], uv = [], index = [];
  for (let j = 0; j <= long; j++) for (let i = 0; i <= wide; i++) {
    pos.push(i / wide - 0.5, -j / long, 0), uv.push(i / wide, j / long);
    if (i && j) {
      const a = (j - 1) * (wide + 1) + i - 1, b = a + wide + 1;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  return finish({ pos, uv }, index);
}
/** Unit square: x -1..1, y 0..1. */
export function quad() {
  return finish({ pos: [-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], uv: [0, 0, 1, 0, 1, 1, 0, 1], nor: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1] }, [0, 1, 2, 0, 2, 3]);
}
/** Upright band around the middle, radius 1, height 1, `layers` shells. uv.x = angle 0..1, uv.y = height, normal.z = shell. */
export function bandGeometry(around = 96, layers = 2) {
  const pos = [], uv = [], nor = [], index = [];
  for (let k = 0; k < layers; k++) for (let i = 0; i <= around; i++) for (const y of [0, 1]) {
    const a = (i / around) * TAU, n = pos.length / 3;
    pos.push(Math.sin(a), y, Math.cos(a)), uv.push(i / around, y), nor.push(0, 0, k);
    if (i && y) index.push(n - 3, n - 1, n - 2, n - 2, n - 1, n);
  }
  return finish({ pos, uv, nor }, index);
}
/** A tuft of crossed blades, one unit high. uv.y = height, uv.x = which blade. */
export function tuftGeometry(blades = 4, seed = 3) {
  const roll = dice(seed), pos = [], uv = [], nor = [], index = [];
  for (let b = 0; b < blades; b++) {
    const a = (b / blades) * TAU + roll() * 0.9, x = Math.cos(a), z = Math.sin(a), off = 0.05 + roll() * 0.12, w = 0.055 + roll() * 0.03, h = 0.7 + roll() * 0.4, lean = 0.12 + roll() * 0.28, n = pos.length / 3;
    for (const [side, y] of [[-1, 0], [1, 0], [-0.62, 0.55], [0.62, 0.55], [0, 1]]) {
      const l = off + lean * y * y;
      pos.push(x * l - z * w * side, y * h, z * l + x * w * side), uv.push(b / blades, y), nor.push(x * 0.3, 1, z * 0.3);
    }
    index.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4);
  }
  return finish({ pos, uv, nor }, index);
}
