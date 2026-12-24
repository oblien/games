// geo.js: geometry helpers for everyone who builds models by code.
//
// Every builder returns an indexed THREE.BufferGeometry with Float32 'position', 'normal' and 'uv',
// ready for mergeGeos. UVs are in METRES (one UV unit is one metre on the surface), so a material of
// the material library tiles at real size without anyone thinking about it. On upright faces V runs
// up (+Y), which is the way the textures' rust streaks and bottom dirt expect it.
//
// Exported API
//   RIB                                   { pitch, depth, top, slope, bottom }: the shipping-container rib, shared
//                                         with the 'corrugated' texture so geometry and texture line up
//   ribHeight(x) -> number                rib profile height in metres at x metres across the panel
//   boxGeo(sx, sy, sz, o) -> geo          box centred on the origin. o: { bevel: metres (0), smooth: true (the
//                                         chamfer shades like a rounded edge), seg: max edge length in metres for
//                                         subdivision (0 = none), skip: ['-y', ...] faces to leave out,
//                                         origin: 'center' | 'base' (base: y from 0 up), uvScale: 1 }
//   plateGeo(w, h, o) -> geo              flat rectangle facing +Z. o: { seg, double: false (back face too),
//                                         axis: 'z' | 'y' (lying flat, facing +Y), origin: 'center' | 'base', uvScale }
//   tubeGeo(path, radius, o) -> geo       tube along points. path: [[x,y,z], ...] or Vector3s; radius: number,
//                                         array per point, or fn(t 0..1, index). o: { radial: 8, caps: true,
//                                         closed: false, bend: 0 (round every corner with this radius),
//                                         bendSeg: 4, uvScale }
//   latheGeo(profile, o) -> geo           profile [[r, y], ...] spun about Y. List it so the outside is on the
//                                         right-hand side walking along it (bottom centre, out, up, back to the
//                                         axis). o: { seg: 16, crease: 0.6 rad (sharper corners stay hard),
//                                         arc: 2 PI, uvScale }
//   extrudeGeo(profile, depth, o) -> geo  closed 2D outline [[x, y], ...] pushed along +Z from 0 to depth.
//                                         o: { bevel: 0, crease: 0.6, holes: [[[x,y],...], ...], caps: 'both' |
//                                         'front' | 'back' | 'none', center: false (true: z from -depth/2), uvScale }
//   cylGeo(r, h, o) -> geo                upright cylinder, base at y = 0. o: { seg: 16, rTop: r, caps: true }
//   roundedCylGeo(r, h, bevel, o) -> geo  upright cylinder with rounded rims. o: { seg: 16, steps: 3 }
//   capsuleGeo(r, h, o) -> geo            upright capsule of total height h centred on the origin. o: { seg: 12, rings: 4 }
//   corrugatedPanelGeo(w, h, o) -> geo    container wall with real ribs, in the XY plane, ribs toward +Z.
//                                         o: { pitch, depth, phase: 0 (metres), seg: 0 (max row height),
//                                         origin: 'center' | 'corner', double: false }
//   transformGeo(geo, matrix) -> geo      applies a Matrix4 in place (fixes winding when the matrix mirrors)
//   trs(px, py, pz, rx, ry, rz, sx, sy, sz) -> Matrix4   position, Euler XYZ rotation, scale (scale defaults to 1)
//   paintGeo(geo, color) -> geo           writes the 'color' attribute (linear RGB) for vertex tinting.
//                                         color: '#rrggbb' | 0xrrggbb | THREE.Color
//   metreUV(geo, scale) -> geo            rewrites UVs by box projection from positions and normals, in metres
//                                         times scale. Use after moving geometry into world space when
//                                         neighbouring pieces should share one continuous texture
//   scaleUV(geo, su, sv, ou, ov) -> geo   uv = uv * (su, sv) + (ou, ov)
//   mergeGeos(list, o) -> geo             makes attributes consistent, then THREE.BufferGeometryUtils.mergeGeometries.
//                                         The inputs are disposed unless o.keep is true

import { THREE } from '../three.js';

// One period of a shipping-container side wall, as fractions of the pitch: the outer flat (toward
// the viewer), the slope in, the inner flat, the slope out (real walls: 72 + 68 + 70 + 68 mm).
// The depth is the yard's containers': docs/spec/level_yard2.md 6.1, "valleys 6.1 cm deep".
export const RIB = { pitch: 0.28, depth: 0.061, top: 0.26, slope: 0.245, bottom: 0.25 };

const CREASE = 0.6;

