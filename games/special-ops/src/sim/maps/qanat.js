// qanat.js: Qanat, an old town at the edge of a desert, made for the bomb mode (the ranked map). An original level.
//
// Exports: MAP_QANAT (a map definition, see mapkit.js).
//
// x -34..34 (west to east), z -24..24 (north to south). The attackers come in at the camel lot in the west, the
// defenders at the gatehouse street in the east. Three ways across:
//   north   Dyers' Street to site A, the dye yard: round vats of colour and a raised drying terrace
//   middle  the well square, then the caravanserai (a walled court with a fountain, a gate at either end and a
//           door on each side) to the mint square between the sites
//   south   Potters' Street, under awnings, to site B, the kiln hall: kilns and pillars under half a roof
// Two cross alleys join them west of the caravanserai and along its sides.

import { mkMap, mkBox, mkCyl, mkStairs, mkObject, mkSpawn, mkCam, mkSearch, mkLight, mkFinish } from '../mapkit.js';

const QA_X = 34;
const QA_Z = 24;
const QA_CLAY = ['#dccdb0', '#cfb48e', '#e3d9c4', '#d2ae8c', '#d8c7a6', '#cdbfa6'];
const QA_FOOT = [0, '#b08d5e', 0, '#8d9a8a', 0, '#a8785a', '#7f929a'];
const QA_WOOD = '#d9e0e0';
const QA_DYES = ['#3d6288', '#97483b', '#b98f43', '#4c7a60', '#6d4a69', '#ab6a45'];

let qa_seq = 0;      // numbers the drawn pieces, so that no two are alike

export const MAP_QANAT = qa_build();

// The drawn kinds below are world/town.js's; here they are collision boxes and where they stand.

// A house: a box to bodies and bullets, drawn with its openings, its crown and what stands on its roof.
function qa_house(d, x0, z0, x1, z1, h, n, faces, o) {
  const q = o || {};
  const foot = q.dd !== undefined ? q.dd : QA_FOOT[n % QA_FOOT.length];
  mkObject(d, 'house', [(x0 + x1) / 2, 0, (z0 + z1) / 2], {
    s: [x1 - x0, h, z1 - z0], solid: true, m: 'adobe',
    v: 'n:' + (n + 1) + ',f:' + (faces || 'nsew') + ',st:' + (q.st !== undefined ? q.st : [0, 2, 1, 0, 2][n % 5]) + ',c:' + (q.c || QA_CLAY[n % QA_CLAY.length]) + ',dd:' + (foot || 0) + ',up:' + (q.up !== undefined ? q.up : n % 3 === 1 ? 1 : 0),
  });
}

// A wall with a coping. st 1: teeth along it.
function qa_wall(d, x0, z0, x1, z1, h, o) {
  const q = o || {};
  mkObject(d, 'townwall', [(x0 + x1) / 2, 0, (z0 + z1) / 2], { s: [x1 - x0, h, z1 - z0], solid: true, m: 'adobe', v: 'n:' + (++qa_seq) + ',c:' + (q.c || QA_CLAY[qa_seq % QA_CLAY.length]) + ',st:' + (q.st || 0) + ',dd:' + (q.dd || 0) });
}

// What joins two walls over an opening: solid from y up, a pointed arch under it. along: 0 the opening runs along x, 1 along z.
function qa_lintel(d, x0, z0, x1, z1, y, h, along, band) {
  mkBox(d, [x0, y, z0], [x1, h, z1], { m: 'adobe', vis: 'none' });
  const rise = 0.95;
  mkObject(d, 'archgate', [(x0 + x1) / 2, y - rise, (z0 + z1) / 2], { yaw: along ? Math.PI / 2 : 0, s: [along ? z1 - z0 : x1 - x0, h - y + rise, along ? x1 - x0 : z1 - z0], v: 'n:' + (++qa_seq) + ',r:' + rise + ',c:#dccbab,b:' + (band ? 1 : 0) + ',st:' + (band ? 1 : 0) });
}

