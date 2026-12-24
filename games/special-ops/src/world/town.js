// town.js: the kinds of object an old desert town is made of, for world/props.js.
//
// Exports
//   townKinds({ makeKit, rng, sizeOf, cardGeo }) -> { kind: (obj, libs) -> [part] }   added to the builders of props.js
//   farTown(height, opts) -> [part]      the town and the hills' houses that only the horizon shows; height(x, z)
//
// Everything is in the object's own frame: the centre of its foot at the origin, X obj.s[0], Y obj.s[1], Z obj.s[2].
// obj.v is a string of hints, "key:value,key:value"; it is also what tells one shape from another in the cache.
//   house      s = the collision box. v: n (seed), f (faces to dress: any of n s e w), st (0 plain, 1 merlons, 2 broken
//              top), c (wall tint), dd (colour of the painted foot, or none), up (1: a room on the roof)
//   townwall   s; the same wall with a clay coping, both faces
//   archgate   s = [length, height over the springing, thickness]; a pointed arch through it. v: r (height of the arch)
//   awning     s = [x, sag, z], hung from its four corners; tint. v: p (poles down to the ground: their length)
//   cloths     s = [length of the line, drop, _], a line of drying cloth along X; v: n
//   jar, vat, kiln, fountain, well      turned things
//   palm, scrub, rubble, drift          what grows and what falls
//   paving     s = [x, _, z]: flagstones laid one by one, missing here and there
//   wire       v: x, y, z (the other end, from the first), s (sag)
//   tarp       s: a stack of crates under a tied sheet
//   sign       s = [w, h, _], facing +Z. v: k (a cell of the sign sheet), b (1: on a board)
//   car        a small old saloon, 4.1 m along X

import { THREE } from '../three.js';
import * as G from '../engine/geo.js';

const PI = Math.PI;
const WOODS = ['#5f8580', '#567690', '#7d6a4c', '#6f7f5e', '#8a5f44'];
const CLAY = '#b89468';
const DARK = '#15120f';
// What sits in an opening is inside the wall's collision box, where the light baker sees nothing.
const RECESS = { bake: 'none', value: 0.68 };
const ROOF = { bake: 'none', value: 0.96 };

function hints(obj) {
  const o = {};
  for (const part of String(obj.v || '').split(',')) {
    const i = part.indexOf(':');
    if (i > 0) o[part.slice(0, i)] = part.slice(i + 1);
  }
  return o;
}

const lin = (hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};

// A slow field for hand-made walls: the same at the same place, so faces that meet stay joined.
function wob(x, y, z, s) {
  return 0.5 * Math.sin(x * 1.31 + s + 1.7 * Math.sin(z * 0.83 + y * 0.6)) + 0.32 * Math.sin(z * 1.77 - s * 1.3 + y * 1.1 + x * 0.4) + 0.18 * Math.sin(x * 3.9 + y * 2.7 - z * 3.3 + s * 2);
}

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Triangles with a colour at every corner.
function wallBuf() {
  const P = [];
  const N = [];
  const U = [];
  const C = [];
  const I = [];
  return {
    P, N, U, C, I,
    // four corners in any order round, the way they face, and their uv and colours
    quad(a, b, c, d, n, uv, cols) {
      const k = P.length / 3;
      P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      for (let i = 0; i < 4; i++) {
        N.push(n[0], n[1], n[2]);
        U.push(uv[i][0], uv[i][1]);
        const q = cols[i] || cols[0];
        C.push(q[0], q[1], q[2]);
      }
      const ux = b[0] - a[0];
      const uy = b[1] - a[1];
      const uz = b[2] - a[2];
      const vx = c[0] - a[0];
      const vy = c[1] - a[1];
      const vz = c[2] - a[2];
      const s = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2];
      if (s >= 0) I.push(k, k + 1, k + 2, k, k + 2, k + 3);
      else I.push(k, k + 2, k + 1, k, k + 3, k + 2);
    },
    // push everything about by the slow field
    wobble(amount, seed) {
      for (let i = 0; i < P.length; i += 3) {
        const x = P[i];
        const y = P[i + 1];
        const z = P[i + 2];
        P[i] += amount * wob(z, y, x, seed);
        P[i + 2] += amount * wob(x, y, z, seed + 4);
      }
    },
    geo() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2));
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3));
      g.setIndex(I);
      return g;
    },
    get size() { return I.length; },
  };
}

const part = (geo, mat, bake, o) => Object.assign({ geo, mat, tint: null, cast: true, uv: false, bake: bake || 'vertex' }, o || {});

// ---- a wall face with openings -------------------------------------------------------------------------------------
// f: { o: origin (bottom left), u: along, n: out }; w wide from y0 to y1; holes [{ x, y, w, h, arch (rise), d (depth),
// open (nothing behind it) }]; color(x, y) -> [r, g, b] of a point of the face.
function face(buf, inner, f, w, y0, y1, holes, color, seg, rows) {
  const at = (x, y, d) => [f.o[0] + f.u[0] * x - f.n[0] * (d || 0), f.o[1] + y, f.o[2] + f.u[2] * x - f.n[2] * (d || 0)];
  const uo = f.uv || 0;
  const xs = [0, w];
  const ys = [y0, y1];
  for (let i = 1; i < Math.ceil(w / seg); i++) xs.push(w * i / Math.ceil(w / seg));
  for (const r of rows) if (r > y0 + 0.02 && r < y1 - 0.02) ys.push(r);
  for (const h of holes) {
    xs.push(h.x, h.x + h.w);
    ys.push(h.y, h.y + h.h);
  }
  const tidy = (list, lo, hi) => {
    list.sort((a, b) => a - b);
    const out = [];
    for (const v of list) if (v >= lo - 1e-6 && v <= hi + 1e-6 && (!out.length || v - out[out.length - 1] > 0.004)) out.push(v);
    return out;
  };
  const X = tidy(xs, 0, w);
  const Y = tidy(ys, y0, y1);
  const cell = (xa, ya, xb, yb) => {
    const m = [(xa + xb) / 2, (ya + yb) / 2];
    buf.quad(at(xa, ya), at(xb, ya), at(xb, yb), at(xa, yb), f.n, [[xa + uo, ya], [xb + uo, ya], [xb + uo, yb], [xa + uo, yb]],
      [color(xa, ya, m[1]), color(xb, ya, m[1]), color(xb, yb, m[1]), color(xa, yb, m[1])]);
  };
  for (let i = 0; i < X.length - 1; i++) {
    const mx = (X[i] + X[i + 1]) / 2;
    for (let j = 0; j < Y.length - 1; j++) {
      const my = (Y[j] + Y[j + 1]) / 2;
      if (holes.some((h) => mx > h.x && mx < h.x + h.w && my > h.y && my < h.y + h.h)) continue;
      cell(X[i], Y[j], X[i + 1], Y[j + 1]);
    }
  }
  for (const h of holes) {
    const line = [[h.x, h.y]];
    if (h.arch) {
      const n = 12;
      const sp = h.y + h.h - h.arch;
      const arcY = (t) => sp + h.arch * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 1.45)), 0.6);
      for (let i = 0; i <= n; i++) {
        const t = -Math.cos(i / n * PI);
        line.push([h.x + h.w * (t + 1) / 2, arcY(t)]);
      }
      const top = h.y + h.h;
      for (let i = 1; i < line.length - 1; i++) {
        const a = line[i];
        const b = line[i + 1];
        const c = color((a[0] + b[0]) / 2, top, top);
        buf.quad(at(a[0], a[1]), at(b[0], b[1]), at(b[0], top), at(a[0], top), f.n, [[a[0] + uo, a[1]], [b[0] + uo, b[1]], [b[0] + uo, top], [a[0] + uo, top]], [c]);
      }
    } else {
      line.push([h.x, h.y + h.h], [h.x + h.w, h.y + h.h]);
    }
    line.push([h.x + h.w, h.y]);
    if (h.y > 0.05) line.push([h.x, h.y]);
    let run = 0;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i];
      const b = line[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 1e-5) continue;
      const nx = (b[1] - a[1]) / l;
      const ny = -(b[0] - a[0]) / l;
      const c = color(a[0], a[1], a[1]).map((v) => v * 0.9);
      (h.open ? buf : inner).quad(at(a[0], a[1]), at(b[0], b[1]), at(b[0], b[1], h.d), at(a[0], a[1], h.d), [f.u[0] * nx, ny, f.u[2] * nx],
        [[run, 0], [run + l, 0], [run + l, h.d], [run, h.d]], [c]);
      run += l;
    }
  }
}

// The colour of a wall: its tint, a painted foot, dirt that climbs from the ground and runs from the top.
function wallPaint(tint, foot, footH, h, seed) {
  const t = lin(tint);
  const d = foot ? lin(foot) : t;
  return (x, y, my) => {
    const base = my < footH ? d : t;
    const n = wob(x * 1.4, y * 0.7, seed, seed);
    const low = smooth(1.15 + 0.5 * n, 0.0, y);
    const top = smooth(h - 1.5, h, y) * (0.5 + 0.5 * Math.sin(x * 3.1 + seed) * Math.sin(x * 1.3 + 2 * seed));
    const k = (1 + 0.1 * n) * (1 - 0.42 * low) * (1 - 0.22 * top);
    return [base[0] * k, base[1] * k * (1 - 0.05 * low), base[2] * k * (1 - 0.12 * low)];
  };
}

const ROWS = [0.18, 0.5, 1.0, 1.7, 2.6, 3.6, 4.7, 5.9, 7.2];
const FACES = {
  s: (x, z) => ({ o: [-x / 2, 0, z / 2], u: [1, 0, 0], n: [0, 0, 1], w: x }),
  n: (x, z) => ({ o: [x / 2, 0, -z / 2], u: [-1, 0, 0], n: [0, 0, -1], w: x }),
  e: (x, z) => ({ o: [x / 2, 0, z / 2], u: [0, 0, -1], n: [1, 0, 0], w: z }),
  w: (x, z) => ({ o: [-x / 2, 0, -z / 2], u: [0, 0, 1], n: [-1, 0, 0], w: z }),
};

// The frame of a face: X along it, Y up, Z out of it.
function faceMatrix(f) {
  return new THREE.Matrix4().makeBasis(new THREE.Vector3(...f.u), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...f.n)).setPosition(f.o[0], f.o[1], f.o[2]);
}

// Smooth shading over a sheet made of single quads: corners at one place share the mean of their normals.
function soften(buf) {
  const at = new Map();
  const key = (i) => Math.round(buf.P[i] * 500) + '|' + Math.round(buf.P[i + 1] * 500) + '|' + Math.round(buf.P[i + 2] * 500);
  for (let i = 0; i < buf.P.length; i += 3) {
    const k = key(i);
    const q = at.get(k) || [0, 0, 0];
    for (let a = 0; a < 3; a++) q[a] += buf.N[i + a];
    at.set(k, q);
  }
  for (let i = 0; i < buf.P.length; i += 3) {
    const q = at.get(key(i));
    const l = Math.hypot(q[0], q[1], q[2]) || 1;
    for (let a = 0; a < 3; a++) buf.N[i + a] = q[a] / l;
  }
  return buf;
}

