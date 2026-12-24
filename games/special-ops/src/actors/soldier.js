// soldier.js: another player's body. One skinned mesh made by code on a skeleton of 17 bones, with blended
// weights at the joints. The body is its clothes, lofted from anatomical sections that are not round: a wide, flat
// chest and back, the trapezius sloping from the neck to the shoulder, deltoids that flow into the upper arm,
// shoulder blades, a waist narrowing into the hips; arms and legs with muscle (forearm and calf taper, elbows,
// knees); flat-sided fists. Each part is a grid with its own smooth normals, creased where parts meet (hems,
// cuffs, collars, the edges of plates, pouches and straps). Special operators in combat shirts, plate carriers,
// battle belts, knee pads, boots and covered helmets; insurgents in loose tunics, shirts or jackets, baggy or worn
// trousers, waistcoats, chest rigs, scarves, caps, pakols and turbans (head.js), boots or sandals. Soldiers of
// the same build share one geometry (BUILDS per team). Three draw calls (the team's camouflage cloth;
// vertex-tinted fabric and gear; skin), posed every frame by code: no clips. Death hands the body to a ragdoll (ragdoll.js) that falls the way
// the bullet flew, drops the gun and settles; when the soldier comes back the body it left stays as a copy, for
// five of that soldier's lives: its sixth death makes the oldest sink away. Hits leave wounds on the body (patches of
// the blood picture held to the bones). The gun is the low-detail model of guns.js, one more draw call.
//
// Exported API
//   SOLDIER_TEAMS                         the two colourways: camo key, kit colours, arm band
//   createSoldier(libs, opts) -> soldier  libs: { mats, geo }; opts: { team: 0 | 1, seed: integer,
//                                         groundAt(x, y, z) -> ground height near y (optional: feet then
//                                         meet steps and slopes; without it the ground is the body's y),
//                                         world: a sim world or a function returning it (optional: the
//                                         ragdoll then meets the map's solids, not only a floor) }
//   clearCorpses()                        takes away every body left lying (a new map, a new match), quietly
//   setCorpseHook(fn)                     fn(lifeTag) when a body left lying starts to go (or a life ends with
//                                         no body left): main.js lets that life's blood go with it
//   corpseCount()                         bodies lying now, every soldier's
//   soldier.root                          THREE.Group to add to the world scene
//   soldier.setWeapon(weaponId, parts, skin)    builds and holds that gun (null: empty hands)
//   soldier.setState(s)                   s: { x, y, z (centre of the feet), yaw, pitch, speed (m/s over the
//                                         ground), moveYaw (direction of travel relative to facing, radians,
//                                         0 forward, + to the left), crouch 0..1, aim 0..1, sprint, lean -1..1,
//                                         onGround, alive }. alive false with no die() call falls backward;
//                                         alive true on a fallen soldier stands it up again (as revive())
//   soldier.update(dt)                    advances the animation and writes the bones
//   soldier.fire()                        one shot's kick
//   soldier.reload(seconds)               the reload gesture, lasting that long
//   soldier.die(dirX, dirZ, force)        goes limp: a ragdoll pushed along that world direction (the way the
//                                         bullet flew), settled and frozen within about 2 s; the gun drops.
//                                         While dead, setState no longer moves the body
//   rayCorpses(ox, oy, oz, dx, dy, dz, maxT, out) -> boolean   a ray against the bodies left lying; woundCorpse(out.body,
//                                         x, y, z, dx, dy, dz) puts a wound where it met one
//   soldier.revive()                      back on its feet; the fallen body stays behind as a corpse (with its
//                                         wounds and its life's tag), and this life's wounds are gone
//   soldier.wound(x, y, z, dx, dy, dz, power?)  a round hit the body at that world point going that way: a wound
//                                         there, held to the bone under it; it soaks wider and dries darker
//   soldier.woundPoint(out) -> out | null one of the wounds, in the world (where a bleeding body drips from)
//   soldier.bodyPoint(out) -> out         the middle of the trunk in the world (a fallen body's pool spreads under it)
//   soldier.lifeTag                       get / set: the tag of this life (whose blood is whose), kept by its corpse
//   soldier.id, wounded                   this soldier's number; it has wounds now
//   soldier.settled, deadTime             the ragdoll has come to rest; seconds since death
//   soldier.eyeView(pos, quat) -> pos     world place of the eyes (Vector3) and the head's turn (Quaternion,
//                                         looking down its -Z): the death camera rides it
//   soldier.setHeadHidden(on)             folds the head away (a camera inside it sees out)
//   soldier.lightPose(pos, dir) -> bool   world place and direction of the weapon light; false without a gun
//   soldier.headPos(out) -> out           world position of the middle of the head (Vector3)
//   soldier.muzzlePos(out) -> out         world position of the gun's muzzle
//   soldier.muzzleDir(out) -> out         world direction the barrel points
//   soldier.hitTest(ox, oy, oz, dx, dy, dz, maxT, out) -> boolean
//                                         ray (d normalised) against the posed body: capsules along the bones.
//                                         Fills out { t, zone (0 head, 1 body, 2 limb), x, y, z }
//   soldier.setCensor(on)                 the face is covered by the lens's square mosaic (post.js queueFace)
//                                         wherever it is seen, the surveillance cameras included
//   soldier.onStep                        set to fn(foot 0 | 1) to hear each foot plant (the audio uses it)
//   soldier.stepPhase                     the gait's own count of steps (a whole number passes at each plant)
//   soldier.gun                           the gun from guns.js, or null
//   soldier.triangles, team, alive
//   soldier.dispose()

import { THREE } from '../three.js';
import { HANDHELD } from '../engine/device.js';
import { buildGun, gunInfo } from './guns.js';
import { buildHead, headVariant, HEAD_FACE } from './head.js';
import { createRagdoll, RAG_POINTS, RP } from './ragdoll.js';
import { queueFace } from '../engine/post.js';
import { bloodTexture } from '../engine/blood.js';
import { loadModel, modelNow, modelRev, boneLocal } from './models.js';

const PI = Math.PI;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const wrapPi = (a) => a - 2 * PI * Math.round(a / (2 * PI));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const SOLDIER_TEAMS = [
  {
    camo: 'camo_a', kit: '#30352a', pouch: '#3a4032', dark: '#17181a', glove: '#262722', boot: '#3a2e24', pad: '#1d1e1d',
    band: '#1f6fe0', hood: '#1b1c1e', strap: '#22251e', pack: '#2b3026', shirt: '#4c5140',
  },
  {
    camo: 'camo_b', kit: '#8b7252', pouch: '#7b6446', dark: '#1b1b1c', glove: '#a08a69', boot: '#a08462', pad: '#5b4b38',
    band: '#e03a1c', hood: '#b3a183', strap: '#6d5a40', pack: '#806a4c', shirt: '#857559',
  },
];
const SKIN_TONES = ['#c79a7a', '#a8775a', '#8a5e44', '#d9b190'];

// ---------------------------------------------------------------- skeleton

const PELVIS = 0;
const SPINE = 1;
const CHEST = 2;
const NECK = 3;
const HEAD = 4;
const ARM_L = 5;
const FORE_L = 6;
const HAND_L = 7;
const ARM_R = 8;
const FORE_R = 9;
const HAND_R = 10;
const THIGH_L = 11;
const SHIN_L = 12;
const FOOT_L = 13;
const THIGH_R = 14;
const SHIN_R = 15;
const FOOT_R = 16;
const BONES = 17;
const PARENT = [-1, PELVIS, SPINE, CHEST, NECK, CHEST, ARM_L, FORE_L, CHEST, ARM_R, FORE_R, PELVIS, THIGH_L, SHIN_L, PELVIS, THIGH_R, SHIN_R];
const NAMES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];

const HIP_Y = 0.97;
const UPPER_ARM = 0.285;
const FOREARM = 0.265;
const THIGH = 0.435;
const SHIN = 0.415;
const ANKLE = 0.085;      // the ankle joint above the sole
const SHOULDER_X = 0.211;
const HIP_X = 0.102;
// Where every joint is when the body stands at rest (root space: feet at the origin, facing -Z).
const REST = [
  [0, HIP_Y, 0], [0, 1.09, 0.012], [0, 1.27, 0.018], [0, 1.505, 0.012], [0, 1.578, 0],
  [-SHOULDER_X, 1.445, 0.012], [-SHOULDER_X, 1.445 - UPPER_ARM, 0.012], [-SHOULDER_X, 1.445 - UPPER_ARM - FOREARM, 0.012],
  [SHOULDER_X, 1.445, 0.012], [SHOULDER_X, 1.445 - UPPER_ARM, 0.012], [SHOULDER_X, 1.445 - UPPER_ARM - FOREARM, 0.012],
  [-HIP_X, 0.935, 0], [-HIP_X, 0.935 - THIGH, 0], [-HIP_X, ANKLE, 0],
  [HIP_X, 0.935, 0], [HIP_X, 0.935 - THIGH, 0], [HIP_X, ANKLE, 0],
];
// The wrist in a hand frame of guns.js (origin in the palm, +Z toward the wrist), right hand.
const WRIST = [0.03, -0.012, 0.078];
const HEAD_MID = [0, 0.112, -0.01];   // middle of the head from the head joint

// ---------------------------------------------------------------- building the skin

const gauss = (v) => Math.exp(-v * v);
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// one coordinate of a superellipse of roundness p (2 an ellipse, more a rounded box): sign(v) |v|^(2/p)
const spow = (v, p) => (v < 0 ? -Math.pow(-v, 2 / p) : Math.pow(v, 2 / p));

// The data of one skinned body: vertices with up to four bone weights and three groups of faces (camouflage
// cloth, vertex-tinted fabric and gear, skin). Every part is a grid of points whose normals come from its own
// faces: smooth across a part, a crease where two parts meet (hems, cuffs, the edges of plates and pouches).
function createSkin(G) {
  const P = [];
  const N = [];
  const UV = [];
  const C = [];
  const SI = [];
  const SW = [];
  const idx = [[], [], []];
  const col = new THREE.Color();
  const count = () => P.length / 3;

  function vert(x, y, z, nx, ny, nz, u, v, rgb, w) {
    P.push(x, y, z);
    N.push(nx, ny, nz);
    UV.push(u, v);
    C.push(rgb[0], rgb[1], rgb[2]);
    let list = w;
    if (w.length > 8) {
      // more than four bones: the heaviest four
      const order = [];
      for (let i = 0; i < w.length; i += 2) order.push(i);
      order.sort((a, b) => w[b + 1] - w[a + 1]);
      list = [];
      for (let i = 0; i < 4; i++) list.push(w[order[i]], w[order[i] + 1]);
    }
    let sum = 0;
    for (let i = 1; i < list.length; i += 2) sum += list[i];
    for (let i = 0; i < 4; i++) {
      SI.push(i * 2 < list.length ? list[i * 2] : 0);
      SW.push(i * 2 < list.length ? list[i * 2 + 1] / sum : 0);
    }
    return count() - 1;
  }
  // '#rrggbb' or an [r, g, b] already linear
  const rgbOf = (c) => {
    if (Array.isArray(c)) return c;
    col.set(c || '#ffffff');
    return [col.r, col.g, col.b];
  };

  // Normals of a grid (rows of columns of [x, y, z]) from the faces round each vertex, weighted by their area.
  // cw: the columns go round (a ring), rw: the rows go round (a loop). An end row that is one point (a pole) gets
  // one normal.
  function gridNormals(pts, cw, rw) {
    const R = pts.length;
    const n = pts[0].length;
    const out = new Float64Array(R * n * 3);
    const tri = (i0, j0, i1, j1, i2, j2) => {
      const a = pts[i0][j0];
      const b = pts[i1][j1];
      const c = pts[i2][j2];
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = c[0] - a[0];
      const vy = c[1] - a[1];
      const vz = c[2] - a[2];
      const x = uy * vz - uz * vy;
      const y = uz * vx - ux * vz;
      const z = ux * vy - uy * vx;
      let k = (i0 * n + j0) * 3;
      out[k] += x; out[k + 1] += y; out[k + 2] += z;
      k = (i1 * n + j1) * 3;
      out[k] += x; out[k + 1] += y; out[k + 2] += z;
      k = (i2 * n + j2) * 3;
      out[k] += x; out[k + 1] += y; out[k + 2] += z;
    };
    for (let i = 0; i < (rw ? R : R - 1); i++) {
      const i1 = (i + 1) % R;
      for (let j = 0; j < (cw ? n : n - 1); j++) {
        const j1 = (j + 1) % n;
        tri(i, j, i, j1, i1, j1);
        tri(i, j, i1, j1, i1, j);
      }
    }
    if (!rw) {
      for (const i of [0, R - 1]) {
        const r = pts[i];
        let spread = 0;
        for (let j = 1; j < n; j++) spread += dist3(r[j], r[0]);
        if (spread > 1e-7) continue;
        let x = 0;
        let y = 0;
        let z = 0;
        for (let j = 0; j < n; j++) {
          const k = (i * n + j) * 3;
          x += out[k]; y += out[k + 1]; z += out[k + 2];
        }
        for (let j = 0; j < n; j++) {
          const k = (i * n + j) * 3;
          out[k] = x; out[k + 1] = y; out[k + 2] = z;
        }
      }
    }
    for (let k = 0; k < out.length; k += 3) {
      const l = Math.hypot(out[k], out[k + 1], out[k + 2]);
      if (l > 1e-14) {
        out[k] /= l; out[k + 1] /= l; out[k + 2] /= l;
      } else out[k + 1] = 1;
    }
    return out;
  }

  // +1 or -1: what turns a grid's normals toward 'toward' (a vector, or fn(i, j, p) -> vector), on the whole
  function facing(pts, nrm, toward) {
    if (!toward) return 1;
    const n = pts[0].length;
    const fn = typeof toward === 'function';
    let dot = 0;
    for (let i = 0; i < pts.length; i++) {
      for (let j = 0; j < n; j++) {
        const t = fn ? toward(i, j, pts[i][j]) : toward;
        const k = (i * n + j) * 3;
        dot += nrm[k] * t[0] + nrm[k + 1] * t[1] + nrm[k + 2] * t[2];
      }
    }
    return dot < 0 ? -1 : 1;
  }

  // A surface through a grid of points. o: { w: weights | fn(x, y, z), c: '#hex' | linear [r, g, b] |
  // fn(p, i, j), cw: the columns go round (a ring), rw: the rows go round, toward: the side it faces (a vector
  // or fn(i, j, p)), flip, u0, v0 }. UVs in metres along the rows and down the columns.
  function surface(group, pts, o) {
    const R = pts.length;
    const n = pts[0].length;
    const nrm = gridNormals(pts, o.cw, o.rw);
    const sg = facing(pts, nrm, o.toward) * (o.flip ? -1 : 1);
    const rows = o.rw ? R + 1 : R;
    const cols = o.cw ? n + 1 : n;
    const vAt = [0];
    for (let i = 1; i < rows; i++) {
      let s = 0;
      for (let j = 0; j < n; j++) s += dist3(pts[i % R][j], pts[i - 1][j]);
      vAt.push(vAt[i - 1] + s / n);
    }
    const base = count();
    const wf = typeof o.w === 'function';
    const cf = typeof o.c === 'function';
    const rgb0 = cf ? null : rgbOf(o.c);
    for (let i = 0; i < rows; i++) {
      const ii = i % R;
      let u = o.u0 || 0;
      for (let j = 0; j < cols; j++) {
        const jj = j % n;
        const p = pts[ii][jj];
        if (j > 0) u += dist3(p, pts[ii][j - 1]);
        const k = (ii * n + jj) * 3;
        vert(p[0], p[1], p[2], nrm[k] * sg, nrm[k + 1] * sg, nrm[k + 2] * sg, u, vAt[i] + (o.v0 || 0),
          cf ? rgbOf(o.c(p, ii, jj)) : rgb0, wf ? o.w(p[0], p[1], p[2]) : o.w);
      }
    }
    const list = idx[group];
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < cols - 1; j++) {
        const a = base + i * cols + j;
        const b = a + 1;
        const c = a + cols + 1;
        const d = a + cols;
        if (sg < 0) list.push(a, c, b, a, d, c);
        else list.push(a, b, c, a, c, d);
      }
    }
    return { nrm, sg };
  }

  // A piece with a thickness t: the grid is its outside, the inside lies t beneath it along the normals, and its
  // borders are closed by narrow strips (the creased edges of cloth, straps, plates). o as surface, plus noOuter,
  // noInner, edges: which borders get a strip ('f' first row, 'l' last row, 's' first column, 'e' last column)
  function shell(group, pts, t, o) {
    const R = pts.length;
    const n = pts[0].length;
    const nrm = gridNormals(pts, o.cw, false);
    const sg = facing(pts, nrm, o.toward) * (o.flip ? -1 : 1);
    const inner = pts.map((row, i) => row.map((p, j) => {
      const k = (i * n + j) * 3;
      return [p[0] - nrm[k] * sg * t, p[1] - nrm[k + 1] * sg * t, p[2] - nrm[k + 2] * sg * t];
    }));
    const base = Object.assign({}, o, { toward: null, rw: false });
    if (!o.noOuter) surface(group, pts, Object.assign({}, base, { flip: sg < 0 }));
    if (!o.noInner) surface(group, inner, Object.assign({}, base, { flip: sg > 0 }));
    const e = o.edges || 'flse';
    const away = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
    const rim = (a, b, dirs, cw) => surface(group, [a, b], Object.assign({}, base, { cw, flip: false, toward: (i, j) => dirs[j] }));
    if (R > 1 && e.includes('f')) rim(pts[0], inner[0], pts[0].map((p, j) => away(p, pts[1][j])), o.cw);
    if (R > 1 && e.includes('l')) rim(pts[R - 1], inner[R - 1], pts[R - 1].map((p, j) => away(p, pts[R - 2][j])), o.cw);
    if (!o.cw && n > 1) {
      if (e.includes('s')) rim(pts.map((r) => r[0]), inner.map((r) => r[0]), pts.map((r) => away(r[0], r[1])), false);
      if (e.includes('e')) rim(pts.map((r) => r[n - 1]), inner.map((r) => r[n - 1]), pts.map((r) => away(r[n - 1], r[n - 2])), false);
    }
    return inner;
  }

  // A tube along a path: at each point a section [half width, half height] (a superellipse of roundness o.p),
  // square to the path, its height along up (a vector or fn(i)). o: { n: points round (8), loop: the path closes,
  // ends: rounded ends (true, or 'tail' for the last only), miter: fuller at the bends, ...surface options }
  function sweep(group, path, size, up, o) {
    const m = path.length;
    const n = o.n || 8;
    const p = o.p || 2;
    const rows = [];
    const mid = [];
    const T = [0, 0, 0];
    const U = [0, 0, 0];
    const S = [0, 0, 0];
    const norm = (v) => {
      const l = Math.hypot(v[0], v[1], v[2]) || 1;
      v[0] /= l; v[1] /= l; v[2] /= l;
      return v;
    };
    const frame = (i) => {
      const a = path[o.loop ? (i - 1 + m) % m : Math.max(0, i - 1)];
      const b = path[o.loop ? (i + 1) % m : Math.min(m - 1, i + 1)];
      T[0] = b[0] - a[0]; T[1] = b[1] - a[1]; T[2] = b[2] - a[2];
      norm(T);
      const u = typeof up === 'function' ? up(i) : up;
      const d = u[0] * T[0] + u[1] * T[1] + u[2] * T[2];
      U[0] = u[0] - d * T[0]; U[1] = u[1] - d * T[1]; U[2] = u[2] - d * T[2];
      norm(U);
      S[0] = T[1] * U[2] - T[2] * U[1]; S[1] = T[2] * U[0] - T[0] * U[2]; S[2] = T[0] * U[1] - T[1] * U[0];
    };
    const ring = (c, sx, sy) => {
      const r = [];
      for (let j = 0; j < n; j++) {
        const a = j / n * PI * 2;
        const cx = spow(Math.cos(a), p) * sx;
        const cy = spow(Math.sin(a), p) * sy;
        r.push([c[0] + S[0] * cx + U[0] * cy, c[1] + S[1] * cx + U[1] * cy, c[2] + S[2] * cx + U[2] * cy]);
      }
      return r;
    };
    const sizeAt = (i) => (typeof size === 'function' ? size(i) : size);
    for (let i = 0; i < m; i++) {
      frame(i);
      let s = sizeAt(i);
      if (o.miter && !o.loop && i > 0 && i < m - 1) {
        // a section across a bend is cut on the bisector: fuller, so the tube keeps its thickness round the bend
        const a = path[i - 1];
        const b = path[i];
        const c = path[i + 1];
        const d1 = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
        const d2 = norm([c[0] - b[0], c[1] - b[1], c[2] - b[2]]);
        const k = 1 / Math.max(0.62, Math.sqrt((1 + d1[0] * d2[0] + d1[1] * d2[1] + d1[2] * d2[2]) / 2));
        s = [s[0] * k, s[1] * k];
      }
      rows.push(ring(path[i], s[0], s[1]));
      mid.push(path[i]);
    }
    if (o.ends && !o.loop) {
      for (const end of o.ends === 'tail' ? [1] : [0, 1]) {
        const i = end ? m - 1 : 0;
        frame(i);
        const s = sizeAt(i);
        const dir = end ? 1 : -1;
        const r = Math.min(s[0], s[1]);
        const at = (k) => [path[i][0] + T[0] * r * k * dir, path[i][1] + T[1] * r * k * dir, path[i][2] + T[2] * r * k * dir];
        const c1 = at(0.6);
        const c2 = at(0.95);
        const r1 = ring(c1, s[0] * 0.78, s[1] * 0.78);
        const r2 = ring(c2, 0, 0);
        if (end) {
          rows.push(r1, r2);
          mid.push(c1, c2);
        } else {
          rows.unshift(r2, r1);
          mid.unshift(c2, c1);
        }
      }
    }
    return surface(group, rows, Object.assign({}, o, { cw: true, rw: !!o.loop, toward: (i, j, q) => [q[0] - mid[i][0], q[1] - mid[i][1], q[2] - mid[i][2]] }));
  }

  // A piece from engine/geo.js, placed by a matrix; w is one weight list or a function of the vertex.
  function rigid(group, geo, w, hex, m) {
    if (m) G.transformGeo(geo, m);
    const pos = geo.attributes.position;
    const nor = geo.attributes.normal;
    const uv = geo.attributes.uv;
    const rgb = rgbOf(hex || '#ffffff');
    // a piece may carry its own colours (linear RGB), as the head does
    const vc = geo.attributes.color;
    const own = [0, 0, 0];
    const base = count();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      if (vc) { own[0] = vc.getX(i); own[1] = vc.getY(i); own[2] = vc.getZ(i); }
      vert(x, y, z, nor.getX(i), nor.getY(i), nor.getZ(i), uv.getX(i), uv.getY(i), vc ? own : rgb, typeof w === 'function' ? w(x, y, z) : w);
    }
    const src = geo.index.array;
    const list = idx[group];
    for (let i = 0; i < src.length; i++) list.push(base + src[i]);
    geo.dispose();
  }

  function finish() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    geo.setIndex(idx[0].concat(idx[1], idx[2]));
    geo.addGroup(0, idx[0].length, 0);
    geo.addGroup(idx[0].length, idx[1].length, 1);
    geo.addGroup(idx[0].length + idx[1].length, idx[2].length, 2);
    // The pose moves the body far from its rest shape (a fall ends lying down): one generous sphere.
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.4);
    geo.boundingBox = new THREE.Box3(new THREE.Vector3(-2.4, -1.5, -2.4), new THREE.Vector3(2.4, 3.3, 2.4));
    return geo;
  }

  return { surface, shell, sweep, rigid, finish, count, rgbOf, triangles: () => (idx[0].length + idx[1].length + idx[2].length) / 3 };
}

// Catmull-Rom through the rows of a table (column 0 the keys, rising) at the key k: every column into out
function tableAt(T, k, out) {
  let i = 0;
  while (i < T.length - 2 && T[i + 1][0] < k) i++;
  const p0 = T[Math.max(0, i - 1)];
  const p1 = T[i];
  const p2 = T[i + 1];
  const p3 = T[Math.min(T.length - 1, i + 2)];
  const t = clamp01((k - p1[0]) / (p2[0] - p1[0]));
  const t2 = t * t;
  const t3 = t2 * t;
  for (let c = 1; c < p1.length; c++) {
    out[c] = 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3);
  }
  out[0] = k;
  return out;
}

// ---------------------------------------------------------------- the body's shapes

// The trunk in a shirt, from the hem of a long shirt to the neck: [y, half width, depth to the front, depth to the
// back, roundness of the front, of the back (2 an ellipse, 3 a rounded box), centre z]. A wide, flat chest and back
// over a waist that narrows into the hips; over the shoulder joints the slope of the trapezius up to the neck.
// Below the crotch (0.845) the rows are the room a long shirt hangs in, round both thighs.
const TRUNK = [
  [0.66, 0.19, 0.112, 0.118, 2.4, 2.4, 0.012],
  [0.74, 0.188, 0.11, 0.122, 2.4, 2.4, 0.012],
  [0.8, 0.178, 0.104, 0.122, 2.5, 2.4, 0.012],
  [0.845, 0.166, 0.096, 0.122, 2.8, 2.6, 0.012],
  [0.89, 0.171, 0.098, 0.126, 3.0, 2.6, 0.012],
  [0.94, 0.169, 0.1, 0.116, 3.0, 2.8, 0.012],
  [1.0, 0.159, 0.1, 0.101, 3.0, 2.9, 0.012],
  [1.06, 0.149, 0.1, 0.095, 3.0, 3.0, 0.014],
  [1.12, 0.152, 0.103, 0.097, 3.2, 3.1, 0.016],
  [1.19, 0.163, 0.11, 0.103, 3.4, 3.2, 0.018],
  [1.255, 0.174, 0.117, 0.109, 3.6, 3.3, 0.018],
  [1.31, 0.181, 0.12, 0.113, 3.6, 3.4, 0.018],
  [1.36, 0.186, 0.116, 0.116, 3.5, 3.4, 0.016],
  [1.405, 0.192, 0.104, 0.112, 3.3, 3.3, 0.014],
  [1.44, 0.194, 0.087, 0.098, 3.0, 3.0, 0.012],
  [1.465, 0.178, 0.07, 0.083, 2.6, 2.6, 0.012],
  [1.488, 0.134, 0.06, 0.069, 2.3, 2.3, 0.01],
  [1.505, 0.085, 0.055, 0.06, 2.0, 2.0, 0.008],
  [1.516, 0.064, 0.052, 0.057, 2.0, 2.0, 0.006],
];
const TRS = [0, 0, 0, 0, 0, 0, 0];

// A point round the trunk at height y and angle a (0 the back, PI/2 the right side, PI the front), the cloth's ease
// metres off it; bw, bd the man's width and depth; stiff makes the section boxier (stiff cloth and gear: the same
// width and depth, fuller corners, so never inside the softer cloth under it). Writes [x, y, z].
function trunkPt(y, a, ease, bw, bd, out, stiff) {
  const r = tableAt(TRUNK, y, TRS);
  const W = r[1] * bw;
  const s = Math.sin(a);
  const c = Math.cos(a);
  const front = c < 0;
  const D = (front ? r[2] : r[3]) * bd;
  const p = (front ? r[4] : r[5]) + (stiff || 0);
  let x = W * spow(s, p);
  let z = D * spow(c, p);
  // muscle under the cloth: the chest, the shoulder blades, the furrow of the spine, the seat
  const ax = Math.abs(x);
  const ez = Math.pow(Math.abs(c), 0.6);
  if (front) {
    const pec = 0.011 * gauss((ax - 0.078 * bw) / 0.056) * gauss((y - 1.335) / 0.046);
    const mid = 0.003 * gauss(x / 0.016) * gauss((y - 1.31) / 0.07);
    const belly = 0.004 * gauss(x / 0.075) * gauss((y - 1.09) / 0.06);
    z -= (pec - mid + belly) * ez;
  } else {
    const blade = 0.009 * gauss((ax - 0.088 * bw) / 0.046) * gauss((y - 1.36) / 0.062);
    const spine = 0.0045 * gauss(x / 0.017) * smooth(0.98, 1.1, y) * smooth(1.49, 1.4, y);
    const seat = 0.016 * gauss((ax - 0.072) / 0.062) * gauss((y - 0.905) / 0.052) - 0.006 * gauss(x / 0.014) * gauss((y - 0.9) / 0.06);
    z += (blade - spine + seat) * ez;
  }
  if (ease) {
    // along the section's outward normal
    const q = 2 * (p - 1) / p;
    const nx = Math.sign(s) * Math.pow(Math.abs(s), q) / W;
    const nz = Math.sign(c) * Math.pow(Math.abs(c), q) / D;
    const l = Math.hypot(nx, nz) || 1;
    x += nx / l * ease;
    z += nz / l * ease;
  }
  out[0] = x;
  out[1] = y;
  out[2] = r[6] + z;
  return out;
}