function qa_tower(d, x, z, h, w) {
  mkObject(d, 'windtower', [x, 0, z], { s: [w * 2, h, w * 2], v: 'n:' + (++qa_seq) });
}

// Cloth over a street; pole: it stands on posts of its own.
function qa_awning(d, x0, z0, x1, z1, y, tint, pole, stripe) {
  mkObject(d, 'awning', [(x0 + x1) / 2, y + 0.15, (z0 + z1) / 2], { s: [x1 - x0, 0.4, z1 - z0], tint, v: 'n:' + (++qa_seq) + ',p:' + (pole ? y + 0.15 : 0) + ',s:' + (stripe ? 1 : 0) });
}

function qa_pot(d, x, z, r, h, tint, kind) {
  mkObject(d, 'jar', [x, 0, z], { yaw: (x * 3.7) % 6, s: [r * 2, h, r * 2], tint: tint || '#b98a66', solid: 'cyl', m: 'adobe', v: 'k:' + (kind !== undefined ? kind : h > 0.9 ? 1 : 0) });
}

function qa_tarp(d, x, z, yaw, s, tint) {
  mkObject(d, 'tarp', [x, 0, z], { yaw, s, tint, solid: true, m: 'fabric', v: 'n:' + (++qa_seq) });
}

function qa_sign(d, k, x, y, z, yaw, w, h, o) {
  mkObject(d, 'sign', [x, y, z], Object.assign({ yaw, s: [w, h, 0.05], v: 'k:' + k + (o && o.board ? ',b:1' : '') + (o && o.ground ? ',g:1' : '') }));
}

function qa_wire(d, a, b, sag) {
  mkObject(d, 'wire', a, { v: 'x:' + (b[0] - a[0]).toFixed(2) + ',y:' + (b[1] - a[1]).toFixed(2) + ',z:' + (b[2] - a[2]).toFixed(2) + ',s:' + (sag || 0.6) });
}

function qa_palm(d, x, z, h) {
  mkObject(d, 'palm', [x, 0, z], { yaw: (x * 1.7) % 6, s: [5.4, h, 5.4] });
  mkCyl(d, x, 0, z, 0.2, h * 0.8, { m: 'wood', vis: 'none' });
}

function qa_car(d, x, z, yaw, tint) {
  const c = Math.abs(Math.cos(yaw)) > 0.7;
  mkObject(d, 'car', [x, 0, z], { yaw, s: [4.1, 1.45, 1.56], tint });
  const put = (l0, l1, y) => mkBox(d, c ? [x + l0, 0, z - 0.78] : [x - 0.78, 0, z - l1], c ? [x + l1, y, z + 0.78] : [x + 0.78, y, z - l0], { m: 'metal_painted', vis: 'none' });
  put(-2.05, 2.05, 0.9);
  put(-1.1, 0.75, 1.44);
}

function qa_paving(d, x0, z0, x1, z1, gap, size) {
  mkObject(d, 'paving', [(x0 + x1) / 2, 0.001, (z0 + z1) / 2], { s: [x1 - x0, 0.02, z1 - z0], v: 'n:' + (++qa_seq) + ',g:' + gap + ',s:' + (size || 0.72) });
}

