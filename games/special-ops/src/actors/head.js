// head.js: the head of another player's body, made by code: skull, brow, eye sockets and eyes, cheekbones,
// nose, lips, jaw, chin, ears and neck as one smooth surface plus a few pieces, with skin colour that
// changes over the face (lips, sockets, stubble, hairline). Over it the team's headgear: a helmet (built by
// soldier.js), a six-panel cap with a curved bill, a pakol (a rolled wool brim under a flat top), a turban (turns
// of cloth crossing over the brow, an end hanging down the back), or nothing; over the face skin, a balaclava
// with an eye slit, or a scarf over the mouth. The collar and a scarf round the neck are the clothes' (soldier.js).
//
// Exported API
//   HEAD_FACE                             the face's middle in root space at rest (feet at 0, facing -Z), for
//                                         the lens's face mosaic; the head bone carries it
//   headVariant(team, rnd) -> v           { gear: 'helmet' | 'cap' | 'pakol' | 'wrap' (a turban) | 'none',
//                                         mask: true | false (balaclava), face (a scarf over the mouth), neck (a
//                                         scarf round the neck), scarf: '#rrggbb', hat: the pakol's wool, beard,
//                                         hair, skin, capCamo }
//   buildHead(add, G, v, o)               add(group, geo, weights) puts a piece into the soldier's skin;
//                                         geo carries a 'color' attribute (linear RGB). o: { groups: { CAMO,
//                                         KIT, SKIN }, weights: { head, neck(x, y, z) }, T (team colours),
//                                         skin: the soldier's skin builder (surface, shell, sweep, rgbOf),
//                                         ears: false (hidden under a headset) }
//
// Units are metres in the soldier's root space (soldier.js): the head joint at y 1.578, the face toward -Z.

import { THREE } from '../three.js';

const PI = Math.PI;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const gauss = (v) => Math.exp(-v * v);
const shadeOf = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

export const HEAD_FACE = [0, 1.657, -0.094];

const SKINS = ['#c49478', '#a9755a', '#8a5c43', '#d6ad8e', '#b98a6c', '#6e4834'];
const HAIRS = ['#17120f', '#271c15', '#3a2a1e', '#120f0d', '#4b3a2a', '#5a4632'];
// worn cloth of the insurgents' scarves: dusty white, faded red, black, olive, khaki, grey
const SCARVES = ['#c9c1af', '#8a4237', '#2b2927', '#5d5a43', '#a39270', '#6f6b64'];
// the wool of a pakol: browns, grey, black, oatmeal
const HATS = ['#6f604e', '#5a5048', '#3a3632', '#a3937a', '#7c6c58', '#4a4038'];

// The head's cross-sections: y, half width, depth to the front, depth to the back, roundness of the front
// (under 2 a point, over 2 a flat face), the section's centre in z. Read between the rows with a smooth curve.
const PROFILE = [
  [1.465, 0.062, 0.058, 0.063, 2.0, 0.006],
  [1.515, 0.0555, 0.052, 0.06, 2.0, 0.006],
  [1.55, 0.0535, 0.054, 0.059, 2.0, 0.006],
  [1.564, 0.055, 0.065, 0.06, 1.8, 0.004],
  [1.574, 0.051, 0.087, 0.06, 1.45, 0.002],
  [1.588, 0.054, 0.096, 0.063, 1.5, 0],
  [1.606, 0.058, 0.1, 0.068, 1.7, 0],
  [1.628, 0.063, 0.102, 0.076, 1.95, 0],
  [1.65, 0.068, 0.103, 0.087, 2.1, 0],
  [1.672, 0.073, 0.102, 0.095, 2.25, 0],
  [1.695, 0.076, 0.099, 0.099, 2.4, 0],
  [1.713, 0.078, 0.101, 0.101, 2.45, 0],
  [1.736, 0.077, 0.098, 0.101, 2.35, 0],
  [1.758, 0.072, 0.089, 0.095, 2.2, 0],
  [1.776, 0.061, 0.074, 0.08, 2.1, 0],
  [1.79, 0.044, 0.052, 0.057, 2.0, 0],
  [1.798, 0.022, 0.026, 0.028, 2.0, 0],
  [1.801, 0, 0, 0, 2.0, 0],
];