// The angle round the trunk at height y where it is x across, on its front or its back
function trunkAngle(x, y, front, bw, stiff) {
  const r = tableAt(TRUNK, y, TRS);
  const t = clamp(x / (r[1] * bw), -0.999, 0.999);
  const a0 = Math.asin(Math.sign(t) * Math.pow(Math.abs(t), ((front ? r[4] : r[5]) + (stiff || 0)) / 2));
  return front ? PI - a0 : a0;
}

// The arm in its sleeve, down from the shoulder joint: [down, half width outside, inside, depth front, back,
// roundness, centre x (outward), centre z]. Above the joint the deltoid's cap leans in under the trapezius; then the
// deltoid flows into the upper arm, the elbow (its point behind), the forearm full below it and tapering to the wrist.
const ARM = [
  [-0.026, 0.004, 0.004, 0.005, 0.005, 2.0, -0.03, 0.006],
  [-0.019, 0.035, 0.026, 0.034, 0.036, 2.4, -0.02, 0.006],
  [-0.008, 0.048, 0.034, 0.048, 0.05, 2.5, -0.01, 0.004],
  [0.008, 0.055, 0.04, 0.054, 0.056, 2.5, -0.003, 0.002],
  [0.04, 0.057, 0.042, 0.055, 0.057, 2.4, 0, 0],
  [0.085, 0.052, 0.041, 0.05, 0.053, 2.2, 0, 0],
  [0.13, 0.046, 0.04, 0.048, 0.05, 2.1, 0, 0],
  [0.185, 0.043, 0.04, 0.048, 0.048, 2.1, 0, 0],
  [0.235, 0.041, 0.039, 0.043, 0.045, 2.1, 0, 0],
  [0.27, 0.039, 0.039, 0.038, 0.046, 2.2, 0, 0.002],
  [0.3, 0.041, 0.04, 0.039, 0.043, 2.2, 0, 0],
  [0.345, 0.044, 0.04, 0.041, 0.039, 2.2, 0, 0],
  [0.405, 0.038, 0.035, 0.037, 0.034, 2.3, 0, 0],
  [0.47, 0.031, 0.029, 0.032, 0.03, 2.4, 0, 0],
  [0.525, 0.026, 0.025, 0.029, 0.027, 2.4, 0, 0],
  [0.56, 0.026, 0.025, 0.028, 0.026, 2.4, 0, 0],
];
const ARM_D = [-0.026, -0.021, -0.012, 0.002, 0.025, 0.055, 0.095, 0.14, 0.185, 0.23, 0.262, 0.288, 0.315, 0.35, 0.4, 0.45, 0.495, 0.53];

// Legs in trousers, down from the hip joint: [down, half width outside, inside, depth front, back, roundness,
// centre x (outward), centre z]. Fitted: a full thigh, the knee, then the cloth hanging from the knee and bloused
// over the boot's top. Regular: straight below the knee to a hem over the boot. Baggy: wide all the way down,
// gathered at a cuff over the ankle.
const LEG_FIT = [
  [-0.07, 0.03, 0.03, 0.03, 0.034, 2.0, -0.012, 0.004],
  [-0.05, 0.05, 0.056, 0.062, 0.07, 2.1, -0.01, 0.006],
  [-0.01, 0.058, 0.075, 0.084, 0.092, 2.2, -0.006, 0.008],
  [0.05, 0.063, 0.083, 0.084, 0.093, 2.2, -0.002, 0.006],
  [0.12, 0.068, 0.083, 0.087, 0.087, 2.2, 0.004, 0],
  [0.2, 0.068, 0.076, 0.087, 0.08, 2.2, 0.006, -0.004],
  [0.28, 0.065, 0.069, 0.081, 0.073, 2.2, 0.006, -0.006],
  [0.35, 0.062, 0.064, 0.075, 0.066, 2.2, 0.004, -0.007],
  [0.41, 0.06, 0.061, 0.072, 0.062, 2.2, 0.002, -0.008],
  [0.46, 0.059, 0.06, 0.067, 0.062, 2.2, 0, -0.006],
  [0.52, 0.059, 0.061, 0.061, 0.067, 2.2, 0, -0.002],
  [0.58, 0.059, 0.061, 0.057, 0.07, 2.2, 0, 0],
  [0.65, 0.057, 0.059, 0.056, 0.065, 2.2, 0, 0.002],
  [0.705, 0.059, 0.06, 0.06, 0.064, 2.2, 0, 0.004],
  [0.735, 0.056, 0.057, 0.059, 0.061, 2.2, 0, 0.004],
  [0.765, 0.049, 0.049, 0.053, 0.055, 2.2, 0, 0.004],
  [0.8, 0.045, 0.045, 0.049, 0.051, 2.2, 0, 0.004],
];
const LEG_REG = [
  [-0.07, 0.03, 0.03, 0.03, 0.034, 2.0, -0.012, 0.004],
  [-0.05, 0.052, 0.058, 0.064, 0.072, 2.1, -0.01, 0.006],
  [-0.01, 0.058, 0.077, 0.086, 0.094, 2.2, -0.006, 0.008],
  [0.05, 0.062, 0.085, 0.085, 0.095, 2.2, -0.002, 0.006],
  [0.12, 0.07, 0.085, 0.088, 0.089, 2.2, 0.004, 0],
  [0.2, 0.07, 0.078, 0.089, 0.082, 2.2, 0.006, -0.004],
  [0.3, 0.067, 0.07, 0.082, 0.074, 2.2, 0.006, -0.006],
  [0.41, 0.064, 0.065, 0.075, 0.066, 2.2, 0.003, -0.008],
  [0.5, 0.064, 0.065, 0.068, 0.068, 2.2, 0, -0.004],
  [0.6, 0.064, 0.065, 0.066, 0.068, 2.2, 0, 0],
  [0.7, 0.064, 0.065, 0.068, 0.067, 2.2, 0, 0.004],
  [0.79, 0.065, 0.066, 0.072, 0.066, 2.2, 0, 0.004],
  [0.835, 0.066, 0.067, 0.078, 0.064, 2.2, 0, 0.002],
];
const LEG_BAGGY = [
  [-0.07, 0.036, 0.036, 0.036, 0.04, 2.0, -0.012, 0.004],
  [-0.05, 0.058, 0.066, 0.078, 0.084, 2.1, -0.008, 0.006],
  [0.0, 0.062, 0.09, 0.078, 0.104, 2.2, -0.006, 0.008],
  [0.1, 0.078, 0.094, 0.084, 0.102, 2.2, -0.002, 0.002],
  [0.24, 0.09, 0.088, 0.092, 0.097, 2.2, 0.008, -0.004],
  [0.4, 0.085, 0.082, 0.094, 0.092, 2.2, 0.008, -0.006],
  [0.52, 0.082, 0.079, 0.09, 0.09, 2.2, 0.006, -0.004],
  [0.64, 0.079, 0.077, 0.086, 0.086, 2.2, 0.004, 0],
  [0.71, 0.072, 0.07, 0.077, 0.076, 2.2, 0.002, 0],
  [0.75, 0.056, 0.054, 0.06, 0.058, 2.2, 0, 0.002],
  [0.765, 0.049, 0.048, 0.053, 0.051, 2.2, 0, 0.002],
  [0.785, 0.047, 0.046, 0.051, 0.049, 2.2, 0, 0.002],
];
const LMS = [0, 0, 0, 0, 0, 0, 0, 0];

// A point round a limb from its table at d down from the joint j, angle a (0 behind, PI/2 outward, PI in front),
// ease off it; side s (+1 the right, where outward is +x); stiff a boxier section. Writes [x, y, z].
function limbPt(T, d, a, ease, s, j, out, stiff) {
  const r = tableAt(T, d, LMS);
  const sn = Math.sin(a);
  const c = Math.cos(a);
  const X = sn >= 0 ? r[1] : r[2];
  const D = c < 0 ? r[3] : r[4];
  const p = r[5] + (stiff || 0);
  let x = X * spow(sn, p);
  let z = D * spow(c, p);
  if (ease) {
    const q = 2 * (p - 1) / p;
    const nx = Math.sign(sn) * Math.pow(Math.abs(sn), q) / Math.max(X, 1e-4);
    const nz = Math.sign(c) * Math.pow(Math.abs(c), q) / Math.max(D, 1e-4);
    const l = Math.hypot(nx, nz) || 1;
    x += nx / l * ease;
    z += nz / l * ease;
  }
  out[0] = j[0] + s * (x + r[6]);
  out[1] = j[1] - d;
  out[2] = j[2] + z + r[7];
  return out;
}

// the insurgents' clothes: shirts, long tunics, field jackets, trousers, waistcoats, chest rigs, boots
const INS_SHIRTS = ['#6e6450', '#9c8f74', '#6a6250', '#6b4e3a', '#b5ad9a', '#4a4a34', '#857760', '#5a4e42', '#7c7466', '#55503f'];
const INS_TUNICS = ['#cfc7b2', '#b9b4a4', '#9a9a8c', '#8e9894', '#a89a80', '#d6cebb', '#7d7a6a', '#bdae90', '#6c6a5c', '#8b8270'];
const INS_JACKETS = ['#4e5038', '#5d5641', '#3d3c33', '#6b5f48', '#363a3a'];
const INS_TROUSERS = ['#5e5647', '#4a4a42', '#6f6553', '#3f3d36', '#776a55', '#33363b'];
const INS_RIGS = ['#5b5a45', '#6d5f45', '#3f4236', '#7a6a4d', '#4d4a3c'];
const INS_VESTS = ['#2e2b26', '#3d3a33', '#4a3f33', '#28303a', '#4b4639', '#5a4a3a'];
const INS_BOOTS = ['#3a2e24', '#5c4632', '#1e1c1a', '#7a6248', '#4a3b2d', '#8b7558'];
// per build: the top, the headgear, the legs, camouflage trousers, what else he carries (a bandolier instead of a
// chest rig, or a small pack)
const INS_BUILDS = [['tunic', 'wrap', 'baggy', 0, 'bandolier'], ['shirt', 'cap', 'regular', 1, ''], ['jacket', 'pakol', 'regular', 0, 'pack'],
  ['tunic', 'none', 'baggy', 0, ''], ['shirt', 'pakol', 'baggy', 0, 'bandolier'], ['tunic', 'cap', 'regular', 0, 'pack'],
  ['jacket', 'wrap', 'regular', 1, ''], ['shirt', 'none', 'regular', 0, 'bandolier']];

const shadeHex = (hex, k) => {
  const c = new THREE.Color(hex).multiplyScalar(k);
  return '#' + c.getHexString();
};

// The fist of another player round what it holds, in the hand frame of guns.js (origin in the palm, +Z toward the
// wrist, the back of the right hand toward +X, the index finger on top), moved so that the wrist is the origin.
// Flat-sided: the hand a rounded box from the wrist to the knuckles, four fingers curled round the grip, the thumb
// over them; a glove with a cuff (on operators a hard knuckle guard in three plates and a strap round the cuff), or a
// bare hand.
function buildHand(skin, G, side, bone, rest, o) {
  const m = new THREE.Matrix4().makeTranslation(rest[0], rest[1], rest[2]).multiply(new THREE.Matrix4().makeScale(side, 1, 1));
  const v3 = new THREE.Vector3();
  const at = (x, y, z) => {
    v3.set(x - WRIST[0], y - WRIST[1], z - WRIST[2]).applyMatrix4(m);
    return [v3.x, v3.y, v3.z];
  };
  const w = [bone, 1];
  const grp = o.group;
  const c = o.hex;
  // [z, half width (y), half thickness (x), centre x, centre y], from the wrist to the knuckles
  const HB = o.bare
    ? [[0.112, 0.024, 0.019, 0.03, -0.012], [0.078, 0.027, 0.018, 0.03, -0.01], [0.05, 0.034, 0.0158, 0.029, -0.004], [0.02, 0.0395, 0.0152, 0.028, 0], [-0.004, 0.041, 0.0148, 0.027, 0], [-0.014, 0.0385, 0.0122, 0.026, 0]]
    : [[0.076, 0.029, 0.0185, 0.029, -0.008], [0.05, 0.036, 0.0172, 0.029, -0.004], [0.02, 0.0418, 0.0166, 0.028, 0], [-0.004, 0.0432, 0.016, 0.027, 0], [-0.015, 0.0408, 0.0132, 0.026, 0]];
  const rows = [];
  const mids = [];
  for (const r of HB) {
    const row = [];
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * PI * 2;
      row.push(at(r[3] + r[2] * spow(Math.cos(a), 4.5), r[4] + r[1] * spow(Math.sin(a), 4.5), r[0]));
    }
    rows.push(row);
    mids.push(at(r[3], r[4], r[0]));
  }
  const h0 = HB[0];
  const h1 = HB[HB.length - 1];
  rows.unshift(rows[0].map(() => at(h0[3], h0[4], h0[0] + 0.005)));
  mids.unshift(at(h0[3], h0[4], h0[0] + 0.005));
  rows.push(rows[0].map(() => at(h1[3] - 0.002, h1[4], h1[0] - 0.006)));
  mids.push(at(h1[3] - 0.002, h1[4], h1[0] - 0.006));
  skin.surface(grp, rows, { cw: true, w, c, toward: (i, j, p) => [p[0] - mids[i][0], p[1] - mids[i][1], p[2] - mids[i][2]] });
  // the fingers, index to little finger: out from the knuckles, round the grip and back toward the palm
  for (const [fy, L] of [[0.0285, 1.0], [0.0095, 1.06], [-0.0095, 1.0], [-0.0275, 0.86]]) {
    const path = [at(0.029, fy, -0.004), at(0.024 - 0.004 * L, fy, -0.006 - 0.04 * L), at(0.03 - 0.058 * L, fy, -0.006 - 0.03 * L)];
    skin.sweep(grp, path, (i) => [0.0088 - 0.0008 * i, (fy < -0.02 ? 0.0082 : 0.0092) - 0.0005 * i], [0, 1, 0], { n: 6, p: 3.4, ends: 'tail', miter: true, w, c });
  }
  // the thumb, from the heel of the hand over the grip
  const thumb = [at(0.027, 0.024, 0.048), at(0.02, 0.041, 0.018), at(0.004, 0.048, -0.004), at(-0.02, 0.044, -0.018)];
  skin.sweep(grp, thumb, (i) => [0.0118 - 0.0007 * i, 0.0102 - 0.0005 * i], [0, 1, 0], { n: 7, p: 3, ends: 'tail', miter: true, w, c });
  if (o.cuff) {
    // the glove's cuff round the wrist, turned in at its edge
    const cr = [];
    for (const z of [0.05, 0.075, 0.112]) {
      const row = [];
      for (let k = 0; k < 10; k++) {
        const a = k / 10 * PI * 2;
        row.push(at(WRIST[0] + 0.0305 * spow(Math.cos(a), 3), WRIST[1] + 0.0355 * spow(Math.sin(a), 3), z));
      }
      cr.push(row);
    }
    skin.shell(grp, cr, 0.004, { cw: true, noInner: true, edges: 'f', w, c: o.cuffHex, toward: (i, j, p) => [p[0] - rest[0], p[1] - rest[1], 0] });
  }
  if (o.knuckle) {
    // a hard knuckle guard in three plates, a padded strip over the fingers, the strap over the cuff and its tab
    const put = (sx, sy, sz, x, y, z, bevel, hex) => skin.rigid(grp, G.boxGeo(sx, sy, sz, { bevel }), w, hex,
      new THREE.Matrix4().copy(m).multiply(G.trs(x - WRIST[0], y - WRIST[1], z - WRIST[2], 0, 0, 0)));
    for (const ky of [0.0265, 0, -0.0265]) put(0.012, 0.024, 0.026, 0.045, ky, -0.006, 0.003, o.knuckle);
    put(0.006, 0.07, 0.014, 0.036, 0, -0.038, 0, o.knuckle);
    put(0.008, 0.074, 0.018, 0.031, -0.012, 0.09, 0, o.knuckle);
    put(0.006, 0.026, 0.02, 0.064, -0.01, 0.088, 0, o.cuffHex);
  }
}

// A boot round the foot of side s: a lugged sole, the foot lofted from heel to toe with flat sides and a flat top over
// the toes, a rubber toe cap and heel counter, the shaft round the ankle up to o.h with its collar turned in and a
// pull loop, a tongue and the laces over it. Or, o.sandal, a bare foot on a leather sole held by two straps. The ankle
// joint is at (s HIP_X, ANKLE, 0); the toe toward -Z.
function buildFoot(skin, G, s, o) {
  const foot = s < 0 ? FOOT_L : FOOT_R;
  const shin = foot - 1;
  const x0 = s * HIP_X;
  const w = (x, y) => {
    const a = smooth(0.17, 0.09, y);
    return [shin, 1 - a + 1e-4, foot, a + 1e-4];
  };
  const P = (x, y, z) => [x0 + s * x, y, z];
  const sandal = !!o.sandal;
  // the sole, a little wider than the foot, outward is +x
  const outline = [[0, 0.083], [0.028, 0.076], [0.041, 0.052], [0.044, 0.0], [0.047, -0.05], [0.051, -0.1], [0.05, -0.14], [0.042, -0.18], [0.023, -0.205],
    [0, -0.213], [-0.02, -0.211], [-0.04, -0.192], [-0.05, -0.152], [-0.052, -0.11], [-0.045, -0.062], [-0.038, -0.02], [-0.04, 0.03], [-0.035, 0.064], [-0.018, 0.08]];
  const st = sandal ? 0.016 : 0.027;
  const sole = G.extrudeGeo(outline.map((p) => [p[0], -p[1]]), st, { bevel: sandal ? 0.003 : 0.004 });
  const sm = new THREE.Matrix4().makeTranslation(x0, 0, 0).multiply(new THREE.Matrix4().makeScale(s, 1, 1)).multiply(new THREE.Matrix4().makeRotationX(-PI / 2));
  skin.rigid(1, sole, w, o.soleHex, sm);
  // the foot from heel to toe: [z, half width outside, inside, top, centre x]
  const FT = sandal
    ? [[0.064, 0.024, 0.024, 0.066, 0], [0.04, 0.031, 0.029, 0.066, 0], [0.0, 0.034, 0.03, 0.07, 0], [-0.05, 0.038, 0.034, 0.058, 0], [-0.1, 0.042, 0.041, 0.042, -0.002],
      [-0.14, 0.04, 0.043, 0.033, -0.004], [-0.168, 0.031, 0.036, 0.029, -0.006], [-0.184, 0.017, 0.02, 0.025, -0.008]]
    : [[0.074, 0.03, 0.03, 0.13, 0], [0.03, 0.043, 0.038, 0.13, 0], [-0.04, 0.046, 0.04, 0.113, 0], [-0.085, 0.049, 0.047, 0.094, 0],
      [-0.13, 0.05, 0.05, 0.081, -0.002], [-0.172, 0.041, 0.044, 0.074, -0.004], [-0.197, 0.023, 0.025, 0.064, -0.005], [-0.204, 0.011, 0.012, 0.057, -0.005]];
  const yb = st - 0.004;
  const ftAt = (z) => {
    let i = 0;
    while (i < FT.length - 2 && FT[i + 1][0] > z) i++;
    const f = clamp01((z - FT[i][0]) / (FT[i + 1][0] - FT[i][0]));
    return FT[i].map((v, k) => lerp(v, FT[i + 1][k], f));
  };
  const topAt = (z) => ftAt(z)[3];
  // a point of the foot's section at z, angle a (0 on top, PI/2 outward), e off it: flat-sided, flat over the toes
  const fp = (z, a, e) => {
    const r = ftAt(z);
    const h = (r[3] - yb) / 2;
    const sn = Math.sin(a);
    const c = Math.cos(a);
    return P(((sn >= 0 ? r[1] : r[2]) + e) * spow(sn, sandal ? 2.6 : 3.4) + r[4], yb + h + (h + e) * spow(c, c >= 0 ? (sandal ? 2.3 : 3) : 5), z);
  };
  const NF = sandal ? 14 : 12;
  const rows = [];
  const mids = [];
  for (const r of FT) {
    const row = [];
    for (let k = 0; k < NF; k++) row.push(fp(r[0], k / NF * PI * 2, 0));
    rows.push(row);
    mids.push(P(r[4], yb + (r[3] - yb) / 2, r[0]));
  }
  const f0 = FT[0];
  const f1 = FT[FT.length - 1];
  rows.unshift(rows[0].map(() => P(f0[4], yb + (f0[3] - yb) * 0.45, f0[0] + 0.01)));
  mids.unshift(P(f0[4], yb + (f0[3] - yb) * 0.45, f0[0] + 0.01));
  rows.push(rows[0].map(() => P(f1[4], yb + (f1[3] - yb) * 0.4, f1[0] - 0.006)));
  mids.push(P(f1[4], yb + (f1[3] - yb) * 0.4, f1[0] - 0.006));
  const toward = (i, j, p) => [p[0] - mids[i][0], p[1] - mids[i][1], p[2] - mids[i][2]];
  if (sandal) {
    // a bare foot: toes marked off by shadow
    const toes = (p) => {
      const lx = (p[0] - x0) * s;
      const k = 1 - 0.3 * smooth(-0.135, -0.15, p[2]) * gauss(Math.sin((lx + 0.004) * 150) / 0.35) - 0.12 * smooth(0.03, 0.02, p[1]);
      return skin.rgbOf(o.skinHex).map((v) => v * k);
    };
    skin.surface(2, rows, { cw: true, w, c: toes, toward });
    // the ankle, down into the heel
    const AN = [[0.03, 0.033, 0.029, 0.04, 0.06], [0.055, 0.034, 0.03, 0.044, 0.055], [0.085, 0.037, 0.034, 0.042, 0.043], [0.115, 0.034, 0.032, 0.039, 0.038], [0.165, 0.035, 0.033, 0.04, 0.038]];
    const ar = AN.map((r) => {
      const row = [];
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * PI * 2;
        const sn = Math.sin(a);
        const c = Math.cos(a);
        row.push(P((sn >= 0 ? r[1] : r[2]) * spow(sn, 2.2), r[0], 0.004 + (c < 0 ? r[3] : r[4]) * spow(c, 2.2)));
      }
      return row;
    });
    skin.surface(2, ar, { cw: true, w, c: o.skinHex, toward: (i, j, p) => [p[0] - x0, 0, p[2]] });
    // the straps: over the instep, round the heel
    const strap = (z0, z1, a0, a1, e) => {
      const g = [];
      for (const z of [z0, z1]) {
        const row = [];
        for (let k = 0; k <= 8; k++) row.push(fp(z, lerp(a0, a1, k / 8), e));
        g.push(row);
      }
      skin.shell(1, g, 0.003, { w, c: o.strapHex, toward: (i, j, p) => [p[0] - x0, p[1] - yb - 0.02, 0] });
    };
    strap(-0.078, -0.098, -1.75, 1.75, 0.003);
    strap(-0.03, -0.042, -1.9, 1.9, 0.003);
    const hs = [];
    for (const y of [0.034, 0.05]) {
      const row = [];
      for (let k = 0; k <= 8; k++) {
        const a = lerp(-1.75, 1.75, k / 8);
        row.push(P(0.037 * spow(Math.sin(a), 2.2), y, 0.004 + 0.063 * spow(Math.cos(a), 2.2)));
      }
      hs.push(row);
    }
    skin.shell(1, hs, 0.003, { w, c: o.strapHex, toward: (i, j, p) => [p[0] - x0, 0, p[2]] });
    return;
  }
  const leather = (p) => {
    // creased and scuffed over the toe and the instep, darker toward the sole
    const k = (0.9 + 0.1 * smooth(0.03, 0.07, p[1])) * (1 - 0.08 * gauss((p[2] + 0.1) / 0.03) * smooth(0.07, 0.1, p[1]));
    return skin.rgbOf(o.hex).map((v) => v * k);
  };
  skin.surface(1, rows, { cw: true, w, c: leather, toward });
  const rubber = shadeHex(o.hex, 0.55);
  // the toe cap, a little proud of the leather, over the top and down the sides
  const cap = [];
  for (const z of [-0.148, -0.168, -0.185, -0.197]) {
    const row = [];
    for (let k = 0; k <= 10; k++) row.push(fp(z, lerp(-2.05, 2.05, k / 10), 0.0025));
    cap.push(row);
  }
  skin.shell(1, cap, 0.0025, { noInner: true, w, c: rubber, toward });
  // the shaft: [y, half width outside, inside, front, back]
  const h = o.h || 0.2;
  const SH = [[0.024, 0.044, 0.038, 0.06, 0.08], [0.05, 0.045, 0.039, 0.063, 0.082], [0.08, 0.044, 0.04, 0.066, 0.073], [0.11, 0.044, 0.042, 0.064, 0.058],
    [Math.min(0.155, h - 0.025), 0.046, 0.044, 0.057, 0.052], [h, 0.05, 0.048, 0.057, 0.054]];
  const shp = (r, a, e) => {
    const sn = Math.sin(a);
    const c = Math.cos(a);
    return P(((sn >= 0 ? r[1] : r[2]) + e) * spow(sn, 2.8), r[0], ((c < 0 ? r[3] : r[4]) + e) * spow(c, 2.8));
  };
  const sr = SH.map((r) => {
    const row = [];
    for (let k = 0; k < 12; k++) row.push(shp(r, k / 12 * PI * 2, 0));
    return row;
  });
  const sw = (i, j, p) => [p[0] - x0, 0, p[2]];
  skin.surface(1, sr, { cw: true, w, c: leather, toward: sw });
  skin.shell(1, [sr[sr.length - 1], sr[sr.length - 2]], 0.006, { cw: true, noOuter: true, edges: 'f', w, c: shadeHex(o.hex, 0.6), toward: sw });
  // the heel counter round the back, low; the pull loop at the top of the back
  skin.shell(1, SH.slice(0, 3).map((r) => {
    const row = [];
    for (let k = 0; k <= 8; k++) row.push(shp(r, lerp(-1.55, 1.55, k / 8), 0.0025));
    return row;
  }), 0.0025, { noInner: true, w, c: rubber, toward: sw });
  skin.rigid(1, G.boxGeo(0.016, 0.03, 0.005), w, shadeHex(o.hex, 0.5), new THREE.Matrix4().makeTranslation(x0, h - 0.004, SH[SH.length - 1][4] + 0.003));
  // the tongue up the instep and the front of the shaft, the laces across it
  const lace = [];
  for (const z of [-0.11, -0.085]) lace.push([z, topAt(z) + 0.002]);
  for (const y of [0.118, 0.15, h - 0.022]) {
    const r = SH.find((q) => q[0] >= y) || SH[SH.length - 1];
    lace.push([-r[3] - 0.003, y]);
  }
  const tg = lace.map((q) => [P(-0.017, q[1], q[0]), P(0.017, q[1], q[0])]);
  skin.shell(1, tg, 0.004, { w, c: shadeHex(o.hex, 0.82), toward: [0, 0.5, -1] });
  const dark = shadeHex(o.hex, 0.45);
  for (let i = 0; i < lace.length; i++) {
    const a = lace[Math.max(0, i - 1)];
    const b = lace[Math.min(lace.length - 1, i + 1)];
    const dz = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dz, dy) || 1;
    skin.rigid(1, G.boxGeo(0.036, 0.0045, 0.004), w, dark, new THREE.Matrix4().makeTranslation(x0, lace[i][1] + dz / l * 0.0035, lace[i][0] - dy / l * 0.0035)
      .multiply(new THREE.Matrix4().makeRotationX(Math.atan2(dz, dy))));
  }
}

