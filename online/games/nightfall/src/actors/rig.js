// From one set of pose numbers to bone matrices, written straight into the texture row the GPU reads. Pure, no allocation. Owner: actors.
import { BONE, BONES, PIVOT, ARM } from './body.js';

/**
 * Texture layout: one row per axolotl. 63 texels bones (3 rows of a 3x4 matrix each), then colours and switches:
 * skin rgb, fade | gill rgb, ghost | boot rgb, boot style | boot2 rgb, symbol | face: eye tile, mouth tile, look x, look y | lids: open 0..1, glow, white flash, wet | suit rgb, shadow figure | misc: light muzzle, disco clock
 */
export const ROW = { skin: 63, gill: 64, boot: 65, boot2: 66, face: 67, lids: 68, suit: 69, misc: 70 };
export const WIDTH = 72;

/** Everything a pose can say. Metres and radians. Hands and feet are targets: out (away from the middle), up, forward. */
export class Pose {
  constructor() {
    this.rest();
  }
  rest() {
    // Whole body: height above the floor, shift, tip over forward, roll, spin. sq: squash and stretch around the feet.
    this.up = 0; this.ox = 0; this.oz = 0; this.tip = 0; this.rol = 0; this.spin = 0; this.sq = 0;
    // Hips, chest, head. p forward, r to its right, w to its left.
    this.x = 0; this.y = 0; this.z = 0; this.p = 0; this.r = 0; this.w = 0;
    this.cp = 0; this.cr = 0; this.cw = 0;
    this.hp = 0; this.hr = 0; this.hw = 0; this.hs = 0; // hs: head flatter and wider
    this.lx = 0.11; this.ly = -0.25; this.lz = 0.05; this.rx = 0.11; this.ry = -0.25; this.rz = 0.05;
    this.fx = 0; this.fy = 0; this.fz = 0; this.fp = 0; this.gx = 0; this.gy = 0; this.gz = 0; this.gp = 0;
    // Tail up, side, curl. Gills up, back.
    this.tp = 0; this.tw = 0; this.tc = 0; this.gu = 0; this.gb = 0;
    this.sw = 0;
    // Eyes: look left and up (-1..1), lids 0 open 1 shut.
    this.ex = 0; this.ey = 0; this.lid = 0;
    return this;
  }
}
export const CHANNELS = Object.keys(new Pose());
/** a = a + (b - a) * k */
export function blend(a, b, k) {
  for (let i = 0; i < CHANNELS.length; i++) a[CHANNELS[i]] += (b[CHANNELS[i]] - a[CHANNELS[i]]) * k;
}
export function copy(a, b) {
  for (let i = 0; i < CHANNELS.length; i++) a[CHANNELS[i]] = b[CHANNELS[i]];
}