function profileAt(y, out) {
  const P = PROFILE;
  let i = 0;
  while (i < P.length - 2 && P[i + 1][0] < y) i++;
  const p0 = P[Math.max(0, i - 1)];
  const p1 = P[i];
  const p2 = P[i + 1];
  const p3 = P[Math.min(P.length - 1, i + 2)];
  const t = clamp01((y - p1[0]) / (p2[0] - p1[0]));
  const t2 = t * t;
  const t3 = t2 * t;
  for (let k = 1; k < 6; k++) {
    // Catmull-Rom through the rows, kept from overshooting below zero at the crown
    const v = 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
    out[k] = Math.max(0, v);
  }
  out[0] = y;
  return out;
}

// Special operators (team 0) all wear the covered helmet, most a balaclava under it; insurgents (team 1) a cap,
// a pakol, a turban, or nothing, often a scarf round the neck and now and then over the mouth.
export function headVariant(team, rnd) {
  const r1 = rnd();
  const r2 = rnd();
  const r3 = rnd();
  const ops = team === 0;
  const v = {
    gear: ops ? 'helmet' : (r1 < 0.26 ? 'cap' : r1 < 0.5 ? 'pakol' : r1 < 0.84 ? 'wrap' : 'none'),
    hat: HATS[Math.floor(r3 * 977) % HATS.length],
    mask: ops ? r2 < 0.78 : false,
    beard: ops ? r3 < 0.4 : r3 < 0.85,
    hair: HAIRS[Math.floor(rnd() * HAIRS.length)],
    skin: SKINS[Math.floor(rnd() * SKINS.length)],
    capCamo: rnd() < 0.45,
    scarf: SCARVES[Math.floor(rnd() * SCARVES.length)],
    neck: false,
    face: false,
  };
  const r4 = rnd();
  if (!ops) {
    v.neck = v.gear === 'wrap' ? r4 < 0.8 : r4 < 0.45;
    v.face = v.neck && r2 < 0.4;
  }
  return v;
}

// ---------------------------------------------------------------- the head's surface

// A point of the surface at height y and angle a (0 at the back, +Z; PI/2 at +X; PI at the face, -Z).
function headPoint(y, a, out, pr) {
  profileAt(y, pr);
  const W = pr[1];
  const F = pr[2];
  const B = pr[3];
  const pf = pr[4];
  const zc = pr[5];
  const s = Math.sin(a);
  const c = Math.cos(a);
  const p = c < 0 ? pf : 2.1;
  let x = W * Math.sign(s) * Math.pow(Math.abs(s), 2 / p);
  let z = zc + (c < 0 ? F : B) * Math.sign(c) * Math.pow(Math.abs(c), 2 / p);
  const front = clamp01((-c - 0.25) / 0.55);
  if (front > 0) {
    const ax = Math.abs(x);
    let dz = 0;
    // eye sockets, under the brow
    for (let side = -1; side <= 1; side += 2) {
      const ex = (x - side * 0.033) / 0.017;
      const ey = (y - 1.697) / 0.011;
      dz += 0.0095 * Math.exp(-ex * ex - ey * ey);
    }
    // the brow ridge, the bridge of the nose between the eyes
    const by = (y - 1.715) / 0.0065;
    dz -= 0.0042 * Math.exp(-by * by) * (1 - smooth(0.045, 0.065, ax));
    const nb = (y - 1.697) / 0.012;
    dz -= 0.004 * Math.exp(-nb * nb - (x / 0.009) * (x / 0.009));
    // lips: two soft rolls with the line of the mouth between them
    const lipW = Math.exp(-Math.pow(x / 0.024, 4));
    const ul = (y - 1.629) / 0.0055;
    const ll = (y - 1.613) / 0.0065;
    const ml = (y - 1.6215) / 0.0022;
    dz -= lipW * (0.0045 * Math.exp(-ul * ul) + 0.005 * Math.exp(-ll * ll));
    dz += 0.0028 * Math.exp(-ml * ml) * Math.exp(-Math.pow(x / 0.027, 4));
    // the chin, the hollow above it
    const cy = (y - 1.589) / 0.01;
    dz -= 0.0045 * Math.exp(-cy * cy - (x / 0.022) * (x / 0.022));
    const hy = (y - 1.603) / 0.004;
    dz += 0.0015 * Math.exp(-hy * hy - (x / 0.02) * (x / 0.02));
    // the cheek hollow under the cheekbone
    const ch = (ax - 0.05) / 0.013;
    const chy = (y - 1.638) / 0.012;
    dz += 0.003 * Math.exp(-ch * ch - chy * chy);
    // the Adam's apple
    const ad = (y - 1.535) / 0.011;
    dz -= 0.006 * Math.exp(-ad * ad - (x / 0.011) * (x / 0.011));
    z += dz * front;
  }
  // cheekbones push out to the side
  const cb = (Math.abs(x) - 0.054) / 0.014;
  const cby = (y - 1.674) / 0.011;
  const cbk = Math.exp(-cb * cb - cby * cby) * clamp01(-c * 2);
  x += Math.sign(x) * 0.0035 * cbk;
  z -= 0.0025 * cbk;
  // the temples are flat, the back of the skull full
  const tm = (y - 1.725) / 0.02;
  x -= Math.sign(x) * 0.003 * Math.exp(-tm * tm) * Math.abs(s) * clamp01(-c + 0.6);
  out[0] = x;
  out[1] = y;
  out[2] = z;
  return out;
}