// Special operators (team 0): a combat shirt (a plain torso, camouflage sleeves with pockets, a stand collar), a plate
// carrier (flat plates with a shooter's cut and rows of webbing, angular pouches with magazines in them, padded straps,
// a stiff cummerbund), a radio with its aerial and its cable, a sling, a battle belt with an aid kit and a dump pouch,
// camouflage trousers with cargo pockets and hard knee pads bloused over boots, gloves with knuckle guards, the
// covered helmet with its rails, mount and patches. Insurgents (team 1): a long tunic, a shirt or a field jacket hanging
// loose (collar, placket, pockets, side seams; the tunic slit at the sides), sleeves long or rolled; baggy or worn
// trousers, patched now and then; a waistcoat; a chest rig of pouches with their flaps buckled down and clips of
// rounds, a bandolier instead, or a small pack; a belt with a canteen; a scarf wound round the neck and knotted, its ends
// banded and fringed; a cap, a pakol or a turban, hair and a beard (head.js); boots or sandals; mostly bare hands.
// Every garment is panels sewn at raised seams, creased at the elbows and the knees. Both teams: the arm band.
function buildBody(G, team, rnd, slot) {
  const T = SOLDIER_TEAMS[team];
  const skin = createSkin(G);
  const CAMO = 0;
  const KIT = 1;
  const SKIN = 2;
  const ops = team === 0;
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  // the build: girth and depth of this man
  // (a little broader than lean: the user asked for wider men, 5 Dec 2026)
  const bw = 1.04 + rnd() * 0.09;
  const bd = 0.99 + rnd() * 0.1;
  const v = { build: [bw, bd] };
  if (ops) {
    v.glasses = rnd() < 0.72;
    v.headset = rnd() < 0.8;
    v.pouches = rnd() < 0.5 ? 3 : 2;
    v.radio = true;
    v.holster = true;
    v.pack = rnd() < 0.6;
  } else {
    // the builds of a team share out the main choices, so that any few men differ; the rest is chance
    const S = INS_BUILDS[(slot || 0) % INS_BUILDS.length];
    v.top = S[0];
    v.shirt = v.top === 'tunic' ? pick(INS_TUNICS) : v.top === 'jacket' ? pick(INS_JACKETS) : pick(INS_SHIRTS);
    v.camoTop = v.top === 'jacket' && rnd() < 0.35;
    v.legs = S[2];
    // baggy trousers are often of the tunic's own cloth; null: camouflage trousers
    v.trousers = v.legs === 'baggy' ? (v.top === 'tunic' && rnd() < 0.6 ? shadeHex(v.shirt, 0.93) : pick(INS_TUNICS.concat(INS_TROUSERS)))
      : (S[3] ? null : pick(INS_TROUSERS));
    v.vest = v.top !== 'jacket' && rnd() < 0.4 ? pick(INS_VESTS) : null;
    v.bandolier = S[4] === 'bandolier';
    v.pack = S[4] === 'pack' ? pick(INS_RIGS) : null;
    v.rig = !v.bandolier && rnd() < 0.85 ? pick(INS_RIGS) : null;
    v.rolled = v.top !== 'jacket' && rnd() < 0.45;
    v.sandals = v.legs === 'baggy' && rnd() < 0.45;
    v.boot = pick(INS_BOOTS);
    v.gloves = rnd() < 0.22;
    v.belt = v.top === 'tunic' || rnd() < 0.5;
    v.pockets = rnd() < 0.5;
    v.radio = rnd() < 0.3;
    v.holster = rnd() < 0.25;
    v.headset = rnd() < 0.08;
    v.glasses = rnd() < 0.15;
    v.patch = rnd() < 0.5 ? pick(INS_TROUSERS.concat(INS_SHIRTS)) : null;
    v.canteen = rnd() < 0.6;
  }
  const hv = headVariant(team, rnd);
  if (!ops) {
    hv.gear = INS_BUILDS[(slot || 0) % INS_BUILDS.length][1];
    if (hv.gear !== 'wrap' && hv.face && rnd() < 0.5) hv.face = false;
  }
  v.head = hv;
  const lin = (hex, k) => skin.rgbOf(hex).map((c) => c * k);
  const grey = (k) => [k, k, k];

  // ---- weights
  const wTrunk = (x, y) => {
    const s1 = smooth(0.97, 1.09, y);
    const s2 = smooth(1.13, 1.27, y);
    // low down the cloth goes with the thighs too
    const t = 0.8 * smooth(0.99, 0.82, y);
    const f = smooth(-0.07, 0.07, x);
    return [PELVIS, (1 - s1) * (1 - t) + 1e-4, SPINE, s1 * (1 - s2) + 1e-4, CHEST, s2 + 1e-4, THIGH_R, t * f + 1e-4, THIGH_L, t * (1 - f) + 1e-4];
  };
  const wChest = [CHEST, 1];
  const wNeck = (x, y, z) => {
    // the jaw and the chin go with the head, the throat under them with the neck
    const a = smooth(1.475, 1.53, y);
    const b = smooth(1.555, 1.6, y + Math.max(0, -z - 0.045) * 0.9);
    return [CHEST, 1 - a + 1e-4, NECK, a * (1 - b) + 1e-4, HEAD, b + 1e-4];
  };
  const wCollar = (x, y) => {
    const a = smooth(1.49, 1.56, y);
    return [CHEST, 1 - 0.45 * a, NECK, 0.45 * a + 1e-4];
  };
  const wArm = (s) => {
    const arm = s < 0 ? ARM_L : ARM_R;
    return (x, y) => {
      // the deltoid goes with the arm, the top of the shoulder with the chest; the outside sooner than the inside
      const d = 1.445 - y;
      const o = clamp((x * s - SHOULDER_X) / 0.05, -1, 1);
      const a = smooth(-0.035, 0.085, d + 0.03 * o);
      const b = smooth(UPPER_ARM - 0.05, UPPER_ARM + 0.05, d);
      return [CHEST, 1 - a + 1e-4, arm, a * (1 - b) + 1e-4, arm + 1, b + 1e-4];
    };
  };
  const wLeg = (s) => {
    const thigh = s < 0 ? THIGH_L : THIGH_R;
    return (x, y) => {
      const d = 0.935 - y;
      const a = smooth(-0.06, 0.08, d);
      const b = smooth(THIGH - 0.06, THIGH + 0.06, d);
      const f = smooth(0.17, 0.1, y);
      return [PELVIS, 1 - a + 1e-4, thigh, a * (1 - b) + 1e-4, thigh + 1, b * (1 - f) + 1e-4, thigh + 2, b * f + 1e-4];
    };
  };

  // ---- the trunk's surface and things placed on it
  // the girth widens the chest, the waist and the hips; over the shoulder joints hardly (the joints stay where they are)
  const bwAt = (y) => lerp(bw, 1 + (bw - 1) * 0.3, smooth(1.36, 1.45, y));
  const tp = (y, a, e, stiff) => trunkPt(y, a, e, bwAt(y), bd, [0, 0, 0], stiff);
  const ta = (x, y, front, stiff) => trunkAngle(x, y, front, bwAt(y), stiff);
  const N_T = 26;
  // a ring round the trunk at height y (a number or fn(angle)), the ease a function of (y, angle)
  const ringAt = (y, ease, n, stiff) => {
    const row = [];
    for (let k = 0; k < n; k++) {
      const a = k / n * PI * 2;
      const yy = typeof y === 'function' ? y(a) : y;
      row.push(tp(yy, a, ease(yy, a), stiff));
    }
    return row;
  };
  const pole = (row, y) => {
    let x = 0;
    let z = 0;
    for (const p of row) { x += p[0]; z += p[2]; }
    return row.map(() => [x / row.length, y, z / row.length]);
  };
  const out = (i, j, p) => [p[0], 0, p[2] - 0.014];
  // the point x across at height y on the trunk's front (or back), e off it
  const onTrunk = (x, y, front, e, stiff) => tp(y, ta(x, y, front, stiff), e, stiff);
  // the outward normal there
  const normalAt = (x, y, front, e, stiff) => {
    const a = ta(x, y, front, stiff);
    const p = tp(y, a, e, stiff);
    const a1 = tp(y, a + 0.02, e, stiff);
    const a0 = tp(y, a - 0.02, e, stiff);
    const b1 = tp(y + 0.01, a, e, stiff);
    const b0 = tp(y - 0.01, a, e, stiff);
    const t1 = [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]];
    const t2 = [b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]];
    let n = [t1[1] * t2[2] - t1[2] * t2[1], t1[2] * t2[0] - t1[0] * t2[2], t1[0] * t2[1] - t1[1] * t2[0]];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map((c) => c / l);
    if (n[0] * p[0] + n[2] * (p[2] - 0.014) < 0) n = n.map((c) => -c);
    return { p, n };
  };
  // a matrix standing a piece on the trunk at (x, y), its -Z along the outward normal, lifted off by 'off', turned
  // further about its own x by tilt
  const placeOn = (x, y, front, e, off, tilt, stiff, roll) => {
    const f = normalAt(x, y, front, e, stiff);
    const n = f.n;
    const m = new THREE.Matrix4().makeTranslation(f.p[0] + n[0] * off, f.p[1] + n[1] * off, f.p[2] + n[2] * off);
    m.multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-n[0], -n[2]))).multiply(new THREE.Matrix4().makeRotationX(Math.asin(clamp(n[1], -1, 1)) + (tilt || 0)));
    if (roll) m.multiply(new THREE.Matrix4().makeRotationZ(roll));
    return m;
  };
  const boxOn = (group, sx, sy, sz, bevel, x, y, front, e, w, c, tilt, lift, stiff, roll) =>
    skin.rigid(group, G.boxGeo(sx, sy, sz, { bevel }), w, c, placeOn(x, y, front, e, sz / 2 + (lift || 0), tilt, stiff, roll));
  const M = (x, y, z, rx, ry, rz) => G.trs(x, y, z, rx || 0, ry || 0, rz || 0);
  const box = (group, sx, sy, sz, bevel, x, y, z, w, c, rx, ry, rz) => skin.rigid(group, G.boxGeo(sx, sy, sz, { bevel }), w, c, M(x, y, z, rx, ry, rz));
  // a patch of the trunk's surface: x across from x0 to x1, y from y0 to y1, e(x, y) off it
  const patch = (x0, x1, y0, y1, front, e, nx, ny, stiff) => {
    const rows = [];
    for (let i = 0; i <= ny; i++) {
      const y = lerp(y0, y1, i / ny);
      const row = [];
      for (let k = 0; k <= nx; k++) {
        const x = lerp(x0, x1, k / nx);
        row.push(onTrunk(x, y, front, typeof e === 'function' ? e(x, y) : e, stiff));
      }
      rows.push(row);
    }
    return rows;
  };
  // over the shoulder at x: points on the surface (e off it) seen from an axis along the shoulders, from the front
  // (phi 0) over the top (PI/2) to the back (PI); with the ray's direction as the normal
  const inside = (x, y, z, e) => {
    const r = tableAt(TRUNK, y, TRS);
    const zc = z - r[6];
    const f = zc < 0;
    const W = r[1] * bwAt(y) + e;
    const D = (f ? r[2] : r[3]) * bd + e;
    const p = f ? r[4] : r[5];
    return Math.pow(Math.abs(x) / W, p) + Math.pow(Math.abs(zc) / D, p) < 1;
  };
  const overShoulder = (x, phis, e) => {
    const pts = [];
    const nrm = [];
    for (const ph of phis) {
      const dy = Math.sin(ph);
      const dz = -Math.cos(ph);
      let t0 = 0;
      let t1 = 0.25;
      for (let k = 0; k < 24; k++) {
        const t = (t0 + t1) / 2;
        if (inside(x, 1.4 + dy * t, 0.012 + dz * t, e)) t0 = t;
        else t1 = t;
      }
      pts.push([x, 1.4 + dy * t0, 0.012 + dz * t0]);
      nrm.push([0, dy, dz]);
    }
    return { pts, nrm };
  };
  // a flat strap along a line of points with their normals: half width hw, thickness t
  const ribbon = (group, pts, nrm, hw, t, w, c) => {
    const rows = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(pts.length - 1, i + 1)];
      const tg = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const n = nrm[i];
      let sd = [tg[1] * n[2] - tg[2] * n[1], tg[2] * n[0] - tg[0] * n[2], tg[0] * n[1] - tg[1] * n[0]];
      const l = Math.hypot(sd[0], sd[1], sd[2]) || 1;
      sd = sd.map((q) => q / l * hw);
      return [[p[0] - sd[0], p[1] - sd[1], p[2] - sd[2]], [p[0] + sd[0], p[1] + sd[1], p[2] + sd[2]]];
    });
    skin.shell(group, rows, t, { w, c, toward: (i) => nrm[i] });
    return rows;
  };
  // a crease of cloth: a low ridge along a line on a surface (normals given), tapering to nothing at both ends
  const crease = (group, pts, nrm, hw, hh, w, c) => skin.sweep(group, pts, (i) => {
    const t = Math.sin(PI * i / (pts.length - 1));
    return [hw * t, hh * t];
  }, (i) => nrm[i], { n: 4, p: 2, w, c });
  // round the neck: the neck's own section (head.js) and e more
  const neckPt = (y, a, e) => {
    const c = Math.cos(a);
    return [(0.055 + e) * Math.sin(a), y, 0.006 + (c < 0 ? 0.054 + e : 0.06 + e) * c];
  };
  const ringOf = (fn, n) => {
    const row = [];
    for (let k = 0; k < n; k++) row.push(fn(k / n * PI * 2));
    return row;
  };
  // angles from a0 to a1 in n steps with one more column just inside each end, so that a seam stays a narrow line
  const seamCols = (a0, a1, n, near) => {
    const c = [a0, a0 + near];
    for (let k = 1; k < n; k++) c.push(lerp(a0, a1, k / n));
    c.push(a1 - near, a1);
    return c;
  };
  // the trunk's cloth as a back and a front panel sewn at the sides and over the shoulders, the seams raised a
  // little: rows at heights rowY(i, angle), e(y, angle) off the trunk; [back, front]
  const trunkPanels = (nRows, rowY, e, n, stiff) => [[-PI / 2, PI / 2], [PI / 2, 3 * PI / 2]].map(([a0, a1]) => {
    const cols = seamCols(a0, a1, n, 0.04);
    const g = [];
    for (let i = 0; i < nRows; i++) {
      g.push(cols.map((a, k) => {
        const y = rowY(i, a);
        return tp(y, a, e(y, a) + (k === 0 || k === cols.length - 1 ? 0.0018 : 0), stiff);
      }));
    }
    return g;
  });
  // the colour along a panel: its seam columns darker
  const seamed = (c, n) => (p, i, j) => {
    const q = typeof c === 'function' ? c(p) : c;
    return j === 0 || j === n - 1 ? q.map((x) => x * 0.72) : q;
  };
  // a stand collar: from the neckline on the shirt (e0 off the trunk) up round the neck to top(a), turned in at the top
  const standCollar = (group, c, e0, top) => {
    const rows = [
      ringOf((a) => tp(1.488, a, e0 + 0.0015), 24),
      ringOf((a) => {
        const p = tp(1.505, a, e0 + 0.002);
        const q = neckPt(1.505, a, 0.019);
        return [lerp(p[0], q[0], 0.6), 1.505, lerp(p[2], q[2], 0.6)];
      }, 24),
      ringOf((a) => neckPt(lerp(1.506, top(a), 0.55), a, 0.016), 24),
      ringOf((a) => neckPt(top(a), a, 0.0148), 24),
    ];
    skin.surface(group, rows, { cw: true, w: wCollar, toward: out, c });
    skin.shell(group, [rows[3], rows[2]], 0.0035, { cw: true, noOuter: true, edges: 'f', w: wCollar, toward: out, c });
  };
  // a collar turned down over the stand: from the fold round the neck to an edge lying on the shirt, the points
  // in front reaching down and apart
  const turnDown = (group, c, e0, size) => {
    const NC = 22;
    const g = 0.34;
    const tip = 0.052 * size;
    const yTip = 1.5 - 0.05 * size;
    const aL = ta(-tip, yTip, true);
    const aR = ta(tip, yTip, true) + 2 * PI;
    const rows = [];
    for (let i = 0; i <= 3; i++) {
      const vv = i / 3;
      const row = [];
      for (let k = 0; k < NC; k++) {
        const u = k / (NC - 1);
        const a = PI + g + u * (2 * PI - 2 * g);
        const fr = Math.max(0, -Math.cos(a));
        const fold = neckPt(lerp(1.548, 1.514, fr), a, 0.021);
        const ye = lerp(1.502 - 0.012 * size, yTip, Math.pow(fr, 3));
        const ae = u < 0.5 ? lerp(aL, a, smooth(0, 0.3, u)) : lerp(aR, a, smooth(1, 0.7, u));
        const edge = tp(ye, ae, e0 + 0.006);
        const p = [lerp(fold[0], edge[0], vv), lerp(fold[1], edge[1], vv), lerp(fold[2], edge[2], vv)];
        // rolled at the fold, lying flat at the edge
        const bulge = 0.006 * Math.sin(vv * PI) * size;
        const rl = Math.hypot(p[0], p[2] - 0.006) || 1;
        row.push([p[0] + p[0] / rl * bulge, p[1] + bulge * 0.4, p[2] + (p[2] - 0.006) / rl * bulge]);
      }
      rows.push(row);
    }
    skin.shell(group, rows, 0.0035, { w: wCollar, toward: out, c });
  };
  // along the top of a shoulder from x0 to x1 (outward), e off it: the ridge of the trunk there, and its normal
  const ridgeAt = (x, e) => {
    let y0 = 1.43;
    let y1 = 1.516;
    for (let k = 0; k < 20; k++) {
      const y = (y0 + y1) / 2;
      if (tableAt(TRUNK, y, TRS)[1] * bwAt(y) + e > Math.abs(x)) y0 = y;
      else y1 = y;
    }
    return [x, y0 + e * 0.3, tableAt(TRUNK, y0, TRS)[6]];
  };
  const aoArmpit = (p) => 1 - 0.22 * smooth(0.12, 0.175, Math.abs(p[0])) * gauss((p[1] - 1.32) / 0.07);
  const SEAT = [0.845, 0.87, 0.9, 0.935, 0.97, 1.005, 1.04];
  const UP = [1.0, 1.04, 1.08, 1.12, 1.16, 1.2, 1.24, 1.28, 1.315, 1.35, 1.38, 1.405, 1.425, 1.443, 1.458, 1.471, 1.483, 1.494, 1.503, 1.51, 1.516];
  const topPole = [0, 1.519, tableAt(TRUNK, 1.516, TRS)[6]];

  // ---- the trunk: shirt (and the seat of the trousers)
  let baseE = () => 0.006;           // how far the outermost cloth of the trunk lies off it, without its folds
  let topE = baseE;
  const legGroup = ops ? CAMO : v.trousers ? KIT : CAMO;
  const legHex = ops || !v.trousers ? '#ffffff' : v.trousers;
  const baggy = !ops && v.legs === 'baggy';
  {
    const seat = SEAT.slice(0, ops ? 7 : 6).map((y) => ringAt(y, () => (baggy ? 0.012 : ops ? 0.009 : 0.008), N_T));
    seat.unshift(pole(seat[0], 0.852));
    skin.surface(legGroup, seat, { cw: true, w: wTrunk, toward: out, c: (p) => lin(legHex, 0.9 + 0.1 * smooth(0.85, 0.9, p[1])) });
  }
  const NP = 13;                     // columns of a trunk panel
  if (ops) {
    // the combat shirt: a plain torso under the carrier, sewn at the sides, creased above the belt; a camouflage stand
    // collar with a zip
    baseE = () => 0.005;
    topE = (y, a) => 0.005 + 0.003 * Math.max(0, Math.sin(a * 9 + y * 20)) * smooth(1.03, 1.06, y) * smooth(1.11, 1.08, y);
    const ys = [1.0, 1.035, 1.055, 1.075, 1.095].concat(UP.filter((y) => y > 1.1));
    for (const g of trunkPanels(ys.length, (i) => ys[i], topE, NP)) {
      g.push(g[0].map(() => topPole));
      skin.surface(KIT, g, { w: wTrunk, toward: out, c: seamed((p) => lin(T.shirt, aoArmpit(p)), g[0].length) });
    }
    standCollar(CAMO, grey(0.95), 0.006, (a) => lerp(1.552, 1.532, Math.pow(Math.max(0, -Math.cos(a)), 2)));
    const zf = neckPt(1.512, PI, 0.0165)[2];
    box(KIT, 0.007, 0.042, 0.004, 0, 0, 1.512, zf - 0.001, wCollar, T.dark, -0.15);
  } else {
    // a tunic, a shirt or a jacket, hanging loose over the trousers in a front and a back panel: folds where it hangs,
    // gathered under a belt, its hem turned; the tunic slit up the sides
    const tunic = v.top === 'tunic';
    const jacket = v.top === 'jacket';
    const topGroup = v.camoTop ? CAMO : KIT;
    const hem0 = tunic ? 0.73 : jacket ? 0.865 : 0.875;
    const hemY = (a) => {
      const sd = Math.abs(Math.sin(a));
      return tunic ? hem0 + 0.07 * Math.pow(sd, 4) : jacket ? hem0 : hem0 + 0.04 * sd * sd;
    };
    const loose = jacket ? 0.017 : tunic ? 0.016 : 0.012;
    const flare = tunic ? 0.04 : 0.024;
    baseE = (y) => {
      let e = loose + flare * smooth(1.0, Math.max(hem0, 0.85), y);
      // drawn in under a belt
      if (v.belt) e = lerp(e, 0.013, gauss((y - 1.005) / 0.035));
      return e;
    };
    topE = (y, a) => {
      const hang = smooth(1.03, Math.min(hem0 + 0.05, 0.95), y);
      const side = 0.5 * smooth(1.2, 1.3, y) * smooth(1.42, 1.34, y);
      // the placket down the front stays flat
      const da = Math.abs(Math.atan2(Math.sin(a - PI), Math.cos(a - PI)));
      const f = (Math.sin(a * 7 + 1.7) * 0.6 + Math.sin(a * 12 + y * 11) * 0.4) * smooth(0.08, 0.3, da);
      // gathered in small folds above and below a belt
      const g = v.belt ? 0.0035 * Math.max(0, Math.sin(a * 11 + 0.5)) * gauss((y - 1.005) / 0.05) * smooth(0.08, 0.25, da) : 0;
      return baseE(y) + (0.008 * hang + 0.0045 * side) * f + 0.003 * hang + g;
    };
    // rows: the hanging part from the hem up (heights by angle), then level rows; the slit up the tunic's sides
    const NH = tunic ? 8 : 5;
    const ys = [0.95, 0.975, 0.99, 1.005, 1.02, 1.04].concat(UP.filter((y) => y > 1.05));
    const rowY = (i, a) => (i < NH ? lerp(hemY(a), 0.95, i / NH) : ys[i - NH]);
    const slitY = tunic ? 0.86 : 0;
    const topC = (p) => {
      // sun-faded over the shoulders, darker under the arms, toward the hem and in the valleys of the folds
      const y = p[1];
      const a = Math.atan2(p[0], p[2] - tableAt(TRUNK, y, TRS)[6]);
      const da = Math.abs(Math.atan2(Math.sin(a - PI), Math.cos(a - PI)));
      const f = (Math.sin(a * 7 + 1.7) * 0.6 + Math.sin(a * 12 + y * 11) * 0.4) * smooth(0.08, 0.3, da);
      const amp = smooth(1.03, Math.min(hem0 + 0.05, 0.95), y) + 0.5 * smooth(1.2, 1.3, y) * smooth(1.42, 1.34, y);
      const k = (0.92 + 0.08 * smooth(1.3, 1.46, y)) * aoArmpit(p) * (1 - 0.1 * smooth(hem0 + 0.08, hem0, y)) * (1 - 0.22 * amp * Math.max(0, -f));
      return v.camoTop ? grey(k) : lin(v.shirt, k);
    };
    for (const [gi, g] of trunkPanels(NH + ys.length, rowY, topE, NP).entries()) {
      // below the slit the panels part at the sides: each side column pulled in a little
      if (slitY) {
        for (let i = 0; i < NH; i++) {
          for (const k of [0, g[i].length - 1]) {
            const y = g[i][k][1];
            const pull = 0.035 * smooth(slitY, slitY - 0.08, y);
            const a = (k === 0 ? -1 : 1) * PI / 2 + (gi === 0 ? 0 : PI) + (k === 0 ? pull : -pull);
            g[i][k] = tp(y, a, topE(y, a));
          }
        }
      }
      g.push(g[0].map(() => topPole));
      skin.shell(topGroup, g, 0.004, { noInner: true, edges: slitY ? 'fse' : 'f', w: wTrunk, toward: out, c: seamed(topC, g[0].length) });
    }
    // the collar, the placket and its buttons, pockets, a jacket's shoulder straps
    const shade = v.camoTop ? grey(0.9) : lin(v.shirt, 0.9);
    const btn = jacket ? '#1d1d1c' : '#3a342c';
    standCollar(topGroup, shade, baseE(1.49), (a) => lerp(tunic ? 1.53 : 1.546, tunic ? 1.512 : 1.522, Math.pow(Math.max(0, -Math.cos(a)), 2)));
    if (!tunic) turnDown(topGroup, topC, baseE(1.49), jacket ? 1.25 : 1);
    const plY = tunic ? 1.365 : hemY(PI) + 0.01;
    const pe = (y) => baseE(y) + 0.003 * smooth(1.03, Math.min(hem0 + 0.05, 0.95), y) + 0.0025;
    const pl = [];
    for (let i = 0; i <= 8; i++) {
      const y = lerp(plY, 1.492, i / 8);
      pl.push([onTrunk(-0.017, y, true, pe(y)), onTrunk(0.017, y, true, pe(y))]);
    }
    skin.shell(topGroup, pl, 0.003, { toward: [0, 0, -1], w: wTrunk, c: shade });
    if (jacket) {
      for (let i = 0; i < 8; i++) {
        const y = lerp(plY + 0.02, 1.48, i / 7);
        boxOn(KIT, 0.006, 0.012, 0.003, 0, 0, y, true, pe(y) + 0.003, wTrunk, '#1a1a1a');
      }
      for (const sx of [-1, 1]) {
        const pts = [];
        const nrm = [];
        for (let k = 0; k <= 4; k++) {
          const x = sx * lerp(0.08, 0.175, k / 4);
          pts.push(ridgeAt(x, baseE(1.48) + 0.004));
          nrm.push([sx * 0.35, 1, 0]);
        }
        ribbon(topGroup, pts, nrm, 0.019, 0.004, wTrunk, shade);
        box(KIT, 0.01, 0.005, 0.01, 0, pts[1][0], pts[1][1] + 0.006, pts[1][2], wTrunk, btn);
      }
    } else {
      for (let y = 1.47; y > plY + 0.03; y -= tunic ? 0.045 : 0.085) boxOn(KIT, 0.011, 0.011, 0.004, 0, 0, y, true, pe(y) + 0.003, wTrunk, btn);
    }
    for (const sx of jacket ? [-1, 1] : v.pockets ? [-1] : []) {
      const x0 = sx * 0.045 * bw;
      const x1 = sx * 0.13 * bw;
      skin.shell(topGroup, patch(Math.min(x0, x1), Math.max(x0, x1), 1.255, 1.35, true, (x, y) => topE(y, ta(x, y, true)) + 0.004, 4, 3), 0.003, { toward: out, w: wTrunk, c: topC });
      skin.shell(topGroup, patch(Math.min(x0, x1) - 0.004, Math.max(x0, x1) + 0.004, 1.33, 1.37, true, (x, y) => topE(y, ta(x, y, true)) + 0.008, 4, 1), 0.004, { toward: out, w: wTrunk, c: shade });
      boxOn(KIT, 0.01, 0.01, 0.004, 0, sx * 0.0875 * bw, 1.338, true, baseE(1.338) + 0.012, wTrunk, btn);
    }
    if (jacket) {
      // and two at the hips, flapped
      for (const sx of [-1, 1]) {
        const x0 = sx * 0.05 * bw;
        const x1 = sx * 0.15 * bw;
        skin.shell(topGroup, patch(Math.min(x0, x1), Math.max(x0, x1), hem0 + 0.02, hem0 + 0.12, true, (x, y) => topE(y, ta(x, y, true)) + 0.004, 4, 2), 0.003, { toward: out, w: wTrunk, c: topC });
        skin.shell(topGroup, patch(Math.min(x0, x1) - 0.004, Math.max(x0, x1) + 0.004, hem0 + 0.1, hem0 + 0.135, true, (x, y) => topE(y, ta(x, y, true)) + 0.008, 4, 1), 0.004, { toward: out, w: wTrunk, c: shade });
      }
    }
    if (v.vest) {
      // a waistcoat over it: open at the front in a V, two front panels and a back joined at the side seams below the
      // armholes and over the shoulders, each edge with its thickness; two pockets low on the front
      const vt = 0.012;
      const outerShirt = baseE;
      const vE = (y, a) => outerShirt(y) + vt + 0.0015 * Math.sin(a * 6 + y * 20);
      const halfW = (y) => tableAt(TRUNK, y, TRS)[1] * bwAt(y);
      // x of the front edges; x where a panel stops at the armhole (the side seam below it)
      const xe = (y) => 0.014 + 0.07 * smooth(1.1, 1.49, y);
      const xa = (y) => Math.min(halfW(y), lerp(halfW(y), 0.136, smooth(1.235, 1.33, y)));
      const side = (x, y, front) => (x >= halfW(y) * 0.995 ? PI / 2 : ta(x, y, front));
      const VY = [0.915, 0.95, 1.0, 1.05, 1.1, 1.15, 1.2, 1.235, 1.27, 1.31, 1.35, 1.39, 1.425, 1.452, 1.474, 1.497];
      const panel = (fn, n) => VY.map((y) => {
        const row = [];
        for (let k = 0; k <= n; k++) {
          const a = fn(y, k / n);
          row.push(tp(y, a, vE(y, a)));
        }
        return row;
      });
      const back = panel((y, t) => lerp(-1, 1, t) * side(xa(y), y, false), 10);
      const right = panel((y, t) => lerp(ta(xe(y), y, true), PI - side(xa(y), y, true), t), 6);
      const left = panel((y, t) => lerp(2 * PI - ta(xe(y), y, true), PI + side(xa(y), y, true), t), 6);
      const vc = (p) => lin(v.vest, (0.9 + 0.1 * smooth(1.2, 1.45, p[1])) * aoArmpit(p));
      for (const g of [back, right, left]) skin.shell(KIT, g, 0.004, { toward: out, w: wTrunk, c: vc, noInner: true });
      for (let y = 1.16; y > 0.95; y -= 0.065) boxOn(KIT, 0.011, 0.011, 0.004, 0, -0.022, y, true, outerShirt(y) + vt + 0.004, wTrunk, '#2a2520');
      for (const sx of [-1, 1]) {
        skin.shell(KIT, patch(sx * 0.05 * bw, sx * 0.13 * bw, 0.96, 1.06, true, (x, y) => vE(y, PI) + 0.004, 3, 2), 0.003, { toward: out, w: wTrunk, c: vc });
      }
      baseE = (y) => outerShirt(y) + vt + 0.004;
    }
  }

  // ---- neck, head and face (head.js); then the helmet
  buildHead((group, geo, w) => skin.rigid(group, geo, w, null, null), G, hv, {
    groups: { CAMO, KIT, SKIN }, T, team, weights: { head: [HEAD, 1], neck: wNeck, chest: wChest }, skin, ears: !v.headset,
  });
  const hy = 1.706;
  const brim = (a) => -0.05 * Math.pow(Math.max(0, Math.cos(a)), 1.5) + 0.016 * Math.max(0, -Math.cos(a)) + 0.012 * Math.pow(Math.abs(Math.sin(a)), 3);
  if (hv.gear === 'helmet') {
    // a high-cut shell under a cloth cover: squared sides and a flatter crown, its lip turned in, cut high over the
    // ears, low at the nape; rails on the sides, the mount and its arm in front, a counterweight, patches and a bungee
    const rows = [];
    const ring = (y, rx, rz, f) => ringOf((a) => [spow(Math.sin(a), 2.6) * rx, y + brim(a) * f, 0.004 + spow(Math.cos(a), 2.4) * rz], 18);
    rows.push(ring(hy - 0.004, 0.09, 0.112, 1));
    for (const lat of [0, 16, 34, 52, 68, 82]) {
      const a = lat * PI / 180;
      const fade = 1 - lat / 82;
      rows.push(ring(hy + Math.pow(Math.sin(a), 0.85) * 0.142, 0.104 * Math.pow(Math.cos(a), 0.8), 0.127 * Math.pow(Math.cos(a), 0.8), fade * fade));
    }
    rows.push(pole(rows[rows.length - 1], hy + 0.146));
    skin.surface(CAMO, rows, { cw: true, w: [HEAD, 1], toward: (i, j, p) => [p[0], p[1] - hy + 0.05, p[2]], c: grey(0.97) });
    box(KIT, 0.054, 0.042, 0.016, 0.003, 0, 1.771, -0.122, [HEAD, 1], T.dark, -0.38);        // the mount's shroud
    box(KIT, 0.03, 0.03, 0.03, 0, 0, 1.752, -0.138, [HEAD, 1], '#2a2b2c', -0.2);           // and its arm
    box(KIT, 0.072, 0.052, 0.024, 0.005, 0, 1.76, 0.13, [HEAD, 1], T.pouch, 0.5);           // counterweight pouch
    box(KIT, 0.034, 0.016, 0.03, 0, 0.02, 1.849, 0.02, [HEAD, 1], '#141516', 0.1);          // a strobe on the crown
    box(KIT, 0.07, 0.006, 0.09, 0, -0.012, 1.853, -0.005, [HEAD, 1], T.pouch, 0.06);    // the loop patch on top
    box(KIT, 0.05, 0.034, 0.006, 0, 0, 1.79, 0.119, [HEAD, 1], T.pouch, 0.7);           // and at the back
    box(KIT, 0.05, 0.02, 0.032, 0.005, 0, 1.566, -0.082, [HEAD, 1], T.strap, 0.2);          // chin cup
    const bungee = [];
    for (let i = 0; i <= 6; i++) {
      const a = lerp(-1.25, 1.25, i / 6);
      bungee.push([spow(Math.sin(a), 2.6) * 0.098, 1.775 + 0.02 * Math.cos(a), 0.004 + spow(Math.cos(a), 2.4) * 0.119]);
    }
    skin.rigid(KIT, G.tubeGeo(bungee, 0.0028, { radial: 4 }), [HEAD, 1], '#111213');
  }
  for (const s of [-1, 1]) {
    if (hv.gear === 'helmet') {
      box(KIT, 0.014, 0.026, 0.14, 0.003, s * 0.106, 1.727, 0.004, [HEAD, 1], T.dark, 0, s * -0.08, 0);
      box(KIT, 0.004, 0.006, 0.13, 0, s * 0.114, 1.727, 0.004, [HEAD, 1], '#2c2d2e', 0, s * -0.08, 0);
      skin.rigid(KIT, G.tubeGeo([[s * 0.092, 1.7, 0.05], [s * 0.079, 1.62, -0.012], [s * 0.034, 1.574, -0.074]], 0.0048, { radial: 4 }), [HEAD, 1], T.strap);
      skin.rigid(KIT, G.tubeGeo([[s * 0.096, 1.712, -0.05], [s * 0.079, 1.62, -0.012]], 0.0048, { radial: 4 }), [HEAD, 1], T.strap);
      box(KIT, 0.006, 0.016, 0.012, 0, s * 0.081, 1.626, -0.014, [HEAD, 1], '#1a1a1a');
    }
    if (v.headset) {
      // an ear cup: a rounded square, flat on the outside, its band and the mic
      const cup = G.boxGeo(0.032, 0.07, 0.062, { bevel: 0.012 });
      skin.rigid(KIT, cup, [HEAD, 1], T.pouch, M(s * 0.094, 1.68, 0.012, 0, 0, 0));
      box(KIT, 0.006, 0.05, 0.044, 0.002, s * 0.111, 1.68, 0.012, [HEAD, 1], T.dark);
    }
  }
  if (v.headset) {
    skin.rigid(KIT, G.tubeGeo([[-0.104, 1.672, -0.012], [-0.088, 1.628, -0.07], [-0.03, 1.618, -0.112]], 0.004, { radial: 4 }), [HEAD, 1], T.dark);
    // without a helmet the headband goes over the top
    if (hv.gear !== 'helmet') {
      const hb = [];
      const tall = hv.gear === 'none' ? 0.106 : hv.gear === 'cap' ? 0.13 : 0.138;
      for (let i = 0; i <= 8; i++) {
        const a = -PI / 2 + i / 8 * PI;
        const r = hv.gear === 'none' ? 0.096 : 0.112;
        hb.push([Math.sin(a) * r, 1.705 + Math.cos(a) * tall, 0.014]);
      }
      skin.rigid(KIT, G.tubeGeo(hb, 0.0065, { radial: 5 }), [HEAD, 1], T.dark);
    }
  }
  if (v.glasses) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const a = (112 + i * 17) * PI / 180;
      pts.push([Math.sin(a) * 0.087, 1.704, -0.012 + Math.cos(a) * 0.106]);
    }
    skin.rigid(KIT, G.tubeGeo(pts, 0.0155, { radial: 5 }), [HEAD, 1], '#0b0c0e');
  }

  // ---- arms: sleeves sewn along the inside, creased at the elbow and bunched at the cuff; rolls, pockets, pads with
  // their straps, patches, the arm band, hands
  const SD = [-0.026, -0.021, -0.012, 0.002, 0.02, 0.04, 0.065, 0.09, 0.115, 0.14, 0.165, 0.19, 0.212, 0.232, 0.248, 0.264, 0.28, 0.296,
    0.312, 0.33, 0.355, 0.385, 0.415, 0.445, 0.47, 0.495, 0.53];
  for (const s of [-1, 1]) {
    const j = [s * SHOULDER_X, 1.445, 0.012];
    const wa = wArm(s);
    const tow = (i, k, p) => [p[0] - j[0], 0, p[2] - j[2]];
    const ST = ops ? 0.25 : 0.2;
    const ring = (d, e, n) => {
      const r = [];
      for (let k = 0; k < n; k++) {
        const a = k / n * PI * 2;
        r.push(limbPt(ARM, d, a, typeof e === 'function' ? e(d, a) : e, s, j, [0, 0, 0], ST));
      }
      return r;
    };
    const front = (a) => smooth(-0.1, -0.7, Math.cos(a));
    const sleeveGroup = ops || v.camoTop ? CAMO : KIT;
    const end = ops ? 0.505 : v.rolled ? 0.3 : 0.515;
    // the folds of the sleeve, [amplitude(d, a), wave(d, a), ridged]: the crook of the elbow folds in ridges, the upper
    // arm creases toward the armpit, the sleeve drapes round the arm, the cuff bunches; the valleys are shaded
    const FOLDS = [
      [(d, a) => 0.0045 * smooth(0.225, 0.24, d) * smooth(0.34, 0.32, d) * front(a), (d) => Math.sin((d - 0.232) / 0.032 * PI * 2), true],
      [(d) => 0.0028 * smooth(0.06, 0.12, d) * smooth(0.21, 0.16, d), (d, a) => Math.sin(d * 55 + a * 2), false],
      [(d) => (ops ? 0.0016 : 0.0048) * smooth(0.05, 0.2, d), (d, a) => Math.sin(a * 5 + d * 30), false],
      [(d) => 0.0032 * smooth(0.41, 0.44, d) * smooth(end + 0.01, end - 0.02, d), (d) => Math.sin((d - 0.415) / 0.03 * PI * 2), true],
    ];
    const folds = (d, a) => {
      let e = 0;
      for (const [A, W, r] of FOLDS) {
        const w = W(d, a);
        e += A(d, a) * (r ? Math.max(0, w) : w);
      }
      return e;
    };
    const shadeF = (d, a) => {
      let k = 0;
      for (const [A, W] of FOLDS) k += A(d, a) * Math.max(0, -W(d, a));
      return 1 - Math.min(0.3, k * 60);
    };
    const sE = ops
      ? (d, a) => 0.006 + 0.004 * smooth(0.25, 0.35, d) + 0.003 * smooth(0.44, 0.5, d) + folds(d, a)
      : (d, a) => (v.top === 'shirt' ? 0.01 : 0.014) + 0.004 * smooth(0.25, 0.4, d) + folds(d, a);
    const angOf = (p) => Math.atan2((p[0] - j[0]) * s, p[2] - j[2]);
    const sC = (p) => {
      const d = 1.445 - p[1];
      const a = angOf(p);
      const k = (1 - 0.12 * gauss((d - 0.28) / 0.045) * front(a)) * shadeF(d, a);
      return ops || v.camoTop ? grey(k) : lin(v.shirt, k * (0.93 + 0.07 * smooth(0.1, -0.02, d)));
    };
    // (the operator's sleeve, under its pocket, needs fewer rows)
    const ds = SD.filter((d) => d < end - 0.012 && !(ops && (d === 0.115 || d === 0.165))).concat([end]);
    const cols = seamCols(-PI / 2, 3 * PI / 2, 16, 0.045);
    const rows = ds.map((d) => cols.map((a) => limbPt(ARM, d, a, sE(d, a), s, j, [0, 0, 0], ST)));
    rows[0] = rows[0].map(() => [j[0] - s * 0.03, 1.445 + 0.026 + 0.004, j[2] + 0.006]);
    skin.surface(sleeveGroup, rows, { w: wa, toward: tow, c: seamed(sC, cols.length) });
    skin.shell(sleeveGroup, [rows[rows.length - 1], rows[rows.length - 2]], 0.004, { noOuter: true, edges: 'f', w: wa, toward: tow, c: sC });
    // two creases in the crook of the elbow
    for (const [d0, k0] of [[0.262, 0.85], [0.292, 0.75]]) {
      const pts = [];
      const nrm = [];
      for (let i = 0; i <= 5; i++) {
        const a = PI + lerp(-k0, k0, i / 5);
        const d = d0 + 0.012 * Math.cos((a - PI) * 1.8);
        const p = limbPt(ARM, d, a, sE(d, a) + 0.001, s, j, [0, 0, 0], ST);
        pts.push(p);
        const nl = Math.hypot(p[0] - j[0], p[2] - j[2]) || 1;
        nrm.push([(p[0] - j[0]) / nl, 0, (p[2] - j[2]) / nl]);
      }
      crease(sleeveGroup, pts, nrm, 0.006, 0.003, wa, sC(pts[2]));
    }
    const grid = (d0, d1, a0, a1, e, nd, na) => {
      const g = [];
      for (let i = 0; i <= nd; i++) {
        const d = lerp(d0, d1, i / nd);
        const row = [];
        for (let k = 0; k <= na; k++) {
          const a = lerp(a0, a1, k / na);
          row.push(limbPt(ARM, d, a, e(d, a, i / nd, k / na), s, j, [0, 0, 0], ST));
        }
        g.push(row);
      }
      return g;
    };
    if (ops) {
      // the cuff's band and its tab; the pocket on the upper arm, its flap and the flag on it; the elbow pad and its
      // two straps
      skin.shell(sleeveGroup, [ring(0.468, (d, a) => sE(d, a) + 0.003, 16), ring(0.5, (d, a) => sE(d, a) + 0.003, 16)], 0.003, { cw: true, noInner: true, w: wa, toward: tow, c: grey(0.9) });
      skin.shell(sleeveGroup, grid(0.46, 0.505, PI / 2 - 0.25, PI / 2 + 0.25, (d, a) => sE(d, a) + 0.007, 1, 2), 0.003, { toward: tow, w: wa, c: grey(0.8) });
      skin.shell(CAMO, grid(0.135, 0.052, PI / 2 - 0.6, PI / 2 + 0.6, (d, a, u, w) => sE(d, a) + 0.003 + 0.004 * Math.sin(u * PI) * Math.sin(w * PI), 3, 4), 0.004, { toward: tow, w: wa, c: grey(0.96) });
      skin.shell(CAMO, grid(0.062, 0.03, PI / 2 - 0.66, PI / 2 + 0.66, (d, a) => sE(d, a) + 0.009, 1, 4), 0.004, { toward: tow, w: wa, c: grey(0.82) });
      skin.shell(KIT, grid(0.12, 0.075, PI / 2 - 0.38, PI / 2 + 0.38, (d, a) => sE(d, a) + 0.0085, 1, 3), 0.002, { toward: tow, w: wa, c: '#3b3f33' });
      skin.shell(KIT, grid(0.235, 0.335, -1.25, 1.25, (d, a, u, w) => sE(d, a) + 0.004 + 0.007 * Math.sin(u * PI) * Math.sin(w * PI), 4, 6), 0.009, { toward: tow, w: wa, c: T.pad });
      for (const d of [0.224, 0.345]) {
        skin.shell(KIT, grid(d, d + 0.014, -2.6, 2.6, (dd, a) => sE(dd, a) + 0.004, 1, 10), 0.003, { toward: tow, w: wa, c: T.dark });
      }
    } else if (v.rolled) {
      // rolled up below the elbow: two turns of cloth over a bare forearm
      for (const [d, e, h] of [[0.289, 0.0175, 0.0125], [0.31, 0.019, 0.0115]]) {
        const path = [];
        for (let k = 0; k < 12; k++) path.push(limbPt(ARM, d, k / 12 * PI * 2, e, s, j, [0, 0, 0], ST));
        skin.sweep(KIT, path, [0.0078, h], [0, 1, 0], { loop: true, n: 6, p: 2.6, w: wa, c: lin(v.shirt, d < 0.3 ? 0.86 : 0.8) });
      }
      const fr = [0.28, 0.32, 0.36, 0.4, 0.44, 0.48, 0.52, 0.56].map((d) => {
        const r = [];
        for (let k = 0; k < 12; k++) r.push(limbPt(ARM, d, k / 12 * PI * 2, 0, s, j, [0, 0, 0]));
        return r;
      });
      skin.surface(SKIN, fr, { cw: true, w: wa, toward: tow, c: (p) => lin(hv.skin, 0.9 + 0.08 * Math.max(0, Math.cos(angOf(p)))) });
    } else {
      skin.shell(KIT, [ring(0.475, (d, a) => sE(d, a) + 0.002, 16), ring(0.515, (d, a) => sE(d, a) + 0.002, 16)], 0.003, { cw: true, noInner: true, w: wa, toward: tow, c: lin(v.shirt, 0.88) });
      skin.rigid(KIT, G.boxGeo(0.006, 0.01, 0.01), wa, '#2a2622', new THREE.Matrix4().makeTranslation(...limbPt(ARM, 0.495, PI / 2 + 0.35, sE(0.495, 2) + 0.005, s, j, [0, 0, 0], ST)));
      if (v.patch && v.top === 'jacket' && s < 0) {
        // a patch sewn over a worn elbow
        skin.shell(KIT, grid(0.24, 0.33, -0.7, 0.6, (d, a) => sE(d, a) + 0.0025, 2, 3), 0.002, { toward: tow, w: wa, c: lin(v.patch, 0.9) });
      }
    }
    // the arm band of the team
    skin.shell(KIT, [ring(0.152, (d, a) => sE(d, a) + 0.0035, 16), ring(0.2, (d, a) => sE(d, a) + 0.0035, 16)], 0.0035, { cw: true, noInner: true, w: wa, toward: tow, c: T.band });
    const bare = !ops && !v.gloves;
    buildHand(skin, G, s, s < 0 ? HAND_L : HAND_R, REST[s < 0 ? HAND_L : HAND_R], {
      group: bare ? SKIN : KIT, hex: bare ? hv.skin : T.glove, bare, cuff: !bare, cuffHex: ops ? T.dark : shadeHex(T.glove, 0.8), knuckle: ops ? T.dark : null,
    });
  }

  // ---- legs: trousers in a front and a back panel, sewn at the sides; folds behind and above the knee, the hem
  // breaking over the boot; pockets, knee pads with their straps, patches; boots or sandals
  const legT = ops ? LEG_FIT : baggy ? LEG_BAGGY : LEG_REG;
  const legEnd = legT[legT.length - 1][0];
  for (const s of [-1, 1]) {
    const j = [s * HIP_X, 0.935, 0];
    const wl = wLeg(s);
    const tow = (i, k, p) => [p[0] - j[0], 0, p[2] - j[2]];
    const LS = 0.25;
    const back = (a) => smooth(0.1, 0.7, Math.cos(a));
    // the folds of the leg, as the sleeve's: ridges behind the knee and above it in front, the cloth draping below it
    const LFOLDS = [
      [(d, a) => 0.0042 * smooth(0.4, 0.415, d) * smooth(0.5, 0.48, d) * back(a), (d) => Math.sin((d - 0.405) / 0.03 * PI * 2), true],
      [(d, a) => 0.0025 * smooth(0.32, 0.34, d) * smooth(0.41, 0.39, d) * smooth(-0.2, -0.7, Math.cos(a)), (d) => Math.sin((d - 0.33) / 0.04 * PI * 2), true],
      [(d) => (ops ? 0.0015 : baggy ? 0 : 0.003) * smooth(0.5, 0.58, d), (d, a) => Math.sin(a * 4 + d * 7 + s), false],
    ];
    const fold = (d, a) => {
      let e = 0;
      for (const [A, W, r] of LFOLDS) {
        const w = W(d, a);
        e += A(d, a) * (r ? Math.max(0, w) : w);
      }
      return e;
    };
    const shadeL = (d, a) => {
      let k = 0;
      for (const [A, W] of LFOLDS) k += A(d, a) * Math.max(0, -W(d, a));
      if (baggy) k += 0.009 * Math.max(0, -(0.6 * Math.sin(a * 6 + d * 9 + 1) + 0.4 * Math.sin(a * 11 - d * 13))) * smooth(0.0, 0.15, d) * smooth(0.79, 0.7, d);
      return 1 - Math.min(0.3, k * 60);
    };
    const lE = ops
      ? (d, a) => 0.002 + 0.002 * Math.sin(a * 4 + d * 20) + fold(d, a) + 0.0045 * (0.5 + 0.5 * Math.sin(a * 6 + d * 80)) * gauss((d - 0.72) / 0.025)
      : baggy
        ? (d, a) => 0.009 * (0.6 * Math.sin(a * 6 + d * 9 + 1) + 0.4 * Math.sin(a * 11 - d * 13)) * smooth(0.0, 0.15, d) * smooth(0.79, 0.7, d)
          + 0.0045 * Math.sin(a * 14) * smooth(0.72, 0.76, d) + 0.009 + fold(d, a) * 0.6
        : (d, a) => 0.003 + 0.002 * Math.sin(a * 5 + d * 14) + fold(d, a) + 0.0035 * Math.max(0, Math.sin(d * 150)) * smooth(0.7, 0.8, d)
          + 0.006 * smooth(0.76, 0.81, d) * smooth(-0.2, -0.8, Math.cos(a));
    const angOf = (p) => Math.atan2((p[0] - j[0]) * s, p[2] - j[2]);
    // worn darker at the knees, dusty toward the hem
    const lC = (p) => {
      const d = 0.935 - p[1];
      const a = angOf(p);
      const k = (1 - (ops ? 0.05 : 0.12) * gauss((d - 0.46) / 0.05) * smooth(0.2, -0.5, Math.cos(a))) * shadeL(d, a);
      const c = lin(legHex, k);
      const dust = (ops ? 0.12 : 0.3) * smooth(0.6, legEnd, d);
      const dc = skin.rgbOf('#9b8b70');
      return [lerp(c[0], dc[0], dust), lerp(c[1], dc[1], dust), lerp(c[2], dc[2], dust)];
    };
    const LD = [-0.07, -0.045, -0.005, 0.06, 0.12, 0.18, 0.24, 0.3, 0.34, 0.37, 0.4, 0.415, 0.43, 0.445, 0.46, 0.475, 0.5, 0.54, 0.59, 0.64, 0.685, 0.715, 0.745, 0.775, 0.81]
      .filter((d) => d < legEnd - 0.012 && !(ops && (d === 0.43 || d === 0.475))).concat([legEnd]);
    // the hem breaks over the boot: lower in front
    const hemDrop = ops || baggy ? 0 : 0.016;
    const dAt = (d, a) => (d >= legEnd - 1e-6 ? d + hemDrop * Math.max(0, -Math.cos(a)) : d);
    for (const [a0, a1] of [[-PI / 2, PI / 2], [PI / 2, 3 * PI / 2]]) {
      const cols = seamCols(a0, a1, 8, 0.05);
      const g = LD.map((d) => cols.map((a, k) => limbPt(legT, dAt(d, a), a, lE(dAt(d, a), a) + (k === 0 || k === cols.length - 1 ? 0.0016 : 0), s, j, [0, 0, 0], LS)));
      g[0] = g[0].map(() => [j[0] - s * 0.012, 0.935 + 0.075, j[2] + 0.004]);
      if (ops) skin.surface(legGroup, g, { w: wl, toward: tow, c: seamed(lC, cols.length) });
      else skin.shell(legGroup, g, 0.004, { noInner: true, edges: 'l', w: wl, toward: tow, c: seamed(lC, cols.length) });
    }
    // creases behind the knee
    for (const d0 of [0.425, 0.452]) {
      const pts = [];
      const nrm = [];
      for (let i = 0; i <= 5; i++) {
        const a = lerp(-0.9, 0.9, i / 5);
        const d = d0 - 0.01 * Math.cos(a * 1.7);
        const p = limbPt(legT, d, a, lE(d, a) + 0.001, s, j, [0, 0, 0], LS);
        pts.push(p);
        const nl = Math.hypot(p[0] - j[0], p[2] - j[2]) || 1;
        nrm.push([(p[0] - j[0]) / nl, 0, (p[2] - j[2]) / nl]);
      }
      crease(legGroup, pts, nrm, 0.007, 0.0035, wl, lC(pts[2]));
    }
    const grid = (d0, d1, a0, a1, e, nd, na) => {
      const g = [];
      for (let i = 0; i <= nd; i++) {
        const d = lerp(d0, d1, i / nd);
        const row = [];
        for (let k = 0; k <= na; k++) {
          const a = lerp(a0, a1, k / na);
          row.push(limbPt(legT, d, a, e(d, a, i / nd, k / na), s, j, [0, 0, 0], LS));
        }
        g.push(row);
      }
      return g;
    };
    if (ops || (!baggy && v.pockets)) {
      // a cargo pocket on the outside of the thigh, bellied, under its flap, the flap's two tabs
      skin.shell(legGroup, grid(0.33, 0.2, PI / 2 - 0.42, PI / 2 + 0.42, (d, a, u, w) => lE(d, a) + 0.004 + 0.009 * Math.sin(u * PI) * Math.sin(w * PI), 3, 4), 0.004, { toward: tow, w: wl, c: lC });
      skin.shell(legGroup, grid(0.215, 0.19, PI / 2 - 0.46, PI / 2 + 0.46, (d, a) => lE(d, a) + 0.012, 1, 4), 0.004, { toward: tow, w: wl, c: (p) => lC(p).map((q) => q * 0.85) });
      for (const da of [-0.25, 0.25]) {
        skin.shell(KIT, grid(0.222, 0.206, PI / 2 + da - 0.07, PI / 2 + da + 0.07, (d, a) => lE(d, a) + 0.017, 1, 1), 0.002, { toward: tow, w: wl, c: ops ? T.dark : '#2a2622' });
      }
    }
    if (ops) {
      // a hard knee pad over the front of the knee, its two straps round the back
      skin.shell(KIT, grid(0.385, 0.515, PI - 1.1, PI + 1.1, (d, a, u, w) => lE(d, a) + 0.004 + 0.007 * Math.sin(u * PI) * Math.pow(Math.sin(w * PI), 0.7), 3, 5), 0.01, { toward: tow, w: wl, c: T.pad });
      skin.shell(KIT, grid(0.405, 0.418, PI - 0.6, PI + 0.6, (d, a) => lE(d, a) + 0.0155, 1, 3), 0.002, { toward: tow, w: wl, c: '#2e2f2d' });
      for (const d of [0.4, 0.488]) skin.shell(KIT, grid(d, d + 0.018, -1.75, 1.75, (dd, a) => lE(dd, a) + 0.003, 1, 8), 0.003, { toward: tow, w: wl, c: T.dark });
    } else if (v.patch && s > 0 && !baggy) {
      // a patch sewn over a worn knee
      skin.shell(legGroup, grid(0.39, 0.5, PI - 0.55, PI + 0.35, (d, a) => lE(d, a) + 0.0025, 2, 3), 0.002, { toward: tow, w: wl, c: lin(v.patch, 0.92) });
    }
    buildFoot(skin, G, s, ops ? { hex: T.boot, soleHex: '#161616', h: 0.205 }
      : v.sandals ? { sandal: true, skinHex: hv.skin, strapHex: '#4a3626', soleHex: '#3a2a1e' } : { hex: v.boot, soleHex: '#1d1a17', h: 0.17 });
  }

  // ---- gear
  const molle = (n, x0, x1, y0, dy, place) => {
    // rows of webbing: flat straps across, tacked down at intervals
    for (let i = 0; i < n; i++) place(x0, x1, y0 + i * dy);
  };
  if (ops) {
    // ---- the plate carrier: flat plates leaning with the chest and the back, rows of webbing on them, the cummerbund
    // round the sides, padded straps over the shoulders; magazine, admin and side pouches; radio, aerial and cable;
    // hydration pack; body camera; a sling over the left shoulder
    const e0 = 0.007;
    const yc = 1.27;
    const fit = (zAt, front) => {
      const pts = [1.13, 1.17, 1.21, 1.25, 1.29, 1.33, 1.37, 1.41].map((y) => [y, zAt(y)]);
      let best = null;
      for (let k = -0.3; k <= 0.301; k += 0.02) {
        let z0 = front ? Infinity : -Infinity;
        for (const [y, z] of pts) z0 = front ? Math.min(z0, z - k * (y - yc)) : Math.max(z0, z - k * (y - yc));
        let gap = 0;
        for (const [y, z] of pts) gap += Math.abs(z - (z0 + k * (y - yc)));
        if (!best || gap < best.gap) best = { k, z0, gap };
      }
      return best;
    };
    const span = (y, front) => {
      let z = front ? 1 : -1;
      for (let x = -0.12; x <= 0.1201; x += 0.02) {
        const q = onTrunk(x * bw, y, front, e0)[2];
        z = front ? Math.min(z, q) : Math.max(z, q);
      }
      return z;
    };
    const ff = fit((y) => span(y, true), true);
    const fb = fit((y) => span(y, false), false);
    const outline = [[-0.13, -0.155], [0.13, -0.155], [0.13, 0.085], [0.088, 0.155], [-0.088, 0.155], [-0.13, 0.085]].map((p) => [p[0] * bw, p[1]]);
    const DEP = 0.034;
    const plateM = (front, b, extra) => new THREE.Matrix4().makeTranslation(0, yc, b.z0 + (front ? -0.002 : 0.002) + (extra || 0))
      .multiply(new THREE.Matrix4().makeRotationX(Math.atan(b.k))).multiply(new THREE.Matrix4().makeRotationY(front ? PI : 0));
    skin.rigid(KIT, G.extrudeGeo(outline, DEP, { bevel: 0.005 }), wChest, T.kit, plateM(true, ff));
    skin.rigid(KIT, G.extrudeGeo(outline, DEP - 0.004, { bevel: 0.005 }), wChest, T.kit, plateM(false, fb));
    // a point on a plate's face (x, y), lifted off it by off, and the plate's turn
    const onPlate = (x, y, off, b, front) => plateM(front, b, 0).multiply(new THREE.Matrix4().makeTranslation(front ? -x : x, y - yc, (front ? DEP : DEP - 0.004) + off));
    const boxP = (sx, sy, sz, bevel, x, y, c, front, lift) => skin.rigid(KIT, G.boxGeo(sx, sy, sz, { bevel }), wChest, c, onPlate(x, y, sz / 2 + (lift || 0), front ? ff : fb, front));
    const web = shadeHex(T.kit, 0.82);
    // webbing on both plates: rows of strap, and the tacks that part them into loops
    const rowsOn = (front, n, y0, wdt) => molle(n, -wdt / 2, wdt / 2, y0, 0.034, (x0, x1, y) => {
      boxP(x1 - x0, 0.024, 0.003, 0, 0, y, web, front);
      if (front) for (let k = 1; k < 6; k++) boxP(0.004, 0.026, 0.0045, 0, lerp(x0, x1, k / 6), y, shadeHex(T.kit, 0.7), front);
    });
    rowsOn(true, 2, 1.372, 0.21 * bw);
    rowsOn(false, 6, 1.135, 0.24 * bw);
    const np = v.pouches;
    for (let i = 0; i < np; i++) {
      const x = (i - (np - 1) / 2) * 0.08 * bw;
      // an open magazine pouch: the magazine standing out of it, a bungee over its base plate and a pull tab
      boxP(0.074, 0.112, 0.036, 0.003, x, 1.205, T.pouch, true);
      boxP(0.074, 0.016, 0.0385, 0, x, 1.168, shadeHex(T.pouch, 0.8), true);
      boxP(0.064, 0.05, 0.026, 0.002, x, 1.27, '#202124', true);
      boxP(0.066, 0.008, 0.028, 0, x, 1.297, '#111112', true);
      boxP(0.068, 0.006, 0.03, 0, x, 1.258, T.dark, true);
      boxP(0.016, 0.03, 0.004, 0, x, 1.29, T.dark, true, 0.026);
    }
    boxP(0.17 * bw, 0.07, 0.024, 0.003, 0, 1.33, T.pouch, true);                         // admin pouch
    boxP(0.06 * bw, 0.024, 0.003, 0, 0, 1.345, shadeHex(T.pouch, 0.8), true, 0.024);        // its name tape
    boxP(0.056, 0.078, 0.026, 0, 0.062 * bw, 1.4, '#0e0f11', true);                       // body camera
    skin.rigid(KIT, G.cylGeo(0.0115, 0.008, { seg: 8 }), wChest, '#030305', onPlate(0.062 * bw, 1.41, 0.026, ff, true).multiply(new THREE.Matrix4().makeRotationX(PI / 2)));
    skin.rigid(KIT, G.cylGeo(0.012, 0.09, { seg: 6 }), wChest, '#101011', onPlate(-0.1 * bw, 1.3, 0.012, ff, true).multiply(new THREE.Matrix4().makeRotationZ(0.3).multiply(new THREE.Matrix4().makeTranslation(0, -0.045, 0))));
    boxP(0.026, 0.016, 0.026, 0, -0.105 * bw, 1.235, '#7a1e18', true);                     // the tourniquet's red tab
    boxP(0.03, 0.04, 0.02, 0, -0.06 * bw, 1.4, T.dark, true);                              // push-to-talk
    // the cummerbund round the sides, stiff, with webbing; a pouch on each side
    const cb = [1.1, 1.17, 1.245].map((y) => ringAt(y, () => e0 + 0.016, N_T, 2.5));
    skin.shell(KIT, cb, 0.016, { cw: true, noInner: true, w: wTrunk, toward: out, c: T.kit });
    for (const sx of [-1, 1]) {
      for (const y of [1.135, 1.175, 1.215]) {
        const g = [];
        for (const yy of [y - 0.011, y + 0.011]) {
          const row = [];
          for (let k = 0; k <= 4; k++) row.push(tp(yy, PI / 2 * sx + lerp(-0.45, 0.45, k / 4) * sx, e0 + 0.0185, 2.5));
          g.push(row);
        }
        skin.shell(KIT, g, 0.002, { noInner: true, w: wTrunk, toward: out, c: web });
      }
      boxOn(KIT, 0.05, 0.1, 0.085, 0.004, sx * 0.165 * bw, 1.17, true, e0 + 0.016, wTrunk, T.pouch, 0, 0, 2.5);
      boxOn(KIT, 0.054, 0.03, 0.09, 0, sx * 0.165 * bw, 1.215, true, e0 + 0.016, wTrunk, shadeHex(T.pouch, 0.85), 0, 0, 2.5);
    }
    // the straps over the shoulders, padded
    const phis = [0.12, 0.42, 0.72, 1.0, 1.25, 1.48, 1.7, 1.95, 2.2, 2.5, 2.8, 3.02];
    for (const sx of [-1, 1]) {
      const sh = overShoulder(sx * 0.088 * bw, phis, e0 + 0.003);
      ribbon(KIT, sh.pts, sh.nrm, 0.027, 0.009, wChest, T.kit);
    }
    // the radio on the back, its aerial over the shoulder, its cable over the shoulder to the push-to-talk and on to
    // the headset; the hydration pack (or the bare back plate) and its drinking tube
    const bz = fb.z0 + 0.002 + DEP - 0.004;
    box(KIT, 0.066, 0.14, 0.044, 0.004, -0.13 * bw, 1.33, bz + 0.022, wChest, T.dark, -0.03);
    box(KIT, 0.05, 0.03, 0.03, 0, -0.13 * bw, 1.41, bz + 0.022, wChest, '#131314', -0.03);
    skin.rigid(KIT, G.tubeGeo([[-0.145 * bw, 1.41, bz + 0.026], [-0.149 * bw, 1.52, bz + 0.03], [-0.157 * bw, 1.68, bz + 0.054]], [0.006, 0.0045, 0.003], { radial: 4 }), wChest, '#0c0c0d');
    const sh = overShoulder(-0.06 * bw, [0.4, 0.8, 1.2, 1.6, 2.0, 2.4], e0 + 0.011);
    const cable = [[-0.115 * bw, 1.4, bz + 0.03]].concat(sh.pts.slice().reverse(), [[-0.06 * bw, 1.4, ff.z0 - DEP - 0.012]]);
    skin.rigid(KIT, G.tubeGeo(cable, 0.0035, { radial: 4 }), wChest, '#121212');
    if (v.headset) skin.rigid(KIT, G.tubeGeo([[-0.06 * bw, 1.41, ff.z0 - DEP - 0.012], [-0.075, 1.5, -0.085], [-0.09, 1.6, -0.03], [-0.1, 1.645, 0.0]], 0.003, { radial: 4 }), wNeck, '#121212');
    if (v.pack) {
      box(KIT, 0.19, 0.34, 0.06, 0.01, 0.03 * bw, 1.28, bz + 0.03, wChest, T.pack, -0.03);
      box(KIT, 0.19, 0.03, 0.064, 0, 0.03 * bw, 1.4, bz + 0.03, wChest, shadeHex(T.pack, 0.8), -0.03);
      box(KIT, 0.15, 0.045, 0.026, 0, 0.03 * bw, 1.13, bz + 0.016, wChest, T.strap, -0.03);
    }
    skin.rigid(KIT, G.tubeGeo([[0.1 * bw, 1.44, bz + 0.03], [0.128 * bw, 1.51, 0.03], [0.13 * bw, 1.47, -0.09 * bd], [0.11 * bw, 1.4, ff.z0 - DEP - 0.01]], 0.0075, { radial: 5 }), wChest, '#1b1c1a');
    // the sling: over the left shoulder, down to its buckle on the front of the carrier and down the back
    {
      const s2 = overShoulder(-0.122 * bw, [0.25, 0.55, 0.85, 1.15, 1.45, 1.75, 2.05, 2.35, 2.65], e0 + 0.006);
      const pts = [[-0.135 * bw, 1.33, ff.z0 - DEP - 0.004]].concat(s2.pts);
      const nrm = [[0, 0, -1]].concat(s2.nrm);
      ribbon(KIT, pts, nrm, 0.016, 0.003, wChest, '#262722');
      boxP(0.036, 0.03, 0.01, 0, -0.135 * bw, 1.33, '#3c3d3b', true);
    }
    // ---- the battle belt, stiff, its webbing, and what hangs from it: pistol magazines, a dump pouch, the aid kit
    const belt = [0.972, 0.995, 1.012, 1.034].map((y) => ringAt(y, () => 0.009 + 0.014, N_T, 2));
    skin.shell(KIT, belt, 0.014, { cw: true, noInner: true, w: wTrunk, toward: out, c: (p) => lin(T.strap, Math.abs(p[1] - 1.003) < 0.011 ? 0.78 : 1) });
    boxOn(KIT, 0.05, 0.036, 0.012, 0, 0, 1.003, true, 0.023, wTrunk, '#3c3d3b', 0, 0, 2);                    // buckle
    for (const x of [-0.06, -0.1]) {
      boxOn(KIT, 0.034, 0.075, 0.03, 0.003, x * bw, 0.99, true, 0.023, wTrunk, T.pouch, 0, 0, 2);            // pistol magazines
      boxOn(KIT, 0.038, 0.02, 0.034, 0, x * bw, 1.025, true, 0.023, wTrunk, shadeHex(T.pouch, 0.85), 0, 0, 2);
    }
    boxOn(KIT, 0.05, 0.11, 0.1, 0.008, -0.17 * bw, 0.955, true, 0.02, wTrunk, T.pouch, 0, 0, 2);               // dump pouch
    boxOn(KIT, 0.054, 0.03, 0.104, 0, -0.17 * bw, 1.008, true, 0.02, wTrunk, shadeHex(T.pouch, 0.85), 0, 0, 2);
    boxOn(KIT, 0.14, 0.085, 0.05, 0.005, 0, 0.975, false, 0.023, wTrunk, T.pouch, 0, 0, 2);                    // aid kit
    boxOn(KIT, 0.04, 0.012, 0.004, 0, 0, 0.982, false, 0.073, wTrunk, '#a3261d', 0, 0, 2);                     // and its cross
    boxOn(KIT, 0.012, 0.04, 0.004, 0, 0, 0.982, false, 0.073, wTrunk, '#a3261d', 0, 0, 2);
  } else {
    if (v.rig) {
      // ---- a chest rig: a stiff panel of pouches over the belly, the flaps buckled down, clips of rounds on the side
      // pouches; straps over the shoulders, crossed on the back; a strap round the waist
      const rig = v.rig;
      const rE = (y) => baseE(y) + 0.005;
      skin.shell(KIT, patch(-0.165 * bw, 0.165 * bw, 1.115, 1.295, true, (x, y) => rE(y), 10, 3, 1.5), 0.006, { toward: out, w: wTrunk, c: rig });
      const pE = (y) => rE(y) + 0.006;
      for (const [x, pw, ph, pd] of [[0, 0.074, 0.15, 0.048], [-0.079, 0.074, 0.15, 0.048], [0.079, 0.074, 0.15, 0.048], [-0.15, 0.052, 0.1, 0.04], [0.15, 0.052, 0.1, 0.04]]) {
        const xx = x * bw;
        const y = 1.2 + (pw < 0.06 ? 0.02 : 0);
        const c = shadeHex(rig, 0.9 + 0.1 * Math.abs(Math.sin(x * 40)));
        boxOn(KIT, pw, ph, pd, 0.003, xx, y, true, pE(y), wTrunk, c, 0, 0, 1.5);
        boxOn(KIT, pw + 0.006, 0.012, pd + 0.004, 0, xx, y + ph / 2, true, pE(y), wTrunk, shadeHex(c, 0.92), 0, -0.002, 1.5);
        boxOn(KIT, pw + 0.006, 0.055, 0.009, 0.003, xx, y + ph / 2 - 0.028, true, pE(y), wTrunk, shadeHex(c, 0.95), 0.06, pd - 0.004, 1.5);
        // the flap's strap down to its buckle
        boxOn(KIT, 0.014, 0.05, 0.004, 0, xx, y + ph / 2 - 0.07, true, pE(y), wTrunk, shadeHex(c, 0.75), 0.04, pd + 0.0005, 1.5);
        boxOn(KIT, 0.02, 0.014, 0.005, 0, xx, y + ph / 2 - 0.092, true, pE(y), wTrunk, '#8a8270', 0.04, pd + 0.002, 1.5);
        if (pw < 0.06) {
          // two clips of rounds standing in the open side pouch
          for (const k of [-1, 1]) boxOn(KIT, 0.016, 0.03, 0.04, 0, xx + k * 0.011, y + ph / 2 + 0.012, true, pE(y), wTrunk, '#9a7a3a', 0, 0.002, 1.5);
        }
      }
      // the straps
      const phis = [0.38, 0.65, 0.92, 1.18, 1.42, 1.66, 1.92, 2.2];
      for (const sx of [-1, 1]) {
        const sh = overShoulder(sx * 0.1 * bw, phis, baseE(1.45) + 0.004);
        const pts = [];
        const nrm = [];
        for (const y of [1.29, 1.33]) {
          const f = normalAt(sx * 0.12 * bw, y, true, rE(y) + 0.003);
          pts.push(f.p);
          nrm.push(f.n);
        }
        pts.push(...sh.pts);
        nrm.push(...sh.nrm);
        for (let i = 1; i <= 5; i++) {
          const t = i / 5;
          const y = lerp(1.37, 1.115, t);
          const f = normalAt(lerp(sx * 0.085, -sx * 0.13, t) * bw, y, false, baseE(y) + 0.004 + (sx > 0 ? 0.004 : 0));
          pts.push(f.p);
          nrm.push(f.n);
        }
        ribbon(KIT, pts, nrm, 0.0175, 0.004, wTrunk, shadeHex(rig, 0.8));
      }
      const ws = [1.1, 1.125].map((y) => ringAt(y, (yy) => baseE(yy) + 0.008, N_T, 1.5));
      skin.shell(KIT, ws, 0.004, { cw: true, noInner: true, w: wTrunk, toward: out, c: shadeHex(rig, 0.82) });
    }
    if (v.bandolier) {
      // ---- a bandolier from the left shoulder across the chest to the right hip and up the back: a broad strap of
      // pockets for clips of rounds
      const col = pick(['#5c4a33', '#4a4636', '#3d3a30']);
      const sh = overShoulder(-0.09 * bw, [0.5, 0.8, 1.1, 1.4, 1.7, 2.0, 2.3], baseE(1.45) + 0.005);
      const pts = [];
      const nrm = [];
      for (let i = 0; i <= 5; i++) {
        const t = i / 5;
        const y = lerp(1.02, 1.42, t);
        const f = normalAt(lerp(0.15, -0.075, t) * bw, y, true, baseE(y) + 0.006 + 0.012 * Math.sin(t * PI));
        pts.push(f.p);
        nrm.push(f.n);
      }
      pts.push(...sh.pts);
      nrm.push(...sh.nrm);
      for (let i = 1; i <= 5; i++) {
        const t = i / 5;
        const y = lerp(1.4, 1.02, t);
        const f = normalAt(lerp(-0.09, 0.15, t) * bw, y, false, baseE(y) + 0.006);
        pts.push(f.p);
        nrm.push(f.n);
      }
      ribbon(KIT, pts, nrm, 0.024, 0.005, wTrunk, col);
      for (let i = 1; i <= 4; i++) {
        const t = i / 5;
        const y = lerp(1.02, 1.42, t);
        const x = lerp(0.15, -0.075, t) * bw;
        const e = baseE(y) + 0.011 + 0.012 * Math.sin(t * PI);
        boxOn(KIT, 0.04, 0.036, 0.018, 0.003, x, y, true, e, wTrunk, shadeHex(col, 0.85), 0, 0, 0, 0.51);
        boxOn(KIT, 0.03, 0.01, 0.012, 0, x - 0.009, y + 0.019, true, e, wTrunk, '#9a7a3a', 0, 0.002, 0, 0.51);
      }
    }
    if (v.pack) {
      // ---- a small pack on the back, its flap buckled, the shoulder straps coming round under the arms
      const pz = tp(1.26, 0, baseE(1.26) + 0.006)[2];
      box(KIT, 0.25 * bw, 0.3, 0.1, 0.022, 0, 1.25, pz + 0.05, wChest, v.pack, 0.04);
      box(KIT, 0.255 * bw, 0.1, 0.106, 0.016, 0, 1.36, pz + 0.054, wChest, shadeHex(v.pack, 0.88), 0.04);
      for (const sx of [-1, 1]) {
        box(KIT, 0.016, 0.06, 0.006, 0, sx * 0.06, 1.31, pz + 0.109, wChest, shadeHex(v.pack, 0.7), 0.04);
        box(KIT, 0.022, 0.016, 0.008, 0, sx * 0.06, 1.28, pz + 0.11, wChest, '#2a2a28', 0.04);
        const sh = overShoulder(sx * 0.115 * bw, [0.55, 0.85, 1.15, 1.45, 1.75, 2.05, 2.35], baseE(1.45) + 0.012);
        const pts = [];
        const nrm = [];
        for (const y of [1.28, 1.36]) {
          const f = normalAt(sx * 0.15 * bw, y, true, baseE(y) + 0.012);
          pts.push(f.p);
          nrm.push(f.n);
        }
        pts.push(...sh.pts, [sx * 0.1, 1.405, pz + 0.012]);
        nrm.push(...sh.nrm, [0, 0.5, 1]);
        ribbon(KIT, pts, nrm, 0.02, 0.006, wChest, shadeHex(v.pack, 0.8));
      }
    }
    if (v.belt) {
      const bt = [0.988, 1.007, 1.026].map((y) => ringAt(y, (yy) => baseE(yy) + 0.005, N_T, 1));
      skin.shell(KIT, bt, 0.005, { cw: true, noInner: true, w: wTrunk, toward: out, c: '#3b2d22' });
      boxOn(KIT, 0.05, 0.042, 0.01, 0.002, 0, 1.007, true, baseE(1.007) + 0.009, wTrunk, '#7d766a', 0, 0, 1);
      boxOn(KIT, 0.03, 0.024, 0.012, 0, 0, 1.007, true, baseE(1.007) + 0.014, wTrunk, '#3b2d22', 0, 0, 1);
    }
    if (v.canteen) {
      // a canteen in its cover on the right hip behind, its cap
      const m = placeOn(0.15 * bw, 0.95, false, baseE(0.95) + 0.008, 0.035, 0, 1);
      const cg = G.cylGeo(0.05, 0.14, { seg: 10 });
      G.transformGeo(cg, new THREE.Matrix4().makeTranslation(0, -0.07, 0).premultiply(new THREE.Matrix4().makeScale(1, 1, 0.55)));
      skin.rigid(KIT, cg, wTrunk, shadeHex(v.rig || '#4d4a3c', 0.85), m);
      skin.rigid(KIT, G.cylGeo(0.014, 0.018, { seg: 6 }), wTrunk, '#1c1c1b', m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.07, 0)));
    }
    if (v.radio) {
      boxOn(KIT, 0.05, 0.11, 0.03, 0.004, -0.13 * bw, 1.37, true, baseE(1.37) + 0.006, wTrunk, '#1a1b1c');
      skin.rigid(KIT, G.tubeGeo([[0, 0.05, 0], [0, 0.2, -0.012]], [0.004, 0.0025], { radial: 4 }), wTrunk, '#0c0c0d', placeOn(-0.145 * bw, 1.37, true, baseE(1.37) + 0.006, 0.015));
    }
    boxOn(KIT, 0.055, 0.075, 0.022, 0.004, 0.1 * bw, 1.41, true, baseE(1.41) + 0.008, wTrunk, '#0e0f11');               // body camera
    skin.rigid(KIT, G.cylGeo(0.0115, 0.008, { seg: 8 }), wTrunk, '#030305', placeOn(0.1 * bw, 1.42, true, baseE(1.41) + 0.008, 0.022).multiply(new THREE.Matrix4().makeRotationX(PI / 2)));
    boxOn(KIT, 0.11, 0.1, 0.05, 0.012, -0.16 * bw, 1.0, true, baseE(1.0) + 0.012, wTrunk, shadeHex(v.rig || '#4d4a3c', 0.9));     // a bag at the hip
    boxOn(KIT, 0.114, 0.035, 0.054, 0.004, -0.16 * bw, 1.04, true, baseE(1.0) + 0.012, wTrunk, shadeHex(v.rig || '#4d4a3c', 0.75));
    // ---- a scarf wound twice round the neck, knotted in front, the ends hanging: banded near their ends, fringed
    if (hv.neck) {
      const sc = hv.scarf;
      const band = shadeHex(sc, 0.55);
      const wS = (x, y) => (y > 1.47 ? [CHEST, 0.75, NECK, 0.25] : wChest);
      const cloth = (p) => lin(sc, 0.82 + 0.18 * Math.abs(Math.sin(p[1] * 160 + Math.atan2(p[0], p[2]) * 3)));
      for (let k = 0; k < 2; k++) {
        const path = [];
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * PI * 2;
          const c = Math.cos(a);
          const y = (k ? 1.527 : 1.502) + (c > 0 ? 0.012 * c : 0.024 * c) * (k ? 0.75 : 1);
          const r = 0.08 + k * 0.004 + 0.014 * Math.max(0, -c) + 0.003 * Math.sin(a * 3 + k);
          path.push([Math.sin(a) * r * 1.04, y, 0.006 + c * r]);
        }
        skin.sweep(KIT, path, (i) => [0.016 + 0.004 * Math.sin(i * 2.3 + k), 0.021 + 0.005 * Math.cos(i * 1.7 + k)], [0, 1, 0], { loop: true, n: 7, p: 2.6, w: wS, c: cloth });
      }
      const kz = tp(1.462, PI, baseE(1.46))[2] - 0.03;
      skin.sweep(KIT, [[-0.012, 1.478, kz + 0.008], [0.0, 1.462, kz - 0.004], [0.014, 1.448, kz + 0.006]], [0.02, 0.019], [1, 0, 0], { n: 8, p: 2.6, ends: true, w: wChest, c: cloth });
      // the two ends over the chest: a dark band near the end, then the fringe
      for (const [sx, len, tw] of [[-1, 0.135, 0.045], [1, 0.11, -0.035]]) {
        const rows = [];
        for (let i = 0; i <= 7; i++) {
          const t = i / 7;
          const y = 1.455 - len * t;
          const xc = sx * (0.012 + 0.03 * t) + tw * t * t;
          const hw = 0.032 + 0.008 * t;
          const e = baseE(y) + 0.012 + 0.004 * t;
          rows.push([onTrunk(xc - hw, y, true, e + 0.004 * Math.sin(t * 5)), onTrunk(xc, y, true, e + 0.006), onTrunk(xc + hw, y, true, e + 0.004 * Math.cos(t * 5))]);
        }
        const nb = rows.length;
        skin.shell(KIT, rows, 0.004, { toward: [0, 0, -1], w: wChest, c: (p, i) => (i >= nb - 3 && i <= nb - 2 ? lin(band, 1) : cloth(p)) });
        const last = rows[nb - 1];
        const fr = [];
        for (let k = 0; k <= 8; k++) {
          const p = k <= 4 ? last[0].map((q, c) => lerp(q, last[1][c], k / 4)) : last[1].map((q, c) => lerp(q, last[2][c], (k - 4) / 4));
          fr.push([p, [p[0], p[1] - (k % 2 ? 0.006 : 0.022), p[2] - 0.002]]);
        }
        skin.surface(KIT, [fr.map((q) => q[0]), fr.map((q) => q[1])], { toward: [0, 0, -1], w: wChest, c: lin(sc, 0.8) });
        skin.surface(KIT, [fr.map((q) => q[0]), fr.map((q) => q[1])], { toward: [0, 0, 1], w: wChest, c: lin(sc, 0.6) });
      }
    }
  }
  if (v.holster && !ops) {
    // a holster on the belt at the right hip, its flap
    boxOn(KIT, 0.04, 0.15, 0.075, 0.005, 0.2 * bw, 0.925, true, baseE(0.925) + 0.004, wTrunk, T.dark);
    boxOn(KIT, 0.044, 0.04, 0.079, 0, 0.2 * bw, 0.985, true, baseE(0.925) + 0.004, wTrunk, '#141414');
  } else if (v.holster) {
    // a holster on the right thigh, the pistol's grip in it, its leg strap
    const hx = HIP_X + 0.1 * bw;
    box(KIT, 0.046, 0.17, 0.086, 0.006, hx, 0.8, -0.004, [THIGH_R, 1], T.dark);
    box(KIT, 0.03, 0.06, 0.042, 0.004, hx + 0.002, 0.9, 0.02, [THIGH_R, 1], '#0f0f10', -0.3);
    box(KIT, 0.05, 0.03, 0.09, 0, hx, 0.88, -0.004, [THIGH_R, 1], shadeHex(T.dark, 0.7));
    skin.shell(KIT, [0.775, 0.795].map((y) => {
      const row = [];
      for (let k = 0; k < 18; k++) row.push(limbPt(legT, 0.935 - y, k / 18 * PI * 2, 0.014, 1, [HIP_X, 0.935, 0], [0, 0, 0], 0.25));
      return row;
    }), 0.003, { cw: true, noInner: true, w: [THIGH_R, 1], toward: (i, k, p) => [p[0] - HIP_X, 0, p[2]], c: T.strap });
  }

  // what the ragdoll's trunk lies on: half its depth at the pelvis, the waist and the chest, with what is worn there
  const depth = (y) => {
    const r = tableAt(TRUNK, y, TRS);
    return (r[2] + r[3]) / 2 * bd;
  };
  v.rag = ops ? { 0: depth(0.97) + 0.017, 1: depth(1.09) + 0.03, 2: depth(1.27) + 0.04 }
    : { 0: depth(0.97) + baseE(0.97) + 0.004, 1: depth(1.09) + baseE(1.09) + (v.rig ? 0.018 : 0.004), 2: depth(1.27) + baseE(1.27) + (v.rig || v.pack ? 0.016 : 0.004) };

  return { geo: skin.finish(), triangles: skin.triangles(), variant: v };
}