function qa_crate(d, x, z, yaw, y) {
  mkObject(d, 'crate', [x, y || 0, z], { yaw: yaw || 0, s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
}

function qa_build() {
  const d = mkMap('qanat', 'Qanat');
  d.blurb = 'An old desert town at noon. A dye yard, a kiln hall and a caravanserai between them.';
  d.ground = { m: 'sand', size: 600, tint: '#cfbea0', slab: [-QA_X - 12, -QA_Z - 12, QA_X + 12, QA_Z + 12], outer: 'sand', hills: 62, far: { near: 60, far: 250, count: 380 } };
  d.env.sky = 'desert';
  d.env.sunDir = [-0.56, 0.68, 0.42];
  d.env.sunColor = '#ffe9c4';
  d.env.sunPower = 3.6;
  d.env.skyPower = 1.0;
  d.env.ambient = '#b3a68e';
  d.env.fogColor = '#d6d0c2';
  d.env.fogDensity = 0.011;
  d.env.grade = 'desert';
  d.env.wet = 0;
  d.preview = { p: [-23, 6.6, 20.6], yaw: -0.85, pitch: -0.17, travel: 5 };   // the moving picture on its card (tools/gen_previews.mjs)

  // ---- the edge of the town: houses in a row all round --------------------------------------------------
  let n = 0;
  for (const [x0, x1, h] of [[-34, -25, 6.2], [-25, -15, 7.4], [-15, -6, 5.8], [-6, 4, 7.0], [4, 14, 6.0], [14, 24, 7.6], [24, 34, 6.4]]) {
    qa_house(d, x0, -QA_Z - 5, x1, -QA_Z, h, n++, 's');
    qa_house(d, x0, QA_Z, x1, QA_Z + 5, 13.4 - h, n++, 'n');
  }
  for (const [z0, z1, h] of [[-24, -12, 6.6], [-12, 0, 5.6], [0, 12, 7.2], [12, 24, 6.0]]) {
    qa_house(d, -QA_X - 5, z0, -QA_X, z1, h, n++, 'e');
    qa_house(d, QA_X, z0, QA_X + 5, z1, 12.8 - h, n++, 'w');
  }
  qa_tower(d, -19.5, -31.5, 14, 1.7);
  qa_tower(d, 20, 32, 15.5, 1.9);
  qa_tower(d, 42, -9, 13, 1.6);

  // ---- the houses between the ways ----------------------------------------------------------------------
  qa_house(d, -24, -17, -14, -9, 5.4, n++);             // the saddler's
  qa_house(d, -10, -17, 5, -11, 5.0, n++);              // the dyers' houses
  qa_house(d, -24, 8, -14, 15.5, 5.2, n++);             // the potter's
  qa_house(d, -10, 11, 4, 15.5, 4.8, n++);              // the stores
  qa_house(d, 14, -5, 23, 4.5, 5.6, n++);               // the mint
  // the camel lot's own wall: two gaps out of it and one wide one to the well square
  qa_wall(d, -25, -12.5, -24.2, -5.2, 3.2);
  qa_wall(d, -25, 4.4, -24.2, 11.5, 3.2);

  // ---- the caravanserai: x -9..8, z -7..7 ---------------------------------------------------------------
  const H = 4.4;
  for (const x of [-9, 7.2]) {                          // the gates, west and east
    qa_wall(d, x, -7, x + 0.8, -1.9, H);
    qa_wall(d, x, 1.9, x + 0.8, 7, H);
    qa_lintel(d, x, -1.9, x + 0.8, 1.9, 3.1, H + 0.9, 1, true);
  }
  for (const [z, a, b] of [[-7, -1.2, 1.2], [6.2, 2.0, 4.4]]) {   // the side doors
    qa_wall(d, -8.2, z, a, z + 0.8, H);
    qa_wall(d, b, z, 7.2, z + 0.8, H);
    qa_lintel(d, a, z, b, z + 0.8, 2.6, H, 0);
  }
  // the arcade along both long sides: posts, a roof of beams
  for (const s of [-1, 1]) {
    for (const x of [-5.8, -2.6, 3.0, 5.4]) {
      const z = s * 3.9;
      mkBox(d, [x - 0.24, 0, z - 0.24], [x + 0.24, 3.0, z + 0.24], { m: 'adobe', tint: '#dfd0b2' });
      mkBox(d, [x - 0.31, 0, z - 0.31], [x + 0.31, 0.3, z + 0.31], { m: 'stone', tint: '#cbbb9c', col: false });
      mkBox(d, [x - 0.3, 1.88, z - 0.3], [x + 0.3, 2.04, z + 0.3], { m: 'stone', tint: '#cbbb9c', col: false });
    }
    for (const [a, b] of [[-8.2, -6.04], [-5.56, -2.84], [-2.36, 2.76], [3.24, 5.16], [5.64, 7.2]]) mkObject(d, 'archgate', [(a + b) / 2, 2.04, s * 3.9], { s: [b - a, 0.96, 0.36], v: 'n:' + (++qa_seq) + ',r:0.82,nc:1,c:#e0d2b6' });
    const z0 = s < 0 ? -6.2 : 3.6;
    const z1 = s < 0 ? -3.6 : 6.2;
    mkBox(d, [-8.2, 3.0, z0], [7.2, 3.24, z1], { m: 'wood', tint: '#7b5a3c', col: false, bullet: true });
  }
  // the fountain
  mkObject(d, 'fountain', [-0.6, 0, 0], { s: [3.5, 0.62, 3.5], solid: 'cyl', m: 'tile' });
  mkCyl(d, -0.6, 0.6, 0, 0.32, 1.1, { m: 'stone', vis: 'none' });
  qa_paving(d, -8.1, -3.5, 7.1, 3.5, 0.05, 0.62);
  qa_crate(d, -5.4, -5.3, 0.1);
  qa_pot(d, 4.6, -5.4, 0.42, 1.1);
  qa_pot(d, 5.5, -5.6, 0.34, 0.8, '#8f7360');
  mkObject(d, 'barrel', [-7.3, 0, 5.4], { s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
  qa_crate(d, 4.9, 4.9, -0.2);

  // ---- the well square, between the camel lot and the caravanserai ----------------------------------------
  mkObject(d, 'well', [-18.5, 0, -1.2], { s: [2.5, 0.95, 2.5], solid: 'cyl', m: 'concrete' });
  for (const s of [-1, 1]) mkBox(d, [-18.6, 0.9, -1.2 + s * 1.1 - 0.08], [-18.4, 2.7, -1.2 + s * 1.1 + 0.08], { m: 'wood', vis: 'none' });
  qa_paving(d, -22.5, -5.6, -10.2, 4.2, 0.16, 0.8);
  qa_tarp(d, -13.2, 4.6, 0.2, [1.5, 1.65, 1.3], '#8a9577');
  mkObject(d, 'trolley', [-21.6, 0, 5.4], { yaw: 1.1, s: [0.9, 0.96, 1.74], solid: true, m: 'metal_painted' });
  qa_pot(d, -13.3, -7.8, 0.45, 1.2);
  qa_pot(d, -12.4, -8.3, 0.36, 0.9, '#a5826a');

  // ---- the camel lot (the attackers) -----------------------------------------------------------------------
  mkObject(d, 'truck', [-31.4, 0, -9.0], { yaw: Math.PI / 2, s: [6.2, 2.6, 2.3], solid: true, m: 'metal_painted' });
  mkObject(d, 'water_tank', [-32.8, 0, 8.6], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
  mkObject(d, 'water_tank', [-32.8, 0, 9.8], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
  qa_awning(d, -34, 6.5, -30.4, 12.5, 2.9, '#a5604a', true, true);
  for (const z of [6.5, 12.5]) mkCyl(d, -30.4, 0, z, 0.07, 2.9, { m: 'wood', vis: 'none' });

  // ---- Dyers' Street (north) --------------------------------------------------------------------------------
  // lines of drying cloth over the street, stalls against the houses
  for (const [x, c] of [[-20, 1], [-15.5, 2], [-11, 3], [-3.5, 4], [0.5, 5]]) mkObject(d, 'cloths', [x, 4.2, -20.5], { yaw: Math.PI / 2 + (c - 3) * 0.06, s: [7, 1.35, 0.1], v: 'n:' + c });
  mkBox(d, [-12.8, 0, -24], [-9.6, 0.95, -22.9], { m: 'wood', tint: '#dfe6e6' });
  qa_awning(d, -13.1, -24, -9.3, -22.0, 2.5, '#c79a4c', true, true);
  qa_crate(d, -6.4, -18.0, 0.05);
  qa_crate(d, 1.6, -22.8, 0.3);
  mkObject(d, 'barrel', [-17.2, 0, -17.7], { s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
  // a half wall at the mouth of the yard, so that the street does not look straight through it
  qa_wall(d, 4.2, -21.2, 5, -17, 3.0);

  // ---- site A, the dye yard: x 5..26, z -24..-8 ---------------------------------------------------------------
  qa_wall(d, 5, -8.8, 9.4, -8, 3.4);
  qa_wall(d, 12.4, -8.8, 26, -8, 3.4);
  qa_lintel(d, 9.4, -8.8, 12.4, -8, 2.6, 3.5, 0);
  qa_wall(d, 26, -19.2, 26.8, -12.4, 3.4);
  // the vats
  let c = 0;
  for (const [x, z] of [[9.6, -19.4], [12.3, -20.6], [9.2, -12.6], [19.2, -11.2], [21.9, -12.2], [12.6, -11.4]]) {
    mkObject(d, 'vat', [x, 0, z], { s: [2.24, 0.92, 2.24], tint: QA_DYES[c++ % QA_DYES.length], solid: 'cyl', m: 'concrete' });
  }
  // the drying terrace, its steps on the west and the south
  mkBox(d, [19.6, 0, -24], [26.8, 1.26, -19.2], { m: 'adobe', tint: '#d2bd98' });
  mkObject(d, 'paving', [23.2, 1.26, -21.6], { s: [7, 0.02, 4.6], v: 'n:90,g:0.02,s:0.6' });
  mkStairs(d, [17.4, 0, -23.4], [19.6, 1.26, -21.0], 0, { m: 'stone', tint: '#d8c8aa', rail: false });
  mkBox(d, [19.6, 1.26, -19.45], [23.4, 2.0, -19.2], { m: 'adobe', tint: '#dccbab' });
  mkObject(d, 'cable_reel', [24.6, 1.26, -22.6], { yaw: 0.4, s: [1.73, 1.73, 1.43], solid: true, m: 'wood' });
  mkStairs(d, [26.8, 0, -23.4], [29.0, 1.26, -21.0], 2, { m: 'stone', tint: '#d8c8aa', rail: false });
  qa_tarp(d, 16.6, -18.2, 0.08, [1.5, 1.7, 1.35], '#7d8f93');
  qa_crate(d, 17.9, -18.1, 0.3);
  qa_crate(d, 24.6, -15.6, 0.02);
  // the site's mark on the ground
  qa_paving(d, 6.2, -23.2, 18.6, -9.6, 0.2, 0.85);
  qa_sign(d, 'siteA', 15, 0.02, -15, -Math.PI / 2, 3.4, 3.4, { ground: 1 });
  qa_sign(d, 'siteA', 18.4, 1.75, -8.83, Math.PI, 1.7, 1.7);
  qa_sign(d, 'siteA', 11.2, 2.75, -8.83 + 0.86, 0, 0.9, 0.9);

  // ---- the mint square, between the sites ----------------------------------------------------------------------
  qa_crate(d, 12.6, 6.6, 0.1);
  mkBox(d, [9.2, 0, -3.6], [10.2, 1.1, -0.6], { m: 'stone', tint: '#d8c8aa' });
  qa_pot(d, 9.6, 2.9, 0.45, 1.15);
  qa_awning(d, 23, -4, 26.2, 1.5, 3.0, '#6d8f78', true, true);
  qa_crate(d, 25.2, 5.7, 0.2);

  // ---- Potters' Street (south) -----------------------------------------------------------------------------------
  qa_awning(d, -22.5, 15.5, -18.2, 24, 3.4, '#b0664f');
  qa_awning(d, -13.5, 15.5, -10.5, 24, 3.4, '#d3c4a2');
  qa_awning(d, -5.5, 15.5, -1.2, 24, 3.4, '#6d86a0', false, true);
  for (const [x, z] of [[-20.9, 16.3], [-20.1, 16.1], [-16.0, 23.2], [-15.2, 23.0], [-14.5, 23.4], [-7.6, 16.2], [-6.8, 16.1], [1.6, 23.2], [2.4, 23.0]]) qa_pot(d, x, z, 0.36 + ((x * 7) & 1) * 0.07, 0.95 + ((z * 5) & 1) * 0.2, z > 20 ? '#b07e5c' : '#c59a74', (x * 10 | 0) & 1);
  mkBox(d, [-9.2, 0, 22.8], [-5.8, 0.95, 24], { m: 'wood', tint: '#dfe6e6' });
  qa_crate(d, -11.8, 19.4, 0.15);
  qa_crate(d, -2.2, 17.0, -0.1);
  qa_wall(d, 4, 15.5, 4.8, 19.4, 3.2);

  // ---- site B, the kiln hall: x 5..26, z 9..24 --------------------------------------------------------------------
  qa_wall(d, 4, 9.2, 8.6, 10, 3.6);
  qa_wall(d, 11.6, 9.2, 26.8, 10, 3.6);
  qa_lintel(d, 8.6, 9.2, 11.6, 10, 2.6, 3.7, 0);
  qa_wall(d, 4, 10, 4.8, 15.5, 3.6);
  qa_wall(d, 26, 13.6, 26.8, 20.4, 3.6);
  // the roof over the south half, on pillars
  mkBox(d, [8, 3.7, 17.2], [26, 3.95, 24], { m: 'wood', tint: '#d5dcdc', col: false, bullet: true });
  for (let x = 8.4; x < 26; x += 2.2) mkBox(d, [x - 0.09, 3.5, 17.0], [x + 0.09, 3.7, 24], { m: 'wood', tint: QA_WOOD, col: false, bullet: false });
  for (const x of [8.4, 12.8, 19.4, 24.6]) mkBox(d, [x - 0.27, 0, 17.2], [x + 0.27, 3.5, 17.74], { m: 'adobe', tint: '#dfd0b2' });
  // the kilns: round, stepped in, a dark mouth
  for (const [x, z, face] of [[10.4, 21.6, 1], [21.6, 21.4, -1], [21.4, 12.6, -1]]) {
    mkObject(d, 'kiln', [x, 0, z], { yaw: face > 0 ? 0 : Math.PI, s: [3, 3.1, 3] });
    mkCyl(d, x, 0, z, 1.5, 1.35, { m: 'brick', vis: 'none' });
    mkCyl(d, x, 1.35, z, 1.15, 1.0, { m: 'brick', vis: 'none' });
    mkLight(d, 'point', [x + face * 1.9, 0.7, z], { color: '#ff8a3c', power: 7, range: 5 });
  }
  mkObject(d, 'workbench', [15.4, 0, 23.2], { yaw: Math.PI, s: [2.88, 0.8, 0.96], solid: true, m: 'wood' });
  mkObject(d, 'pallet', [12.2, 0, 13.0], { yaw: 0.2, s: [1.09, 0.54, 1.1], layers: 4, solid: true, m: 'wood' });
  qa_tarp(d, 18.8, 18.6, 0.2, [1.5, 1.7, 1.35], '#a08a66');
  qa_crate(d, 6.6, 12.2, 0.1);
  for (const [x, z] of [[17.6, 11.0], [18.5, 10.8], [24.6, 22.8], [25.2, 22.0]]) qa_pot(d, x, z, 0.42, 1.1);
  qa_paving(d, 6, 10.8, 25.4, 17, 0.22, 0.85);
  qa_sign(d, 'siteB', 15.6, 0.02, 15.0, -Math.PI / 2, 3.4, 3.4, { ground: 1 });
  qa_sign(d, 'siteB', 14.6, 1.5, 10.03, 0, 1.7, 1.7);
  qa_sign(d, 'siteB', 10.1, 2.8, 9.17, Math.PI, 0.9, 0.9);

  // ---- the gatehouse street (the defenders) ------------------------------------------------------------------------
  qa_crate(d, 29.2, -10.6, 0.1);
  qa_crate(d, 30.6, 11.4, -0.15);
  mkObject(d, 'barrel', [33.2, 0, -14.6], { s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
  mkObject(d, 'barrel', [33.1, 0, -13.7], { s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
  qa_awning(d, 30.6, -3.4, 34, 3.4, 3.0, '#6d86a0', true, true);

  // ---- what makes it a place people live in ---------------------------------------------------------------------------
  qa_car(d, -28.6, -15.2, 0.0, '#cfc4a2');
  qa_car(d, 31.8, 16.8, Math.PI / 2, '#8fa3a0');
  for (const [x, z, h] of [[-22.6, -4.6, 6.6], [-11.0, 6.6, 7.4], [33.0, -6.4, 6.8]]) qa_palm(d, x, z, h);
  for (const [x, z, h] of [[-27, -33, 9], [8, -32.5, 8.4], [29, 32.5, 9], [-12, 33, 8.6], [43, 6, 9.4], [-43, 9, 8.8]]) mkObject(d, 'palm', [x, 0, z], { yaw: x, s: [6, h, 6] });
  for (const [x, z] of [[-25.6, -4.4], [12.8, -6.9], [27.6, 8.4]]) {
    mkObject(d, 'pole', [x, 0, z], { yaw: x, s: [0.3, 7.6, 0.3] });
    mkCyl(d, x, 0, z, 0.13, 7.4, { m: 'wood', vis: 'none' });
  }
  for (const [a, b, sag] of [[[-25.6, 6.95, -4.4], [12.8, 6.95, -6.9], 1.3], [[-25.2, 6.95, -4.6], [13.2, 6.95, -7.1], 1.5], [[12.8, 6.95, -6.9], [27.6, 6.95, 8.4], 0.9], [[-25.6, 6.95, -4.4], [-34, 5.6, 4], 0.4], [[12.8, 6.9, -6.9], [16, 5.5, -4.8], 0.2],
    [[27.6, 6.95, 8.4], [34, 6.0, 3], 0.3], [[-20, 5.2, -17], [-18, 6.6, -24], 0.4], [[-4, 4.8, -17], [-1, 6.4, -24], 0.4], [[-16, 5.0, 15.5], [-13, 5.6, 24], 0.4], [[0, 4.6, 15.5], [1.5, 5.8, 24], 0.3], [[27.6, 6.9, 8.4], [20, 3.8, 9.6], 0.3]]) qa_wire(d, a, b, sag);
  qa_paving(d, -24, -23.6, 4, -17.5, 0.3, 0.8);
  qa_paving(d, -24, 16, 4, 23.6, 0.3, 0.8);
  qa_paving(d, 8.4, -7.6, 13.6, 8.8, 0.16, 0.8);
  qa_paving(d, 27.4, -22, 33.6, 22, 0.34, 0.9);
  qa_sign(d, 'dye', -2.6, 3.0, -17.05, Math.PI, 2.9, 0.72, { board: 1 });
  qa_sign(d, 'pots', -17.6, 2.95, 15.56, 0, 2.9, 0.72, { board: 1 });
  qa_sign(d, 'tea', -14.0 + 0.05, 2.3, 10.4, Math.PI / 2, 1.0, 1.0, { board: 1 });
  qa_sign(d, 'mint', 13.94, 2.5, 1.4, -Math.PI / 2, 1.2, 1.2, { board: 1 });
  for (const [x, z, s] of [[-24.0, -8.4, 1], [4.9, -10.6, 0.8], [25.4, 8.7, 1], [-9.6, 8.4, 0.9], [26.0, -20.0, 0.7], [-33.2, 14.6, 1.1], [13.6, 5.0, 0.7]]) mkObject(d, 'rubble', [x, 0, z], { yaw: x + z, s: [1.5 * s, 0.4 * s, 1.1 * s] });
  for (const [x, z, s] of [[-24.0, 5.4, 1], [-21.4, 1.2, 0.8], [-9.6, -9.6, 1], [5.6, 8.2, 0.9], [25.5, -8.6, 1], [13.6, -6.0, 0.8], [-33.4, -13.0, 1], [27.3, 13.2, 0.9], [33.4, 21.8, 1], [-13.4, -17.6, 0.7]]) mkObject(d, 'scrub', [x, 0, z], { yaw: x * z, s: [1.1 * s, 0.65 * s, 1.1 * s] });

  // a little green where there is water
  for (const [x, z, s] of [[-20.4, -2.8, 1], [-16.8, 0.6, 0.8], [-2.6, 2.1, 0.7], [1.5, -2.0, 0.7], [33.2, 16.5, 1], [-33.2, 1.8, 1]]) mkObject(d, 'plant', [x, 0, z], { s: [0.8 * s, 0.9 * s, 0.8 * s] });

  // ---- the match's points ----------------------------------------------------------------------------------------------
  const E = -Math.PI / 2;
  for (const [x, z] of [[-30.6, -3.6], [-30.6, -0.4], [-30.6, 2.8], [-28.2, -2.0], [-28.2, 1.4]]) mkSpawn(d, 'a', x, 0, z, E);
  for (const [x, z] of [[31.6, -3.6], [31.6, -0.4], [31.6, 2.8], [29.2, -2.0], [29.2, 1.4]]) mkSpawn(d, 'b', x, 0, z, -E);
  for (const [x, z, yaw] of [[-32, -20, E], [-32, 20, E], [-20, -20.5, E], [-12, 9, Math.PI], [-12, -14, 0], [-3, 9, E], [-2, -9, E], [-4, 19.8, E], [0, -20, E], [-4.6, 0, E], [10.6, 5.4, 0],
    [7.4, -15.6, E], [23.2, -17.4, -E], [14.6, -9.9, 0], [7.2, 17.5, E], [23, 15.2, -E], [30.6, -20, Math.PI], [30.6, 20.6, 0], [25, -6.6, -E], [12, 0.6, 0]]) mkSpawn(d, 'any', x, 0, z, yaw);
  for (const [x, z] of [[15, -15], [15.6, 15.6], [-4, 2.4], [11.5, 0.8], [-18, 3.4], [-12, -10], [-12, 12], [0, -20.5], [0, 19.5], [-19, -20.5], [-19, 19.6], [30, -16], [30, 16], [2, -9], [-2, 9]]) mkSearch(d, x, 0.4, z);
  mkCam(d, 5.6, 5.4, -23.4, -2.45, -0.42, { name: 'DYE YARD' });
  mkCam(d, 25.6, 3.3, 10.6, 2.2, -0.3, { name: 'KILN HALL' });
  mkCam(d, 6.6, 4.2, -5.6, 2.2, -0.4, { name: 'CARAVANSERAI' });
  mkCam(d, -13.6, 5.0, -8.4, 2.3, -0.42, { name: 'WELL SQUARE' });
  mkCam(d, 33.4, 5.2, -11.4, 2.4, -0.4, { name: 'GATEHOUSE STREET' });
  mkCam(d, -33.4, 5.2, -11.5, -2.3, -0.4, { name: 'CAMEL LOT' });
  mkCam(d, 3.6, 4.2, 23.6, 1.2, -0.3, { name: 'POTTERS STREET' });

  d.sites = [[15, 0, -15], [15.6, 0, 15.6]];
  d.bounds = { min: [-QA_X - 1, -1, -QA_Z - 1], max: [QA_X + 1, 14, QA_Z + 1] };
  return mkFinish(d);
}