const M = new Float64Array((BONES + 2) * 12), ROOT = BONES * 12, TMP = ROOT + 12, NONE = { p: 0, r: 0 };
/** Move by t, turn (yaw, then pitch, then roll), scale. out = parent * that. */
function local(out, parent, tx, ty, tz, pitch, yaw, roll, sx = 1, sy = 1, sz = 1) {
  const cx = Math.cos(pitch), x = Math.sin(pitch), cy = Math.cos(yaw), y = Math.sin(yaw), cz = Math.cos(roll), z = Math.sin(roll);
  const a = (cy * cz + y * x * z) * sx, b = (y * x * cz - cy * z) * sy, c = y * cx * sz, d = cx * z * sx, e = cx * cz * sy, f = -x * sz, g = (cy * x * z - y * cz) * sx, h = (y * z + cy * x * cz) * sy, i = cy * cx * sz;
  put(out, parent, a, b, c, tx, d, e, f, ty, g, h, i, tz);
}
function put(out, parent, a, b, c, tx, d, e, f, ty, g, h, i, tz) {
  for (let r = 0; r < 3; r++) {
    const p = parent + r * 4, x = M[p], y = M[p + 1], z = M[p + 2], o = out + r * 4;
    const w = x * tx + y * ty + z * tz + M[p + 3];
    M[o] = x * a + y * d + z * g;
    M[o + 1] = x * b + y * e + z * h;
    M[o + 2] = x * c + y * f + z * i;
    M[o + 3] = w;
  }
}
/** Arm: two pieces from the shoulder to the hand, elbow outwards and down. Stretches like rubber when the hand is too far. */
function arm(side, upper, fore, out, up, ahead, swell) {
  const C = BONE.chest * 12, sx = side * (0.19 + 0.34 * swell), sy = 0.14 + 0.1 * swell;
  let dx = side * out, dy = up, dz = ahead, d = Math.hypot(dx, dy, dz) || 1e-3;
  dx /= d, dy /= d, dz /= d;
  const full = ARM.upper + ARM.fore, grow = Math.max(0.55, Math.min(1.95, d / (full * 0.985)));
  const stretch = d > full * 0.985 ? grow : 1;
  d = Math.min(d, full * 0.985);
  const a = (ARM.upper ** 2 - ARM.fore ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, ARM.upper ** 2 - a * a));
  let px = side * 0.75, py = -0.45, pz = -0.5;
  const k = px * dx + py * dy + pz * dz;
  px -= dx * k, py -= dy * k, pz -= dz * k;
  const l = Math.hypot(px, py, pz) || 1, ex = dx * a + (px / l) * h, ey = dy * a + (py / l) * h, ez = dz * a + (pz / l) * h;
  piece(upper, C, side, ex, ey, ez, stretch, sx, sy, 0);
  piece(fore, C, side, dx * d - ex, dy * d - ey, dz * d - ez, stretch, sx + ex * stretch, sy + ey * stretch, ez * stretch);
}
function piece(bone, C, side, x, y, z, stretch, tx, ty, tz) {
  const l = Math.hypot(x, y, z) || 1;
  x = (x / l) * side, y = (y / l) * side, z = (z / l) * side;
  // A second axis that is hardly ever parallel to an arm: up, back and inwards.
  let ux = -side * 0.35, uy = 0.55, uz = -0.75;
  const k = ux * x + uy * y + uz * z;
  ux -= x * k, uy -= y * k, uz -= z * k;
  const n = Math.hypot(ux, uy, uz) || 1;
  ux /= n, uy /= n, uz /= n;
  put(bone * 12, C, x * stretch, ux, y * uz - z * uy, tx, y * stretch, uy, z * ux - x * uz, ty, z * stretch, uz, x * uy - y * ux, tz);
}

/** Turn a bone away from the camera: tilt around the east-west axis of the world. The lab is seen from high above, this lets us see faces instead of bald heads. */
function lookUp(bone, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  for (let k = 0; k < 3; k++) {
    const y = M[bone + 4 + k], z = M[bone + 8 + k];
    M[bone + 4 + k] = c * y + s * z;
    M[bone + 8 + k] = c * z - s * y;
  }
}

/**
 * @param {Pose} o @param {{x:number, h:number, z:number, yaw:number, size:number, key:number, hat:{p:number, r:number}, gills:ArrayLike<number>, tilt:number, up:number, free?:{x:number, h:number, z:number, p:number, w:number, r:number}|null}} place where it stands. gills: six extra angles, hat: pitch and roll.
 *   tilt: whole body away from the camera, up: the head once more. Both 0 in close-up scenes
 * @param {Float32Array} data @param {number} row
 */