// ---------------------------------------------------------------- pose maths (no allocation per frame)

const _m4 = new THREE.Matrix4();
const _e = new THREE.Euler();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vC = new THREE.Vector3();
const _vD = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _pole = new THREE.Vector3();
const _nrm = new THREE.Vector3();
const _X = new THREE.Vector3();
const _Y = new THREE.Vector3();
const _Z = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const UP = new THREE.Vector3(0, 1, 0);

function eulerQ(out, x, y, z) {
  // yaw, then pitch, then roll: the order a body turns in
  return out.setFromEuler(_e.set(x, y, z, 'YXZ'));
}

// Two bones from A toward T, bending toward the pole. Bones hang down their own -Y at rest; legs bend
// forward at rest pole -Z, arms backward at rest pole +Z (arm = true).
function solveLimb(A, T, l1, l2, pole, arm, q1, q2, mid, end) {
  _dir.subVectors(T, A);
  let d = _dir.length();
  if (d < 1e-5) {
    _dir.set(0, -1, 0);
    d = 1e-5;
  } else {
    _dir.multiplyScalar(1 / d);
  }
  const dc = clamp(d, Math.abs(l1 - l2) + 0.02, (l1 + l2) * 0.999);
  const cosA = clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const sinA = Math.sqrt(1 - cosA * cosA);
  _pole.copy(pole).addScaledVector(_dir, -pole.dot(_dir));
  if (_pole.lengthSq() < 1e-8) _pole.set(_dir.y, _dir.z, _dir.x).addScaledVector(_dir, -(_dir.y * _dir.x + _dir.z * _dir.y + _dir.x * _dir.z));
  _pole.normalize();
  mid.copy(A).addScaledVector(_dir, l1 * cosA).addScaledVector(_pole, l1 * sinA);
  end.copy(A).addScaledVector(_dir, dc);
  _nrm.crossVectors(_dir, _pole);
  if (arm) _nrm.negate();
  _Y.subVectors(A, mid).normalize();
  _X.copy(_nrm).addScaledVector(_Y, -_nrm.dot(_Y)).normalize();
  _Z.crossVectors(_X, _Y);
  q1.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
  _Y.subVectors(mid, end).normalize();
  _X.copy(_nrm).addScaledVector(_Y, -_nrm.dot(_Y)).normalize();
  _Z.crossVectors(_X, _Y);
  q2.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
}