export function ribHeight(x, pitch = RIB.pitch, depth = RIB.depth) {
  const f = x / pitch - Math.floor(x / pitch);
  const a = RIB.top;
  const b = a + RIB.slope;
  const c = b + RIB.bottom;
  if (f < a) return depth;
  if (f < b) return depth * (1 - (f - a) / RIB.slope);
  if (f < c) return 0;
  return depth * ((f - c) / RIB.slope);
}

// ---------------------------------------------------------------- vertex buffer under construction

function newBuf() {
  return { p: [], n: [], uv: [], i: [] };
}

function addVert(b, x, y, z, nx, ny, nz, u, v) {
  b.p.push(x, y, z);
  b.n.push(nx, ny, nz);
  b.uv.push(u, v);
  return b.p.length / 3 - 1;
}

// Adds a triangle wound so that it faces along (ox, oy, oz). Checking the winding against a known
// outward direction here means no builder below can get a face inside out.
function addTri(b, i0, i1, i2, ox, oy, oz) {
  const p = b.p;
  const ax = p[i1 * 3] - p[i0 * 3];
  const ay = p[i1 * 3 + 1] - p[i0 * 3 + 1];
  const az = p[i1 * 3 + 2] - p[i0 * 3 + 2];
  const bx = p[i2 * 3] - p[i0 * 3];
  const by = p[i2 * 3 + 1] - p[i0 * 3 + 1];
  const bz = p[i2 * 3 + 2] - p[i0 * 3 + 2];
  const cx = ay * bz - az * by;
  const cy = az * bx - ax * bz;
  const cz = ax * by - ay * bx;
  if (cx * cx + cy * cy + cz * cz < 1e-20) return;
  if (cx * ox + cy * oy + cz * oz >= 0) b.i.push(i0, i1, i2);
  else b.i.push(i0, i2, i1);
}

function addQuad(b, i0, i1, i2, i3, ox, oy, oz) {
  addTri(b, i0, i1, i2, ox, oy, oz);
  addTri(b, i0, i2, i3, ox, oy, oz);
}

function finish(b) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(b.p), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(b.n), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(b.uv), 2));
  g.setIndex(b.i);
  return g;
}

function segCount(len, seg) {
  return seg > 0 ? Math.max(1, Math.ceil(len / seg - 1e-6)) : 1;
}

function vec(p) {
  return p.isVector3 ? [p.x, p.y, p.z] : p;
}

// ---------------------------------------------------------------- box