let lite = false;       // on the two lower tiers small things lose their rounded edges
const timberTmp = new THREE.Color();
function timber(color) {
  const c = timberTmp.set(color);
  const y = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
  // the library's timber is a red brown of its own: pull that out of it
  return new THREE.Color((c.r * 0.6 + y * 0.4) * 1.75, (c.g * 0.6 + y * 0.4) * 2.45, (c.b * 0.6 + y * 0.4) * 3.0);
}

export function townKinds({ makeKit: plainKit, rng, sizeOf, cardGeo }) {
  // The library's timber is dark and multiplies what it is painted with: here a colour means what it looks like.
  const makeKit = () => {
    const kit = plainKit();
    const add = kit.add;
    const box = kit.box;
    kit.box = (mat, color, sx, sy, sz, x, y, z, o) => box(mat, color, sx, sy, sz, x, y, z, lite && o && o.bevel ? Object.assign({}, o, { bevel: 0 }) : o);
    kit.add = (mat, color, geo, m, flags) => add(mat === 'concrete' ? 'stone' : mat, mat === 'wood' ? timber(color) : color, geo, m, flags);
    return kit;
  };
  // a small builder of things on a face
  const onFace = (kit, M) => {
    const t = new THREE.Matrix4();
    return {
      box(mat, color, sx, sy, sz, x, y, z, o) {
        const q = o || {};
        const fl = q.flags || (z < -0.03 ? RECESS : undefined);
        const g = G.boxGeo(sx, sy, sz, { origin: q.center ? 'center' : 'base', bevel: lite ? 0 : q.bevel || 0, skip: q.skip });
        G.scaleUV(g, 1, 1, (x * 7.3) % 3, (y * 5.1) % 3);
        const r = q.rot || [0, 0, 0];
        kit.add(mat, color, g, t.copy(M).multiply(G.trs(x, y, z, r[0], r[1], r[2])), fl);
      },
      geo(mat, color, g, m, flags) { kit.add(mat, color, g, t.copy(M).multiply(m), flags || (m.elements[14] < -0.03 ? RECESS : undefined)); },
      tube(mat, color, path, r, o) {
        const q = o || {};
        kit.add(mat, color, G.tubeGeo(path, r, { radial: q.radial || 4, bend: q.bend || 0, bendSeg: 2 }), t.copy(M), q.flags);
      },
    };
  };
  const shadeOf = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

  // a leaf of a shutter or a louvred door, its bottom left corner on the origin of m
  function louvre(P, color, w, h, m) {
    const b = 0.055;
    const add = (sx, sy, sz, x, y, z, rx) => P.geo('wood', color, G.boxGeo(sx, sy, sz, { origin: 'center' }), m.clone().multiply(G.trs(x, y, z, rx || 0, 0, 0)));
    add(b, h, 0.035, b / 2, h / 2, 0);
    add(b, h, 0.035, w - b / 2, h / 2, 0);
    for (const y of [b / 2, h / 2, h - b / 2]) add(w - 2 * b, b, 0.033, w / 2, y, 0);
    const n = Math.max(4, Math.round(h / 0.1));
    for (let i = 0; i < n; i++) {
      const y = b + (h - 2 * b) * (i + 0.5) / n;
      if (Math.abs(y - h / 2) > b * 0.7) add(w - 2 * b, 0.075, 0.009, w / 2, y, 0, 0.75);
    }
  }

  function windowIn(P, r, h, tint) {
    const cx = h.x + h.w / 2;
    const dark = { flags: { bake: 'none', value: 0.5 } };
    P.box('concrete_dark', DARK, h.w + 0.04, h.h + 0.04, 0.02, cx, h.y, -h.d - 0.02, dark);
    // the stone under it and over it
    if (!h.arch) P.box('wood', '#6a513a', h.w + 0.5, 0.13, 0.12, cx, h.y + h.h + 0.005, -0.06, { bevel: 0.01 });
    P.box('adobe', CLAY, h.w + 0.26, 0.085, 0.26, cx, h.y - 0.08, -0.02, { bevel: 0.02 });
    const k = r();
    const fr = h.h - (h.arch ? h.arch : 0);
    for (const sx of [0, 1]) P.box('wood', tint, 0.06, fr, 0.07, h.x + (sx ? h.w - 0.03 : 0.03), h.y, -h.d + 0.04);
    P.box('wood', tint, h.w, 0.06, 0.07, cx, h.y + fr - 0.06, -h.d + 0.04);
    P.box('wood', tint, h.w, 0.06, 0.07, cx, h.y, -h.d + 0.04);
    if (k < 0.42) {
      // shutters thrown open against the wall, one of them never quite
      const w = h.w / 2 - 0.01;
      louvre(P, tint, w, fr - 0.02, G.trs(h.x - w - 0.02, h.y + 0.01, 0.045, 0, 0, 0));
      louvre(P, tint, w, fr - 0.02, G.trs(h.x + h.w + 0.01, h.y + 0.01, 0.03, 0, -0.15 - r() * 0.7, 0));
      P.box('wood', tint, 0.045, fr, 0.04, cx, h.y, -h.d + 0.05);
      P.box('wood', tint, h.w, 0.035, 0.04, cx, h.y + fr * 0.6, -h.d + 0.05);
    } else if (k < 0.72) {
      const w = h.w / 2 - 0.02;
      louvre(P, tint, w, fr - 0.02, G.trs(h.x + 0.01, h.y + 0.01, -0.07, 0, 0, 0));
      louvre(P, tint, w, fr - 0.02, G.trs(h.x + h.w / 2 + 0.01, h.y + 0.01, -0.07, 0, -r() * 0.12, 0));
    } else {
      // an iron grille
      const n = Math.max(3, Math.round(h.w / 0.15));
      for (let i = 1; i < n; i++) P.box('metal_rust', '#4c443c', 0.018, h.h + (h.arch ? -0.05 : 0), 0.018, h.x + h.w * i / n, h.y, -0.05);
      for (const y of [0.2, 0.5, 0.8]) P.box('metal_rust', '#4c443c', h.w, 0.03, 0.012, cx, h.y + fr * y, -0.05);
      if (h.arch) P.box('wood', tint, 0.05, fr, 0.05, cx, h.y, -h.d + 0.05);
    }
  }

  function doorIn(P, r, h, tint) {
    const cx = h.x + h.w / 2;
    const fr = h.h - (h.arch || 0);
    P.box('concrete_dark', DARK, h.w + 0.04, h.h + 0.04, 0.02, cx, 0, -h.d - 0.03, { flags: { bake: 'none', value: 0.5 } });
    for (const sx of [0, 1]) P.box('wood', shadeOf(tint, 0.8), 0.09, fr, 0.1, h.x + (sx ? h.w - 0.045 : 0.045), 0, -h.d + 0.05, { bevel: 0.006 });
    P.box('wood', shadeOf(tint, 0.8), h.w, 0.1, 0.1, cx, fr - 0.1, -h.d + 0.05, { bevel: 0.006 });
    const n = h.w > 1.6 ? 2 : 1;
    const w = (h.w - 0.18) / n;
    for (let i = 0; i < n; i++) {
      const x0 = h.x + 0.09 + w * i;
      const planks = Math.max(3, Math.round(w / 0.17));
      for (let j = 0; j < planks; j++) P.box('wood', shadeOf(tint, 0.85 + r() * 0.25), w / planks - 0.006, fr - 0.12, 0.045, x0 + w * (j + 0.5) / planks, 0.015, -h.d + 0.03);
      for (const y of [0.3, fr * 0.5, fr - 0.42]) P.box('metal_rust', '#4c443c', w - 0.03, 0.06, 0.012, x0 + w / 2, y, -h.d + 0.058);
      for (const y of [0.33, fr * 0.5 + 0.03, fr - 0.39]) for (let j = 0; j < planks; j++) P.box('metal_rust', '#5a5046', 0.028, 0.028, 0.018, x0 + w * (j + 0.5) / planks, y - 0.014, -h.d + 0.068);
      P.geo('metal_rust', '#5a5046', G.tubeGeo(Array.from({ length: 10 }, (q, a) => [Math.cos(a / 10 * PI * 2) * 0.06, Math.sin(a / 10 * PI * 2) * 0.06, 0]), 0.009, { radial: 4, closed: true }), G.trs(i ? x0 + 0.1 : x0 + w - 0.1, 1.02, -h.d + 0.085));
    }
    if (h.arch) {
      // a lattice in the head of the arch
      for (let i = 1; i < 9; i++) P.box('wood', shadeOf(tint, 0.8), 0.022, h.arch * 0.96 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(i / 4.5 - 1), 1.45)), 0.6), 0.02, h.x + h.w * i / 9, fr, -h.d + 0.07);
      for (const y of [0.3, 0.6]) P.box('wood', shadeOf(tint, 0.8), h.w * (1 - y * 0.75), 0.022, 0.02, cx, fr + h.arch * y, -h.d + 0.07);
    }
    P.box('concrete', '#cdbb9b', h.w + 0.5, 0.07, 0.42, cx, 0, 0.16, { bevel: 0.02, skip: ['-y'] });
  }

  // what hangs on a wall between the openings
  function hangings(P, r, w, h, holes, seed) {
    const free = (x, y, rx, ry) => x > rx && x < w - rx && y + ry < h - 0.9 && holes.every((o) => x + rx < o.x - 0.12 || x - rx > o.x + o.w + 0.12 || y - ry > o.y + o.h + 0.2 || y + ry < o.y - 0.15);
    // cables along the wall, drooping between their clips
    if (w > 4 && r() < 0.75) {
      const y = Math.min(h - 1.25, 3.25 + r() * 0.5);
      for (let c = 0; c < 1 + (r() < 0.5); c++) {
        const path = [];
        const n = Math.ceil(w / 0.8);
        for (let i = 0; i <= n; i++) path.push([0.06 + (w - 0.12) * i / n, y + c * 0.06 - (i % 2 ? 0.05 + 0.05 * r() : 0), 0.03]);
        P.tube('rubber', c ? '#3a3835' : '#1d1c1b', path, 0.011, { radial: 4 });
      }
      for (let i = 0; i < 3; i++) {
        const x = 0.6 + r() * (w - 1.2);
        if (free(x, 2.6, 0.1, 0.6)) P.tube('rubber', '#1d1c1b', [[x, y, 0.03], [x + 0.03, 1.6, 0.025], [x, 1.45, 0.02]], 0.009);
      }
    }
    // rain spouts under the roof
    for (let x = 1.6 + r(); x < w - 1; x += 3.4 + r() * 2) P.geo('metal_rust', '#7d6a58', G.cylGeo(0.05, 0.5, { seg: 8 }), G.trs(x, h - 0.72, -0.05, PI / 2 + 0.12, 0, 0));
    for (let i = 0; i < w / 3.2; i++) {
      const x = 0.7 + r() * (w - 1.4);
      const k = r();
      if (k < 0.2 && free(x, 2.95, 0.5, 0.4)) {
        // an air conditioner on its brackets, and the damp under it
        P.box('metal_painted', '#c3beb0', 0.86, 0.56, 0.32, x, 2.65, 0.2, { bevel: 0.015 });
        P.geo('plastic', '#141414', G.cylGeo(0.2, 0.01, { seg: 16 }), G.trs(x - 0.13, 2.93, 0.36, PI / 2, 0, 0));
        for (let j = -3; j <= 3; j++) P.box('metal_painted', '#b7b2a4', 0.4 * Math.sqrt(1 - j * j / 14), 0.008, 0.008, x - 0.13, 2.93 + j * 0.05, 0.375);
        for (let j = 0; j < 6; j++) P.box('metal_painted', '#8f8b80', 0.16, 0.015, 0.01, x + 0.27, 2.75 + j * 0.06, 0.362);
        for (const s of [-1, 1]) P.box('metal_rust', '#574c42', 0.04, 0.04, 0.4, x + s * 0.32, 2.61, 0.19);
        P.tube('plastic', '#8f8b80', [[x + 0.36, 2.7, 0.1], [x + 0.5, 2.7, 0.05], [x + 0.5, 3.4, 0.03]], 0.016, { bend: 0.05 });
      } else if (k < 0.38 && free(x, 2.5, 0.2, 0.3)) {
        // a lamp under a tin shade
        P.tube('metal_rust', '#3f3a35', [[x, 2.5, 0], [x, 2.72, 0.1], [x, 2.7, 0.34], [x, 2.62, 0.36]], 0.014, { bend: 0.07 });
        P.geo('metal_painted', '#4d6a64', G.latheGeo([[0.03, 0.14], [0.05, 0.1], [0.17, 0.0], [0.155, 0.0], [0.04, 0.08]], { seg: 12 }), G.trs(x, 2.48, 0.36));
        P.geo('glass', '#f2ead2', G.cylGeo(0.035, 0.08, { seg: 8 }), G.trs(x, 2.47, 0.36));
      } else if (k < 0.5 && free(x, 1.5, 0.25, 0.4)) {
        // a meter box
        P.box('metal_painted', '#8f9384', 0.34, 0.46, 0.14, x, 1.25, 0.07, { bevel: 0.01 });
        P.box('metal_rust', '#5f5a50', 0.28, 0.4, 0.01, x, 1.28, 0.142);
        P.tube('metal_bare', '#8b8a86', [[x, 1.7, 0.05], [x, 3.0, 0.04]], 0.016);
      } else if (k < 0.62 && free(x, 1.6, 0.5, 0.5)) {
        P.sign('paper', 0.95, 0.95, x, 1.15);
      } else if (k < 0.7 && free(x, 2.2, 0.25, 0.25)) {
        // a vent of pierced clay
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) P.box('concrete_dark', DARK, 0.08, 0.08, 0.012, x + a * 0.13, 2.6 + b * 0.13, 0.002, { rot: [0, 0, PI / 4], center: true });
      }
    }
  }

  function roofGear(kit, r, X, Z, y, seedN) {
    const n = Math.max(1, Math.round(X * Z / 26));
    for (let i = 0; i < n; i++) {
      const x = (r() - 0.5) * (X - 1.6);
      const z = (r() - 0.5) * (Z - 1.6);
      const k = r();
      if (k < 0.34) {
        // a dish, all of them looking the same way
        const M = G.trs(x, y + 0.75, z, 0, 0.7 + r() * 0.2, 0);
        const P = onFace(kit, M);
        const prof = [];
        for (let a = 0; a <= 6; a++) prof.push([0.62 * a / 6 + 0.001, 0.17 * (a / 6) * (a / 6)]);
        for (let a = 6; a >= 0; a--) prof.push([0.62 * a / 6 + 0.0005, 0.17 * (a / 6) * (a / 6) - 0.014]);
        P.geo('metal_painted', r() < 0.3 ? '#8d8a80' : '#d6d2c4', G.latheGeo(prof, { seg: 20 }), G.trs(0, 0, 0.1, 0.85, 0, 0));
        P.tube('metal_rust', '#6d665c', [[0, -0.75, 0], [0, 0, 0], [0, 0.05, 0.1]], 0.026, { radial: 6 });
        P.tube('metal_rust', '#6d665c', [[0, -0.28, 0.45], [0, 0.36, 0.66]], 0.011);
        P.box('plastic', '#cfcabc', 0.07, 0.07, 0.13, 0, 0.33, 0.66);
      } else if (k < 0.66) {
        const h = 2.2 + r() * 1.8;
        const yaw = r() * 3;
        const P = onFace(kit, G.trs(x, y, z, (r() - 0.5) * 0.06, yaw, (r() - 0.5) * 0.06));
        P.tube('metal_rust', '#6d665c', [[0, 0, 0], [0, h, 0]], 0.017, { radial: 5 });
        P.tube('metal_bare', '#a5a5a0', [[-0.7, h - 0.2, 0], [0.8, h - 0.2, 0]], 0.009);
        for (let a = 0; a < 7; a++) P.tube('metal_bare', '#a5a5a0', [[-0.65 + a * 0.22, h - 0.2, -0.36 + a * 0.035], [-0.65 + a * 0.22, h - 0.2, 0.36 - a * 0.035]], 0.006, { radial: 3 });
      } else if (k < 0.82) {
        kit.add('plastic', '#54667a', G.latheGeo([[0, 0], [0.5, 0], [0.52, 0.06], [0.52, 0.34], [0.5, 0.36], [0.52, 0.38], [0.52, 0.72], [0.5, 0.74], [0.52, 0.76], [0.5, 1.02], [0.3, 1.14], [0.18, 1.15], [0.18, 1.22], [0, 1.22]], { seg: 18 }), G.trs(x, y + 0.35, z));
        for (const s of [-1, 1]) kit.box('wood', '#6a513a', 1.1, 0.35, 0.16, x, y, z + s * 0.3);
      } else {
        for (let a = 0; a < 5; a++) kit.box('wood', '#8a7050', 1.5 + r(), 0.035, 0.14, x, y + a * 0.037, z + (r() - 0.5) * 0.4, { rot: [0, r() * 0.5, 0] });
      }
    }
  }

  // the top of a wall: blocks of clay in a row, whole, stepped or fallen
  function crown(kit, r, f, w, h, style, tint) {
    const P = onFace(kit, faceMatrix(f));
    const soft = { bevel: 0.035, skip: ['-y'], flags: ROOF };
    if (style === 1) {
      const n = Math.max(2, Math.round(w / 1.25));
      for (let i = 0; i < n; i++) {
        const x = w * (i + 0.5) / n;
        if (r() < 0.08) continue;
        const q = 0.94 + r() * 0.1;
        P.box('adobe', tint, 0.82 * q, 0.2, 0.3, x, h, -0.15, soft);
        P.box('adobe', tint, 0.54 * q, 0.18, 0.28, x, h + 0.19, -0.15, soft);
        P.box('adobe', tint, 0.26 * q, 0.2 * q, 0.26, x, h + 0.36, -0.15, soft);
      }
      P.box('adobe', tint, w, 0.1, 0.42, w / 2, h - 0.08, -0.15, { bevel: 0.03, flags: ROOF });
    } else if (style === 2) {
      let x = 0;
      while (x < w - 0.2) {
        const l = Math.min(w - x, 0.35 + r() * 0.9);
        const t = r() < 0.3 ? 0.05 : 0.1 + r() * 0.34;
        P.box('adobe', shadeOf(tint, 0.88 + r() * 0.14), l + 0.02, t, 0.32, x + l / 2, h - 0.02, -0.155, { bevel: 0.03, flags: ROOF });
        if (r() < 0.35) P.box('adobe', '#a98a66', 0.3, 0.1, 0.17, x + l / 2, h + t - 0.02, -0.14, { bevel: 0.015, rot: [0, r() * 0.5 - 0.25, 0], flags: ROOF });
        x += l;
      }
    } else {
      let x = 0;
      while (x < w - 0.1) {
        const l = Math.min(w - x, 1.4 + r() * 1.4);
        P.box('adobe', shadeOf(tint, 0.94 + r() * 0.1), l - 0.012, 0.13 + r() * 0.02, 0.46, x + l / 2, h - 0.02, -0.16, { bevel: 0.035, rot: [0, 0, (r() - 0.5) * 0.012], flags: ROOF });
        x += l;
      }
    }
  }

  // the dirt that gathers at the foot of a wall, with its stones and dry tufts
  function footing(kit, buf, r, f, w, holes) {
    const c = lin('#cdb58e');
    const n = Math.max(2, Math.ceil(w / 0.55));
    let a = null;
    const at = (x, y, d) => [f.o[0] + f.u[0] * x + f.n[0] * d, y, f.o[2] + f.u[2] * x + f.n[2] * d];
    for (let i = 0; i <= n; i++) {
      const x = w * i / n;
      const door = holes.some((h) => h.y < 0.1 && x > h.x - 0.4 && x < h.x + h.w + 0.4);
      const hh = door ? 0.012 : 0.03 + r() * r() * 0.2;
      const dd = door ? 0.1 : 0.16 + r() * 0.42;
      const b = { x, hh, dd };
      if (a) {
        const ny = 0.86;
        const k = 0.5;
        const nn = [f.n[0] * k, ny, f.n[2] * k];
        const c1 = c.map((v) => v * (0.84 + r() * 0.14));
        buf.quad(at(a.x, a.hh, -0.02), at(b.x, b.hh, -0.02), at(b.x, b.hh * 0.35, b.dd * 0.5), at(a.x, a.hh * 0.35, a.dd * 0.5), nn, [[a.x, 0], [b.x, 0], [b.x, 0.3], [a.x, 0.3]], [c1]);
        buf.quad(at(a.x, a.hh * 0.35, a.dd * 0.5), at(b.x, b.hh * 0.35, b.dd * 0.5), at(b.x, 0.002, b.dd), at(a.x, 0.002, a.dd), [f.n[0] * 0.2, 0.98, f.n[2] * 0.2], [[a.x, 0.3], [b.x, 0.3], [b.x, 0.6], [a.x, 0.6]], [c1, c1, c, c]);
        if (!door && r() < 0.5) {
          const s = 0.03 + r() * r() * 0.13;
          const p = at(a.x + r() * 0.4, 0, 0.08 + r() * 0.5);
          kit.add('adobe', shadeOf('#c4a883', 0.75 + r() * 0.35), G.boxGeo(s * 1.5, s, s * 1.1, { bevel: s * 0.28 }), G.trs(p[0], s * 0.3, p[2], r(), r() * 3, r()));
        }
        if (!door && r() < 0.14) {
          const p = at(a.x + r() * 0.4, 0, 0.12 + r() * 0.2);
          const s = 0.28 + r() * 0.3;
          for (let q = 0; q < 2; q++) kit.add('foliage', '#cfc08a', cardGeo('grass', s, s, G.trs(p[0], -0.01, p[2], 0, q * 1.5 + r(), 0), { sway: 0.4 }), null, { cast: false });
        }
      }
      a = b;
    }
  }

  const signTool = (P, libs) => (name, w, h, x, y, z) => {
    const set = libs && libs.tex ? libs.tex.get('decal_sign') : null;
    const fr = set && set.frames ? set.frames[name] : null;
    if (!fr) return;
    const g = G.plateGeo(w, h, { origin: 'base' });
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, fr.u0 + (fr.u1 - fr.u0) * uv.getX(i) / w, fr.v0 + (fr.v1 - fr.v0) * uv.getY(i) / h);
    P.geo('decal_sign', '#ffffff', g, G.trs(x, y, z === undefined ? 0.032 : z), { cast: false, uv: false });
  };

  function house(obj, libs) {
    const s = sizeOf(obj, [8, 6, 6]);
    const o = hints(obj);
    const seed = Number(o.n) || 1;
    const r = rng(seed * 7717 + 5);
    const [X, Y, Z] = s;
    const tint = o.c || '#d3c0a0';
    const foot = o.dd && o.dd !== '0' ? o.dd : null;
    const style = Number(o.st) || 0;
    const wood = WOODS[seed % WOODS.length];
    const kit = makeKit();
    const buf = wallBuf();
    const inner = wallBuf();
    const dirt = wallBuf();
    const dressed = o.f || '';
    for (const key of 'nsew') {
      const f = FACES[key](X, Z);
      f.uv = seed * 1.37 + key.charCodeAt(0) * 0.77;
      const M = faceMatrix(f);
      const P = onFace(kit, M);
      P.sign = signTool(P, libs);
      const on = dressed.indexOf(key) >= 0;
      const holes = [];
      if (on) {
        for (let x = 0.9 + r() * 0.8; x < f.w - 1.7; x += 2.5 + r() * 1.1) {
          const k = r();
          if (k < 0.2) holes.push({ x, y: 0, w: r() < 0.35 && x < f.w - 2.4 ? 1.75 : 1.08, h: 2.45, arch: r() < 0.6 ? 0.42 : 0, d: 0.3, kind: 'door' });
          else if (k < 0.82) {
            const big = r() < 0.6;
            const w = big ? 0.92 : 0.62;
            holes.push({ x, y: big ? 1.35 + r() * 0.12 : 1.95, w, h: big ? 1.45 : 0.85, arch: r() < 0.4 ? w * 0.45 : 0, d: 0.24, kind: 'window' });
          }
          if (Y > 5.1 && r() < 0.66) holes.push({ x: x + 0.1, y: 4.05, w: 0.72, h: Math.min(1.15, Y - 5.0), arch: 0, d: 0.22, kind: 'window' });
        }
      }
      face(buf, inner, f, f.w, 0, Y, holes, wallPaint(tint, foot, foot ? 1.02 : 0, Y, seed + key.charCodeAt(0)), on ? 0.85 : 1.8, on ? ROWS.concat(1.02) : [0.5, 1.5, Y - 1.2]);
      if (on) {
        for (const h of holes) (h.kind === 'door' ? doorIn : windowIn)(P, r, h, wood);
        // round beams under the roof
        if (style !== 1 && r() < 0.75) {
          for (let x = 0.5; x < f.w - 0.3; x += 0.78 + r() * 0.1) P.geo('wood', '#7a5c40', G.cylGeo(0.062 + r() * 0.015, 0.34 + r() * 0.16, { seg: 8 }), G.trs(x, Y - 0.62, -0.04, PI / 2 + 0.03 * r(), 0, 0));
        } else {
          P.box('adobe', shadeOf(tint, 0.93), f.w + 0.1, 0.12, 0.1, f.w / 2, Y - 0.62, 0.02, { bevel: 0.03 });
        }
        hangings(P, r, f.w, Y, holes, seed);
        footing(kit, dirt, r, f, f.w, holes);
      }
      if (on || dressed.length > 1) crown(kit, r, f, f.w, Y, style, shadeOf(tint, 0.97));
      else P.box('adobe', shadeOf(tint, 0.97), f.w, 0.16, 0.42, f.w / 2, Y - 0.02, -0.15, { flags: ROOF });
    }
    buf.wobble(0.02, seed);
    inner.wobble(0.02, seed);
    const roof = G.plateGeo(X - 0.3, Z - 0.3, { axis: 'y', seg: 2 });
    kit.add('sand', '#c2ab86', roof, G.trs(0, Y - 0.32, 0), { bake: 'none', value: 0.9 });
    roofGear(kit, r, X, Z, Y - 0.32, seed);
    if (o.up === '1') {
      // a room on the roof, set back
      const w = Math.min(X * 0.5, 4.2);
      const d = Math.min(Z * 0.6, 3.4);
      const hh = 2.5;
      const ox = (r() - 0.5) * (X - w - 1);
      const top = wallBuf();
      const tin = wallBuf();
      for (const key of 'nsew') {
        const f = FACES[key](w, d);
        f.o = [f.o[0] + ox, Y - 0.32, f.o[2]];
        f.uv = seed * 2.1;
        const P = onFace(kit, faceMatrix(f));
        const holes = f.w > 2 ? [{ x: f.w / 2 - 0.36, y: 0.95, w: 0.72, h: 1.0, arch: 0.3, d: 0.2 }] : [];
        face(top, tin, f, f.w, 0, hh, holes, wallPaint(shadeOf(tint, 1.04), null, 0, hh, seed), 1.2, [0.5, 1.3]);
        for (const h of holes) windowIn(P, r, h, wood);
        crown(kit, r, f, f.w, hh, style === 1 ? 0 : style, shadeOf(tint, 1.0));
      }
      kit.box('adobe', tint, w - 0.1, 0.1, d - 0.1, ox, Y - 0.32 + hh - 0.2, 0);
      const parts = [part(top.geo(), 'adobe', 'none', { value: 0.95 })];
      if (tin.size) parts.push(part(tin.geo(), 'adobe', 'none', { value: 0.6 }));
      return finish(kit, buf, inner, dirt).concat(parts);
    }
    return finish(kit, buf, inner, dirt);
  }

  function finish(kit, buf, inner, dirt) {
    const parts = kit.done();
    for (const p of parts) if (!p.bake) p.bake = p.mat === 'foliage' ? 'point' : 'vertex';
    if (buf && buf.size) parts.push(part(buf.geo(), 'adobe'));
    if (inner && inner.size) parts.push(part(inner.geo(), 'adobe', 'none', { value: 0.62 }));
    if (dirt && dirt.size) parts.push(part(dirt.geo(), 'sand', 'vertex', { cast: false }));
    return parts;
  }

  const kinds = {
    house,

    townwall(obj) {
      const [X, Y, Z] = sizeOf(obj, [4, 3.2, 0.8]);
      const o = hints(obj);
      const seed = Number(o.n) || 1;
      const r = rng(seed * 3571 + 9);
      const tint = o.c || '#cbb48f';
      const kit = makeKit();
      const buf = wallBuf();
      const dirt = wallBuf();
      for (const key of 'nsew') {
        const f = FACES[key](X, Z);
        f.uv = seed * 1.9 + key.charCodeAt(0);
        face(buf, buf, f, f.w, 0, Y, [], wallPaint(tint, o.dd && o.dd !== '0' ? o.dd : null, o.dd && o.dd !== '0' ? 1.02 : 0, Y, seed), 0.8, ROWS.concat(1.02));
        footing(kit, dirt, r, f, f.w, []);
      }
      buf.wobble(0.018, seed);
      // the coping: a rounded ridge of clay and straw, with stones set along it or stepped teeth
      const along = X >= Z;
      const L = Math.max(X, Z);
      const T = Math.min(X, Z);
      let a = -L / 2;
      while (a < L / 2 - 0.05) {
        const l = Math.min(L / 2 - a, 0.7 + r() * 0.9);
        const hh = 0.17 + r() * 0.07;
        const g = G.extrudeGeo([[-T / 2 - 0.09, -0.05], [T / 2 + 0.09, -0.05], [T / 2 + 0.1, 0.03], [T * 0.3, hh * 0.8], [0, hh], [-T * 0.3, hh * 0.8], [-T / 2 - 0.1, 0.03]], l + 0.015, { center: true, bevel: 0.015 });
        kit.add('adobe', shadeOf(CLAY, 0.92 + r() * 0.18), g, along ? G.trs(a + l / 2, Y, 0, 0, PI / 2, (r() - 0.5) * 0.02) : G.trs(0, Y, a + l / 2, (r() - 0.5) * 0.02, 0, 0));
        if (o.st === '1' && r() < 0.85) kit.add('adobe', shadeOf(tint, 0.95 + r() * 0.1), G.extrudeGeo([[-0.17, 0], [0.17, 0], [0.15, 0.26], [0, 0.46 + r() * 0.08], [-0.15, 0.26]], T * 0.42, { center: true, bevel: 0.03 }), along ? G.trs(a + l / 2, Y + hh * 0.7, 0) : G.trs(0, Y + hh * 0.7, a + l / 2, 0, PI / 2, 0));
        a += l;
      }
      return finish(kit, buf, null, dirt);
    },

    archgate(obj, libs) {
      const [X, Y, Z] = sizeOf(obj, [3.8, 2.4, 0.8]);
      const o = hints(obj);
      const seed = Number(o.n) || 1;
      const r = rng(seed * 991 + 3);
      const tint = o.c || '#d3c0a0';
      const rise = Math.min(Y - 0.5, Number(o.r) || 1.0);
      const kit = makeKit();
      const buf = wallBuf();
      for (const key of 'ns') {
        const f = FACES[key](X, Z);
        f.uv = seed;
        const hole = { x: 0, y: -0.01, w: X, h: rise + 0.01, arch: rise, d: key === 's' ? Z : 0.001, open: true };
        face(buf, buf, f, X, 0, Y, [hole], wallPaint(tint, null, 0, Y, seed), 0.8, [rise, rise + 0.5, rise + 1]);
        const P = onFace(kit, faceMatrix(f));
        // a raised rib that follows the arch, and the band over it
        const path = [];
        for (let i = 0; i <= 16; i++) {
          const t = -Math.cos(i / 16 * PI);
          path.push([X * (t + 1) / 2, rise * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 1.45)), 0.6) + 0.07, 0.0]);
        }
        P.tube('adobe', shadeOf(tint, 1.05), path, 0.075, { radial: 8 });
        if (o.b === '1' && Y - rise > 0.75) {
          P.box('adobe', shadeOf(tint, 0.9), X + 0.2, 0.56, 0.05, X / 2, rise + 0.22, 0.01, { bevel: 0.015 });
          const sign = signTool(P, libs);
          const n = Math.max(1, Math.round(X / 3.4));
          for (let i = 0; i < n; i++) sign('band', X / n, 0.42, X * (i + 0.5) / n, rise + 0.29, 0.04);
        }
        if (o.nc !== '1') crown(kit, r, f, X, Y, o.st === '1' ? 1 : 0, tint);
      }
      for (const key of 'ew') {
        const f = FACES[key](X, Z);
        face(buf, buf, f, f.w, 0, Y, [], wallPaint(tint, null, 0, Y, seed), 1, [1]);
      }
      const parts = finish(kit, buf, null, null);
      for (const p of parts) if (p.mat === 'adobe') { p.bake = 'none'; p.value = 0.92; }
      return parts;
    },

    // the landmark: a wind catcher with slots under its head
    windtower(obj) {
      const [X, Y, Z] = sizeOf(obj, [3.4, 14, 3.4]);
      const o = hints(obj);
      const seed = Number(o.n) || 1;
      const tint = o.c || '#d0b48b';
      const kit = makeKit();
      const buf = wallBuf();
      const inner = wallBuf();
      for (const key of 'nsew') {
        const f = FACES[key](X, Z);
        f.uv = seed + key.charCodeAt(0);
        const holes = [];
        const n = 4;
        for (let i = 0; i < n; i++) holes.push({ x: f.w * (i + 0.5) / n - 0.22, y: Y - 3.7, w: 0.44, h: 2.9, arch: 0.3, d: 0.4 });
        face(buf, inner, f, f.w, 0, Y, holes, wallPaint(tint, null, 0, Y, seed), 1.2, [2, 4, 6, 8, 10]);
        const P = onFace(kit, faceMatrix(f));
        for (const h of holes) P.box('concrete_dark', DARK, 0.5, 2.9, 0.02, h.x + 0.22, h.y, -0.42);
        for (const y of [Y - 4.1, Y - 0.35]) P.box('adobe', shadeOf(tint, 0.94), f.w + 0.24, 0.22, 0.14, f.w / 2, y, 0.05, { bevel: 0.03 });
        for (const x of [0.3, f.w / 2, f.w - 0.3]) for (const y of [Y - 5.2, Y - 7.6]) P.geo('wood', '#6a4f36', G.cylGeo(0.06, 0.8, { seg: 7 }), G.trs(x, y, -0.1, PI / 2, 0, 0));
        crown(kit, rng(seed + 3), f, f.w, Y, 1, tint);
      }
      buf.wobble(0.03, seed);
      inner.wobble(0.03, seed);
      const parts = finish(kit, buf, inner, null);
      for (const p of parts) { p.value = p.mat === 'concrete_dark' ? 0.5 : 0.95; p.bake = 'none'; }
      return parts;
    },

    awning(obj) {
      const [X, sag, Z] = sizeOf(obj, [4, 0.35, 5]);
      const o = hints(obj);
      const kit = makeKit();
      const base = lin(obj.tint || '#b5402f');
      const pale = lin('#d9ccb0');
      const r = rng((Number(o.n) || 1) * 77);
      const nx = 12;
      const nz = 12;
      const y = (u, v) => -sag * (1 - Math.pow(2 * u - 1, 2)) * (0.55 + 0.45 * Math.pow(2 * v - 1, 2)) - sag * 0.55 * (1 - Math.pow(2 * v - 1, 2)) + 0.02 * Math.sin(u * 23 + v * 9) * Math.sin(v * 17);
      for (const side of [1, -1]) {
        const buf = wallBuf();
        for (let i = 0; i < nx; i++) {
          for (let j = 0; j < nz; j++) {
            const stripe = o.s === '1' && Math.floor(i / 2) % 2 ? pale : base;
            const p = (a, b) => [(a / nx - 0.5) * X, y(a / nx, b / nz) + (side > 0 ? 0.008 : 0), (b / nz - 0.5) * Z];
            const e = 0.5 / nx;
            const sx = (y((i + 0.5) / nx + e, (j + 0.5) / nz) - y((i + 0.5) / nx - e, (j + 0.5) / nz)) / (2 * e * X);
            const sz = (y((i + 0.5) / nx, (j + 0.5) / nz + e) - y((i + 0.5) / nx, (j + 0.5) / nz - e)) / (2 * e * Z);
            const l = Math.hypot(sx, 1, sz) * side;
            const k = side > 0 ? 1 : 1.35;
            buf.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), [-sx / l, 1 / l, -sz / l], [[i * X / nx, j * Z / nz], [(i + 1) * X / nx, j * Z / nz], [(i + 1) * X / nx, (j + 1) * Z / nz], [i * X / nx, (j + 1) * Z / nz]], [stripe.map((v) => v * k)]);
          }
        }
        kit.parts = (kit.parts || []).concat(part(soften(buf).geo(), 'fabric', side > 0 ? 'none' : 'vertex', { cast: side > 0, value: 1 }));
      }
      const pole = Number(o.p) || 0;
      for (const sx of [-1, 1]) {
        kit.tube('wood', '#7a5c40', [[sx * X / 2, 0.02, -Z / 2 - 0.1], [sx * X / 2, 0.02, Z / 2 + 0.1]], 0.032, { radial: 6 });
        if (pole) for (const sz of [-1, 1]) kit.tube('wood', '#7a5c40', [[sx * X / 2, -pole, sz * Z / 2], [sx * X / 2 + 0.03, 0.06, sz * Z / 2]], 0.045, { radial: 6 });
      }
      return kit.done().map((p) => Object.assign(p, { bake: 'vertex' })).concat(kit.parts);
    },

    cloths(obj) {
      const [L, drop] = sizeOf(obj, [7, 1.5, 0.1]);
      const o = hints(obj);
      const r = rng((Number(o.n) || 1) * 313);
      const DYES = ['#7d94ad', '#a8604c', '#c2a064', '#6c8f7c', '#8a6c86', '#d8cdb4', '#b98260'];
      const kit = makeKit();
      const lineY = (x) => -0.22 * (1 - Math.pow(2 * x / L, 2));
      const path = [];
      for (let i = 0; i <= 10; i++) path.push([(i / 10 - 0.5) * L, lineY((i / 10 - 0.5) * L), 0]);
      kit.tube('fabric', '#6a5f4e', path, 0.012, { radial: 4 });
      const parts = [];
      let x = -L / 2 + 0.5;
      while (x < L / 2 - 1.2) {
        const w = 0.9 + r() * 0.9;
        const h = drop * (0.7 + r() * 0.45);
        const c = lin(DYES[Math.floor(r() * DYES.length)]);
        const ph = r() * 6;
        for (const side of [1, -1]) {
          const buf = wallBuf();
          const n = 10;
          const m = 5;
          const p = (i, j) => {
            const u = i / n;
            const v = j / m;
            return [x + w * u, lineY(x + w * u) - h * v, (0.015 + 0.075 * v) * Math.sin(u * 13 + ph) + 0.1 * v * v * Math.sin(ph) + side * 0.003];
          };
          for (let i = 0; i < n; i++) {
            const slope = Math.cos((i + 0.5) / n * 13 + ph);
            for (let j = 0; j < m; j++) {
              const k = 1.1;
              const nl = Math.hypot(0.55 * slope, 1) * side;
              buf.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), [-0.55 * slope / nl, 0.12, 1 / nl], [[w * i / n, h * j / m], [w * (i + 1) / n, h * j / m], [w * (i + 1) / n, h * (j + 1) / m], [w * i / n, h * (j + 1) / m]], [c.map((v) => v * k)]);
            }
          }
          parts.push(part(soften(buf).geo(), 'fabric', 'vertex', { cast: side > 0 }));
        }
        x += w + 0.15 + r() * 0.7;
      }
      return kit.done().concat(parts);
    },

    jar(obj) {
      const [D, H] = sizeOf(obj, [0.8, 1.1, 0.8]);
      const o = hints(obj);
      const kit = makeKit();
      const R = D / 2;
      const k = Number(o.k) || 0;
      const prof = k === 1
        ? [[0, 0], [R * 0.6, 0], [R * 0.78, H * 0.12], [R, H * 0.42], [R * 0.94, H * 0.62], [R * 0.6, H * 0.8], [R * 0.42, H * 0.87], [R * 0.42, H * 0.93], [R * 0.58, H], [R * 0.48, H], [R * 0.36, H * 0.92], [R * 0.4, H * 0.7], [0, H * 0.62]]
        : [[0, 0], [R * 0.7, 0], [R * 0.82, H * 0.3], [R * 0.95, H * 0.84], [R, H * 0.86], [R, H], [R * 0.86, H], [R * 0.8, H * 0.7], [0, H * 0.66]];
      kit.lathe('adobe', obj.tint || '#b98a66', prof, 0, 0, 0, { seg: 22 });
      if (k === 1) for (const s of [-1, 1]) kit.tube('adobe', obj.tint || '#b98a66', [[s * R * 0.45, H * 0.9, 0], [s * R * 0.85, H * 0.86, 0], [s * R * 0.9, H * 0.72, 0], [s * R * 0.78, H * 0.66, 0]], R * 0.07, { radial: 6, bend: R * 0.2 });
      return kit.done();
    },

    // a stone vat of dye, the colour spilt down its side
    vat(obj) {
      const [D, H] = sizeOf(obj, [2.24, 0.92, 2.24]);
      const kit = makeKit();
      const R = D / 2;
      const r = rng((obj.seed || 1) % 997 + 5);
      const dye = obj.tint || '#3d6288';
      const n = 14;
      for (let row = 0; row < 3; row++) {
        for (let i = 0; i < n; i++) {
          const a = (i + row * 0.5) / n * PI * 2;
          const q = r();
          kit.box('concrete', '#' + new THREE.Color('#d8c6a6').multiplyScalar(0.8 + q * 0.28).lerp(new THREE.Color(dye), r() * [0.12, 0.25, 0.5][row]).getHexString(), 2 * PI * R / n - 0.02, H * 0.3 - 0.015, 0.24, Math.cos(a) * (R - 0.12), row * H * 0.3, Math.sin(a) * (R - 0.12), { bevel: 0.025, rot: [0, -a + PI / 2, (r() - 0.5) * 0.03], uv: [r() * 3, r() * 3] });
        }
      }
      kit.lathe('adobe', '#d2bd98', [[R - 0.05, H * 0.86], [R + 0.02, H * 0.88], [R + 0.04, H * 0.95], [R - 0.02, H], [R - 0.2, H], [R - 0.27, H * 0.96], [R - 0.27, H * 0.5]], 0, 0, 0, { seg: 28 });
      kit.cyl('plastic', dye, R - 0.25, 0.02, 0, H * 0.82, 0, { seg: 28 });
      return kit.done();
    },

    kiln(obj) {
      const [D, H] = sizeOf(obj, [3, 3.1, 3]);
      const kit = makeKit();
      const R = D / 2;
      const r = rng((obj.seed || 1) % 499 + 5);
      // bricks laid in rings that close into a dome
      const rings = 13;
      const dome = H * 0.8;
      for (let k = 0; k < rings; k++) {
        const t = k / (rings - 1);
        const y = dome * t * 0.92;
        const rr = R * Math.pow(Math.max(0.02, 1 - Math.pow(t * 0.93, 3.2)), 0.62);
        const n = Math.max(6, Math.round(2 * PI * rr / 0.34));
        for (let i = 0; i < n; i++) {
          const a = (i + (k % 2) * 0.5) / n * PI * 2;
          if (y < 1.05 && Math.cos(a) > 1 - 0.14 / Math.max(rr / R, 0.5)) continue;
          kit.box('adobe', shadeOf(y > dome * 0.6 ? '#97765a' : '#b98f68', 0.78 + r() * 0.34), 2 * PI * rr / n - 0.014, dome * 0.92 / (rings - 1) - 0.012, 0.2, Math.cos(a) * (rr - 0.1), y, Math.sin(a) * (rr - 0.1), { bevel: 0.012, rot: [0, -a + PI / 2, 0], uv: [r() * 3, r() * 3] });
        }
      }
      kit.lathe('adobe', '#6f5a48', [[R * 0.97 - 0.09, 0], [R * 0.95 - 0.09, dome * 0.35], [R * 0.78 - 0.06, dome * 0.66], [R * 0.4, dome * 0.9], [0.01, dome * 0.97]], 0, 0, 0, { seg: 20 });
      kit.lathe('adobe', '#8c6c52', [[0.34, dome * 0.86], [0.3, H * 0.97], [0.36, H], [0.24, H], [0.2, H * 0.9]], 0, 0, 0, { seg: 14 });
      // the mouth, toward +X, its iron door hanging open
      const P = onFace(kit, G.trs(R - 0.14, 0, 0, 0, PI / 2, 0));
      P.box('concrete_dark', '#0d0a08', 0.9, 1.0, 0.1, 0, 0.1, 0);
      for (let i = 0; i <= 8; i++) {
        const a = i / 8 * PI;
        P.box('adobe', shadeOf('#a5794f', 0.85 + r() * 0.25), 0.2, 0.13, 0.28, -Math.cos(a) * 0.56, 0.72 + Math.sin(a) * 0.42, 0.06, { center: true, bevel: 0.012, rot: [0, 0, -a] });
      }
      for (const s of [-1, 1]) P.box('adobe', '#a5794f', 0.14, 0.72, 0.28, s * 0.56, 0, 0.06, { bevel: 0.012 });
      P.box('metal_rust', '#54483e', 0.82, 0.95, 0.02, 0.92, 0.1, 0.3, { rot: [0, -0.9, 0] });
      return kit.done();
    },

    fountain(obj, libs) {
      const [D, H] = sizeOf(obj, [3.5, 0.62, 3.5]);
      const kit = makeKit();
      const R = D / 2;
      const n = 8;
      const side = 2 * R * Math.tan(PI / n);
      for (let i = 0; i < n; i++) {
        const P = onFace(kit, G.trs(0, 0, 0, 0, i / n * PI * 2, 0));
        P.box('concrete', '#cfc0a4', side * 0.99, H, 0.22, 0, 0, R - 0.11, { bevel: 0.015 });
        P.box('concrete', '#ded2ba', side * 1.04, 0.09, 0.36, 0, H, R - 0.12, { bevel: 0.02 });
        signTool(P, libs)('mosaic', side * 0.48, H * 0.82, -side * 0.24, 0.05, R + 0.008);
        signTool(P, libs)('mosaic', side * 0.48, H * 0.82, side * 0.24, 0.05, R + 0.008);
      }
      kit.cyl('tile', '#3f7f88', R - 0.2, 0.02, 0, H * 0.4, 0, { seg: 8 });
      kit.cyl('glass', '#4fa3b5', R - 0.2, 0.01, 0, H * 0.8, 0, { seg: 24 });
      kit.lathe('concrete', '#d8cbb2', [[0.34, 0], [0.34, 0.5], [0.2, 0.62], [0.13, 0.85], [0.15, 1.2], [0.3, 1.34], [0.72, 1.46], [0.78, 1.56], [0.7, 1.56], [0.3, 1.45], [0.1, 1.5], [0.08, 1.8], [0.13, 1.9], [0.0, 2.0]], 0, 0, 0, { seg: 20 });
      return kit.done();
    },

    well(obj) {
      const [D, H] = sizeOf(obj, [2.5, 0.95, 2.5]);
      const kit = makeKit();
      const R = D / 2;
      const r = rng(41);
      for (let row = 0; row < 4; row++) {
        const n = 15;
        for (let i = 0; i < n; i++) {
          const a = (i + row * 0.5) / n * PI * 2;
          kit.box('concrete', shadeOf('#cdb998', 0.76 + r() * 0.32), 2 * PI * R / n - 0.02, H * 0.22, 0.26, Math.cos(a) * (R - 0.13 + r() * 0.02), row * H * 0.225, Math.sin(a) * (R - 0.13), { bevel: 0.03, rot: [0, -a + PI / 2, 0], uv: [r() * 3, r() * 3] });
        }
      }
      kit.lathe('concrete', '#d8c8a8', [[R - 0.05, H - 0.12], [R + 0.03, H - 0.1], [R + 0.06, H - 0.02], [R + 0.02, H + 0.03], [R - 0.26, H + 0.03], [R - 0.3, H], [R - 0.3, H * 0.5]], 0, 0, 0, { seg: 30 });
      kit.cyl('concrete_dark', DARK, R - 0.28, 0.02, 0, H * 0.5, 0, { seg: 24 });
      for (const s of [-1, 1]) {
        kit.tube('wood', '#7a5c40', [[0, 0.5, s * (R - 0.12)], [0.03, 2.75, s * (R - 0.14)]], 0.075, { radial: 8 });
        kit.tube('wood', '#6a4f36', [[0, 2.1, s * (R - 0.12)], [0, 2.68, s * (R - 0.6)]], 0.04, { radial: 6 });
      }
      kit.tube('wood', '#7a5c40', [[0, 2.72, -R - 0.2], [0, 2.72, R + 0.2]], 0.08, { radial: 8 });
      kit.cyl('wood', '#8a6a48', 0.13, 0.5, 0, 2.5, 0, { axis: 'z', seg: 12 });
      kit.tube('fabric', '#a08c68', [[0.12, 2.5, 0], [0.12, 1.15, 0]], 0.014, { radial: 4 });
      kit.lathe('metal_rust', '#77695a', [[0, 0], [0.13, 0], [0.17, 0.3], [0.16, 0.3], [0.12, 0.02]], 0.12, 0.86, 0, { seg: 12 });
      return kit.done();
    },

    palm(obj) {
      const [W, H] = sizeOf(obj, [5, 7, 5]);
      const kit = makeKit();
      const r = rng(((obj.seed || 1) % 4) * 131 + 17);
      const lean = [(r() - 0.5) * 0.9, (r() - 0.5) * 0.9];
      // the trunk: a ring for every frond it lost
      const rings = Math.round(H / 0.17);
      const path = [];
      const radii = [];
      const cx = (t) => [lean[0] * t * t, H * t, lean[1] * t * t];
      for (let i = 0; i <= rings; i++) {
        const t = i / rings;
        const base = 0.2 - 0.06 * t + 0.1 * Math.pow(1 - t, 10);
        path.push(cx(t), cx(Math.min(1, t + 0.6 / rings)));
        radii.push(base * 1.12, base * 0.9);
      }
      const clean = path.filter((p, i) => i === 0 || p[1] - path[i - 1][1] > 1e-4);
      kit.add('wood', '#8f7a5e', G.tubeGeo(clean, (t, i) => radii[Math.min(i, radii.length - 1)], { radial: 9 }), null);
      const top = cx(1);
      const n = 20;
      for (let i = 0; i < n; i++) {
        const low = i >= 14;
        const a = i * 2.399 + r() * 0.3;
        const L = W * 0.5 * (0.85 + r() * 0.3);
        const rise = low ? -0.35 - r() * 0.4 : 1.0 - (i / 14) * 0.95;
        const green = low ? (r() < 0.6 ? '#c9b27a' : '#b5b67a') : ['#ffffff', '#e8f0d0', '#d5dcae'][i % 3];
        const seg = 7;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const w = 0.52 + r() * 0.12;
        const spine = (t) => {
          const d = L * t * (1 - 0.18 * t);
          const y = rise * L * 0.55 * t - L * (low ? 0.42 : 0.62) * t * t;
          return [top[0] + ca * d, top[1] + 0.06 + y, top[2] + sa * d];
        };
        // two halves of leaflets hanging off the spine like a roof
        kit.add('foliage', green, frondGeo(spine, w, seg, [-sa, 0, ca], cardGeo), null, { cast: true });
        kit.tube('wood', '#8f9a5c', [spine(0), spine(0.35), spine(0.7), spine(0.97)], [0.028, 0.02, 0.012, 0.005], { radial: 4 });
      }
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + 0.5;
        for (let j = 0; j < 12; j++) kit.add('plastic', j % 2 ? '#a8622c' : '#c08a3a', G.boxGeo(0.05, 0.07, 0.05), G.trs(top[0] + Math.cos(a) * (0.3 + r() * 0.12), top[1] - 0.2 - r() * 0.45, top[2] + Math.sin(a) * (0.3 + r() * 0.12), r(), r(), 0));
      }
      const parts = kit.done();
      for (const p of parts) { p.bake = 'none'; p.value = p.mat === 'foliage' ? 0.9 : 1; }
      return parts;
    },

    scrub(obj) {
      const [W, H] = sizeOf(obj, [1.1, 0.7, 1.1]);
      const kit = makeKit();
      const r = rng(((obj.seed || 1) % 6) * 37 + 3);
      for (let i = 0; i < 11; i++) {
        const a = r() * 6.3;
        const d = r() * W * 0.32;
        const s = H * (0.7 + r() * 0.5);
        const dry = r() < 0.45;
        kit.add('foliage', dry ? '#d8c896' : '#cdd3a8', cardGeo(r() < 0.5 ? 'grass' : 'leaves', s * 1.15, s, G.trs(Math.cos(a) * d, -0.03, Math.sin(a) * d, (r() - 0.5) * 0.5, r() * PI, (r() - 0.5) * 0.4), { sway: 0.35, flip: r() < 0.5 }), null, { cast: false });
      }
      return kit.done();
    },

    // bricks and lumps of clay where a wall came down
    rubble(obj) {
      const [X, H, Z] = sizeOf(obj, [1.6, 0.5, 1.2]);
      const kit = makeKit();
      const r = rng(((obj.seed || 1) % 5) * 71 + 29);
      for (let i = 0; i < 34; i++) {
        const u = (r() + r() - 1);
        const v = (r() + r() - 1);
        const s = 0.09 + r() * 0.16;
        const y = H * Math.max(0, 1 - Math.hypot(u, v)) * r();
        const brick = r() < 0.5;
        kit.add('adobe', shadeOf(brick ? '#bb936a' : '#cdb48e', 0.8 + r() * 0.3), G.boxGeo(brick ? 0.3 : s * 1.4, brick ? 0.1 : s, brick ? 0.16 : s * 1.2, { bevel: brick ? 0.015 : s * 0.25 }), G.trs(u * X / 2, y + 0.05, v * Z / 2, (r() - 0.5) * 1.1, r() * 3, (r() - 0.5) * 1.1));
      }
      const heap = G.latheGeo([[Math.min(X, Z) * 0.5, 0.003], [Math.min(X, Z) * 0.3, H * 0.28], [0.01, H * 0.5]], { seg: 14 });
      kit.add('sand', '#c9b189', heap, G.trs(0, 0, 0, 0, 0, 0, X / Math.min(X, Z), 1, Z / Math.min(X, Z)));
      return kit.done();
    },

    paving(obj) {
      const [X, , Z] = sizeOf(obj, [6, 0.02, 6]);
      const o = hints(obj);
      const r = rng((Number(o.n) || 1) * 607 + 11);
      const gap = Number(o.g) || 0.12;       // how many are missing
      const buf = wallBuf();
      const c = Number(o.s) || 0.72;
      const nx = Math.max(1, Math.round(X / c));
      const nz = Math.max(1, Math.round(Z / c));
      const jit = [];
      for (let i = 0; i <= nx; i++) {
        jit.push([]);
        for (let j = 0; j <= nz; j++) jit[i].push([(i / nx - 0.5) * X + (r() - 0.5) * c * 0.46, (j / nz - 0.5) * Z + (r() - 0.5) * c * 0.46]);
      }
      const tone = lin(o.c || '#cdbd9d');
      for (let i = 0; i < nx; i++) {
        for (let j = 0; j < nz; j++) {
          const edge = Math.min(i, j, nx - 1 - i, nz - 1 - j) === 0;
          if (r() < gap + (edge ? 0.42 : 0)) continue;
          const q = [jit[i][j], jit[i + 1][j], jit[i + 1][j + 1], jit[i][j + 1]];
          const mx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4;
          const mz = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
          const top = 0.012 + r() * 0.014;
          const tx = (r() - 0.5) * 0.02;
          const tz = (r() - 0.5) * 0.02;
          const k = 0.78 + r() * 0.34;
          const warm = 0.94 + r() * 0.1;
          const col = [tone[0] * k, tone[1] * k * (0.5 + warm / 2), tone[2] * k * warm];
          // eight corners: each corner of the cell cut off a little
          const ring = (s, y) => {
            const out = [];
            for (let a = 0; a < 4; a++) {
              const p = q[a];
              const n1 = q[(a + 3) % 4];
              const n2 = q[(a + 1) % 4];
              for (const b of [n1, n2]) {
                const px = p[0] + (b[0] - p[0]) * 0.17;
                const pz = p[1] + (b[1] - p[1]) * 0.17;
                out.push([mx + (px - mx) * s, y + (px - mx) * tx + (pz - mz) * tz, mz + (pz - mz) * s]);
              }
            }
            return out;
          };
          const low = ring(0.95, 0);
          const hi = ring(0.9, top);
          const uo = [r() * 3, r() * 3];
          const uvOf = (p) => [p[0] + uo[0], p[2] + uo[1]];
          for (let a = 0; a < 8; a++) {
            const b = (a + 1) % 8;
            const ex = hi[b][0] - hi[a][0];
            const ez = hi[b][2] - hi[a][2];
            const l = Math.hypot(ex, ez) || 1;
            let ox = -ez / l;
            let oz = ex / l;
            if (ox * (hi[a][0] - mx) + oz * (hi[a][2] - mz) < 0) { ox = -ox; oz = -oz; }
            const dk = col.map((v) => v * 0.7);
            buf.quad(low[a], low[b], hi[b], hi[a], [ox * 0.6, 0.8, oz * 0.6], [uvOf(low[a]), uvOf(low[b]), uvOf(hi[b]), uvOf(hi[a])], [dk, dk, col, col]);
          }
          const N = [-tx, 1, -tz];
          for (const t of [[0, 1, 2, 3], [0, 3, 4, 7], [7, 4, 5, 6]]) buf.quad(hi[t[0]], hi[t[1]], hi[t[2]], hi[t[3]], N, t.map((v) => uvOf(hi[v])), [col]);
        }
      }
      return [part(buf.geo(), 'stone', 'vertex', { cast: false })];
    },

    wire(obj) {
      const o = hints(obj);
      const e = [Number(o.x) || 0, Number(o.y) || 0, Number(o.z) || 0];
      const sag = Number(o.s) || 0.5;
      const kit = makeKit();
      const path = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        path.push([e[0] * t, e[1] * t - sag * 4 * t * (1 - t), e[2] * t]);
      }
      kit.tube('rubber', '#2a2724', path, 0.014, { radial: 3 });
      return kit.done({ bake: 'none' });
    },

    pole(obj) {
      const [, H] = sizeOf(obj, [0.3, 7.5, 0.3]);
      const kit = makeKit();
      kit.tube('wood', '#a08a68', [[0, -0.1, 0], [0.04, H, 0.02]], [0.13, 0.085], { radial: 10 });
      kit.box('wood', '#7a6648', 1.5, 0.11, 0.09, 0.04, H - 0.75, 0.1, { bevel: 0.01 });
      for (const x of [-0.6, -0.2, 0.3, 0.68]) kit.lathe('tile', '#8a9a8c', [[0.02, 0], [0.04, 0.02], [0.028, 0.05], [0.04, 0.07], [0.02, 0.12], [0, 0.13]], x + 0.04, H - 0.64, 0.1, { seg: 8 });
      kit.lathe('metal_rust', '#7b7a72', [[0, 0], [0.19, 0], [0.2, 0.04], [0.2, 0.58], [0.16, 0.64], [0, 0.66]], 0.04, H - 1.9, -0.32, { seg: 14 });
      kit.box('metal_rust', '#55504a', 0.1, 0.3, 0.2, 0.04, H - 1.75, -0.12);
      for (let i = 0; i < 2; i++) kit.tube('rubber', '#2a2724', [[0.04, H - 1.25, -0.32 + i * 0.1], [0.14 - i * 0.3, H - 0.95, -0.1], [0.3 - i * 0.5, H - 0.55, 0.1]], 0.012, { radial: 4 });
      kit.box('metal_painted', '#b9bcae', 0.22, 0.32, 0.12, 0.02, 1.5, 0.16, { bevel: 0.01 });
      return kit.done();
    },

    tarp(obj) {
      const [X, Y, Z] = sizeOf(obj, [1.7, 1.45, 1.4]);
      const o = hints(obj);
      const seed = Number(o.n) || 1;
      const r = rng(seed * 47);
      const c = lin(obj.tint || '#8f9a7e');
      const kit = makeKit();
      kit.box('wood', '#b9a077', X - 0.1, 0.13, Z - 0.1, 0, 0, 0, { bevel: 0.01 });
      for (let i = 0; i < 6; i++) kit.box('wood', '#9c8560', 0.1, 0.11, Z + 0.02, -X / 2 + 0.1 + (X - 0.2) * i / 5, 0.01, 0, { bevel: 0.006 });
      const buf = wallBuf();
      const nu = 44;
      const rows = [0.13, 0.2, 0.36, 0.52, 0.68, 0.84, 0.95, 1.0];
      const R = 0.1;
      // once round the stack, the sheet pulled in by its ropes and folded at the corners
      const P = (i, t) => {
        const per = 2 * (X + Z);
        let d = (i % nu) / nu * per;
        let x;
        let z;
        let nx = 0;
        let nz = 0;
        if (d < X) { x = -X / 2 + d; z = Z / 2; nz = 1; } else if (d < X + Z) { d -= X; x = X / 2; z = Z / 2 - d; nx = 1; } else if (d < 2 * X + Z) { d -= X + Z; x = X / 2 - d; z = -Z / 2; nz = -1; } else { d -= 2 * X + Z; x = -X / 2; z = -Z / 2 + d; nx = -1; }
        const fold = Math.sin(i * 2.6 + seed) * 0.022 + Math.sin(i * 1.1 + seed * 2) * 0.016;
        const rope = -0.025 * (Math.exp(-Math.pow((t - 0.36) / 0.05, 2)) + Math.exp(-Math.pow((t - 0.72) / 0.05, 2)));
        const low = (1 - t) * (0.05 + fold * 1.5);
        const topIn = t > 0.94 ? (t - 0.94) / 0.06 * R : 0;
        const k = fold * 0.5 + rope + low - topIn;
        return [x + nx * k - Math.sign(x) * (Math.abs(x) > X / 2 - 0.02 && Math.abs(z) > Z / 2 - 0.02 ? 0.03 : 0), Y * t + (t < 0.2 ? Math.sin(i * 1.9 + seed) * 0.025 : 0), z + nz * k];
      };
      const push = (a, b, cc, d, k) => {
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...n) || 1;
        const m = [(a[0] + cc[0]) / 2, (a[1] + cc[1]) / 2 - Y * 0.5, (a[2] + cc[2]) / 2];
        const s = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? -1 / l : 1 / l;
        n = n.map((q) => q * s);
        buf.quad(a, b, cc, d, n, [a, b, cc, d].map((p) => (Math.abs(n[1]) > 0.7 ? [p[0], p[2]] : [p[0] + p[2], p[1]])), [c.map((q) => q * k)]);
      };
      for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < nu; i++) push(P(i, rows[j]), P(i + 1, rows[j]), P(i + 1, rows[j + 1]), P(i, rows[j + 1]), 1);
      const nt = 6;
      const T = (i, j) => [(i / nt - 0.5) * (X - 2 * R), Y + 0.02 * Math.sin(i * 1.7 + seed) * Math.sin(j * 2.1) + 0.004, (j / nt - 0.5) * (Z - 2 * R)];
      for (let i = 0; i < nt; i++) for (let j = 0; j < nt; j++) push(T(i, j), T(i + 1, j), T(i + 1, j + 1), T(i, j + 1), 1);
      soften(buf);
      const ropeC = '#c9b892';
      for (const t of [0.36, 0.72]) {
        const loop = [];
        for (let i = 0; i < nu; i++) {
          const p = P(i, t);
          const l = 1 + 0.012 / Math.max(0.3, Math.hypot(p[0], p[2]));
          loop.push([p[0] * l, p[1], p[2] * l]);
        }
        kit.tube('fabric', ropeC, loop, 0.012, { closed: true, radial: 5 });
      }
      for (const s of [-0.25, 0.25]) kit.tube('fabric', ropeC, [[-X / 2 - 0.03, 0.1, s * Z], [-X / 2 - 0.01, Y * 0.9, s * Z], [-X / 2 + R, Y + 0.02, s * Z], [X / 2 - R, Y + 0.02, s * Z], [X / 2 + 0.01, Y * 0.9, s * Z], [X / 2 + 0.03, 0.1, s * Z]], 0.012, { radial: 5 });
      return kit.done().concat(part(buf.geo(), 'fabric', 'box'));
    },

    sign(obj, libs) {
      const [W, H] = sizeOf(obj, [2, 0.5, 0.05]);
      const o = hints(obj);
      const kit = makeKit();
      const flat = o.g === '1';            // painted on the ground
      const P = onFace(kit, flat ? G.trs(0, 0.02, 0, -PI / 2, 0, 0) : G.trs(0, 0, 0));
      if (o.b === '1') {
        P.box('wood', '#6a513a', W + 0.1, H + 0.1, 0.05, 0, -0.05, 0, { bevel: 0.008 });
        for (const s of [-1, 1]) P.box('metal_rust', '#4c443c', 0.03, 0.12, 0.08, s * W * 0.4, H + 0.02, -0.02);
      }
      signTool(P, libs)(o.k || 'paper', W, H, 0, flat ? -H / 2 : 0, flat ? 0 : 0.045);
      const parts = kit.done();
      for (const p of parts) p.bake = flat ? 'vertex' : 'box';
      return parts;
    },

    car(obj) {
      const kit = makeKit();
      const paint = obj.tint || '#c9bd98';
      const W = 1.56;
      const chrome = '#b9b6ae';
      // the body in three runs of one profile: lower body, bonnet to boot, roof
      const body = [[-2.05, 0.36], [-1.62, 0.3], [1.6, 0.3], [2.02, 0.38], [2.06, 0.62], [1.98, 0.82], [0.95, 0.93], [-1.25, 0.95], [-1.98, 0.86], [-2.08, 0.62]];
      kit.add('metal_painted', paint, G.extrudeGeo(body, W, { center: true, bevel: 0.07 }), null);
      const roof = [[-1.28, 0.92], [0.98, 0.9], [0.42, 1.36], [0.28, 1.41], [-0.78, 1.42], [-0.95, 1.37]];
      kit.add('glass', '#39444a', G.extrudeGeo(roof, W - 0.2, { center: true, bevel: 0.05 }), null);
      kit.add('plastic', '#1b1a18', G.extrudeGeo([[-1.1, 0.92], [0.8, 0.9], [0.32, 1.3], [-0.8, 1.32]], W - 0.34, { center: true }), null);
      kit.add('metal_painted', paint, G.extrudeGeo([[0.44, 1.345], [0.3, 1.4], [-0.78, 1.41], [-0.97, 1.355], [-0.95, 1.4], [-0.76, 1.46], [0.28, 1.45], [0.42, 1.4]], W - 0.18, { center: true, bevel: 0.02 }), null);
      for (const s of [-1, 1]) {
        const z = s * (W / 2 - 0.11);
        for (const [a, b, t] of [[[0.96, 0.9], [0.42, 1.38], 0.032], [[-0.2, 0.92], [-0.22, 1.4], 0.03], [[-1.26, 0.93], [-0.94, 1.38], 0.05]]) kit.tube('metal_painted', paint, [[a[0], a[1], z], [b[0], b[1], z * 0.97]], t, { radial: 6 });
        const side = s * (W / 2 + 0.002);
        for (const x of [0.82, -0.2, -1.12]) kit.box('metal_bare', '#2a2825', 0.008, 0.5, 0.006, x, 0.4, side, {});
        for (const x of [-0.02, -0.98]) kit.box('metal_bare', chrome, 0.13, 0.022, 0.03, x, 0.78, side, { bevel: 0.005 });
        kit.box('metal_bare', chrome, 3.7, 0.018, 0.012, 0, 0.66, side, {});
        for (const x of [1.28, -1.3]) {
          // the arch over the wheel, then the wheel
          kit.cyl('plastic', '#0f0e0d', 0.36, 0.06, x, 0.34, s * (W / 2 - 0.02), { axis: 'z', seg: 20 });
          kit.lathe('rubber', '#1b1a19', [[0.19, -0.085], [0.28, -0.09], [0.305, -0.06], [0.305, 0.06], [0.28, 0.09], [0.19, 0.085]], x, 0.305, s * (W / 2 - 0.07), { axis: 'z', len: 0, seg: 20 });
          kit.lathe('metal_painted', chrome, s > 0 ? [[0.2, -0.08], [0.2, 0.08], [0.17, 0.05], [0.1, 0.04], [0.06, 0.065], [0, 0.06]] : [[0, -0.06], [0.06, -0.065], [0.1, -0.04], [0.17, -0.05], [0.2, -0.08], [0.2, 0.08]], x, 0.305, s * (W / 2 - 0.07), { axis: 'z', len: 0, seg: 16 });
        }
        kit.lathe('glass', '#e8e4d6', [[0.095, 0], [0.07, 0.022], [0, 0.03]], 2.0, 0.66, s * 0.56, { axis: 'x', len: 0, seg: 14 });
        kit.box('plastic', '#8e2a20', 0.03, 0.14, 0.2, -2.06, 0.6, s * 0.56, { bevel: 0.008 });
        kit.box('metal_painted', paint, 0.1, 0.09, 0.14, 0.72, 0.95, s * (W / 2 + 0.06), { bevel: 0.02 });
      }
      for (const [x, o] of [[2.09, 1], [-2.1, -1]]) {
        kit.box('metal_bare', chrome, 0.07, 0.12, W + 0.04, x, 0.38, 0, { bevel: 0.025 });
        kit.box('metal_painted', '#d8d4c4', 0.012, 0.1, 0.42, x + o * 0.042, 0.39, 0, {});
      }
      kit.box('plastic', '#1d1c1a', 0.02, 0.13, 0.86, 2.035, 0.6, 0, {});
      for (let i = 0; i < 4; i++) kit.box('metal_bare', chrome, 0.02, 0.01, 0.86, 2.045, 0.615 + i * 0.033, 0, {});
      return kit.done();
    },
  };
  for (const k of Object.keys(kinds)) {
    const fn = kinds[k];
    kinds[k] = (obj, libs) => {
      const q = libs && libs.engine && libs.engine.quality ? libs.engine.quality.name : 'high';
      lite = q === 'low' || q === 'medium';
      return fn(obj, libs);
    };
  }
  return kinds;
}

