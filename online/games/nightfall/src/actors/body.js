// The axolotl as numbers: bones and one mesh in three levels of detail. Pure, runs in Node. Owner: actors.
// Model space: metres, feet at height 0, looks along +Z, its left hand is on +X.
import { createBuilder, smoothstep } from './mesh.js';

/** What the shader paints on a surface. SUIT: belt, straps, zip. SLEEVE: cuff. SKIN: hands, tail. HEAD: face. BOOT: sole, rim, stripes, symbol. GEAR, SHINY, LIGHT: hats and tools in their own colour (matt, glossy, glowing, clear). */
export const ZONE = { suit: 0, sleeve: 1, skin: 2, head: 3, gill: 4, boot: 5, leg: 6, gear: 7, shiny: 8, light: 9, glass: 10 };
export const BONE = { hips: 0, chest: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, bootL: 7, bootR: 8, tail1: 9, tail2: 10, tail3: 11, gill: 12, key: 18, hat: 19, free: 20 };
export const BONES = 21;

/** free: belongs to nobody, puppets lay it down anywhere in the world (the boot that was lost). */
/** Where every bone turns, in the rest position (arms stretched out sideways). */
export const PIVOT = [
  [0, 0.4, 0], [0, 0.56, 0], [0, 0.8, 0], [0.19, 0.7, 0], [0.36, 0.7, 0], [-0.19, 0.7, 0], [-0.36, 0.7, 0], [0.155, 0.22, 0], [-0.155, 0.22, 0],
  [0, 0.42, -0.17], [0, 0.35, -0.42], [0, 0.44, -0.65],
  [0.33, 1.47, -0.05], [0.49, 1.3, -0.07], [0.5, 1.07, -0.05], [-0.33, 1.47, -0.05], [-0.49, 1.3, -0.07], [-0.5, 1.07, -0.05],
  [0, 1.2, -0.4], [0, 1.58, 0],
  [0.155, 0, 0.05],
];
export const ARM = { upper: 0.17, fore: 0.18 };
/** Middle and half size of the head. The face is painted around it, see face.js. */
export const HEAD = { x: 0, y: 1.19, z: 0.03, rx: 0.57, ry: 0.42, rz: 0.47 };
const GILLS = [
  { dir: [0.56, 0.82, -0.08], long: 0.41, wide: 0.098 },
  { dir: [0.93, 0.35, -0.12], long: 0.47, wide: 0.105 },
  { dir: [0.95, -0.3, -0.06], long: 0.38, wide: 0.09 },
];

/** Surface of the head in direction (lat, lon). Wide and low like a bun, with full cheeks. */
export function headPoint(lat, lon, grow = 0) {
  const c = Math.cos(lat), s = Math.sin(lat), cx = c * Math.sin(lon), cz = c * Math.cos(lon);
  const chubby = (v, e) => Math.sign(v) * Math.abs(v) ** e, cheek = Math.exp(-(((s + 0.35) / 0.4) ** 2));
  const x = chubby(cx, 0.9) * (HEAD.rx + grow) * (1 + 0.05 * cheek), y = s < 0 ? s * (HEAD.ry - 0.045 + grow) : s * (HEAD.ry + grow), z = chubby(cz, 0.94) * ((cz < 0 ? HEAD.rz - 0.05 : HEAD.rz) + grow) * (1 + 0.03 * cheek);
  return [HEAD.x + x, HEAD.y + y, HEAD.z + z];
}