export function writeBones(o, place, data, row) {
  const s = place.size, sy = Math.max(0.25, 1 + o.sq), sxz = 1 / Math.sqrt(sy), sw = o.sw, hat = place.hat ?? NONE, H = BONE.hips * 12, C = BONE.chest * 12, D = BONE.head * 12;
  M.fill(0, ROOT, TMP + 12);
  M[ROOT] = M[ROOT + 5] = M[ROOT + 10] = 1;
  // Tip over around the middle of the body, not around the toes.
  local(ROOT, ROOT, place.x, place.h + o.up * s, place.z, 0, place.yaw + o.spin, 0, s, s, s);
  if (place.tilt) lookUp(ROOT, place.tilt);
  local(ROOT, ROOT, o.ox, 0.6, o.oz, o.tip, 0, o.rol);
  local(ROOT, ROOT, 0, -0.6, 0, 0, 0, 0, sxz, sy, sxz);

  const fat = 1 + 1.2 * sw;
  local(TMP, ROOT, o.x, PIVOT[0][1] + o.y + 0.17 * sw, o.z, o.p, o.w, o.r);
  local(H, TMP, 0, 0, 0, 0, 0, 0, fat, 1 + 0.75 * sw, fat);
  local(TMP, TMP, 0, 0.16 + 0.08 * sw, 0, o.cp, o.cw, o.cr);
  // The head sits on the unswollen chest.
  local(C, TMP, 0, 0, 0, 0, 0, 0);
  local(D, C, 0, 0.24 + 0.24 * sw, 0, o.hp, o.hw, o.hr, 1 + o.hs, 1 - o.hs, 1 + o.hs);
  if (place.up) lookUp(D, place.up);
  arm(1, BONE.armL, BONE.foreL, o.lx, o.ly, o.lz, sw);
  arm(-1, BONE.armR, BONE.foreR, o.rx, o.ry, o.rz, sw);
  if (sw) local(C, C, 0, 0, 0, 0, 0, 0, fat, 1 + 0.8 * sw, fat);
  local(BONE.bootL * 12, ROOT, 0.155 + o.fx + 0.1 * sw, 0.22 + o.fy, o.fz, -o.fp, 0.12 + o.w * 0.5, 0);
  local(BONE.bootR * 12, ROOT, -0.155 - o.gx - 0.1 * sw, 0.22 + o.gy, o.gz, -o.gp, -0.12 + o.w * 0.5, 0);
  local(BONE.tail1 * 12, TMP, 0, -0.14, -0.17 - 0.35 * sw, o.tp, -o.tw * 0.6, 0);
  local(BONE.tail2 * 12, BONE.tail1 * 12, 0, -0.07, -0.25, o.tp * 0.4 + o.tc, -o.tw * 0.8, 0);
  local(BONE.tail3 * 12, BONE.tail2 * 12, 0, 0.09, -0.23, o.tc * 1.2, -o.tw, 0);
  for (let g = 0; g < 6; g++) {
    const p = PIVOT[BONE.gill + g], m = g < 3 ? 1 : -1, k = g % 3 === 0 ? 0.8 : g % 3 === 1 ? 1 : 1.15;
    local((BONE.gill + g) * 12, D, p[0], p[1] - 0.8, p[2], 0, m * (o.gb * k + place.gills[g] * 0.6), m * (o.gu * k * (g % 3 === 2 ? 1.3 : 1) + place.gills[g]));
  }
  local(BONE.key * 12, D, 0, PIVOT[BONE.key][1] - 0.8, PIVOT[BONE.key][2], 0.62, 0, place.key);
  local(BONE.hat * 12, D, 0, PIVOT[BONE.hat][1] - 0.8, 0, hat.p, 0, hat.r);

  if (place.free) {
    const f = place.free;
    M.fill(0, TMP, TMP + 12);
    M[TMP] = M[TMP + 5] = M[TMP + 10] = 1;
    local(BONE.free * 12, TMP, f.x, f.h, f.z, f.p, f.w, f.r, s, s, s);
    // The same boot is missing on the foot.
    for (let i = 0; i < 12; i++) if (i % 4 < 3) M[BONE.bootL * 12 + i] *= 0.02;
  }
  // Skin matrix = bone * (move back by its pivot).
  for (let b = 0, w = row * WIDTH * 4; b < BONES; b++) {
    const q = PIVOT[b];
    for (let r = 0; r < 3; r++, w += 4) {
      const i = b * 12 + r * 4, x = M[i], y = M[i + 1], z = M[i + 2];
      data[w] = x, data[w + 1] = y, data[w + 2] = z, data[w + 3] = M[i + 3] - x * q[0] - y * q[1] - z * q[2];
    }
  }
}
/** World position of a point that sits on a bone (rest coordinates), from the last writeBones call. */
export function boneAt(bone, x, y, z, out) {
  const i = bone * 12, q = PIVOT[bone];
  x -= q[0], y -= q[1], z -= q[2];
  out.x = M[i] * x + M[i + 1] * y + M[i + 2] * z + M[i + 3];
  out.y = M[i + 4] * x + M[i + 5] * y + M[i + 6] * z + M[i + 7];
  out.z = M[i + 8] * x + M[i + 9] * y + M[i + 10] * z + M[i + 11];
  return out;
}
/** Colours and switches of a row. */
export function writeTexel(data, row, texel, a, b, c, d) {
  const w = (row * WIDTH + texel) * 4;
  data[w] = a, data[w + 1] = b, data[w + 2] = c, data[w + 3] = d;
}