// Rows: dense over the face, sparse on the neck and the crown.
function headRows() {
  const rows = [];
  for (let y = 1.465; y < 1.572; y += 0.026) rows.push(y);
  for (let y = 1.572; y < 1.742; y += 0.0088) rows.push(y);
  for (let y = 1.742; y < 1.8; y += 0.012) rows.push(y);
  rows.push(1.801);
  return rows;
}

// The colour and the cloth flag of a point of the head.
function headColour(v, x, y, z, a, out) {
  const c = Math.cos(a);
  const col = out;
  const skin = new THREE.Color(v.skin);
  col.copy(skin);
  const ax = Math.abs(x);
  const front = clamp01((-c - 0.2) / 0.6);
  // warmer on the cheeks, nose and ears; darker in the sockets
  const cheek = Math.exp(-Math.pow((ax - 0.045) / 0.02, 2) - Math.pow((y - 1.655) / 0.02, 2)) * front;
  col.lerp(TMP_C.set('#b0574a'), 0.12 * cheek);
  const sock = Math.exp(-Math.pow((ax - 0.033) / 0.02, 2) - Math.pow((y - 1.699) / 0.012, 2)) * front;
  col.multiplyScalar(1 - 0.3 * sock);
  const lip = Math.exp(-Math.pow(x / 0.022, 4)) * Math.exp(-Math.pow((y - 1.621) / 0.0105, 2)) * front;
  col.lerp(TMP_C.set('#8c4c45'), 0.55 * lip);
  const mouth = Math.exp(-Math.pow(x / 0.025, 4)) * Math.exp(-Math.pow((y - 1.6215) / 0.0022, 2)) * front;
  col.multiplyScalar(1 - 0.45 * mouth);
  if (v.beard) {
    // stubble: the jaw, the chin and over the lip, not the cheeks
    const jaw = smooth(1.656, 1.638, y) * smooth(1.56, 1.585, y) * clamp01((-c + 0.45) * 1.6);
    const notLip = 1 - 0.8 * lip;
    col.lerp(TMP_C.set(v.hair).lerp(skin, 0.35), 0.62 * jaw * notLip);
    const tash = Math.exp(-Math.pow(x / 0.026, 4)) * Math.exp(-Math.pow((y - 1.634) / 0.004, 2)) * front;
    col.lerp(TMP_C.set(v.hair), 0.5 * tash);
  }
  // the shadow under the jaw, from the chin back to below the ear
  const jawY = 1.578 + 0.032 * clamp01((z + 0.09) / 0.1);
  const under = smooth(jawY + 0.002, jawY - 0.022, y) * (z < 0.035 ? 1 : 0) * smooth(1.52, 1.545, y);
  col.multiplyScalar(1 - 0.32 * under);
  // the hairline: high on the forehead, over the ears, low at the nape
  const hairY = c < 0 ? lerp(1.712, 1.748, Math.pow(-c, 1.5)) : lerp(1.712, 1.615, Math.pow(c, 0.8));
  const hair = smooth(hairY - 0.004, hairY + 0.006, y);
  col.lerp(TMP_C.set(v.hair), hair * 0.92);
  // a balaclava covers everything but a slit for the eyes; a scarf over the mouth, the face under the nose
  let cloth = false;
  if (v.mask) {
    const slit = c < -0.5 && Math.abs(y - 1.698) < 0.0165 && ax < 0.058;
    cloth = !slit;
  } else if (v.face) {
    cloth = y < 1.64 - 0.012 * Math.max(0, c);
  }
  return cloth;
}
const TMP_C = new THREE.Color();