/** @param {0|1|2} detail 0 phone in the lab, 1 desktop in the lab, 2 close-up scenes @returns {import('./mesh.js').Geometry} */
export function buildBody(detail = 1) {
  const b = createBuilder(), D = (a, c, e) => [a, c, e][detail];

  // Head first: what is drawn first hides the rest, which matters for the see-through ghosts.
  b.tube(D(9, 13, 22), D(16, 22, 36), (v, u) => headPoint(-1.33 + v * 2.66, u * Math.PI * 2), { from: headPoint(-Math.PI / 2, 0), to: headPoint(Math.PI / 2, 0), zone: ZONE.head, skin: [BONE.head, 1] });

  // Gills: feathers with a frilled edge. Wide and narrow rings take turns.
  const frills = D(4, 6, 7), per = D(2, 2, 4), rings = frills * per;
  for (let side = 0; side < 2; side++)
    for (let g = 0; g < 3; g++) {
      const { dir, long, wide } = GILLS[g], m = side ? -1 : 1, base = PIVOT[BONE.gill + side * 3 + g], l = Math.hypot(...dir), d = [(dir[0] / l) * m, dir[1] / l, dir[2] / l];
      // The flat side looks forward and a little up, so it shows from the front and from the camera above.
      const f = [d[0] * -0.25, 0.42, 0.88], k = f[0] * d[0] + f[1] * d[1] + f[2] * d[2], n = f.map((q, i) => q - d[i] * k), nl = Math.hypot(...n).valueOf(), nn = n.map((q) => q / nl);
      const w = [d[1] * nn[2] - d[2] * nn[1], d[2] * nn[0] - d[0] * nn[2], d[0] * nn[1] - d[1] * nn[0]];
      b.tube(rings, D(5, 6, 8), (v, u) => {
        const s = 0.02 + v * 0.95, a = u * Math.PI * 2, wave = per === 2 ? (Math.round(v * (rings - 1)) % 2 ? 1 : 0) : Math.abs(Math.sin(v * frills * Math.PI)) ** 0.6;
        const body = Math.sin(Math.PI * (0.2 + 0.68 * s)) ** 0.8, r = wide * body * (0.68 + 0.5 * wave), ex = Math.cos(a) * r, ez = Math.sin(a) * (0.03 + 0.022 * body);
        const curl = s * s * 0.07;
        return [0, 1, 2].map((i) => base[i] + d[i] * (long * s - 0.05) + w[i] * ex + nn[i] * (ez - curl * 0.5) + (i === 1 ? curl : 0));
      }, {
        to: [0, 1, 2].map((i) => base[i] + d[i] * (long * 1.02 - 0.05) + (i === 1 ? 0.07 : 0) - nn[i] * 0.035),
        zone: ZONE.gill, tint: (u, v) => [Math.abs(Math.sin(u * Math.PI * 2)), v, per === 2 ? (Math.round(v * (rings - 1)) % 2 ? 1 : 0) : Math.abs(Math.sin(v * frills * Math.PI))], skin: (u, v) => { const q = smoothstep(0, 0.45, v); return [BONE.gill + side * 3 + g, q, BONE.head, 1 - q]; },
      });
    }

  for (const m of [1, -1]) {
    const L = m > 0, arm = L ? BONE.armL : BONE.armR, fore = L ? BONE.foreL : BONE.foreR, boot = L ? BONE.bootL : BONE.bootR;
    // Hand: a chubby mitten with a thumb.
    b.ball([m * 0.53, 0.7, 0.005], [0.1, 0.098, 0.1], D(4, 6, 10), D(7, 9, 16), { zone: ZONE.skin, skin: [fore, 1], tint: [0.12, 0, 0] });
    if (detail) b.ball([m * 0.5, 0.745, 0.085], [0.045, 0.04, 0.05], D(2, 3, 6), D(5, 6, 10), { zone: ZONE.skin, skin: [fore, 1], tint: [0.12, 0, 0] });
    // Boot: foot and shaft, one skin, flat below.
    const sole = (p) => [p[0], Math.max(0.004, p[1]), p[2]];
    b.ball([m * 0.16, 0.09, 0.075], [0.142, 0.125, 0.225], D(5, 7, 12), D(8, 10, 18), { zone: ZONE.boot, skin: [boot, 1], shape: (p) => sole([p[0], p[1] + (p[2] < 0.02 ? 0.01 : 0), p[2]]) });
    b.tube(D(3, 4, 5), D(8, 10, 18), (v, u) => {
      const a = u * Math.PI * 2, r = [0.118, 0.12, 0.128, 0.142, 0.138][D([0, 2, 3], [0, 1, 3, 4], [0, 1, 2, 3, 4])[Math.round(v * (D(3, 4, 5) - 1))]];
      return [m * 0.155 + Math.sin(a) * r, 0.05 + v * 0.255, -0.02 + Math.cos(a) * r];
    }, { zone: ZONE.boot, skin: [boot, 1] });
    // Leg: a rubber hose between trousers and boot, no bone of its own.
    b.tube(D(3, 3, 5), D(6, 8, 14), (v, u) => {
      const a = u * Math.PI * 2, r = 0.122 + 0.012 * Math.sin(v * Math.PI);
      return [m * (0.15 - 0.02 * v) + Math.sin(a) * r, 0.2 + v * 0.24, Math.cos(a) * r * 1.02 - 0.005];
    }, { zone: ZONE.leg, skin: (u, v) => { const q = smoothstep(0.15, 0.95, v); return [BONE.hips, q, boot, 1 - q]; } });
    // Arm.
    b.tube(D(4, 5, 9), D(6, 8, 14), (v, u) => {
      const a = u * Math.PI * 2, r = 0.088 + 0.018 * Math.sin(v * 2.6) + (v > 0.85 ? 0.008 : 0);
      return [m * (0.13 + v * 0.335), 0.7 + Math.cos(a) * r, Math.sin(a) * r];
    }, { zone: ZONE.sleeve, tint: (u, v) => [v, 0, 0], skin: (u, v, p) => { const q = smoothstep(0.28, 0.44, Math.abs(p[0])), c = 1 - smoothstep(0.12, 0.2, Math.abs(p[0])); return [arm, (1 - q) * (1 - c * 0.5), fore, q, BONE.chest, c * 0.5]; } });
  }

  // Body: a pear.
  const pear = [[0.285, 0.15], [0.35, 0.245], [0.45, 0.283], [0.55, 0.272], [0.66, 0.235], [0.76, 0.18], [0.83, 0.12]], cut = D([0, 1, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]);
  b.tube(cut.length, D(10, 14, 26), (v, u) => {
    const [y, r] = pear[cut[Math.round(v * (cut.length - 1))]], a = u * Math.PI * 2;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.9];
  }, { zone: ZONE.suit, skin: (u, v, p) => { const q = smoothstep(0.4, 0.62, p[1]); return [BONE.chest, q, BONE.hips, 1 - q]; } });

  // Tail: thick at the root, a fin at the end, curls up.
  const line = [[0.44, -0.08], [0.39, -0.28], [0.345, -0.45], [0.4, -0.62], [0.52, -0.76]], fat = [[0.135, 0.125], [0.12, 0.13], [0.092, 0.125], [0.062, 0.115], [0.034, 0.07]], n = D(5, 6, 10);
  b.tube(n, D(6, 8, 12), (v, u) => {
    const t = v * (line.length - 1), i = Math.min(line.length - 2, Math.floor(t)), k = t - i, a = u * Math.PI * 2, lerp = (p, q) => p + (q - p) * k;
    const y = lerp(line[i][0], line[i + 1][0]), z = lerp(line[i][1], line[i + 1][1]), dy = line[i + 1][0] - line[i][0], dz = line[i + 1][1] - line[i][1], l = Math.hypot(dy, dz), rx = lerp(fat[i][0], fat[i + 1][0]), ry = lerp(fat[i][1], fat[i + 1][1]);
    const up = Math.cos(a) * ry;
    return [Math.sin(a) * rx, y + (-dz / l) * up, z + (dy / l) * up];
  }, { to: [0, 0.66, -0.84], zone: ZONE.skin, tint: (u, v) => [0, Math.max(0, Math.cos(u * Math.PI * 2)) ** 3 * smoothstep(0.15, 0.6, v), 0], skin: (u, v) => {
    const t = v * 3;
    if (t < 1) return [BONE.hips, 1 - t, BONE.tail1, t];
    return t < 2 ? [BONE.tail1, 2 - t, BONE.tail2, t - 1] : [BONE.tail2, 3 - t, BONE.tail3, t - 2];
  } });
  return b.done();
}