// The two halves of a palm's frond along a spine, folded down like a roof.
function frondGeo(spine, w, seg, side, cardGeo) {
  // the cell of the sheet comes from a card of one metre: its corners are all that is wanted
  const card = cardGeo('frond', 1, 1, null, { sway: 1 });
  const cu = card.attributes.uv;
  const u0 = cu.getX(0);
  const u1 = cu.getX(1);
  const v0 = cu.getY(0);
  const v1 = cu.getY(2);
  const pos = [];
  const nor = [];
  const uv = [];
  const sw = [];
  const idx = [];
  for (const up of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg;
      const p = spine(t);
      const d = w * (0.5 + 0.5 * Math.sin(Math.min(1, t * 1.15) * PI * 0.85));
      for (const k of [-1, 0, 1]) {
        pos.push(p[0] + side[0] * d * k, p[1] - Math.abs(k) * d * 0.5 + up * 0.002, p[2] + side[2] * d * k);
        nor.push(side[0] * k * 0.5, 0.86, side[2] * k * 0.5);
        uv.push(u0 + (u1 - u0) * (k + 1) / 2, v0 + (v1 - v0) * t);
        sw.push(t * t * 1.6);
      }
    }
    for (let i = 0; i < seg; i++) {
      for (let k = 0; k < 2; k++) {
        const a = base + i * 3 + k;
        if (up > 0) idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        else idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('sway', new THREE.BufferAttribute(new Float32Array(sw), 1));
  g.setIndex(idx);
  return g;
}

// The rest of the town and the country round it: plain houses with dark windows, climbing the slopes.
export function farTown(height, opts) {
  const o = Object.assign({ near: 62, far: 260, count: 420, seed: 5, cx: 0, cz: 0 }, opts || {});
  let s = o.seed >>> 0;
  const r = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const TINT = ['#d8c8a8', '#cdb48e', '#e0d5bd', '#c9a882', '#d9bfa0', '#e6dcc8'];
  const buf = wallBuf();
  const dark = lin('#4b4238');
  const taken = [];
  for (let i = 0; i < o.count * 3 && taken.length < o.count; i++) {
    const a = r() * PI * 2;
    const d = o.near + (o.far - o.near) * Math.pow(r(), 1.5);
    // quarters of houses with open country between them
    if (d > o.near + 34 && Math.sin(a * 3 + 1.1) + 0.5 * Math.sin(a * 7) < -0.35) continue;
    const x = o.cx + Math.cos(a) * d * 1.12;
    const z = o.cz + Math.sin(a) * d;
    const w = 5 + r() * 7;
    const l = 5 + r() * 6;
    if (taken.some((t) => Math.abs(t[0] - x) < (t[2] + w) * 0.5 && Math.abs(t[1] - z) < (t[2] + w) * 0.5)) continue;
    taken.push([x, z, Math.max(w, l)]);
    const tower = r() < 0.05;
    const h = tower ? 13 + r() * 7 : 4 + r() * 6;
    const ww = tower ? 3.2 : w;
    const ll = tower ? 3.2 : l;
    const y = height(x, z) - 1.2;
    const yaw = Math.round(r() * 3) * 0.5 + r() * 0.25;
    const c = Math.cos(yaw);
    const sn = Math.sin(yaw);
    const t = lin(TINT[Math.floor(r() * TINT.length)]);
    const block = (bx, by, bz, bw, bh, bl, win) => {
      const at = (px, py, pz) => [x + (bx + px) * c + (bz + pz) * sn, y + by + py, z - (bx + px) * sn + (bz + pz) * c];
      const fs = [[0, 1, bw, bl / 2], [0, -1, bw, bl / 2], [1, 0, bl, bw / 2], [-1, 0, bl, bw / 2]];
      for (const [nx, nz, len, off] of fs) {
        const ux = nz;
        const uz = -nx;
        const q = (u, v, e) => at(nx * (off + e) + ux * u, v, nz * (off + e) + uz * u);
        const n = [nx * c + nz * sn, 0, -nx * sn + nz * c];
        const lo = t.map((v) => v * 0.8);
        buf.quad(q(-len / 2, 0, 0), q(len / 2, 0, 0), q(len / 2, bh, 0), q(-len / 2, bh, 0), n, [[0, 0], [len, 0], [len, bh], [0, bh]], [lo, lo, t, t]);
        if (!win) continue;
        for (let u = -len / 2 + 1.1; u < len / 2 - 0.8; u += 2.1) {
          for (let v = 2.3; v < bh - 1; v += 2.8) {
            if (r() < 0.4) continue;
            buf.quad(q(u, v, 0.03), q(u + 0.75, v, 0.03), q(u + 0.75, v + 1.15, 0.03), q(u, v + 1.15, 0.03), n, [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]], [dark]);
          }
        }
      }
      buf.quad(at(-bw / 2, bh, -bl / 2), at(bw / 2, bh, -bl / 2), at(bw / 2, bh, bl / 2), at(-bw / 2, bh, bl / 2), [0, 1, 0], [[0, 0], [bw, 0], [bw, bl], [0, bl]], [t.map((v) => v * 0.9)]);
    };
    block(0, 0, 0, ww, h, ll, d < 170);
    if (!tower && r() < 0.5) block((r() - 0.5) * ww * 0.4, h, (r() - 0.5) * ll * 0.4, ww * 0.45, 2.4, ll * 0.5, false);
  }
  return [part(buf.geo(), 'adobe', 'none', { cast: false, value: 1 })];
}