// Each face's own frame: n = u x v, and v is up on the four upright faces.
const BOX_FACES = [
  { key: '+x', n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { key: '-x', n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { key: '+y', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { key: '-y', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { key: '+z', n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { key: '-z', n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
];

function axisOf(v) {
  return v[0] !== 0 ? 0 : v[1] !== 0 ? 1 : 2;
}

function faceKey(axis, sign) {
  return (sign > 0 ? '+' : '-') + 'xyz'[axis];
}

export function boxGeo(sx, sy, sz, o = {}) {
  const h = [sx / 2, sy / 2, sz / 2];
  const bevel = Math.max(0, Math.min(o.bevel || 0, Math.min(h[0], h[1], h[2]) * 0.999));
  const smooth = o.smooth !== false;
  const seg = o.seg || 0;
  const uvScale = o.uvScale || 1;
  const skip = new Set(o.skip || []);
  const kept = (axis, sign) => !skip.has(faceKey(axis, sign));
  // How far a span along an axis stops short of the box's end: the bevel, when the face at that end exists.
  const inset = (axis, sign) => (bevel > 0 && kept(axis, sign) ? bevel : 0);
  const b = newBuf();
  const yOff = o.origin === 'base' ? h[1] : 0;

  const uvOf = (f, x, y, z) => {
    const ua = axisOf(f.u);
    const va = axisOf(f.v);
    return [
      ((x * f.u[0] + y * f.u[1] + z * f.u[2]) + h[ua]) * uvScale,
      ((x * f.v[0] + y * f.v[1] + z * f.v[2]) + h[va]) * uvScale,
    ];
  };
  const put = (f, x, y, z, nx, ny, nz) => {
    const t = uvOf(f, x, y, z);
    return addVert(b, x, y + yOff, z, nx, ny, nz, t[0], t[1]);
  };

  // faces
  for (const f of BOX_FACES) {
    const na = axisOf(f.n);
    const ns = f.n[na];
    if (!kept(na, ns)) continue;
    const ua = axisOf(f.u);
    const us = f.u[ua];
    const va = axisOf(f.v);
    const vs = f.v[va];
    const u0 = -h[ua] + inset(ua, -us);
    const u1 = h[ua] - inset(ua, us);
    const v0 = -h[va] + inset(va, -vs);
    const v1 = h[va] - inset(va, vs);
    const nu = segCount(u1 - u0, seg);
    const nv = segCount(v1 - v0, seg);
    const base = b.p.length / 3;
    for (let j = 0; j <= nv; j++) {
      const tv = v0 + (v1 - v0) * j / nv;
      for (let i = 0; i <= nu; i++) {
        const tu = u0 + (u1 - u0) * i / nu;
        const p = [0, 0, 0];
        p[na] = ns * h[na];
        p[ua] += us * tu;
        p[va] += vs * tv;
        put(f, p[0], p[1], p[2], f.n[0], f.n[1], f.n[2]);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i;
        addQuad(b, a, a + 1, a + nu + 2, a + nu + 1, f.n[0], f.n[1], f.n[2]);
      }
    }
  }

  if (bevel > 0) {
    const r2 = Math.SQRT1_2;
    // edge chamfers: one strip between every two faces that meet and both exist
    for (let ia = 0; ia < 6; ia++) {
      for (let ib = ia + 1; ib < 6; ib++) {
        const A = BOX_FACES[ia];
        const B = BOX_FACES[ib];
        const aa = axisOf(A.n);
        const ab = axisOf(B.n);
        if (aa === ab) continue;
        if (!kept(aa, A.n[aa]) || !kept(ab, B.n[ab])) continue;
        const ea = 3 - aa - ab;
        const t0 = -h[ea] + inset(ea, -1);
        const t1 = h[ea] - inset(ea, 1);
        const n = segCount(t1 - t0, seg);
        // The strip takes its UVs from an upright face where there is one, so V stays up.
        const F = aa === 1 ? B : A;
        const fx = (A.n[0] + B.n[0]) * r2;
        const fy = (A.n[1] + B.n[1]) * r2;
        const fz = (A.n[2] + B.n[2]) * r2;
        const base = b.p.length / 3;
        for (let k = 0; k <= n; k++) {
          const t = t0 + (t1 - t0) * k / n;
          const pa = [0, 0, 0];
          pa[aa] = A.n[aa] * h[aa];
          pa[ab] = B.n[ab] * (h[ab] - bevel);
          pa[ea] = t;
          const pb = [0, 0, 0];
          pb[aa] = A.n[aa] * (h[aa] - bevel);
          pb[ab] = B.n[ab] * h[ab];
          pb[ea] = t;
          if (smooth) {
            put(F, pa[0], pa[1], pa[2], A.n[0], A.n[1], A.n[2]);
            put(F, pb[0], pb[1], pb[2], B.n[0], B.n[1], B.n[2]);
          } else {
            put(F, pa[0], pa[1], pa[2], fx, fy, fz);
            put(F, pb[0], pb[1], pb[2], fx, fy, fz);
          }
        }
        for (let k = 0; k < n; k++) {
          const a = base + k * 2;
          addQuad(b, a, a + 2, a + 3, a + 1, fx, fy, fz);
        }
      }
    }
    // corner triangles, where all three faces exist
    for (let c = 0; c < 8; c++) {
      const s = [c & 1 ? 1 : -1, c & 2 ? 1 : -1, c & 4 ? 1 : -1];
      if (!kept(0, s[0]) || !kept(1, s[1]) || !kept(2, s[2])) continue;
      const F = BOX_FACES[s[0] > 0 ? 0 : 1];
      const r3 = 1 / Math.sqrt(3);
      const ids = [];
      for (let a = 0; a < 3; a++) {
        const p = [s[0] * (h[0] - bevel), s[1] * (h[1] - bevel), s[2] * (h[2] - bevel)];
        p[a] = s[a] * h[a];
        const n = smooth ? [0, 0, 0] : [s[0] * r3, s[1] * r3, s[2] * r3];
        if (smooth) n[a] = s[a];
        ids.push(put(F, p[0], p[1], p[2], n[0], n[1], n[2]));
      }
      addTri(b, ids[0], ids[1], ids[2], s[0], s[1], s[2]);
    }
  }
  return finish(b);
}

// ---------------------------------------------------------------- plate

export function plateGeo(w, h, o = {}) {
  const seg = o.seg || 0;
  const uvScale = o.uvScale || 1;
  const flat = o.axis === 'y';
  const nu = segCount(w, seg);
  const nv = segCount(h, seg);
  const y0 = o.origin === 'base' && !flat ? 0 : -h / 2;
  const b = newBuf();
  const side = (sign) => {
    const base = b.p.length / 3;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const x = -w / 2 + w * i / nu;
        const y = y0 + h * j / nv;
        // The back face mirrors U so text and streaks read the right way round from behind too.
        const u = (sign > 0 ? x + w / 2 : w / 2 - x) * uvScale;
        const v = (y - y0) * uvScale;
        if (flat) addVert(b, x, 0, -y, 0, sign, 0, u, v);
        else addVert(b, x, y, 0, 0, 0, sign, u, v);
      }
    }
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const a = base + j * (nu + 1) + i;
        if (flat) addQuad(b, a, a + 1, a + nu + 2, a + nu + 1, 0, sign, 0);
        else addQuad(b, a, a + 1, a + nu + 2, a + nu + 1, 0, 0, sign);
      }
    }
  };
  side(1);
  if (o.double) side(-1);
  return finish(b);
}

// ---------------------------------------------------------------- tube

// Replaces every inner corner of a polyline with an arc of the given radius.
function roundCorners(pts, radius, steps) {
  if (pts.length < 3 || radius <= 0) return pts;
  const out = [pts[0]];
  const a = new THREE.Vector3();
  const c = new THREE.Vector3();
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = new THREE.Vector3().fromArray(pts[i - 1]);
    const p1 = new THREE.Vector3().fromArray(pts[i]);
    const p2 = new THREE.Vector3().fromArray(pts[i + 1]);
    a.subVectors(p0, p1);
    c.subVectors(p2, p1);
    const la = a.length();
    const lc = c.length();
    a.normalize();
    c.normalize();
    const cos = THREE.MathUtils.clamp(a.dot(c), -1, 1);
    const half = Math.acos(cos) / 2;
    if (half > Math.PI / 2 - 1e-3 || half < 1e-3) {
      out.push(pts[i]);
      continue;
    }
    // Distance from the corner to where the arc touches each leg; never past the middle of a leg.
    const d = Math.min(radius / Math.tan(half), la * 0.5, lc * 0.5);
    const start = p1.clone().addScaledVector(a, d);
    const end = p1.clone().addScaledVector(c, d);
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      // A quadratic curve through the corner is within a few percent of the true arc at these angles.
      const q = start.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(p1, 2 * t * (1 - t)).addScaledVector(end, t * t);
      out.push([q.x, q.y, q.z]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function tubeGeo(path, radius, o = {}) {
  const radial = Math.max(3, o.radial || 8);
  const uvScale = o.uvScale || 1;
  const closed = !!o.closed;
  const raw = path.map(vec);
  const pts = o.bend > 0 && !closed ? roundCorners(raw, o.bend, o.bendSeg || 4) : raw;
  const n = pts.length;
  const radiusAt = (i) => {
    if (typeof radius === 'function') return radius(n > 1 ? i / (n - 1) : 0, i);
    if (Array.isArray(radius)) {
      // A radius list was written for the original points; rounded corners sit between them.
      const f = n > 1 ? i / (n - 1) * (radius.length - 1) : 0;
      const k = Math.min(radius.length - 2, Math.floor(f));
      return radius.length === 1 ? radius[0] : radius[k] + (radius[k + 1] - radius[k]) * (f - k);
    }
    return radius;
  };
  const P = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const T = [];
  for (let i = 0; i < n; i++) {
    const prev = P[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
    const next = P[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    T.push(new THREE.Vector3().subVectors(next, prev).normalize());
  }
  // A frame carried along the path without twisting: turn the previous normal by the turn of the tangent.
  const N = [];
  // The first normal points down (or sideways on an upright tube): the UV seam runs along it, out of sight.
  const up = Math.abs(T[0].y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  N.push(new THREE.Vector3().crossVectors(T[0], up).cross(T[0]).normalize().negate());
  const q = new THREE.Quaternion();
  for (let i = 1; i < n; i++) {
    q.setFromUnitVectors(T[i - 1], T[i]);
    N.push(N[i - 1].clone().applyQuaternion(q).normalize());
  }
  const R = [];
  let rMean = 0;
  for (let i = 0; i < n; i++) {
    R.push(radiusAt(i));
    rMean += R[i] / n;
  }
  const b = newBuf();
  const B = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  let dist = 0;
  const rings = closed ? n + 1 : n;
  for (let r = 0; r < rings; r++) {
    const i = r % n;
    if (r > 0) dist += P[i].distanceTo(P[(r - 1) % n]);
    B.crossVectors(T[i], N[i]);
    // On a cone the surface leans along the path: tilt the normal by the change of radius.
    const i0 = closed ? (i - 1 + n) % n : Math.max(0, i - 1);
    const i1 = closed ? (i + 1) % n : Math.min(n - 1, i + 1);
    const ds = P[i1].distanceTo(P[i0]) || 1;
    const slope = (R[i1] - R[i0]) / ds;
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2;
      dir.copy(N[i]).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
      nrm.copy(dir).addScaledVector(T[i], -slope).normalize();
      addVert(b, P[i].x + dir.x * R[i], P[i].y + dir.y * R[i], P[i].z + dir.z * R[i], nrm.x, nrm.y, nrm.z,
        a * rMean * uvScale, dist * uvScale);
    }
  }
  for (let r = 0; r < rings - 1; r++) {
    for (let j = 0; j < radial; j++) {
      const a = r * (radial + 1) + j;
      const c = a + radial + 1;
      const k = b.n;
      addQuad(b, a, c, c + 1, a + 1, k[a * 3] + k[(a + 1) * 3], k[a * 3 + 1] + k[(a + 1) * 3 + 1], k[a * 3 + 2] + k[(a + 1) * 3 + 2]);
    }
  }
  if (o.caps !== false && !closed) {
    for (const end of [0, n - 1]) {
      if (R[end] <= 1e-6) continue;
      const s = end === 0 ? -1 : 1;
      const t = T[end];
      B.crossVectors(t, N[end]);
      const centre = addVert(b, P[end].x, P[end].y, P[end].z, t.x * s, t.y * s, t.z * s, 0, 0);
      const first = b.p.length / 3;
      for (let j = 0; j <= radial; j++) {
        const a = j / radial * Math.PI * 2;
        dir.copy(N[end]).multiplyScalar(Math.cos(a)).addScaledVector(B, Math.sin(a));
        addVert(b, P[end].x + dir.x * R[end], P[end].y + dir.y * R[end], P[end].z + dir.z * R[end], t.x * s, t.y * s, t.z * s,
          Math.cos(a) * R[end] * uvScale, Math.sin(a) * R[end] * uvScale);
      }
      for (let j = 0; j < radial; j++) addTri(b, centre, first + j, first + j + 1, t.x * s, t.y * s, t.z * s);
    }
  }
  return finish(b);
}

// ---------------------------------------------------------------- lathe

// Walks an outline and gives each point one vertex with a blended normal where the outline bends
// gently, or two vertices with their own normals where it bends sharply. segNormal(i) is the normal
// of the stretch from point i to i + 1.
function creasedOutline(count, closed, segNormal, crease) {
  const out = [];
  const segs = closed ? count : count - 1;
  const cosC = Math.cos(crease);
  for (let i = 0; i < count; i++) {
    const hasPrev = closed || i > 0;
    const hasNext = closed || i < count - 1;
    const np = hasPrev ? segNormal((i - 1 + segs) % segs) : null;
    const nn = hasNext ? segNormal(i % segs) : null;
    if (np && nn) {
      const d = np[0] * nn[0] + np[1] * nn[1];
      if (d >= cosC) {
        const l = Math.hypot(np[0] + nn[0], np[1] + nn[1]) || 1;
        const m = [(np[0] + nn[0]) / l, (np[1] + nn[1]) / l];
        out.push({ i, into: m, outOf: m });
      } else {
        out.push({ i, into: np, outOf: nn });
      }
    } else {
      const m = np || nn;
      out.push({ i, into: m, outOf: m });
    }
  }
  return out;
}

export function latheGeo(profileIn, o = {}) {
  // A repeated point would make a stretch of no length, which has no normal.
  const profile = profileIn.filter((p, i) => i === 0 || Math.hypot(p[0] - profileIn[i - 1][0], p[1] - profileIn[i - 1][1]) > 1e-9);
  const seg = Math.max(3, o.seg || 16);
  const arc = o.arc || Math.PI * 2;
  const uvScale = o.uvScale || 1;
  const crease = o.crease !== undefined ? o.crease : CREASE;
  const n = profile.length;
  const segNormal = (i) => {
    const dr = profile[i + 1][0] - profile[i][0];
    const dy = profile[i + 1][1] - profile[i][1];
    const l = Math.hypot(dr, dy) || 1;
    return [dy / l, -dr / l];
  };
  const outline = creasedOutline(n, false, segNormal, crease);
  let rRef = 0;
  const along = [0];
  for (let i = 0; i < n; i++) {
    rRef = Math.max(rRef, Math.abs(profile[i][0]));
    if (i > 0) along.push(along[i - 1] + Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]));
  }
  const b = newBuf();
  const ring = (r, y, nr, ny, v) => {
    const base = b.p.length / 3;
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * arc;
      const c = Math.cos(a);
      const s = Math.sin(a);
      addVert(b, r * c, y, r * s, nr * c, ny, nr * s, a * rRef * uvScale, v * uvScale);
    }
    return base;
  };
  for (let i = 0; i < n - 1; i++) {
    const p0 = profile[i];
    const p1 = profile[i + 1];
    const n0 = outline[i].outOf;
    const n1 = outline[i + 1].into;
    const a = ring(p0[0], p0[1], n0[0], n0[1], along[i]);
    const c = ring(p1[0], p1[1], n1[0], n1[1], along[i + 1]);
    const sn = segNormal(i);
    for (let j = 0; j < seg; j++) {
      const mid = (j + 0.5) / seg * arc;
      addQuad(b, a + j, c + j, c + j + 1, a + j + 1, sn[0] * Math.cos(mid), sn[1], sn[0] * Math.sin(mid));
    }
  }
  return finish(b);
}

export function cylGeo(r, h, o = {}) {
  const rt = o.rTop !== undefined ? o.rTop : r;
  const prof = o.caps === false ? [[r, 0], [rt, h]] : [[0, 0], [r, 0], [rt, h], [0, h]];
  return latheGeo(prof, { seg: o.seg || 16, crease: 0.9 });
}

export function roundedCylGeo(r, h, bevel, o = {}) {
  const steps = Math.max(1, o.steps || 3);
  const bv = Math.min(bevel, r * 0.999, h * 0.4999);
  const prof = [[0, 0]];
  for (let k = 0; k <= steps; k++) {
    const a = k / steps * Math.PI / 2;
    prof.push([r - bv + Math.sin(a) * bv, bv - Math.cos(a) * bv]);
  }
  for (let k = 0; k <= steps; k++) {
    const a = k / steps * Math.PI / 2;
    prof.push([r - bv + Math.cos(a) * bv, h - bv + Math.sin(a) * bv]);
  }
  prof.push([0, h]);
  // Smooth all the way round: a rim made of a few steps should read as one soft edge.
  return latheGeo(prof, { seg: o.seg || 16, crease: 1.2 });
}

export function capsuleGeo(r, h, o = {}) {
  const rings = Math.max(2, o.rings || 4);
  const half = Math.max(0, h / 2 - r);
  const prof = [];
  for (let k = 0; k <= rings; k++) {
    const a = k / rings * Math.PI / 2;
    prof.push([Math.sin(a) * r, -half - Math.cos(a) * r]);
  }
  for (let k = 0; k <= rings; k++) {
    const a = k / rings * Math.PI / 2;
    prof.push([Math.cos(a) * r, half + Math.sin(a) * r]);
  }
  return latheGeo(prof, { seg: o.seg || 12, crease: 2 });
}

// ---------------------------------------------------------------- extrusion

function signedArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

export function extrudeGeo(profile, depth, o = {}) {
  const uvScale = o.uvScale || 1;
  const crease = o.crease !== undefined ? o.crease : CREASE;
  const caps = o.caps || 'both';
  const z0 = o.center ? -depth / 2 : 0;
  const z1 = z0 + depth;
  const bevel = Math.max(0, Math.min(o.bevel || 0, depth * 0.4999));
  const hasFront = caps === 'both' || caps === 'front';
  const hasBack = caps === 'both' || caps === 'back';
  const b = newBuf();

  // Walls for one closed ring. outward: +1 for the outline (counter-clockwise), -1 for a hole.
  const walls = (ringIn, outward) => {
    const ccw = signedArea(ringIn) > 0;
    const pts = (ccw === (outward > 0)) ? ringIn : ringIn.slice().reverse();
    const n = pts.length;
    const segNormal = (i) => {
      const p = pts[i];
      const q = pts[(i + 1) % n];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    };
    const outline = creasedOutline(n, true, segNormal, crease);
    // Where the cap's rim sits once the bevel has cut the corner: each point pulled in along both
    // neighbouring walls' normals (a mitre), so straight walls keep an even chamfer.
    const rim = pts.map((p, i) => {
      if (bevel === 0) return p;
      const a = segNormal((i - 1 + n) % n);
      const c = segNormal(i);
      const mx = a[0] + c[0];
      const my = a[1] + c[1];
      const k = bevel / Math.max(0.35, 1 + a[0] * c[0] + a[1] * c[1]);
      return [p[0] - mx * k, p[1] - my * k];
    });
    let dist = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const p = pts[i];
      const q = pts[j];
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const n0 = outline[i].outOf;
      const n1 = outline[j].into;
      const sn = segNormal(i);
      const u0 = dist * uvScale;
      const u1 = (dist + len) * uvScale;
      // An end without a cap has no rim to chamfer: the wall runs to the very end there.
      const za = z0 + (hasBack ? bevel : 0);
      const zb = z1 - (hasFront ? bevel : 0);
      const a = addVert(b, p[0], p[1], za, n0[0], n0[1], 0, u0, (za - z0) * uvScale);
      const c = addVert(b, q[0], q[1], za, n1[0], n1[1], 0, u1, (za - z0) * uvScale);
      const d = addVert(b, q[0], q[1], zb, n1[0], n1[1], 0, u1, (zb - z0) * uvScale);
      const e = addVert(b, p[0], p[1], zb, n0[0], n0[1], 0, u0, (zb - z0) * uvScale);
      addQuad(b, a, c, d, e, sn[0], sn[1], 0);
      if (bevel > 0) {
        for (const front of [true, false]) {
          if (front ? !hasFront : !hasBack) continue;
          const zs = front ? 1 : -1;
          const zw = front ? zb : za;
          const zc = front ? z1 : z0;
          // Wall-side vertices keep the wall's normal and cap-side ones the cap's, so the chamfer
          // shades as a rounded edge.
          const w0 = addVert(b, p[0], p[1], zw, n0[0], n0[1], 0, u0, (zw - z0) * uvScale);
          const w1 = addVert(b, q[0], q[1], zw, n1[0], n1[1], 0, u1, (zw - z0) * uvScale);
          const c1 = addVert(b, rim[j][0], rim[j][1], zc, 0, 0, zs, u1, (zc - z0) * uvScale);
          const c0 = addVert(b, rim[i][0], rim[i][1], zc, 0, 0, zs, u0, (zc - z0) * uvScale);
          addQuad(b, w0, w1, c1, c0, sn[0], sn[1], zs);
        }
      }
      dist += len;
    }
    return { pts, rim };
  };

  const outer = walls(profile, 1);
  const holes = (o.holes || []).map((hole) => walls(hole, -1));

  if (caps !== 'none') {
    const contour = outer.rim.map((p) => new THREE.Vector2(p[0], p[1]));
    const holeRings = holes.map((hl) => hl.rim.map((p) => new THREE.Vector2(p[0], p[1])));
    const tris = THREE.ShapeUtils.triangulateShape(contour, holeRings);
    const flat = contour.concat(...holeRings);
    for (const front of [true, false]) {
      if (front ? !hasFront : !hasBack) continue;
      const zs = front ? 1 : -1;
      const z = front ? z1 : z0;
      const base = b.p.length / 3;
      for (const p of flat) addVert(b, p.x, p.y, z, 0, 0, zs, (front ? p.x : -p.x) * uvScale, p.y * uvScale);
      for (const t of tris) addTri(b, base + t[0], base + t[1], base + t[2], 0, 0, zs);
    }
  }
  return finish(b);
}

// ---------------------------------------------------------------- corrugated panel

export function corrugatedPanelGeo(w, h, o = {}) {
  const pitch = o.pitch || RIB.pitch;
  const depth = o.depth !== undefined ? o.depth : RIB.depth;
  const phase = o.phase || 0;
  const x0 = o.origin === 'corner' ? 0 : -w / 2;
  const y0 = o.origin === 'corner' ? 0 : -h / 2;
  const rows = segCount(h, o.seg || 0);
  // The corners of the rib profile that fall inside the panel, as distances across it.
  const breaks = [RIB.top, RIB.top + RIB.slope, RIB.top + RIB.slope + RIB.bottom, 1];
  const xs = [0];
  const first = Math.floor(phase / pitch) - 1;
  const last = Math.ceil((w + phase) / pitch) + 1;
  for (let k = first; k <= last; k++) {
    let past = false;
    for (const f of breaks) {
      const x = (k + f) * pitch - phase;
      if (x >= w - 1e-6) {
        past = true;
        break;
      }
      if (x > 1e-6) xs.push(x);
    }
    if (past) break;
  }
  xs.push(w);
  const b = newBuf();
  const strips = (sign) => {
    for (let s = 0; s < xs.length - 1; s++) {
      const xa = xs[s];
      const xb = xs[s + 1];
      const za = ribHeight(xa + phase + 1e-7, pitch, depth);
      const zb = ribHeight(xb + phase - 1e-7, pitch, depth);
      // Each stretch is flat, so one normal serves it; corners stay crisp because stretches do not share vertices.
      const l = Math.hypot(xb - xa, zb - za) || 1;
      const nx = -(zb - za) / l * sign;
      const nz = (xb - xa) / l * sign;
      const base = b.p.length / 3;
      for (let j = 0; j <= rows; j++) {
        const y = h * j / rows;
        // The front's U counts from where the texture's rib period starts, so painted ribs and real ribs agree.
        const ua = sign > 0 ? xa + phase : w - xa;
        const ub = sign > 0 ? xb + phase : w - xb;
        addVert(b, x0 + xa, y0 + y, za, nx, 0, nz, ua, y);
        addVert(b, x0 + xb, y0 + y, zb, nx, 0, nz, ub, y);
      }
      for (let j = 0; j < rows; j++) {
        const a = base + j * 2;
        addQuad(b, a, a + 1, a + 3, a + 2, nx, 0, nz);
      }
    }
  };
  strips(1);
  if (o.double) strips(-1);
  return finish(b);
}

// ---------------------------------------------------------------- transforms, colour, UVs, merging

export function trs(px = 0, py = 0, pz = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'XYZ'));
  return new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), q, new THREE.Vector3(sx, sy, sz));
}