function spring(s, target, omega, zeta, dt) {
  const steps = Math.min(Math.max(Math.ceil(dt * 240), 1), 30);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (-omega * omega * (s.x - target) - 2 * zeta * omega * s.v) * h;
    s.x += s.v * h;
  }
}

function mulberry(seed) {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The point of the segment a..b (Vector3) nearest p, into out.
function segClosest(a, b, p, out) {
  const bx = b.x - a.x;
  const by = b.y - a.y;
  const bz = b.z - a.z;
  const l2 = bx * bx + by * by + bz * bz;
  let t = l2 > 1e-12 ? ((p.x - a.x) * bx + (p.y - a.y) * by + (p.z - a.z) * bz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return out.set(a.x + bx * t, a.y + by * t, a.z + bz * t);
}

// Ray against a capsule from a to b (Vector3) of radius r; returns t or -1. d is normalised.
function rayCapsule(ox, oy, oz, dx, dy, dz, a, b, r) {
  const bax = b.x - a.x;
  const bay = b.y - a.y;
  const baz = b.z - a.z;
  const oax = ox - a.x;
  const oay = oy - a.y;
  const oaz = oz - a.z;
  const baba = bax * bax + bay * bay + baz * baz;
  const bard = bax * dx + bay * dy + baz * dz;
  const baoa = bax * oax + bay * oay + baz * oaz;
  const rdoa = dx * oax + dy * oay + dz * oaz;
  const oaoa = oax * oax + oay * oay + oaz * oaz;
  if (baba < 1e-10) {
    const h = rdoa * rdoa - (oaoa - r * r);
    if (h < 0) return -1;
    const t = -rdoa - Math.sqrt(h);
    return t >= 0 ? t : (oaoa < r * r ? 0 : -1);
  }
  const A = baba - bard * bard;
  const B = baba * rdoa - baoa * bard;
  const Cc = baba * oaoa - baoa * baoa - r * r * baba;
  if (Math.abs(A) > 1e-10) {
    const h = B * B - A * Cc;
    if (h >= 0) {
      const t = (-B - Math.sqrt(h)) / A;
      const y = baoa + t * bard;
      if (y > 0 && y < baba) return t >= 0 ? t : (Cc < 0 ? 0 : -1);
      // the caps
      const ocx = y <= 0 ? oax : ox - b.x;
      const ocy = y <= 0 ? oay : oy - b.y;
      const ocz = y <= 0 ? oaz : oz - b.z;
      const bb = dx * ocx + dy * ocy + dz * ocz;
      const cc = ocx * ocx + ocy * ocy + ocz * ocz - r * r;
      const hh = bb * bb - cc;
      if (hh > 0) {
        const tc = -bb - Math.sqrt(hh);
        return tc >= 0 ? tc : (cc < 0 ? 0 : -1);
      }
    }
    return -1;
  }
  // the ray runs along the capsule: only the caps can be met
  let best = -1;
  for (let k = 0; k < 2; k++) {
    const ocx = k ? ox - b.x : oax;
    const ocy = k ? oy - b.y : oay;
    const ocz = k ? oz - b.z : oaz;
    const bb = dx * ocx + dy * ocy + dz * ocz;
    const cc = ocx * ocx + ocy * ocy + ocz * ocz - r * r;
    const hh = bb * bb - cc;
    if (hh > 0) {
      const tc = Math.max(0, -bb - Math.sqrt(hh));
      if (-bb + Math.sqrt(hh) >= 0 && (best < 0 || tc < best)) best = tc;
    }
  }
  return best;
}

// ---------------------------------------------------------------- the soldier

// Ragdoll frames per bone: [bone, along from, along to, roll from, roll to, trunk side mixed into the roll
// (0 none, 1 the shoulders' line, 2 the hips' line)]. Ragdoll point numbers are the bone numbers for joints.
const FRAMES = [
  [PELVIS, RP.PELVIS, RP.SPINE, RP.HIP_L, RP.HIP_R, 0],
  [SPINE, RP.SPINE, RP.CHEST, RP.SH_L, RP.SH_R, 2],
  [CHEST, RP.CHEST, RP.NECK, RP.SH_L, RP.SH_R, 0],
  [NECK, RP.NECK, RP.HEAD, RP.SH_L, RP.SH_R, 0],
  [HEAD, RP.HEAD, RP.HEADC, RP.HEADC, RP.NOSE, 0],
  [ARM_L, RP.SH_L, RP.EL_L, RP.EL_L, RP.WR_L, 1],
  [FORE_L, RP.EL_L, RP.WR_L, RP.WR_L, RP.TIP_L, 1],
  [HAND_L, RP.WR_L, RP.TIP_L, RP.EL_L, RP.WR_L, 1],
  [ARM_R, RP.SH_R, RP.EL_R, RP.EL_R, RP.WR_R, 1],
  [FORE_R, RP.EL_R, RP.WR_R, RP.WR_R, RP.TIP_R, 1],
  [HAND_R, RP.WR_R, RP.TIP_R, RP.EL_R, RP.WR_R, 1],
  [THIGH_L, RP.HIP_L, RP.KN_L, RP.KN_L, RP.AN_L, 2],
  [SHIN_L, RP.KN_L, RP.AN_L, RP.AN_L, RP.TOE_L, 2],
  [FOOT_L, RP.AN_L, RP.TOE_L, RP.KN_L, RP.AN_L, 2],
  [THIGH_R, RP.HIP_R, RP.KN_R, RP.KN_R, RP.AN_R, 2],
  [SHIN_R, RP.KN_R, RP.AN_R, RP.AN_R, RP.TOE_R, 2],
  [FOOT_R, RP.AN_R, RP.TOE_R, RP.KN_R, RP.AN_R, 2],
];
const GUN_FRAME = [-1, RP.GUN_B, RP.GUN_F, RP.GUN_B, RP.GUN_M, 0];
// How much of the bullet's push each ragdoll point takes: the trunk and head most, the feet none.
const PUSH = [0.3, 0.6, 0.9, 1, 1, 0.9, 0.7, 0.5, 0.9, 0.7, 0.5, 0.3, 0.05, 0, 0.3, 0.05, 0, 1, 1, 0, 0, 0.5, 0.5, 0.4, 0.4, 0.4];

// One plain material for skin, shared by every soldier: no cloth weave on a face.
let skinMat = null;
function skinMaterial() {
  if (!skinMat) skinMat = new THREE.MeshStandardMaterial({ name: 'soldier-skin', vertexColors: true, roughness: 0.58, metalness: 0 });
  return skinMat;
}

// Bodies left behind when a soldier comes back. A soldier's last CORPSE_KEEP bodies lie where they fell; at its next
// death the oldest of them sinks away (the user's rule, 7 Dec 2026: a body lies for five lives of its soldier), and the
// corpse hook hears it go with the body's tag, so its blood goes with it. A body that lies still costs nothing but
// its draw: its bones are not written again until it moves (sinking).
const CORPSE_KEEP = 5;
const CORPSE_SINK = 3;             // seconds to go under
const CORPSE_MAX = 72;             // every soldier's together: past this the oldest goes, whoever's it is
const corpses = [];
let corpseClock = -1;
let corpseHook = null;
let corpseEra = 0;                // a body that fell before the last clearCorpses() leaves nothing behind when its soldier comes back
let soldierIds = 0;
export function setCorpseHook(fn) {
  corpseHook = typeof fn === 'function' ? fn : null;
}
function corpseGoes(c) {
  if (c.sinkAt >= 0) return;
  c.sinkAt = performance.now() / 1000;
  if (corpseHook && c.tag >= 0) corpseHook(c.tag);
}
function dropCorpse(i, quiet) {
  const c = corpses[i];
  if (c.group.parent) c.group.parent.remove(c.group);
  c.skeleton.dispose();
  if (c.wounds) c.wounds.geometry.dispose();
  if (!quiet && c.sinkAt < 0 && corpseHook && c.tag >= 0) corpseHook(c.tag);
  corpses.splice(i, 1);
}
function tickCorpses() {
  const now = performance.now() / 1000;
  if (now === corpseClock) return;
  corpseClock = now;
  for (let i = corpses.length - 1; i >= 0; i--) {
    const c = corpses[i];
    if (!c.group.parent) { dropCorpse(i); continue; }
    if (c.model) {
      const g = lodFor(c.model, c.group.position.x, c.group.position.y, c.group.position.z);
      if (g !== c.mesh.geometry) c.mesh.geometry = g;
    }
    if (c.sinkAt < 0) continue;
    const t = now - c.sinkAt;
    if (t > CORPSE_SINK) { dropCorpse(i); continue; }
    c.group.position.y = c.y - 0.6 * smooth(0, CORPSE_SINK, t);
    c.live = 2;
  }
}
// A soldier dies again: when it already has CORPSE_KEEP bodies lying, the oldest goes.
function corpsesOnDeath(owner) {
  let n = 0;
  let oldest = null;
  for (const c of corpses) {
    if (c.owner !== owner || c.sinkAt >= 0) continue;
    n++;
    if (!oldest || c.born < oldest.born) oldest = c;
  }
  if (n >= CORPSE_KEEP && oldest) corpseGoes(oldest);
}
export function clearCorpses() {
  corpseEra++;
  while (corpses.length) dropCorpse(corpses.length - 1, true);
}
export function corpseCount() {
  return corpses.length;
}
// For checks: each body's head height over where it lies (m) and its owner.
export function corpseHeights() {
  const out = [];
  const v = new THREE.Vector3();
  for (const c of corpses) {
    c.group.updateMatrixWorld(true);
    const head = c.skeleton.bones[HEAD];
    head.getWorldPosition(v);
    out.push({ owner: c.owner, tag: c.tag, head: Math.round((v.y - c.y) * 100) / 100 });
  }
  return out;
}

// Wounds: the blood a hit leaves on a body, a patch of the blood picture held to the bone that was hit, which soaks
// wider for a few seconds. One draw call a soldier (none without wounds); a corpse keeps its wounds as they were.
const WOUND_MAX = 14;
let woundMat = null;
function woundMaterial() {
  if (!woundMat) {
    woundMat = new THREE.MeshStandardMaterial({ name: 'soldier-wound', map: bloodTexture(), vertexColors: true, transparent: true,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.42, metalness: 0 });
  }
  return woundMat;
}
function woundGeometry(cap) {
  const g = new THREE.BufferGeometry();
  const pos = new THREE.BufferAttribute(new Float32Array(cap * 12), 3);
  const nor = new THREE.BufferAttribute(new Float32Array(cap * 12), 3);
  const uv = new THREE.BufferAttribute(new Float32Array(cap * 8), 2);
  const col = new THREE.BufferAttribute(new Float32Array(cap * 16), 4);
  for (const a of [pos, nor, col]) a.setUsage(THREE.DynamicDrawUsage);
  const index = new Uint16Array(cap * 6);
  for (let q = 0; q < cap; q++) index.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
  g.setAttribute('position', pos);
  g.setAttribute('normal', nor);
  g.setAttribute('uv', uv);
  g.setAttribute('color', col);
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setDrawRange(0, 0);
  return g;
}

// Capsules for hitTest: [joint a, joint b, radius, zone]. Joint -1 is the middle of the head. The limbs' radii are
// those of the clothed limbs of buildBody (a sleeve round the deltoid and the biceps, the forearm, a trouser leg).
const HIT = [
  [-1, -1, 0.128, 0],
  [PELVIS, NECK, 0.2, 1],
  [ARM_L, FORE_L, 0.062, 2], [FORE_L, HAND_L, 0.052, 2], [ARM_R, FORE_R, 0.062, 2], [FORE_R, HAND_R, 0.052, 2],
  [THIGH_L, SHIN_L, 0.098, 2], [SHIN_L, FOOT_L, 0.072, 2], [THIGH_R, SHIN_R, 0.098, 2], [SHIN_R, FOOT_R, 0.072, 2],
];

// Where a round that hit a body at world (px, py, pz), going (dx, dy, dz), leaves its wound: the bone it is held to and
// whether that is the head (null: it passed it by). S: the body's place { x, y, z, yaw }; wp, wq: its joints in its own
// space. Leaves the wound's place, normal and run in _wc, _wn, _wu (the body's space) and the bone's inverse in _wq.
const _wp = new THREE.Vector3();
const _wc = new THREE.Vector3();
const _wn = new THREE.Vector3();
const _wu = new THREE.Vector3();
const _wv = new THREE.Vector3();
const _wq = new THREE.Quaternion();
const _seat = { bone: 0, head: false };
function seatWound(S, scale, wp, wq, headMid, model, px, py, pz, dx, dy, dz) {
  const c = Math.cos(S.yaw);
  const s = Math.sin(S.yaw);
  const rx = (px - S.x) / scale;
  const rz = (pz - S.z) / scale;
  _wp.set(rx * c - rz * s, (py - S.y) / scale, rx * s + rz * c);
  const ldx = dx * c - dz * s;
  const ldz = dx * s + dz * c;
  // the nearest of the hit capsules
  let best = Infinity;
  let bi = 0;
  for (let i = 0; i < HIT.length; i++) {
    const h = HIT[i];
    segClosest(h[0] < 0 ? headMid : wp[h[0]], h[1] < 0 ? headMid : wp[h[1]], _wp, _wc);
    const d = _wc.distanceTo(_wp) - h[2];
    if (d < best) { best = d; bi = i; }
  }
  if (best > 0.6) return null;
  const h = HIT[bi];
  segClosest(h[0] < 0 ? headMid : wp[h[0]], h[1] < 0 ? headMid : wp[h[1]], _wp, _wc);
  _wn.subVectors(_wp, _wc);
  if (_wn.lengthSq() < 1e-8) _wn.set(-ldx, -dy, -ldz);
  _wn.normalize();
  // the bone it is held to: the head; along the trunk the nearest of pelvis, spine and chest; a limb's upper joint
  let bone = h[0] < 0 ? HEAD : h[0];
  if (h[0] === PELVIS && h[1] === NECK) {
    let bd = Infinity;
    for (const j of [PELVIS, SPINE, CHEST]) {
      const d = wp[j].distanceToSquared(_wc);
      if (d < bd) { bd = d; bone = j; }
    }
  }
  _wc.addScaledVector(_wn, h[2]);
  if (model) {
    // out to the cloth or the kit that is there: the furthest of the bone's skin along that way
    _wq.copy(wq[bone]).invert();
    _wu.subVectors(_wc, wp[bone]).applyQuaternion(_wq);
    _wv.copy(_wn).applyQuaternion(_wq);
    const L = boneLocal(model, bone);
    let out = -0.06;
    for (let i = 0; i < L.length; i += 3) {
      const x = L[i] - _wu.x;
      const y = L[i + 1] - _wu.y;
      const z = L[i + 2] - _wu.z;
      const t = x * _wv.x + y * _wv.y + z * _wv.z;
      if (t > out && t < 0.16 && x * x + y * y + z * z - t * t < 0.0011) out = t;
    }
    if (out > -0.06) _wc.addScaledVector(_wn, out + 0.002);
  }
  // the picture runs down the body (blood runs down), or along the round's way where down is into it
  _wu.set(0, -1, 0).addScaledVector(_wn, _wn.y);
  if (_wu.lengthSq() < 0.05) _wu.set(ldx, dy, ldz).addScaledVector(_wn, -(ldx * _wn.x + dy * _wn.y + ldz * _wn.z));
  if (_wu.lengthSq() < 1e-6) _wu.set(1, 0, 0).addScaledVector(_wn, -_wn.x);
  _wu.normalize();
  _wq.copy(wq[bone]).invert();
  _seat.bone = bone;
  _seat.head = h[3] === 0;
  return _seat;
}
// The quad of wound i, half size s, at _wc, _wn, _wu (lost): a hair off the cloth, the picture's run (+v) along _wu.
function woundQuad(P, N, i, s) {
  _wv.crossVectors(_wn, _wu);
  _wc.addScaledVector(_wn, 0.012);
  const ux = _wu.x * s * 0.8, uy = _wu.y * s * 0.8, uz = _wu.z * s * 0.8;
  const vx = _wv.x * s, vy = _wv.y * s, vz = _wv.z * s;
  const o = i * 12;
  P[o] = _wc.x - vx - ux; P[o + 1] = _wc.y - vy - uy; P[o + 2] = _wc.z - vz - uz;
  P[o + 3] = _wc.x + vx - ux; P[o + 4] = _wc.y + vy - uy; P[o + 5] = _wc.z + vz - uz;
  P[o + 6] = _wc.x + vx + ux; P[o + 7] = _wc.y + vy + uy; P[o + 8] = _wc.z + vz + uz;
  P[o + 9] = _wc.x - vx + ux; P[o + 10] = _wc.y - vy + uy; P[o + 11] = _wc.z - vz + uz;
  for (let k = 0; k < 4; k++) {
    N[o + k * 3] = _wn.x; N[o + k * 3 + 1] = _wn.y; N[o + k * 3 + 2] = _wn.z;
  }
}
function woundPicture(U, i, cell) {
  const u0 = (cell & 1) * 0.5;
  const v0 = (cell >> 1) * 0.5;
  U.set([u0, v0, u0 + 0.5, v0, u0 + 0.5, v0 + 0.5, u0, v0 + 0.5], i * 8);
}

// The ray against a body's capsules: the metres to the nearest it meets (-1: none); its zone in _zone.
let _zone = 0;
function rayBody(S, scale, wp, headMid, ox, oy, oz, dx, dy, dz) {
  const c = Math.cos(S.yaw);
  const s = Math.sin(S.yaw);
  const rx = ox - S.x;
  const rz = oz - S.z;
  const lx = (rx * c - rz * s) / scale;
  const ly = (oy - S.y) / scale;
  const lz = (rx * s + rz * c) / scale;
  const ldx = dx * c - dz * s;
  const ldz = dx * s + dz * c;
  // nothing of the body is further than this from the middle of its trunk
  const cx = lx - wp[SPINE].x;
  const cy = ly - wp[SPINE].y;
  const cz = lz - wp[SPINE].z;
  const b = cx * ldx + cy * dy + cz * ldz;
  if (b * b - (cx * cx + cy * cy + cz * cz - 2.6) < 0) return -1;
  let best = -1;
  for (let i = 0; i < HIT.length; i++) {
    const h = HIT[i];
    const t = rayCapsule(lx, ly, lz, ldx, dy, ldz, h[0] < 0 ? headMid : wp[h[0]], h[1] < 0 ? headMid : wp[h[1]], h[2]);
    if (t >= 0 && (best < 0 || t < best)) { best = t; _zone = h[3]; }
  }
  return best < 0 ? -1 : best * scale;
}

// The bodies left lying: the first one the ray meets within maxT. out: { t, zone, tag (whose blood), body (for woundCorpse) }.
export function rayCorpses(ox, oy, oz, dx, dy, dz, maxT, out) {
  let best = maxT;
  let c = null;
  for (const k of corpses) {
    if (k.sinkAt >= 0) continue;
    const t = rayBody(k.S, k.scale, k.wp, k.headMid, ox, oy, oz, dx, dy, dz);
    if (t >= 0 && t < best) { best = t; c = k; out.zone = _zone; }
  }
  if (!c) return false;
  out.t = best;
  out.tag = c.tag;
  out.body = c;
  return true;
}
// A wound on a body left lying, where a round met it: the ring goes on from the wounds it died with.
export function woundCorpse(c, px, py, pz, dx, dy, dz) {
  const at = seatWound(c.S, c.scale, c.wp, c.wq, c.headMid, c.model, px, py, pz, dx, dy, dz);
  if (!at) return;
  if (!c.wounds) {
    c.wounds = new THREE.Mesh(woundGeometry(WOUND_MAX), woundMaterial());
    c.wounds.name = 'corpse-wounds';
    c.wounds.renderOrder = 1;
    c.inner.add(c.wounds);
  }
  const g = c.wounds.geometry;
  const i = c.woundN % WOUND_MAX;
  c.woundN++;
  woundPicture(g.attributes.uv.array, i, at.head ? (Math.random() < 0.5 ? 0 : 1) : 3);
  woundQuad(g.attributes.position.array, g.attributes.normal.array, i, (at.head ? 0.085 : 0.1) * (0.8 + 0.4 * Math.random()));
  const C = g.attributes.color.array;
  for (let k = 0; k < 4; k++) C.set([0.85, 0.9, 0.9, 0.96], i * 16 + k * 4);
  for (const key of ['position', 'normal', 'uv', 'color']) g.attributes[key].needsUpdate = true;
  g.setDrawRange(0, Math.min(c.woundN, WOUND_MAX) * 6);
  g.computeBoundingSphere();
}

// Each team comes in BUILDS bodies (the seed picks one): each is made once, then shared by every soldier and every
// body left lying that wears it. Never disposed: there are at most 2 x BUILDS.
const BUILDS = 8;
const bodies = new Map();
function bodyOf(G, team, seed) {
  const k = team * BUILDS + (((seed | 0) % BUILDS) + BUILDS) % BUILDS;
  let b = bodies.get(k);
  if (!b) {
    b = buildBody(G, team, mulberry(k * 7919 + 101), k % BUILDS);
    bodies.set(k, b);
  }
  return b;
}

// The bodies made in Blender (models.js): three a team. Until they have arrived a soldier wears the one made here in
// code, and changes over the moment they are there.
export const SOLDIER_MODELS = [['police', 'recon', 'entry'], ['jungle', 'beret', 'scout']];
export function loadSoldierModels(opts) {
  return Promise.all(SOLDIER_MODELS.flat().map((id) => loadModel(id, opts).catch((err) => { console.warn('soldier ' + id + ': ' + err.message); return null; })));
}
const modelIdOf = (team, seed) => {
  const l = SOLDIER_MODELS[team];
  return l[(((seed | 0) % l.length) + l.length) % l.length];
};
// Where the picture is taken from (main.js, every frame): bodies further than LOD_FAR metres, at the plain lens, take
// the light model. far 0: always the light one.
const LOD_FAR = HANDHELD ? 6 : 15;       // on a phone's screen nobody is larger at 6 m than on a monitor at 15
const SHADOW_FAR = HANDHELD ? 26 : Infinity;   // a soldier further away than this throws no shadow there: it is a few pixels
const eye = { x: 0, y: 0, z: 0, far: Infinity };
export function setSoldierEye(x, y, z, zoom, off) {
  eye.x = x; eye.y = y; eye.z = z;
  eye.far = off ? Infinity : LOD_FAR * (zoom || 1);
}
export function setSoldierDetail(k) { eye.low = k === 'low'; }
function lodFor(model, x, y, z) {
  const d = Math.hypot(x - eye.x, y - eye.y, z - eye.z);
  return model.lods[eye.low || d > eye.far ? model.lods.length - 1 : 0];
}

export function createSoldier(libs, opts = {}) {
  const G = libs.geo;
  const mats = libs.mats;
  const team = opts.team === 1 ? 1 : 0;
  const rnd = mulberry((opts.seed | 0) * 7919 + 13);
  const T = SOLDIER_TEAMS[team];
  const groundAt = typeof opts.groundAt === 'function' ? opts.groundAt : null;
  const worldOf = typeof opts.world === 'function' ? opts.world : opts.world ? () => opts.world : null;
  const scale = 0.975 + rnd() * 0.05;

  const modelId = modelIdOf(team, opts.seed);
  let model = modelNow(modelId);
  let modelSeen = modelRev();
  let built = model ? { geo: lodFor(model, 1e9, 0, 0), triangles: model.head.lods[0].tris, variant: {} } : bodyOf(G, team, opts.seed);
  const root = new THREE.Group();
  root.name = 'soldier';
  const body = new THREE.Group();
  body.scale.setScalar(scale);
  root.add(body);

  const bones = [];
  for (let i = 0; i < BONES; i++) {
    const b = new THREE.Bone();
    b.name = NAMES[i];
    const p = PARENT[i];
    if (p < 0) b.position.set(REST[i][0], REST[i][1], REST[i][2]);
    else b.position.set(REST[i][0] - REST[p][0], REST[i][1] - REST[p][1], REST[i][2] - REST[p][2]);
    bones.push(b);
    if (p >= 0) bones[p].add(b);
  }
  // the camouflage takes the vertex colours too: shade in creases, under pads and pockets
  const mesh = new THREE.SkinnedMesh(built.geo, model ? model.material : [mats.get(T.camo, { vertexTint: true }), mats.get('fabric', { vertexTint: true }), skinMaterial()]);
  mesh.name = 'soldier-body';
  mesh.add(bones[PELVIS]);
  mesh.updateMatrixWorld(true);
  const skeleton = model ? new THREE.Skeleton(bones, model.binds) : new THREE.Skeleton(bones);
  mesh.bind(skeleton, mesh.matrixWorld);
  // the baked body has arrived: this soldier changes into it
  function dress() {
    modelSeen = modelRev();
    if (model) return;
    model = modelNow(modelId);
    if (!model) return;
    built = { geo: model.lods[0], triangles: model.head.lods[0].tris, variant: built.variant };
    mesh.geometry = built.geo;
    mesh.material = model.material;
    skeleton.boneInverses = model.binds;
  }
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.boundingSphere = built.geo.boundingSphere.clone();
  mesh.boundingBox = built.geo.boundingBox.clone();
  body.add(mesh);
  let fellIn = 0;                  // corpseEra at its last death
  // which soldier this is (its corpses know it), and the tag of its present life (main.js: whose blood is whose)
  const id = ++soldierIds;
  let lifeTag = -1;

  // ---- this life's wounds: the bone each is held to, its place, normal and run on that bone, size, when, picture
  const wounds = [];
  const woundGeo = woundGeometry(WOUND_MAX);
  const woundMesh = new THREE.Mesh(woundGeo, woundMaterial());
  woundMesh.name = 'soldier-wounds';
  woundMesh.frustumCulled = false;
  woundMesh.visible = false;
  woundMesh.renderOrder = 1;
  body.add(woundMesh);
  let woundNext = 0;
  let woundLast = -99;
  let woundsDirty = false;

  // ---- state
  const S = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, speed: 0, moveYaw: 0, crouch: 0, aim: 0, sprint: false, lean: 0, onGround: true, alive: true };
  const wp = [];
  const wq = [];
  const off = [];
  for (let i = 0; i < BONES; i++) {
    wp.push(new THREE.Vector3(REST[i][0], REST[i][1], REST[i][2]));
    wq.push(new THREE.Quaternion());
    const p = PARENT[i];
    off.push(p < 0 ? new THREE.Vector3() : new THREE.Vector3(REST[i][0] - REST[p][0], REST[i][1] - REST[p][1], REST[i][2] - REST[p][2]));
  }
  const headMid = new THREE.Vector3(0, 1.69, 0);
  let gun = null;
  let pistol = false;
  let gunSeen = null;
  let gunThrows = true;
  const gunPos = new THREE.Vector3();
  const gunQ = new THREE.Quaternion();
  const wristOffR = new THREE.Vector3(WRIST[0], WRIST[1], WRIST[2]);
  const wristOffL = new THREE.Vector3(-WRIST[0], WRIST[1], WRIST[2]);

  let time = rnd() * 20;
  let phase = rnd() * 2;
  let lastStep = Math.floor(phase);
  let aimB = 0;
  let fireB = 0;
  let shotT = 0;
  let crouchB = 0;
  let sprintB = 0;
  let leanB = 0;
  let airB = 0;
  let moveB = 0;
  let vx = 0;
  let vz = 0;
  let wasGround = true;
  // Every change of pose is a critically damped spring: it starts and ends softly, and may turn back half way.
  const soft = {};
  for (const k of ['aim', 'fire', 'crouch', 'sprint', 'lean', 'air', 'vx', 'vz', 'rifle', 'reload']) soft[k] = { x: 0, v: 0 };
  const follow = (k, to, omega, dt) => { spring(soft[k], to, omega, 1, dt); return soft[k].x; };
  const jump = (k, to) => { soft[k].x = to; soft[k].v = 0; return to; };
  // another weapon: the old one goes down to the hip, the new one comes up (SWITCH seconds in all)
  const SWITCH = 0.44;
  let switchT = -1;
  let switchTo = null;
  const kick = { x: 0, v: 0 };
  const land = { x: 0, v: 0 };
  let reloadT = -1;
  let reloadDur = 1;
  const footLift = [0, 0];
  let alive = true;
  let first = true;

  // death: the ragdoll runs in the world; the root stays where the body died. Each bone's turn is read from
  // a frame of ragdoll points (FRAMES): its turn now times the inverse of that frame at death times the bone's
  // turn at death.
  let deadT = 0;
  let settled = false;
  const rag = createRagdoll();
  const ragPos = new Float32Array(RAG_POINTS * 3);
  const ragVel = new Float32Array(RAG_POINTS * 3);
  const cur = new Float32Array(RAG_POINTS * 3);
  const dKey = [];
  for (let i = 0; i < BONES; i++) dKey.push(new THREE.Quaternion());
  const dGunKey = new THREE.Quaternion();
  const dGunOff = new THREE.Vector3();
  let gunDrops = false;
  const dieArgs = [0, 0, 1];

  // temporaries of this soldier
  const hip = new THREE.Vector3();
  const knee = new THREE.Vector3();
  const ankleT = [new THREE.Vector3(), new THREE.Vector3()];
  const footQ = [new THREE.Quaternion(), new THREE.Quaternion()];
  const ankle = new THREE.Vector3();
  const shoulder = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const wrist = new THREE.Vector3();
  const wristT = new THREE.Vector3();
  const pole = new THREE.Vector3();
  const pivot = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const qa = new THREE.Quaternion();
  const qb = new THREE.Quaternion();
  const qc = new THREE.Quaternion();
  const handQ = new THREE.Quaternion();

  function setWeapon(weaponId, parts, skin) {
    // on a living body that is being drawn, hand over hand; else at once
    if (gun && weaponId && alive && !first && root.visible && gun.weaponId !== weaponId) {
      switchTo = [weaponId, parts, skin];
      // changed again on the way: back down from where it is
      if (switchT < 0) switchT = 0;
      else if (switchT > 0.5) switchT = 1 - switchT;
      return;
    }
    if (gun && alive && switchT >= 0 && gun.weaponId === weaponId) {
      // back to the one still in the hands: up again from where it is
      switchTo = null;
      if (switchT < 0.5) switchT = 1 - switchT;
      return;
    }
    switchT = -1;
    switchTo = null;
    fitWeapon(weaponId, parts, skin);
  }

  function fitWeapon(weaponId, parts, skin) {
    if (gun) {
      gun.dispose();
      gun = null;
    }
    if (!weaponId) return;
    gun = buildGun(weaponId, parts, libs, { detail: 'tp', skin: skin || '' });
    pistol = gunInfo(weaponId).hold === 'pistol';
    body.add(gun.root);
  }

  function setState(s) {
    const live = s.alive !== false;
    if (live && !alive) revive();
    S.alive = live;
    // told to die before this state arrived (no frame has passed): die again from here
    const again = !live && !alive && deadT === 0;
    if (again) alive = true;
    if (alive) {
      S.x = s.x || 0; S.y = s.y || 0; S.z = s.z || 0;
      S.yaw = s.yaw || 0;
      S.pitch = clamp(s.pitch || 0, -PI / 2, PI / 2);
      S.speed = s.speed || 0;
      S.moveYaw = s.moveYaw || 0;
      S.crouch = clamp01(+s.crouch || 0);
      S.aim = clamp01(+s.aim || 0);
      S.sprint = !!s.sprint;
      S.lean = clamp(s.lean || 0, -1, 1);
      S.onGround = s.onGround !== false;
    }
    if (again) die(dieArgs[0], dieArgs[1], dieArgs[2]);
    else if (!live && alive) die(Math.sin(S.yaw), Math.cos(S.yaw), 1);
  }

  // ---- forward kinematics of the spine, written into wp / wq
  function chain(i, lq) {
    const p = PARENT[i];
    wq[i].multiplyQuaternions(wq[p], lq);
    wp[i].copy(off[i]).applyQuaternion(wq[p]).add(wp[p]);
  }

  function writeBones() {
    for (let i = 0; i < BONES; i++) {
      const p = PARENT[i];
      if (p < 0) {
        bones[i].quaternion.copy(wq[i]);
        bones[i].position.copy(wp[i]);
      } else {
        bones[i].quaternion.copy(_q.copy(wq[p]).invert()).multiply(wq[i]);
        // an arm's shoulder can ride forward a little; everything else keeps its rest offset
        if (i === ARM_L || i === ARM_R) bones[i].position.copy(tmp.subVectors(wp[i], wp[p]).applyQuaternion(_q));
      }
    }
    headMid.set(HEAD_MID[0], HEAD_MID[1], HEAD_MID[2]).applyQuaternion(wq[HEAD]).add(wp[HEAD]);
  }

  // Legs from the pelvis to the two ankle targets.
  function solveLegs(poleSplay, poleUp, kneel) {
    for (let i = 0; i < 2; i++) {
      const thigh = i ? THIGH_R : THIGH_L;
      const s = i ? 1 : -1;
      hip.copy(off[thigh]).applyQuaternion(wq[PELVIS]).add(wp[PELVIS]);
      wp[thigh].copy(hip);
      // the knee points where the foot points, a little outward
      // (the rear leg of a kneel folds down onto its knee instead)
      pole.set(s * poleSplay, poleUp - (i ? 1.7 * kneel : 0), -1).applyQuaternion(footYawQ[i]);
      solveLimb(hip, ankleT[i], THIGH, SHIN, pole, false, wq[thigh], wq[thigh + 1], knee, ankle);
      wp[thigh + 1].copy(knee);
      wp[thigh + 2].copy(ankle);
      wq[thigh + 2].copy(footQ[i]);
    }
  }

  // One arm from the chest to a wrist target; the shoulder gives up to 6 cm when the reach is short.
  function solveArm(i, target, poleLocal, handQuat) {
    const arm = i ? ARM_R : ARM_L;
    shoulder.copy(off[arm]).applyQuaternion(wq[CHEST]).add(wp[CHEST]);
    const reach = (UPPER_ARM + FOREARM) * 0.985;
    const d = shoulder.distanceTo(target);
    if (d > reach) shoulder.addScaledVector(tmp.subVectors(target, shoulder).normalize(), Math.min(d - reach, 0.07));
    wp[arm].copy(shoulder);
    pole.copy(poleLocal).applyQuaternion(wq[CHEST]);
    solveLimb(shoulder, target, UPPER_ARM, FOREARM, pole, true, wq[arm], wq[arm + 1], elbow, wrist);
    wp[arm + 1].copy(elbow);
    wp[arm + 2].copy(wrist);
    wq[arm + 2].copy(handQuat);
  }

  const POLE_R = new THREE.Vector3(0.62, -0.74, 0.28);
  const POLE_L = new THREE.Vector3(-0.42, -0.86, 0.22);
  const POLE_R_P = new THREE.Vector3(0.75, -0.62, 0.2);
  const POLE_L_P = new THREE.Vector3(-0.75, -0.62, 0.2);
  const poleR = new THREE.Vector3();
  const poleL = new THREE.Vector3();
  const _vE = new THREE.Vector3();
  const HAND_REST = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0));

  // An empty or limp hand: the fist in line with the forearm.
  function limpHand(i) {
    const arm = i ? ARM_R : ARM_L;
    wq[arm + 2].multiplyQuaternions(wq[arm + 1], HAND_REST);
  }

  // The wrist's place for a hand frame of the gun, and the hand's turn.
  function gripTarget(frame, right, outPos, outQ) {
    outQ.multiplyQuaternions(gunQ, frame.quaternion);
    outPos.copy(right ? wristOffR : wristOffL).applyQuaternion(frame.quaternion).add(frame.position).applyQuaternion(gunQ).add(gunPos);
  }

  function gunPoint(local, out) {
    return out.copy(local).applyQuaternion(gunQ).add(gunPos);
  }

  // ---- turning. The head is round first and looks into the turn; the chest comes after it with its own weight; standing,
  // the feet stay where they are until the body is wound up (or has stopped turned), then step round one after the other,
  // and the hips go with them. All are angles off where the soldier looks (S.yaw), which the rounds keep to.
  const GAIT_WALK = 0.235;              // how much of a run's swing the walk has (the approved gait): a run keeps to it
  const SHOT_HOLD = 0.9;                // seconds the gun stays up after a round
  const TURN_AT = 0.72;                 // radians the feet let the look get ahead
  const TURN_REST = 0.14;               // off by this much and still for TURN_WAIT seconds: they come after it too
  const TURN_WAIT = 0.3;
  const chestR = { x: 0, v: 0 };
  const footR = [0, 0];
  const footFrom = [0, 0];
  const footUp = [0, 0];
  const footYawQ = [new THREE.Quaternion(), new THREE.Quaternion()];
  let hipR = 0;
  let wayR = 0;                         // running aslant, the hips and feet face this far toward the way run
  let headR = 0;
  let yawRate = 0;
  let lastYaw = 0;
  let stepT = -1;
  let stepDur = 0.4;
  let stepLead = 0;
  let stillT = 0;
  function turnBody(dt) {
    if (first) {
      lastYaw = S.yaw;
      chestR.x = chestR.v = hipR = headR = yawRate = wayR = 0;
      footR[0] = footR[1] = footUp[0] = footUp[1] = 0;
      stepT = -1;
    }
    const d = wrapPi(S.yaw - lastYaw);
    lastYaw = S.yaw;
    if (dt <= 0) return;
    yawRate += (clamp(d / dt, -9, 9) - yawRate) * ease(13, dt);
    chestR.x = clamp(wrapPi(chestR.x - d), -1.1, 1.1);
    spring(chestR, 0, lerp(9, 16, Math.max(aimB, sprintB)), 0.8, dt);
    chestR.x = clamp(chestR.x, -0.95, 0.95);
    const into = clamp(yawRate * 0.09, -0.42, 0.42) * (1 - 0.65 * aimB);
    headR += (into - headR) * ease(16, dt);
    for (let i = 0; i < 2; i++) { footR[i] = wrapPi(footR[i] - d); footFrom[i] = wrapPi(footFrom[i] - d); footUp[i] = 0; }
    if (moveB > 0.25 || airB > 0.4) {
      // on the move the next step already lands the new way
      stepT = -1;
      const k = ease(lerp(7, 11, moveB), dt);
      footR[0] += (wayR - footR[0]) * k;
      footR[1] += (wayR - footR[1]) * k;
    } else {
      const off0 = (footR[0] + footR[1]) * 0.5;
      stillT = Math.abs(yawRate) < 0.25 ? stillT + dt : 0;
      if (stepT < 0 && (Math.abs(off0) > TURN_AT || (Math.abs(off0) > TURN_REST && stillT > TURN_WAIT))) {
        stepT = 0;
        stepDur = lerp(0.52, 0.3, clamp01(Math.abs(yawRate) / 4));
        stepLead = off0 > 0 ? 1 : 0;        // turning right (the angle falls): the right foot goes first
        footFrom[0] = footR[0];
        footFrom[1] = footR[1];
      }
      if (stepT >= 0) {
        stepT += dt / stepDur;
        const ahead = clamp(yawRate * 0.12, -0.4, 0.4);
        for (let i = 0; i < 2; i++) {
          const t0 = i === stepLead ? 0 : 0.42;
          const t = clamp01((stepT - t0) / 0.58);
          footR[i] = lerp(footFrom[i], ahead, t * t * (3 - 2 * t));
          footUp[i] = Math.sin(PI * t) * lerp(0.035, 0.075, clamp01(Math.abs(footFrom[i]) / 0.9));
        }
        if (stepT >= 1) stepT = -1;
      }
    }
    // never wound up further than a waist goes
    for (let i = 0; i < 2; i++) footR[i] = clamp(footR[i], -1.35, 1.35);
    const hips = (footR[0] + footR[1]) * 0.5;
    hipR += (clamp(lerp(hips, chestR.x, 0.25), chestR.x - 0.8, chestR.x + 0.8) - hipR) * ease(18, dt);
  }

  // ---- the living pose
  function poseAlive(dt) {
    turnBody(dt);
    if (first) {
      jump('aim', S.aim); jump('crouch', S.crouch); jump('sprint', S.sprint ? 1 : 0); jump('lean', S.lean); jump('air', S.onGround ? 0 : 1);
      jump('vx', -Math.sin(S.moveYaw) * S.speed);
      jump('vz', -Math.cos(S.moveYaw) * S.speed);
      if (switchTo) { fitWeapon(switchTo[0], switchTo[1], switchTo[2]); switchTo = null; }
      switchT = -1;
      jump('rifle', gun && !pistol ? 1 : 0);
      first = false;
    }
    // a gun that fires is up and on its mark, sights or no sights, and stays there a moment after the last round
    if (shotT > 0) shotT -= dt;
    if (reloadT >= 0) shotT = 0;
    fireB = clamp01(follow('fire', shotT > 0 ? 1 : 0, shotT > 0 ? 45 : 9, dt));
    aimB = clamp01(follow('aim', shotT > 0 ? 1 : S.aim, shotT > 0 ? 45 : 20, dt));
    crouchB = clamp01(follow('crouch', S.crouch, 22, dt));
    sprintB = clamp01(follow('sprint', S.sprint && S.speed > 3 ? 1 : 0, 15, dt));
    leanB = clamp(follow('lean', S.lean, 22, dt), -1, 1);
    airB = clamp01(follow('air', S.onGround ? 0 : 1, 20, dt));
    vx = follow('vx', -Math.sin(S.moveYaw) * S.speed, 18, dt);
    vz = follow('vz', -Math.cos(S.moveYaw) * S.speed, 18, dt);
    if (switchT >= 0) {
      switchT += dt / SWITCH;
      if (switchT >= 0.5 && switchTo) {
        const to = switchTo;
        switchTo = null;
        fitWeapon(to[0], to[1], to[2]);
      }
      if (switchT >= 1) switchT = -1;
    }
    const speed = Math.hypot(vx, vz);
    moveB = smooth(0.08, 0.7, speed);
    if (S.onGround && !wasGround) land.v -= 1.6;
    wasGround = S.onGround;
    spring(land, 0, 13, 0.55, dt);
    spring(kick, 0, 18, 0.5, dt);
    if (reloadT >= 0) {
      reloadT += dt / reloadDur;
      if (reloadT >= 1) reloadT = -1;
    }

    // ---- gait: the phase counts steps and advances with the ground covered
    const dirx = speed > 0.02 ? vx / speed : 0;
    const dirz = speed > 0.02 ? vz / speed : -1;
    const pace = clamp01((speed - 2.0) / 3.4);
    // a run is the walk, made quicker: the same stride and the same carriage of the body, more steps of it
    const run = Math.min(pace, GAIT_WALK);
    // at a run nobody sidesteps: the hips turn to the way run (or square away from it, going backward) and the trunk
    // above them stays on the aim. `side` and `fwd` are the way walked as the hips see it.
    const way = speed > 0.02 ? Math.atan2(-dirx, -dirz) : 0;
    const wayTo = (Math.abs(way) < 1.9 ? way : way - Math.sign(way) * PI) * smooth(0.25, 0.75, pace) * (1 - crouchB);
    wayR += (clamp(wayTo, -1.2, 1.2) - wayR) * ease(12, dt);
    const side = -Math.sin(way - wayR) * (speed > 0.02 ? 1 : 0);
    const lateral = Math.abs(side);
    // steps a second: the walk's cadence, and over a walk's speed as many more as its stride (a little longer) asks for;
    // sideways the steps come quicker and shorter
    const sps = Math.max(2.45, speed / lerp(1.14, 1.38, clamp01((speed - 2.8) / 2.95))) * lerp(1, 0.8, crouchB) * lerp(1, 1.35, lateral);
    const stepLen = Math.max(speed, 0.25) / sps;
    if (S.onGround) phase += speed * dt / stepLen;
    const stepNow = Math.floor(phase);
    if (stepNow !== lastStep) {
      lastStep = stepNow;
      if (soldier.onStep && moveB > 0.3 && S.onGround) soldier.onStep(stepNow & 1);
    }
    const fwd = Math.cos(way - wayR);
    // (how far a foot travels on the ground: longer at a walk, and the legs stand in a lunge at every step)
    const reachMax = lerp(lerp(0.54, 0.6, run), 0.36, lateral) * lerp(1, 0.72, crouchB) * (fwd < 0 ? lerp(1, 0.72, -fwd) : 1);
    const stance = Math.min(reachMax, 1.24 * stepLen);
    const beta = stance / (2 * stepLen);
    const strike = lerp(0.22, 0.1, run) * fwd;
    const pushOff = lerp(0.55, 0.9, run) * Math.max(fwd, 0) + 0.25 * Math.max(-fwd, 0);
    // running, the heel comes up behind before the knee drives through
    const runF = run * Math.max(fwd, 0) * (1 - crouchB);
    const liftH = lerp(0.05, 0.13, run) + 0.02 * crouchB + 0.13 * runF;
    const rifle = clamp01(follow('rifle', gun && !pistol ? 1 : 0, 14, dt));
    const hold = gun ? 1 : 0;

    // facing of the feet: with the body, the stance foot turned out when holding a rifle
    let pelvisLimit = 10;
    const hipDrop = 0.035;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      const cyc = (((phase * 0.5 + i * 0.5) % 1) + 1) % 1;
      // where the foot lands, ahead of its hip. Sideways the leading foot reaches out and the other follows
      // to under the body, so the legs never cross.
      // Running, it lands close under the body and pushes far behind it.
      const front = stance * lerp(0.45 - 0.15 * runF, s * side > 0 ? 0.8 : 0.14, lateral);
      let along;
      let lift = 0;
      let pitch;
      if (cyc < beta) {
        const u = cyc / beta;
        along = front - u * stance;
        pitch = u < 0.18 ? strike * (1 - u / 0.18) : -pushOff * smooth(0.55, 1, u);
      } else {
        const v = (cyc - beta) / (1 - beta);
        const m = -stance * (1 - beta) / beta * 0.4;
        const v2 = v * v;
        const v3 = v2 * v;
        along = (2 * v3 - 3 * v2 + 1) * (front - stance) + (v3 - 2 * v2 + v) * m + (-2 * v3 + 3 * v2) * front + (v3 - v2) * m;
        lift = liftH * Math.pow(Math.sin(PI * Math.pow(v, 1 - 0.3 * runF)), 0.85);
        const tuck = 0.55 * run * Math.sin(PI * Math.min(1, v / 0.55)) * Math.max(fwd, 0);
        pitch = lerp(-pushOff - tuck, strike, smooth(0.3, 0.95, v));
      }
      // idle and kneeling stances, blended out as the body moves
      const idleX = s * lerp(lerp(0.088, 0.098, rifle), 0.125, crouchB) + (i ? 0.01 : 0);
      const idleZ = lerp(i ? 0.05 * rifle + 0.01 : -0.035 * rifle - 0.01, i ? 0.6 : -0.2, crouchB);
      const kneel = i ? crouchB * (1 - moveB) : 0;
      const fx = lerp(idleX, s * 0.07, moveB) + dirx * along * moveB;
      const fz = lerp(idleZ, 0, moveB) + dirz * along * moveB;
      let fy = lift * moveB;
      let fp = pitch * moveB - 1.25 * kneel;
      // in the air: one leg forward, one back, toes down
      if (airB > 0.001) {
        fy = lerp(fy, i ? 0.07 : 0.2, airB);
        fp = lerp(fp, -0.45, airB);
      }
      // the place under the hip it belongs to goes round with it; the stride itself keeps to the way walked
      const bx = lerp(idleX, s * 0.07, moveB);
      const bz = lerp(idleZ, 0, moveB);
      const rc = Math.cos(footR[i]);
      const rs = Math.sin(footR[i]);
      const gx = fx + bx * rc + bz * rs - bx;
      const gz = fz - bx * rs + bz * rc - bz;
      fy += footUp[i];
      fp -= footUp[i] * 4;
      const yawFoot = footR[i] - s * lerp(0.12, 0.04, moveB) - (i ? 0.3 * rifle * (1 - moveB) : 0) - (i ? 0.25 * kneel : 0);
      eulerQ(footYawQ[i], 0, footR[i], 0);
      eulerQ(footQ[i], fp, yawFoot, 0);
      // the foot rolls over its heel or the ball of the foot, so the sole stays where it was put down
      pivot.set(0, -ANKLE, fp > 0 ? 0.06 : -0.125);
      tmp.copy(pivot).applyQuaternion(eulerQ(_q, 0, yawFoot, 0));
      tmp2.copy(pivot).applyQuaternion(footQ[i]);
      let gy = 0;
      if (groundAt) {
        const cs = Math.cos(S.yaw);
        const sn = Math.sin(S.yaw);
        const wx = S.x + (gx * cs + gz * sn) * scale;
        const wz = S.z + (-gx * sn + gz * cs) * scale;
        const g = groundAt(wx, S.y + 0.3, wz);
        const want = Number.isFinite(g) && S.onGround ? clamp((g - S.y) / scale, -0.45, 0.45) : 0;
        footLift[i] += (want - footLift[i]) * ease(18, dt);
        gy = footLift[i];
      }
      ankleT[i].set(gx + tmp.x - tmp2.x, ANKLE + fy + gy + tmp.y - tmp2.y, gz + tmp.z - tmp2.z);
      // how high the hips may ride with this foot on the ground
      if (cyc < beta || moveB < 0.5) {
        const hx = ankleT[i].x - s * HIP_X * Math.cos(hipR);
        const hz = ankleT[i].z + s * HIP_X * Math.sin(hipR);
        const can = Math.sqrt(Math.max(0.04, (THIGH + SHIN) * (THIGH + SHIN) * 0.985 - hx * hx - hz * hz));
        pelvisLimit = Math.min(pelvisLimit, ankleT[i].y + can + hipDrop);
      }
    }

    // ---- pelvis. Standing, the body breathes and shifts its weight from one leg to the other now and then.
    const breath = Math.sin(time * 1.5);
    const idle = 1 - moveB;
    const sway = (Math.sin(time * 0.63) * 0.7 + Math.sin(time * 0.23 + phase) * 0.3) * idle;
    const shift = sway * (1 - crouchB) * (1 - 0.5 * aimB);
    const bobA = lerp(0.012, 0.034, run) * (beta < 0.5 ? 1 : -0.5);
    const bob = -bobA * Math.cos(2 * PI * (phase - beta)) * moveB;
    const lean = (0.04 + 0.2 * run) * moveB * fwd;
    const sideLean = side * moveB * 0.06 * (1 + run);
    // on the move nobody walks upright under fire: the hips sink, the knees stay bent, the back rounds over the gun.
    // Whichever way the feet go. (sim/match.js mt_stoop lowers the head's hit zone by as much.)
    const hunch = moveB * lerp(0.5, 0.68, run) * (1 - 0.65 * crouchB) * (1 - airB);
    let py = HIP_Y - 0.44 * crouchB * lerp(1, 0.8, moveB) - 0.02 * moveB - 0.03 * run * moveB - (0.105 - 0.04 * runF) * hunch + bob + land.x * 0.6 - 0.015 * rifle * (1 - moveB) * (1 - crouchB);
    py = Math.min(py, pelvisLimit);
    const stanceYaw = -(0.3 + 0.22 * aimB) * rifle;
    const stride = Math.sin(PI * phase) * 0.09 * moveB * (1 - lateral);
    wp[PELVIS].set(leanB * 0.07 + sway * 0.012 + shift * 0.016 + Math.sin(PI * phase) * 0.012 * moveB, py - Math.abs(shift) * 0.006, 0.03 * crouchB + lean * 0.12 + hunch * (0.12 - 0.1 * runF));
    eulerQ(wq[PELVIS], -(0.06 * crouchB + lean * 0.4 + hunch * 0.4), hipR + stanceYaw * 0.35 + stride + sway * 0.02, -leanB * 0.05 - sideLean * 0.4 + shift * 0.045);

    // ---- spine, neck, head: look pitch on the low spine, lean on the two above, the head level again
    const P = S.pitch;
    // the trunk unwinds from the hips to the chest, the neck from the chest to where the eyes already are
    const torsoYaw = stanceYaw * 0.65 - stride * 1.4 + chestR.x - hipR;
    // standing about, the eyes wander a little
    const glance = (Math.sin(time * 0.41 + id) * 0.6 + Math.sin(time * 0.97 + id * 2.3) * 0.4) * 0.2 * idle * (1 - aimB);
    chain(SPINE, eulerQ(_q2, P * 0.4 - (0.2 * crouchB + lean * 0.6 + hunch * 0.35) + breath * (0.008 + 0.006 * idle), torsoYaw * 0.45, -leanB * 0.262 - sideLean * 0.6 - shift * 0.06));
    chain(CHEST, eulerQ(_q2, P * 0.3 - hunch * 0.25 + breath * (0.012 + 0.012 * idle) - 0.06 * aimB * rifle, torsoYaw * 0.55, -leanB * 0.262 + shift * 0.012));
    const headYaw = (headR + glance - chestR.x - (stanceYaw - stride * 0.4)) * 0.5;
    const up = 0.26 * crouchB + lean + hunch;
    chain(NECK, eulerQ(_q2, P * 0.1 + up * 0.4 - 0.1 * aimB * rifle, headYaw, leanB * 0.2 - 0.07 * aimB * rifle));
    chain(HEAD, eulerQ(_q2, P * 0.2 + up * 0.6 + 0.04 * aimB * rifle, headYaw, leanB * 0.2 - 0.1 * aimB * rifle));

    // ---- legs
    solveLegs(0.14 + 0.25 * crouchB + 0.04 * hunch, 0.1, crouchB * (1 - moveB));

    // ---- gun and arms
    if (gun) {
      const kx = kick.x;
      const gunYaw = chestR.x * (1 - 0.6 * aimB) * (1 - fireB);          // carried, it comes round with the chest; aimed, it is on its mark sooner
      // reload: the gun tips up and rolls toward the support hand
      let rl = 0;
      // a switch lets a reload go
      const rk = clamp01(follow('reload', reloadT >= 0 && switchT < 0 ? 1 : 0, 18, dt));
      if (reloadT >= 0) rl = smooth(0, 0.14, reloadT) * (1 - smooth(0.84, 1, reloadT)) * rk;
      const pump = Math.sin(PI * phase) * moveB;
      if (!pistol) {
        eulerQ(qa, P * 0.72 - 0.56 + 0.1 * crouchB, 0.2, 0.12);                  // low ready
        eulerQ(qb, P, 0, -leanB * 0.3);                                        // at the shoulder
        qa.slerp(qb, aimB);
        // carried on the move, the gun swings with the steps and the arms with it; standing, it rises with the breath
        const carry = moveB * (1 - aimB);
        if (carry > 0.001) qa.multiply(eulerQ(qb, Math.sin(2 * PI * phase) * 0.04 * carry, Math.sin(PI * phase) * 0.07 * carry, Math.sin(PI * phase) * 0.05 * carry));
        if (rl > 0) qa.multiply(eulerQ(qb, 0.42 * rl, 0.1 * rl, -0.5 * rl));
        gunQ.copy(qa).premultiply(eulerQ(_q2, 0, gunYaw, 0)).multiply(eulerQ(qb, kx * 0.05, 0, 0));
        tmp.set(lerp(0.128, 0.118, aimB) + Math.sin(PI * phase) * 0.018 * carry,
          lerp(0.168, 0.2, aimB) + Math.cos(2 * PI * phase) * 0.014 * carry + breath * 0.004 * idle * (1 - aimB),
          lerp(-0.09, -0.074, aimB));
        tmp.applyQuaternion(wq[CHEST]).add(wp[CHEST]);
        gunPos.copy(gun.butt.position).applyQuaternion(gunQ).negate().add(tmp);
        gunPos.addScaledVector(tmp2.set(0, 0, 1).applyQuaternion(gunQ), kx * 0.022);
      } else {
        eulerQ(qa, P * 0.7 - 0.72, 0.1, 0);                                   // low ready, in front of the belt
        eulerQ(qb, P, 0, -leanB * 0.25);
        qa.slerp(qb, aimB);
        const carry = moveB * (1 - aimB);
        if (carry > 0.001) qa.multiply(eulerQ(qb, Math.sin(2 * PI * phase) * 0.06 * carry, Math.sin(PI * phase) * 0.08 * carry, 0));
        if (rl > 0) qa.multiply(eulerQ(qb, 0.5 * rl, 0, -0.6 * rl));
        gunQ.copy(qa).premultiply(eulerQ(_q2, 0, gunYaw, 0)).multiply(eulerQ(qb, kx * 0.12, 0, 0));
        // ready: out in front of the belt, the arms nearly let down; aiming: the sights on the eye line at arm's length
        tmp.set(0.045, -0.115, -0.375).applyQuaternion(wq[CHEST]).add(wp[CHEST]);
        tmp2.set(0, 0, -0.5).sub(gun.sight.position).applyQuaternion(gunQ);
        _vA.set(0.0, 0.118, -0.07).applyQuaternion(wq[HEAD]).add(wp[HEAD]).add(tmp2);
        tmp.lerp(_vA, aimB);
        gunPos.copy(tmp).addScaledVector(tmp2.set(0, 0, 1).applyQuaternion(gunQ), kx * 0.03);
      }
      // switching: down to the right hip, and up again
      if (switchT >= 0) {
        const w = switchT < 0.5 ? smooth(0, 0.5, switchT) : 1 - smooth(0.5, 1, switchT);
        _vA.copy(gun.gripR.position).applyQuaternion(gunQ).add(gunPos);
        _vB.set(0.2, -0.27, -0.16).applyQuaternion(wq[CHEST]).add(wp[CHEST]);
        _vA.lerp(_vB, w);
        gunQ.slerp(eulerQ(qb, -1.15, 0.1 + gunYaw, 0), w);
        gunPos.copy(gun.gripR.position).applyQuaternion(gunQ).negate().add(_vA);
      }
      gripTarget(gun.gripR, true, wristT, handQ);
      solveArm(1, wristT, poleR.lerpVectors(POLE_R_P, POLE_R, rifle), handQ);
      // support hand: on the gun, or through the reload: to the magazine, down to a pouch, back, to the bolt
      gripTarget(gun.gripL, false, wristT, handQ);
      if (rk > 0.001 && reloadT >= 0) {
        const t = reloadT;
        _vE.copy(wristT);
        gunPoint(tmp.copy(gun.mag.position).add(_vA.set(-0.03, -0.09, 0.03)), _vB);                // at the magazine
        _vC.set(-0.13, -0.14, -0.15).applyQuaternion(wq[CHEST]).add(wp[CHEST]);                    // at the pouch
        gunPoint(tmp.copy(gun.charge.position).add(_vA.set(-0.04, -0.02, 0.05)), _vD);             // at the bolt
        if (t < 0.14) wristT.lerp(_vB, smooth(0, 0.14, t));
        else if (t < 0.34) wristT.copy(_vB).lerp(_vC, smooth(0.14, 0.34, t));
        else if (t < 0.56) wristT.copy(_vC).lerp(_vB, smooth(0.34, 0.56, t));
        else if (t < 0.66) wristT.copy(_vB);
        else if (t < 0.8) wristT.copy(_vB).lerp(_vD, smooth(0.66, 0.8, t));
        else wristT.lerp(_vD, 1 - smooth(0.86, 1, t));
        wristT.lerp(_vE, 1 - rk);
      }
      // the left hand is off the gun: in a switch it lets go
      const freeL = switchT >= 0 ? Math.sin(PI * switchT) * 0.8 : 0;
      if (freeL > 0.001) {
        _vE.set(-0.25, -0.25 + Math.abs(pump) * 0.05, -0.16 + pump * 0.17).applyQuaternion(wq[CHEST]).add(wp[CHEST]);
        wristT.lerp(_vE, freeL);
      }
      solveArm(0, wristT, poleL.lerpVectors(POLE_L_P, POLE_L, rifle), handQ);
      if (freeL > 0.001) {
        limpHand(0);
        _q2.copy(wq[HAND_L]);
        wq[HAND_L].slerpQuaternions(handQ, _q2, freeL);
      }
    } else {
      // empty hands: arms hang, swinging against the legs
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        const sw = Math.sin(PI * phase + (i ? PI : 0)) * moveB * (0.25 + 0.3 * run);
        wristT.set(s * 0.27, -0.1, -0.06 - sw * 0.5).applyQuaternion(wq[CHEST]).add(wp[CHEST]);
        wristT.y = Math.max(wristT.y - 0.33, 0.1);
        solveArm(i, wristT, i ? POLE_R : POLE_L, handQ);
        limpHand(i);
      }
    }
  }

  // ---- dying: a ragdoll seeded from the pose and the shot
  // the ragdoll's points in root space, from the pose in wp / wq
  function ragPoints(out) {
    for (let i = 0; i < BONES; i++) {
      out[i * 3] = wp[i].x; out[i * 3 + 1] = wp[i].y; out[i * 3 + 2] = wp[i].z;
    }
    const put = (k, bone, x, y, z) => {
      tmp.set(x, y, z).applyQuaternion(wq[bone]).add(wp[bone]);
      out[k * 3] = tmp.x; out[k * 3 + 1] = tmp.y; out[k * 3 + 2] = tmp.z;
    };
    put(RP.HEADC, HEAD, HEAD_MID[0], HEAD_MID[1], HEAD_MID[2]);
    put(RP.NOSE, HEAD, 0, 0.08, -0.115);
    put(RP.TOE_L, FOOT_L, 0, -0.055, -0.15);
    put(RP.TOE_R, FOOT_R, 0, -0.055, -0.15);
    put(RP.TIP_L, HAND_L, 0, 0, -0.09);
    put(RP.TIP_R, HAND_R, 0, 0, -0.09);
    if (gun) {
      const b = gun.butt.position;
      const f = gun.muzzle.position;
      const pts = [b, _vA.set((b.x + f.x) / 2, (b.y + f.y) / 2 - 0.06, (b.z + f.z) / 2), f];
      for (let k = 0; k < 3; k++) {
        gunPoint(pts[k], tmp);
        out[(RP.GUN_B + k) * 3] = tmp.x; out[(RP.GUN_B + k) * 3 + 1] = tmp.y; out[(RP.GUN_B + k) * 3 + 2] = tmp.z;
      }
    } else {
      for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) out[(RP.GUN_B + k) * 3 + c] = out[HAND_R * 3 + c];
    }
  }

  // the turn of a frame made of ragdoll points: along a, with b (and the trunk's side) fixing the roll
  function frameQ(P, f, out) {
    _X.set(P[f[2] * 3] - P[f[1] * 3], P[f[2] * 3 + 1] - P[f[1] * 3 + 1], P[f[2] * 3 + 2] - P[f[1] * 3 + 2]).normalize();
    _Z.set(P[f[4] * 3] - P[f[3] * 3], P[f[4] * 3 + 1] - P[f[3] * 3 + 1], P[f[4] * 3 + 2] - P[f[3] * 3 + 2]).normalize();
    if (f[5]) {
      const l = f[5] === 1 ? RP.SH_L : RP.HIP_L;
      const r = f[5] === 1 ? RP.SH_R : RP.HIP_R;
      _Y.set(P[r * 3] - P[l * 3], P[r * 3 + 1] - P[l * 3 + 1], P[r * 3 + 2] - P[l * 3 + 2]).normalize();
      _Z.addScaledVector(_Y, 0.35);
    }
    _Z.crossVectors(_X, _Z);
    if (_Z.lengthSq() < 1e-10) _Z.set(0, 0, 1);
    _Z.normalize();
    _Y.crossVectors(_Z, _X);
    return out.setFromRotationMatrix(_m4.makeBasis(_X, _Y, _Z));
  }

  // ---- wounds
  // A round hit the body at world (px, py, pz) going (dx, dy, dz): a wound there, held to the bone under it.
  function wound(px, py, pz, dx, dy, dz, power) {
    const at = seatWound(S, scale, wp, wq, headMid, model, px, py, pz, dx, dy, dz);
    if (!at) return;
    const { bone, head } = at;
    let w = wounds[woundNext];
    if (!w) {
      w = { bone: 0, p: new THREE.Vector3(), n: new THREE.Vector3(), u: new THREE.Vector3(), h: 0, t: 0, cell: 3, grow: 1, head: false };
      wounds[woundNext] = w;
    }
    const slot = woundNext;
    woundNext = (woundNext + 1) % WOUND_MAX;
    w.bone = bone;
    w.p.subVectors(_wc, wp[bone]).applyQuaternion(_wq);
    w.n.copy(_wn).applyQuaternion(_wq);
    w.u.copy(_wu).applyQuaternion(_wq);
    const k = power > 0 ? Math.min(power, 2) : 1;
    w.head = head;
    w.h = (w.head ? 0.06 : 0.05) * (0.85 + 0.3 * Math.random()) * k;
    w.t = time;
    w.cell = w.head ? (Math.random() < 0.5 ? 0 : 1) : 3;
    w.grow = w.head ? 1.5 : 1.9 + 0.7 * Math.random();
    // its picture, once
    const U = woundGeo.attributes.uv.array;
    woundPicture(U, slot, w.cell);
    woundGeo.attributes.uv.needsUpdate = true;
    woundLast = time;
    woundsDirty = true;
  }

  // The wounds where the bones are now: each soaks wider over its first seconds and dries darker.
  function writeWounds() {
    const n = Math.min(wounds.length, WOUND_MAX);
    const P = woundGeo.attributes.position.array;
    const N = woundGeo.attributes.normal.array;
    const C = woundGeo.attributes.color.array;
    for (let i = 0; i < n; i++) {
      const w = wounds[i];
      const q = wq[w.bone];
      _wc.copy(w.p).applyQuaternion(q).add(wp[w.bone]);
      _wn.copy(w.n).applyQuaternion(q);
      _wu.copy(w.u).applyQuaternion(q);
      const age = Math.max(0, time - w.t);
      const s = w.h * (1 + (w.grow - 1) * (1 - Math.exp(-age / 2.4)));
      woundQuad(P, N, i, s);
      const dry = Math.min(1, age / 12);
      const cr = 1 - 0.45 * dry;
      const cg = 1 - 0.3 * dry;
      const a = Math.min(1, age / 0.05) * 0.96;
      const oc = i * 16;
      for (let k = 0; k < 4; k++) {
        C[oc + k * 4] = cr; C[oc + k * 4 + 1] = cg; C[oc + k * 4 + 2] = cg; C[oc + k * 4 + 3] = a;
      }
    }
    woundGeo.attributes.position.needsUpdate = true;
    woundGeo.attributes.normal.needsUpdate = true;
    woundGeo.attributes.color.needsUpdate = true;
    woundGeo.setDrawRange(0, n * 6);
    woundMesh.visible = n > 0;
    woundsDirty = false;
  }

  function clearWounds() {
    wounds.length = 0;
    woundNext = 0;
    woundGeo.setDrawRange(0, 0);
    woundMesh.visible = false;
  }

  // Where a bleeding body drips from: one of its wounds, in the world (null: no wound).
  function woundPoint(out) {
    if (!wounds.length) return null;
    const w = wounds[(Math.random() * wounds.length) | 0];
    _wc.copy(w.p).applyQuaternion(wq[w.bone]).add(wp[w.bone]);
    return toWorld(_wc, out || new THREE.Vector3());
  }

  // The middle of the trunk, in the world (a fallen body's pool spreads under it).
  function bodyPoint(out) {
    _wc.copy(wp[SPINE]).add(wp[CHEST]).multiplyScalar(0.5);
    return toWorld(_wc, out || new THREE.Vector3());
  }

  function die(dirX, dirZ, force) {
    if (!alive) return;
    // a sixth body: the oldest of the five lying goes (its blood with it)
    corpsesOnDeath(id);
    if (switchTo) { fitWeapon(switchTo[0], switchTo[1], switchTo[2]); switchTo = null; }
    switchT = -1;
    fellIn = corpseEra;
    dieArgs[0] = dirX; dieArgs[1] = dirZ; dieArgs[2] = force;
    alive = false;
    deadT = 0;
    settled = false;
    const k = clamp(force === undefined ? 1 : force, 0.3, 3);
    let hx = dirX || 0;
    let hz = dirZ || 0;
    const hl = Math.hypot(hx, hz);
    if (hl < 1e-4) { hx = Math.sin(S.yaw); hz = Math.cos(S.yaw); } else { hx /= hl; hz /= hl; }
    ragPoints(ragPos);
    for (let i = 0; i < BONES; i++) {
      const f = FRAMES[i];
      dKey[f[0]].copy(frameQ(ragPos, f, _q)).invert().multiply(wq[f[0]]);
    }
    gunDrops = !!gun;
    if (gun) {
      frameQ(ragPos, GUN_FRAME, _q);
      dGunKey.copy(_q).invert().multiply(gunQ);
      dGunOff.copy(gunPos).sub(_vA.fromArray(ragPos, RP.GUN_B * 3)).applyQuaternion(_q2.copy(_q).invert());
    }
    // to the world, and the velocities: the body's own run, the bullet's push high on the trunk, the knees
    // giving way and the hips dropping, a little of this death's own
    const c = Math.cos(S.yaw);
    const sn = Math.sin(S.yaw);
    const wvx = (vx * c + vz * sn) * scale * 0.9;
    const wvz = (-vx * sn + vz * c) * scale * 0.9;
    const fwx = -sn;
    const fwz = -c;
    const side = (rnd() - 0.5) * 0.9;
    for (let i = 0; i < RAG_POINTS; i++) {
      const x = ragPos[i * 3] * scale;
      const z = ragPos[i * 3 + 2] * scale;
      ragPos[i * 3] = S.x + x * c + z * sn;
      ragPos[i * 3 + 1] = S.y + ragPos[i * 3 + 1] * scale;
      ragPos[i * 3 + 2] = S.z - x * sn + z * c;
      const push = PUSH[i] * k * 2.1;
      let px = wvx + hx * push + fwz * side * PUSH[i];
      let py = 0;
      let pz = wvz + hz * push - fwx * side * PUSH[i];
      if (i === RP.KN_L || i === RP.KN_R) { px += fwx * 0.5; pz += fwz * 0.5; py -= 0.15; }
      if (i === RP.PELVIS || i === RP.HIP_L || i === RP.HIP_R) py -= 0.3;
      if (i >= RP.GUN_B) { py += 0.7 + rnd() * 0.4; px += (rnd() - 0.5) * 0.6; pz += (rnd() - 0.5) * 0.6; }
      ragVel[i * 3] = px; ragVel[i * 3 + 1] = py; ragVel[i * 3 + 2] = pz;
    }
    const world = worldOf ? worldOf() : null;
    let floorY = S.y;
    if (!world && groundAt) {
      const g = groundAt(S.x, S.y + 0.3, S.z);
      if (Number.isFinite(g)) floorY = g;
    }
    rag.start(ragPos, ragVel, { world, floorY, gun: gunDrops, radii: built.variant.rag });
  }

  function poseDead(dt) {
    if (settled) return;
    deadT += dt;
    const moving = rag.step(dt);
    // the points back into root space
    const c = Math.cos(S.yaw);
    const sn = Math.sin(S.yaw);
    const P = rag.p;
    for (let i = 0; i < RAG_POINTS; i++) {
      const rx = (P[i * 3] - S.x) / scale;
      const rz = (P[i * 3 + 2] - S.z) / scale;
      cur[i * 3] = rx * c - rz * sn;
      cur[i * 3 + 1] = (P[i * 3 + 1] - S.y) / scale;
      cur[i * 3 + 2] = rx * sn + rz * c;
    }
    for (let i = 0; i < BONES; i++) {
      const f = FRAMES[i];
      wq[f[0]].multiplyQuaternions(frameQ(cur, f, _q), dKey[f[0]]);
      wp[i].fromArray(cur, i * 3);
    }
    if (gunDrops && gun) {
      frameQ(cur, GUN_FRAME, _q);
      gunQ.multiplyQuaternions(_q, dGunKey);
      gunPos.copy(dGunOff).applyQuaternion(_q).add(_vA.fromArray(cur, RP.GUN_B * 3));
    }
    if (!moving) settled = true;
  }

  function revive() {
    // the body that fell stays (also the player's own, hidden by the time it comes back: it was seen falling)
    // only a body that has had time to fall (a ragdoll a moment old still stands half upright)
    if (!alive && deadT > 0.7 && root.parent && fellIn === corpseEra) makeCorpse();
    else if (!alive && lifeTag >= 0 && corpseHook) corpseHook(lifeTag);   // no body left: its blood goes now
    clearWounds();
    alive = true;
    settled = false;
    first = true;
    kick.x = kick.v = 0;
    shotT = 0;
    land.x = land.v = 0;
    reloadT = -1;
    rag.frozen = true;
  }

  // The body that was lying here stays as a copy (its own bones, the same mesh data) while this soldier
  // comes back somewhere else.
  function makeCorpse() {
    const cb = [];
    for (let i = 0; i < BONES; i++) {
      const b = new THREE.Bone();
      b.position.copy(bones[i].position);
      b.quaternion.copy(bones[i].quaternion);
      cb.push(b);
      if (PARENT[i] >= 0) cb[PARENT[i]].add(b);
    }
    const cm = new THREE.SkinnedMesh(mesh.geometry, mesh.material);
    cm.name = 'soldier-corpse';
    cm.add(cb[PELVIS]);
    cm.bind(new THREE.Skeleton(cb, skeleton.boneInverses), mesh.bindMatrix);
    // a body on the floor throws next to no shadow worth the draw (and there may be dozens of them)
    cm.castShadow = false;
    cm.receiveShadow = true;
    // the sphere round the body as it lies (the standing one leaves a fallen arm outside it)
    _wc.set(0, 0, 0);
    for (let i = 0; i < BONES; i++) _wc.add(wp[i]);
    _wc.multiplyScalar(1 / BONES);
    let reach = 0;
    for (let i = 0; i < BONES; i++) reach = Math.max(reach, wp[i].distanceTo(_wc));
    cm.boundingSphere = new THREE.Sphere(_wc.clone(), reach + 0.45);
    cm.boundingBox = mesh.boundingBox.clone();
    const inner = new THREE.Group();
    inner.scale.setScalar(scale);
    inner.add(cm);
    if (gun && gunDrops) {
      const g = gun.root.clone();
      g.traverse((o) => { o.castShadow = false; });
      inner.add(g);
    }
    // its wounds as they are now, kept with it
    let wm = null;
    if (wounds.length) {
      writeWounds();
      const g = woundGeometry(WOUND_MAX);
      for (const key of ['position', 'normal', 'uv', 'color']) g.attributes[key].array.set(woundGeo.attributes[key].array);
      g.setDrawRange(0, Math.min(wounds.length, WOUND_MAX) * 6);
      g.computeBoundingSphere();
      wm = new THREE.Mesh(g, woundMaterial());
      wm.name = 'corpse-wounds';
      wm.renderOrder = 1;
      inner.add(wm);
    }
    const group = new THREE.Group();
    group.name = 'corpse';
    group.position.copy(root.position);
    group.rotation.y = root.rotation.y;
    group.add(inner);
    root.parent.add(group);
    const entry = { group, skeleton: cm.skeleton, born: performance.now() / 1000, y: group.position.y, owner: id, tag: lifeTag, sinkAt: -1, live: 2, wounds: wm, mesh: cm, model,
      // what a round that meets it needs: its joints as it lies
      inner, scale, S: { x: S.x, y: S.y, z: S.z, yaw: S.yaw }, wp: wp.map((v) => v.clone()), wq: wq.map((q) => q.clone()), headMid: headMid.clone(), woundN: wounds.length };
    // a body lying still keeps its bones' matrices: they are written again only while it moves (sinking)
    const sk = cm.skeleton;
    const write = sk.update.bind(sk);
    sk.update = () => {
      if (entry.live > 0) {
        entry.live--;
        write();
      }
    };
    if (faceOn) {
      const fw = faceW.clone();
      const fn = faceN.clone();
      cm.onBeforeRender = (renderer, scene, camera) => queueFace(camera, fw.x, fw.y + group.position.y - entry.y, fw.z, fn.x, fn.y, fn.z);
    }
    corpses.push(entry);
    if (corpses.length > CORPSE_MAX) {
      let oldest = null;
      for (const c of corpses) if (c.sinkAt < 0 && (!oldest || c.born < oldest.born)) oldest = c;
      if (oldest) corpseGoes(oldest);
    }
  }

  function update(dt) {
    const step = clamp(dt || 0, 0, 0.1);
    if (!model && modelSeen !== modelRev()) dress();
    if (model) {
      const g = lodFor(model, S.x, S.y + 1, S.z);
      if (g !== mesh.geometry) mesh.geometry = g;
    }
    if (HANDHELD) {
      const throws = Math.hypot(S.x - eye.x, S.y - eye.y, S.z - eye.z) < SHADOW_FAR;
      mesh.castShadow = throws;
      if (gun && (gun !== gunSeen || throws !== gunThrows)) {
        gunSeen = gun;
        gunThrows = throws;
        gun.root.traverse((m) => {
          if (!m.isMesh) return;
          if (m.userData.throws === undefined) m.userData.throws = m.castShadow;
          m.castShadow = throws && m.userData.throws;
        });
      }
    }
    time += step;
    tickCorpses();
    root.position.set(S.x, S.y, S.z);
    root.rotation.y = S.yaw;
    if (alive) poseAlive(step);
    else poseDead(step);
    // An arm bone whose shoulder moved by reach is written from wp; the rest keep their bones' lengths.
    writeBones();
    // wounds follow the bones while the body moves, and soak and dry for a while after the last one
    if (wounds.length && (alive || !settled || woundsDirty || time - woundLast < 14)) writeWounds();
    if (gun) {
      gun.root.position.copy(gunPos);
      gun.root.quaternion.copy(gunQ);
    }
    // the face, for the lens's mosaic
    toWorld(tmp.set(HEAD_FACE[0] - REST[HEAD][0], HEAD_FACE[1] - REST[HEAD][1] - (model ? 0.029 : 0), HEAD_FACE[2] - REST[HEAD][2]).applyQuaternion(wq[HEAD]).add(wp[HEAD]), faceW);
    tmp.set(0, 0, -1).applyQuaternion(wq[HEAD]);
    const c = Math.cos(S.yaw);
    const sn = Math.sin(S.yaw);
    faceN.set(tmp.x * c + tmp.z * sn, tmp.y, -tmp.x * sn + tmp.z * c);
  }

  // ---- world queries
  function toWorld(v, out) {
    const c = Math.cos(S.yaw);
    const s = Math.sin(S.yaw);
    const x = v.x * scale;
    const z = v.z * scale;
    return out.set(S.x + x * c + z * s, S.y + v.y * scale, S.z - x * s + z * c);
  }
  // Something worn on the back (the charge): hung on the chest bone, so it moves with the body to the hair. Its own y axis
  // points away from the back, its -z up. The back is where the kit of this very body ends.
  let backZ = -1;
  function wearOnBack(obj) {
    if (backZ < 0) {
      const p = mesh.geometry.attributes.position;
      backZ = 0.12;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        if (y > 1.1 && y < 1.4 && Math.abs(p.getX(i)) < 0.17) backZ = Math.max(backZ, p.getZ(i));
      }
      backZ = Math.min(backZ, 0.4);
    }
    if (obj.parent !== bones[CHEST]) bones[CHEST].add(obj);
    obj.position.set(0, 1.235 - REST[CHEST][1], backZ - 0.03 - REST[CHEST][2]);
    obj.rotation.set(PI / 2, 0, 0);
    obj.scale.setScalar(0.85);
  }
  function headPos(out) {
    return toWorld(headMid, out || new THREE.Vector3());
  }
  function muzzlePos(out) {
    const o = out || new THREE.Vector3();
    if (!gun) return toWorld(tmp.set(0, 1.35, -0.4), o);
    return toWorld(gunPoint(gun.muzzle.position, tmp), o);
  }
  function muzzleDir(out) {
    const o = out || new THREE.Vector3();
    tmp.set(0, 0, -1).applyQuaternion(gunQ);
    const c = Math.cos(S.yaw);
    const s = Math.sin(S.yaw);
    return o.set(tmp.x * c + tmp.z * s, tmp.y, -tmp.x * s + tmp.z * c);
  }

  function hitTest(ox, oy, oz, dx, dy, dz, maxT, out) {
    const t = rayBody(S, scale, wp, headMid, ox, oy, oz, dx, dy, dz);
    if (t < 0) return false;
    const zone = _zone;
    if (maxT !== undefined && t > maxT) return false;
    if (out) {
      out.t = t;
      out.zone = zone;
      out.x = ox + dx * t;
      out.y = oy + dy * t;
      out.z = oz + dz * t;
    }
    return true;
  }

  // ---- the face: the lens covers it with a square mosaic (engine/post.js) while the body is drawn
  let faceOn = false;
  let headHidden = false;
  const faceW = new THREE.Vector3(0, 1.66, 0);
  const faceN = new THREE.Vector3(0, 0, -1);
  function setCensor(on) {
    faceOn = !!on;
  }
  mesh.onBeforeRender = (renderer, scene, camera) => {
    if (faceOn && !headHidden) queueFace(camera, faceW.x, faceW.y, faceW.z, faceN.x, faceN.y, faceN.z);
  };

  // Where the eyes are and how the head is turned, in the world: a camera put there sees what the head sees.
  function eyeView(pos, quat) {
    toWorld(tmp.set(0, 0.11, -0.055).applyQuaternion(wq[HEAD]).add(wp[HEAD]), pos);
    if (quat) quat.setFromAxisAngle(UP, S.yaw).multiply(wq[HEAD]);
    return pos;
  }

  // The weapon light on the gun's right rail, a hand back from the muzzle, and where it points.
  function lightPose(pos, dir) {
    if (!gun) return false;
    muzzleDir(dir);
    muzzlePos(pos);
    tmp.set(1, 0, 0).applyQuaternion(gunQ);
    const c = Math.cos(S.yaw);
    const sn = Math.sin(S.yaw);
    pos.addScaledVector(dir, -0.15 * scale);
    pos.x += (tmp.x * c + tmp.z * sn) * 0.028 * scale;
    pos.y += tmp.y * 0.028 * scale - 0.012 * scale;
    pos.z += (-tmp.x * sn + tmp.z * c) * 0.028 * scale;
    return true;
  }

  function dispose() {
    if (root.parent) root.parent.remove(root);
    // the body's geometry is shared (bodyOf): it stays
    skeleton.dispose();
    woundGeo.dispose();
    if (gun) gun.dispose();
  }

  const soldier = {
    root,
    mesh,
    setWeapon,
    setState,
    update,
    fire() {
      if (!alive) return;
      kick.v += 16;
      // whatever the body was doing with it, this round leaves along the sights
      shotT = SHOT_HOLD;
      if (soft.aim.x < 0.85) { soft.aim.x = 0.85; soft.aim.v = 0; }
      if (soft.fire.x < 0.85) { soft.fire.x = 0.85; soft.fire.v = 0; }
    },
    reload(seconds) {
      if (!alive) return;
      reloadT = 0;
      reloadDur = Math.max(0.3, seconds || 2);
    },
    die,
    revive,
    wound,
    woundPoint,
    bodyPoint,
    headPos,
    wearOnBack,
    muzzlePos,
    muzzleDir,
    hitTest,
    setCensor,
    eyeView,
    lightPose,
    setHeadHidden(on) {
      headHidden = !!on;
      // the neck goes too: what it shares with the jaw would otherwise fold up in front of the lens
      bones[NECK].scale.setScalar(headHidden ? 0.001 : 1);
    },
    dispose,
    onStep: null,
    team,
    get triangles() { return Math.round(built.triangles); },
    get model() { return model ? model.id : ''; },
    get gun() { return gun; },
    get alive() { return alive; },
    get settled() { return !alive && settled; },
    get deadTime() { return alive ? 0 : deadT; },
    get stepPhase() { return phase; },
    get id() { return id; },
    get wounded() { return wounds.length > 0; },
    // the tag of this life (main.js: the owner of its blood): its body keeps it when it is left lying
    get lifeTag() { return lifeTag; },
    set lifeTag(v) { lifeTag = Number.isInteger(v) ? v : -1; },
  };
  // a first pose, so the body is right before the first update
  update(0);
  return soldier;
}