// A closed tube of rows x columns around Y from a point function, normals from the surface itself.
function surfaceGeo(rows, cols, point, warp) {
  const nr = rows.length;
  const nc = cols + 1;
  const P = new Float32Array(nr * nc * 3);
  const pt = [0, 0, 0];
  const angles = [];
  for (let j = 0; j < nc; j++) angles.push(warp(j / cols));
  for (let i = 0; i < nr; i++) {
    for (let j = 0; j < nc; j++) {
      // the last column is the first again (the UV seam), at the very same place
      point(rows[i], angles[j === cols ? 0 : j], pt);
      const o = (i * nc + j) * 3;
      P[o] = pt[0]; P[o + 1] = pt[1]; P[o + 2] = pt[2];
    }
  }
  const N = new Float32Array(nr * nc * 3);
  const UV = new Float32Array(nr * nc * 2);
  const at = (i, j) => (Math.min(nr - 1, Math.max(0, i)) * nc + ((j % cols) + cols) % cols) * 3;
  let vDist = 0;
  for (let i = 0; i < nr; i++) {
    if (i > 0) {
      // V in metres along the surface: the mean step from the row below
      let sum = 0;
      for (let j = 0; j < cols; j++) {
        const a = (i * nc + j) * 3;
        const b = ((i - 1) * nc + j) * 3;
        sum += Math.hypot(P[a] - P[b], P[a + 1] - P[b + 1], P[a + 2] - P[b + 2]);
      }
      vDist += sum / cols;
    }
    for (let j = 0; j < nc; j++) {
      const a0 = at(i, j - 1);
      const a1 = at(i, j + 1);
      const b0 = at(i - 1, j);
      const b1 = at(i + 1, j);
      const tx = P[a1] - P[a0];
      const ty = P[a1 + 1] - P[a0 + 1];
      const tz = P[a1 + 2] - P[a0 + 2];
      const ux = P[b1] - P[b0];
      const uy = P[b1 + 1] - P[b0 + 1];
      const uz = P[b1 + 2] - P[b0 + 2];
      let nx = ty * uz - tz * uy;
      let ny = tz * ux - tx * uz;
      let nz = tx * uy - ty * ux;
      let l = Math.hypot(nx, ny, nz);
      if (l < 1e-9) {
        nx = 0; ny = i === 0 ? -1 : 1; nz = 0; l = 1;
      }
      const o = (i * nc + j) * 3;
      N[o] = nx / l; N[o + 1] = ny / l; N[o + 2] = nz / l;
      UV[(i * nc + j) * 2] = j / cols * 0.5;
      UV[(i * nc + j) * 2 + 1] = vDist;
    }
  }
  const index = [];
  for (let i = 0; i < nr - 1; i++) {
    for (let j = 0; j < cols; j++) {
      const a = i * nc + j;
      const b = a + 1;
      const c = a + nc + 1;
      const d = a + nc;
      index.push(a, b, c, a, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(UV, 2));
  geo.setIndex(index);
  geo.userData.angles = angles;
  geo.userData.nc = nc;
  return geo;
}

// The triangles of geo for which keep(tri vertices) is true, as a compact geometry.
function pickTris(geo, keep) {
  const idx = geo.index.array;
  const map = new Map();
  const out = [];
  const attrs = geo.attributes;
  const names = Object.keys(attrs);
  const data = {};
  for (const n of names) data[n] = [];
  for (let t = 0; t < idx.length; t += 3) {
    if (!keep(idx[t], idx[t + 1], idx[t + 2])) continue;
    for (let k = 0; k < 3; k++) {
      const v = idx[t + k];
      let m = map.get(v);
      if (m === undefined) {
        m = map.size;
        map.set(v, m);
        for (const n of names) {
          const a = attrs[n];
          for (let c = 0; c < a.itemSize; c++) data[n].push(a.array[v * a.itemSize + c]);
        }
      }
      out.push(m);
    }
  }
  if (!out.length) return null;
  const g = new THREE.BufferGeometry();
  for (const n of names) g.setAttribute(n, new THREE.Float32BufferAttribute(data[n], attrs[n].itemSize));
  g.setIndex(out);
  return g;
}

function paint(geo, fn) {
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    fn(pos.getX(i), pos.getY(i), pos.getZ(i), nor.getX(i), nor.getY(i), nor.getZ(i), c);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

const flat = (hex) => {
  const c = new THREE.Color(hex);
  return (x, y, z, nx, ny, nz, out) => out.copy(c);
};

// ---------------------------------------------------------------- the head and what is on it

export function buildHead(add, G, v, o) {
  const { CAMO, KIT, SKIN } = o.groups;
  const T = o.T;
  const wHead = o.weights.head;
  const wNeck = o.weights.neck;
  const pr = [0, 0, 0, 0, 0, 0];
  const cols = 26;
  // most columns where the face is
  const warp = (t) => 2 * PI * (t + 0.52 * Math.sin(2 * PI * t) / (2 * PI));
  const rows = headRows();
  const surf = surfaceGeo(rows, cols, (y, a, out) => headPoint(y, a, out, pr), warp);
  // colours and the cloth flag per vertex
  const pos = surf.attributes.position;
  const col = new Float32Array(pos.count * 3);
  const cloth = new Uint8Array(pos.count);
  const c = new THREE.Color();
  // the cloth over the face: a balaclava of the team's colour, or the insurgent's scarf
  const hood = new THREE.Color(v.face ? v.scarf : T.hood);
  const angles = surf.userData.angles;
  const nc = surf.userData.nc;
  for (let i = 0; i < pos.count; i++) {
    const a = angles[i % nc] !== undefined ? angles[i % nc] : 0;
    const isCloth = headColour(v, pos.getX(i), pos.getY(i), pos.getZ(i), a, c);
    cloth[i] = isCloth ? 1 : 0;
    if (isCloth) c.copy(hood);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  surf.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const clothPart = pickTris(surf, (a, b, d) => cloth[a] + cloth[b] + cloth[d] >= 2);
  const skinPart = pickTris(surf, (a, b, d) => cloth[a] + cloth[b] + cloth[d] < 2);
  surf.dispose();
  if (clothPart) add(KIT, clothPart, wNeck);
  if (skinPart) add(SKIN, skinPart, wNeck);

  const skinHex = v.skin;
  const skinOrMask = v.mask ? KIT : SKIN;
  const maskHex = v.mask ? '#' + hood.getHexString() : skinHex;

  // the nose: bridge to tip to the base, and the wings of the nostrils
  const nose = G.tubeGeo([[0, 1.704, -0.094], [0, 1.68, -0.105], [0, 1.659, -0.1145], [0, 1.649, -0.1105], [0, 1.643, -0.1]],
    [0.005, 0.0072, 0.0098, 0.0092, 0.006], { radial: 8 });
  add(skinOrMask, paint(nose, (x, y, z, nx, ny, nz, out) => {
    out.set(maskHex);
    if (!v.mask) out.lerp(TMP_C.set('#b0574a'), 0.12).multiplyScalar(ny < -0.6 ? 0.55 : 1);
  }), wHead);
  for (const s of [-1, 1]) {
    const wing = G.capsuleGeo(0.0072, 0.0165, { seg: 6, rings: 2 });
    G.transformGeo(wing, G.trs(s * 0.0118, 1.6475, -0.1035, 0.5, 0, s * 1.2));
    add(skinOrMask, paint(wing, (x, y, z, nx, ny, nz, out) => out.set(maskHex).multiplyScalar(ny < -0.5 ? 0.6 : 1)), wHead);
  }

  // the eyes: white with a dark iris toward the front
  for (const s of [-1, 1]) {
    const eye = G.capsuleGeo(0.0106, 0.0212, { seg: 7, rings: 2 });
    G.transformGeo(eye, G.trs(s * 0.0328, 1.6972, -0.0772, PI / 2, 0, 0));
    add(SKIN, paint(eye, (x, y, z, nx, ny, nz, out) => out.set(nz < -0.78 ? '#1d1511' : '#9d9084')), wHead);
  }

  // the ears: a flat shell with a rim, tipped back a little, skin or under the balaclava
  const earOutline = [];
  for (let i = 0; i < 18; i++) {
    const t = i / 18 * PI * 2;
    // a rounded D: fuller at the top and back (the helix), a lobe below
    const back = Math.cos(t);
    const up = Math.sin(t);
    const rx = up > 0 ? 0.0175 : 0.0135;
    const ry = up > 0 ? 0.031 : 0.027;
    earOutline.push([back * rx + (back > 0 ? 0.003 * up : 0), up * ry]);
  }
  // (none under a headset's cups)
  for (const s of o.ears === false ? [] : [-1, 1]) {
    const ear = G.extrudeGeo(earOutline, 0.014, { bevel: 0.0035 });
    // the outline's x runs toward the back of the head; the shell stands out from the side
    const m = G.trs(s * 0.0705, 1.684, 0.012, 0, s > 0 ? PI / 2 : -PI / 2, 0);
    if (s > 0) m.multiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    m.multiply(new THREE.Matrix4().makeRotationZ(0.22));
    G.transformGeo(ear, m);
    add(v.mask ? KIT : SKIN, paint(ear, (x, y, z, nx, ny, nz, out) => {
      out.set(maskHex);
      if (!v.mask) out.lerp(TMP_C.set('#b0574a'), 0.16).multiplyScalar(Math.abs(nx) > 0.7 ? 0.82 : 1);
    }), wHead);
  }

  // (the collar of the shirt and a scarf round the neck belong to the clothes: soldier.js)
  const sk = o.skin;
  const hp = [0, 0, 0];
  // a point off the head by r, at height y and angle a: out from the head's surface at that height (above the
  // crown, at hy)
  const off = (y, a, r, hy) => {
    headPoint(Math.min(hy || y, 1.79), a, hp, pr);
    const dz = hp[2] - 0.004;
    const l = Math.hypot(hp[0], dz) || 1;
    return [hp[0] + hp[0] / l * r, y, hp[2] + dz / l * r];
  };
  const outward = (yc) => (i, j, p) => [p[0], p[1] - yc, p[2] - 0.004];
  const lin = (hex, k) => sk.rgbOf(hex).map((c) => c * k);

  // ---- a turban: turns of cloth wound round the head, crossing over the brow and at the sides, the crown
  // covered, one end hanging down the back
  if (v.gear === 'wrap') {
    const cloth = (k) => (p) => lin(v.scarf, k * (0.86 + 0.14 * Math.abs(Math.sin(p[1] * 300 + Math.atan2(p[0], p[2]) * 5))));
    // [height in front, at the back, off the head, half thickness, half height]
    const BANDS = [[1.742, 1.703, 0.017, 0.0105, 0.02], [1.775, 1.73, 0.025, 0.0105, 0.02], [1.758, 1.784, 0.031, 0.0105, 0.019]];
    BANDS.forEach((b, k) => {
      const path = [];
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * PI * 2;
        path.push(off(lerp(b[0], b[1], (1 + Math.cos(a)) / 2), a, b[2] + 0.003 * Math.sin(a * 3 + k)));
      }
      sk.sweep(KIT, path, [b[3], b[4]], [0, 1, 0], { loop: true, n: 6, p: 3.2, w: wHead, c: cloth(0.82 + 0.06 * k) });
    });
    const dome = [];
    for (const [y, r] of [[1.765, 0.03], [1.79, 0.028], [1.808, 0.022], [1.824, 0.012]]) {
      const row = [];
      for (let i = 0; i < 16; i++) row.push(off(y, i / 16 * PI * 2, r));
      dome.push(row);
    }
    dome.push(dome[0].map(() => [0, 1.836, 0.006]));
    sk.surface(KIT, dome, { cw: true, w: wHead, toward: outward(1.7), c: cloth(0.9) });
    const tail = [];
    for (let i = 0; i <= 5; i++) {
      const t = i / 5;
      const y = lerp(1.735, 1.5, t);
      const z = lerp(0.13, 0.102, t) + 0.008 * Math.sin(t * PI);
      const x = 0.035 + 0.012 * t;
      const hw = 0.032 + 0.008 * t;
      tail.push([[x - hw, y, z + 0.004], [x, y, z + 0.007], [x + hw, y, z + 0.003]]);
    }
    sk.shell(KIT, tail, 0.004, { toward: [0, 0, 1], w: wNeck, c: cloth(0.78) });
  }

  // ---- a cap: a crown of six panels, the front ones stiff and upright, the top flat, the seams darker; a curved bill
  if (v.gear === 'cap') {
    const capHex = v.capCamo ? '#ffffff' : (o.team ? T.pouch : T.dark);
    const group = v.capCamo ? CAMO : KIT;
    const bandY = (a) => {
      const cc = Math.cos(a);
      return cc < 0 ? lerp(1.73, 1.744, -cc) : lerp(1.73, 1.707, cc);
    };
    const rows = [0, 0.16, 0.34, 0.52, 0.68, 0.81, 0.91, 0.97].map((t) => {
      const row = [];
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * PI * 2;
        const y0 = bandY(a);
        const yTop = 1.818 + 0.012 * Math.max(0, -Math.cos(a));
        const b = off(y0, a, 0);
        const k = (1.075 + 0.02 * t) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), 0.45);
        row.push([b[0] * k, y0 + (yTop - y0) * Math.pow(t, 0.8), 0.004 + (b[2] - 0.004) * k]);
      }
      return row;
    });
    rows.push(rows[0].map(() => [0, 1.827, 0.004]));
    const seams = (p) => {
      const f = ((Math.atan2(p[0], p[2] - 0.004) / (PI / 3)) % 1 + 1) % 1;
      const k = 1 - 0.24 * gauss(Math.min(f, 1 - f) * (PI / 3) / 0.03) * smooth(1.735, 1.76, p[1]);
      return lin(capHex, k * (0.9 + 0.1 * smooth(1.72, 1.8, p[1])));
    };
    sk.surface(group, rows, { cw: true, w: wHead, toward: outward(1.7), c: seams });
    const button = G.cylGeo(0.009, 0.005, { seg: 8 });
    G.transformGeo(button, G.trs(0, 1.825, 0.004, 0, 0, 0));
    add(group, paint(button, flat(capHex)), wHead);
    const bill = [];
    for (let i = 0; i <= 4; i++) {
      const vv = i / 4;
      const row = [];
      for (let k = 0; k <= 10; k++) {
        const u = k / 5 - 1;
        const a = PI + u * 0.95;
        const y0 = bandY(a);
        const b = off(y0, a, 0);
        const bx = b[0] * 1.075;
        const bz = 0.004 + (b[2] - 0.004) * 1.075;
        const l = Math.hypot(bx, bz - 0.004) || 1;
        const reach = (0.078 * Math.sqrt(Math.max(0, 1 - 0.8 * u * u)) + 0.004) * vv;
        row.push([bx + bx / l * reach, y0 - 0.005 - 0.012 * vv * vv - 0.02 * u * u * vv, bz + (bz - 0.004) / l * reach]);
      }
      bill.push(row);
    }
    sk.shell(KIT, bill, 0.0045, { toward: [0, 1, 0], w: wHead, c: v.capCamo ? T.kit : shadeOf(capHex, 0.92) });
  }

  // ---- a pakol: a soft roll of wool right round the head, low on the brow, and the flat round top sitting on it
  if (v.gear === 'pakol') {
    const wool = (k) => (p) => lin(v.hat, k * (0.9 + 0.1 * Math.sin(Math.atan2(p[0], p[2]) * 9 + p[1] * 140)));
    const path = [];
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * PI * 2;
      path.push(off(1.744 + 0.006 * Math.max(0, -Math.cos(a)) - 0.004 * Math.max(0, Math.cos(a)) + 0.002 * Math.sin(a * 4), a, 0.024));
    }
    sk.sweep(KIT, path, [0.021, 0.03], [0, 1, 0], { loop: true, n: 8, p: 3.2, w: wHead, c: wool(0.9) });
    const top = [];
    for (const [y, r] of [[1.77, 0.004], [1.795, 0.03], [1.808, 0.035], [1.816, 0.024], [1.82, 0.006]]) {
      const row = [];
      for (let i = 0; i < 18; i++) row.push(off(y, i / 18 * PI * 2, r, 1.744));
      top.push(row);
    }
    top.push(top[0].map(() => [0, 1.822, 0.004]));
    sk.surface(KIT, top, { cw: true, w: wHead, toward: outward(1.72), c: wool(1) });
  }

  // ---- hair with some body over the painted hairline (under a hat only what shows below it), a beard along the jaw
  // and up to the sideburns, and a moustache: none of it under a balaclava, a helmet or a scarf over the face
  const C0 = [0, 1.69, 0.004];
  const pushOut = (y, a, th) => {
    headPoint(Math.min(y, 1.8), a, hp, pr);
    const dx = hp[0] - C0[0];
    const dy = hp[1] - C0[1];
    const dz = hp[2] - C0[2];
    const l = Math.hypot(dx, dy, dz) || 1;
    return [hp[0] + dx / l * th, hp[1] + dy / l * th, hp[2] + dz / l * th];
  };
  // hair and beard: the hair's colour a little toward the skin's, streaked
  const tuft = (hex, k, toSkin) => (p) => lin(shadeOf(hex, 1), 1).map((c, i) => lerp(c, lin(v.skin, 1)[i], toSkin || 0) * k * (0.78 + 0.22 * Math.abs(Math.sin(p[0] * 260 + p[1] * 170 + p[2] * 90))));
  if (!v.mask && v.gear !== 'helmet') {
    const hairY = (a) => {
      const c = Math.cos(a);
      return c < 0 ? lerp(1.714, 1.75, Math.pow(-c, 1.5)) : lerp(1.714, 1.617, Math.pow(c, 0.8));
    };
    const bare = v.gear === 'none';
    const capY = bare ? 1.8 : v.gear === 'wrap' ? 1.712 : 1.732;
    const NR = bare ? 6 : 2;
    const rows = [];
    for (let i = 0; i <= NR; i++) {
      const t = i / NR;
      const row = [];
      for (let k = 0; k < 20; k++) {
        const a = k / 20 * PI * 2;
        const y0 = hairY(a);
        const y = lerp(y0, Math.max(y0, capY), t);
        row.push(pushOut(y, a, 0.0012 + 0.0055 * Math.sqrt(t) * (bare ? 1 : 0.7) + 0.0015 * Math.sin(a * 7 + i)));
      }
      rows.push(row);
    }
    if (bare) rows.push(rows[0].map(() => [0, 1.808, 0.002]));
    sk.shell(KIT, rows, 0.002, { cw: true, noInner: true, edges: 'f', w: wHead, toward: outward(1.69), c: tuft(v.hair, 1.0, 0.08) });
  }
  if (v.beard && !v.mask && !v.face) {
    const rows = [];
    for (let i = 0; i <= 4; i++) {
      const t = i / 4;
      const row = [];
      for (let k = 0; k <= 14; k++) {
        const a = PI + lerp(-1.5, 1.5, k / 14);
        const side = smooth(0.3, 1.1, Math.abs(a - PI));
        const y = lerp(1.566 + 0.02 * side, lerp(1.611, 1.69, side), t);
        const chin = gauss((a - PI) / 0.55) * smooth(1.64, 1.585, y);
        row.push(pushOut(y, a, 0.0025 + 0.009 * chin + 0.002 * Math.sin(k * 2.1 + i)));
      }
      rows.push(row);
    }
    sk.shell(KIT, rows, 0.002, { noInner: true, w: wNeck, toward: outward(1.62), c: tuft(v.hair, 1.05, 0.2) });
    const ms = [];
    for (let i = 0; i <= 4; i++) ms.push(pushOut(1.634 - 0.004 * Math.abs(i - 2), PI + lerp(-0.42, 0.42, i / 4), 0.004));
    sk.sweep(KIT, ms, (i) => [0.0045, 0.004 - 0.0008 * Math.abs(i - 2)], [0, 1, 0], { n: 5, p: 2, ends: true, w: wHead, c: tuft(v.hair, 0.95, 0.15) });
  }

  return { face: HEAD_FACE };
}