export function transformGeo(geo, matrix) {
  geo.applyMatrix4(matrix);
  if (matrix.determinant() < 0 && geo.index) {
    // A mirror turns every triangle inside out: swap two corners of each to turn it back.
    const idx = geo.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = t;
    }
    geo.index.needsUpdate = true;
  }
  return geo;
}

const paintColor = new THREE.Color();

export function paintGeo(geo, color) {
  paintColor.set(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = paintColor.r;
    arr[i * 3 + 1] = paintColor.g;
    arr[i * 3 + 2] = paintColor.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}

export function metreUV(geo, scale = 1) {
  const pos = geo.attributes.position;
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ax = Math.abs(nor.getX(i));
    const ay = Math.abs(nor.getY(i));
    const az = Math.abs(nor.getZ(i));
    let u;
    let v;
    // The same frames as boxGeo's faces: V up on upright faces, and never mirrored.
    if (ay >= ax && ay >= az) {
      u = x;
      v = nor.getY(i) >= 0 ? -z : z;
    } else if (ax >= az) {
      u = nor.getX(i) >= 0 ? -z : z;
      v = y;
    } else {
      u = nor.getZ(i) >= 0 ? x : -x;
      v = y;
    }
    uv[i * 2] = u * scale;
    uv[i * 2 + 1] = v * scale;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

export function scaleUV(geo, su = 1, sv = su, ou = 0, ov = 0) {
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su + ou, uv.getY(i) * sv + ov);
  uv.needsUpdate = true;
  return geo;
}

const MERGE_DEFAULTS = { color: 1, bakeAO: 1 };

export function mergeGeos(list, o = {}) {
  const geos = list.filter((g) => g && g.attributes.position && g.attributes.position.count > 0);
  if (!geos.length) return new THREE.BufferGeometry();
  // Which attributes the result carries: everything any input has. An input without one gets a
  // neutral fill (white colour, full occlusion value, zero otherwise) instead of the merge failing.
  const sizes = new Map();
  for (const g of geos) {
    for (const name in g.attributes) {
      const a = g.attributes[name];
      if (!sizes.has(name)) sizes.set(name, a.itemSize);
    }
  }
  sizes.set('normal', 3);
  sizes.set('uv', 2);
  const ready = geos.map((src) => {
    let g = src;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.index) {
      const idx = new Array(g.attributes.position.count);
      for (let i = 0; i < idx.length; i++) idx[i] = i;
      g.setIndex(idx);
    }
    for (const [name, size] of sizes) {
      const a = g.attributes[name];
      const count = g.attributes.position.count;
      if (!a) {
        const arr = new Float32Array(count * size);
        const fill = MERGE_DEFAULTS[name];
        if (fill !== undefined) arr.fill(fill);
        g.setAttribute(name, new THREE.BufferAttribute(arr, size));
      } else if (!(a.array instanceof Float32Array) || a.itemSize !== size || a.isInterleavedBufferAttribute) {
        const arr = new Float32Array(count * size);
        for (let i = 0; i < count; i++) {
          for (let k = 0; k < size; k++) arr[i * size + k] = k < a.itemSize ? a.getComponent(i, k) : 0;
        }
        g.setAttribute(name, new THREE.BufferAttribute(arr, size));
      }
    }
    g.morphAttributes = {};
    return g;
  });
  const merged = THREE.BufferGeometryUtils.mergeGeometries(ready, false);
  if (!merged) {
    console.error('mergeGeos: the geometries could not be merged');
    return new THREE.BufferGeometry();
  }
  if (!o.keep) for (const g of ready) g.dispose();
  return merged;
}
