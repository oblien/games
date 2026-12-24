// terminal.js: Night Terminal, a container terminal at night under sodium floodlights. Made for the
// web version (the Unreal game has no such level), from the same pieces as the yards: containers,
// crates to climb onto their roofs, a lorry, hesco walls, floodlight masts.
//
// Exports: MAP_TERMINAL (a map definition, see mapkit.js).
//
// Inside the walls: x -30.5..30.5, z -20..20 (61 by 40 m), walls two containers high (5 m).
// Three lanes along x, split by rows of stacked containers at z = -7.5 and z = 7.5 with gaps to cross;
// a single container in the middle whose roof both sides can climb to. Team A starts at the west end,
// team B at the east. Every piece has a twin turned half round about the middle, (x, z) -> (-x, -z),
// so neither side has the better half: the file places the west half and term_twin makes the rest.

import { mkMap, mkCyl, mkContainer, mkObject, mkLight, mkSpawn, mkCam, mkSearch, mkFinish } from '../mapkit.js';

const TERM_L = 6.1;    // container length, height, width (the yards' containers)
const TERM_H = 2.5;
const TERM_W = 2.44;
const TERM_X = 30.5;   // inner faces of the walls
const TERM_Z = 20;
const TERM_PAINT = ['#5f4d5f', '#4b8d7e', '#3b72a3', '#7a3b2a', '#8b8f92', '#4b8d7e', '#3b72a3', '#b5652a'];
const TERM_SODIUM = '#ffb067';
const TERM_HALIDE = '#dfe8ff';

// Calls fn for the west half (s = 1) and for its twin (s = -1). In fn, place things with t.x(), t.z(),
// t.yaw(): they return the coordinate or turn as it is for this half.
function term_twin(fn) {
  for (const s of [1, -1]) {
    fn({
      s,
      x: (x) => x * s,
      z: (z) => z * s,
      yaw: (a) => (s > 0 ? a : a + Math.PI),
      dir: (v) => [v[0] * s, v[1], v[2] * s],
    });
  }
}

let term_paintIx = 0;
function term_paint() {
  term_paintIx = (term_paintIx + 5) % TERM_PAINT.length;
  return TERM_PAINT[term_paintIx];
}

// A container standing on y with its middle at (x, z), its long side along x before turning by yaw.
function term_cont(d, x, y, z, yaw, o) {
  const hx = TERM_L / 2;
  const hz = TERM_W / 2;
  const opts = Object.assign({ yaw, color: term_paint(), rust: 0.45 }, o || {});
  const obj = mkContainer(d, [x - hx, y, z - hz], [x + hx, y + TERM_H, z + hz], opts);
  if (o && o.moss) obj.moss = true;
  return obj;
}

function term_stack(d, x, z, yaw, levels, o) {
  for (let i = 0; i < levels; i++) term_cont(d, x, i * TERM_H, z, yaw + (i ? (((i * 37 + Math.round(x * 7)) % 5) - 2) * 0.006 : 0), i === 0 ? o : null);
}

// A wooden crate, 0.87 m: the step from the ground onto a container's roof.
function term_crate(d, x, y, z, yaw) {
  mkObject(d, 'crate', [x, y, z], { yaw: yaw || 0, s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
}

// A street lamp whose pole stands at (px, pz), its head reaching 0.74 m out along the look of yaw
// (the lamp's own -x), with its light at the head.
function term_lamp(d, px, pz, yaw, color) {
  const c = Math.cos(yaw);
  const sn = Math.sin(yaw);
  const cx = px - 0.72 * c;          // the lamp's middle: the pole is 0.72 m along its own +x
  const cz = pz + 0.72 * sn;
  mkObject(d, 'lamp', [cx, 0, cz], { yaw, s: [1.88, 7.74, 0.98] });
  mkCyl(d, px, 0, pz, 0.14, 7.3, { m: 'metal_painted', vis: 'none' });
  const hx = cx - 0.74 * c;
  const hz = cz + 0.74 * sn;
  mkLight(d, 'spot', [hx, 7.2, hz], { dir: [-c * 0.3, -1, sn * 0.3], color: color || TERM_SODIUM, power: 75, range: 21, angle: 1.1 });
}

function term_build() {
  const d = mkMap('terminal', 'Night Terminal');
  d.blurb = 'A container terminal at night. Three lanes, sodium floodlights, roofs to fight from.';
  d.floorY = 0;
  d.ground = { m: 'asphalt', size: 600, tint: null, slab: [-40, -28, 40, 28], outer: 'gravel', outerTint: '#55524a' };
  d.env.sky = 'night';
  d.env.sunDir = [-0.32, 0.78, 0.48];     // the moon
  d.env.sunColor = '#a9b9d9';
  d.env.sunPower = 0.45;
  d.env.skyPower = 0.4;
  d.env.ambient = '#2d3a52';
  d.env.fogColor = '#141a26';
  d.env.fogDensity = 0.005;
  d.env.exposure = 2.3;
  d.env.grade = 'cold';

  // The walls: two containers high all round. North and south: ten containers end to end; west and east:
  // seven turned along z, reaching past the corners so nothing is open there.
  for (let lv = 0; lv < 2; lv++) {
    for (let i = 0; i < 10; i++) {
      const x = -TERM_X + TERM_L / 2 + i * TERM_L;
      term_cont(d, x, lv * TERM_H, TERM_Z + TERM_W / 2, lv ? 0.004 * ((i % 3) - 1) : 0, { moss: lv === 0 && i % 4 === 1 });
      term_cont(d, -x, lv * TERM_H, -TERM_Z - TERM_W / 2, Math.PI + (lv ? 0.004 * ((i % 3) - 1) : 0), { moss: lv === 0 && i % 4 === 3 });
    }
    for (let i = 0; i < 7; i++) {
      const z = -3 * TERM_L + i * TERM_L;
      term_cont(d, -TERM_X - TERM_W / 2, lv * TERM_H, z, Math.PI / 2, null);
      term_cont(d, TERM_X + TERM_W / 2, lv * TERM_H, -z, -Math.PI / 2, null);
    }
  }

  // The middle: one container across, both sides climb its roof from a crate.
  term_cont(d, 0, 0, 0, Math.PI / 2, { color: '#b5652a' });

  term_twin((t) => {
    const X = t.x;
    const Z = t.z;
    const Y = t.yaw;

    // The rows that split the lanes (z = +7.5 and -7.5 on this half; the twin fills the other half of each row).
    const north = [[-18.9, 2], [-11.4, 1], [-3.9, 2]];
    const south = [[-18.9, 1], [-11.4, 2], [-3.9, 1]];
    for (const [x, lv] of north) term_stack(d, X(x), Z(7.5), Y(0), lv);
    for (const [x, lv] of south) term_stack(d, X(x), Z(-7.5), Y(0), lv);
    // the steps onto the single-height ones, on their lane sides
    term_crate(d, X(-11.4), 0, Z(7.5 - TERM_W / 2 - 0.62), Y(0.05));
    term_crate(d, X(-17.4), 0, Z(-7.5 + TERM_W / 2 + 0.62), Y(-0.08));
    term_crate(d, X(-3.9), 0, Z(-7.5 - TERM_W / 2 - 0.62), Y(0.1));
    // the step onto the middle container
    term_crate(d, X(-1.22 - 0.66), 0, Z(-1.6), Y(0));

    // West end: where team A comes in.
    mkObject(d, 'truck', [X(-26), 0, Z(13.6)], { yaw: Y(0.1), s: [2.06, 3.2, 6.92], solid: true, m: 'metal_painted' });
    mkObject(d, 'generator', [X(-27.2), 0, Z(-13)], { yaw: Y(0), s: [1.28, 1.86, 4.66], solid: true, m: 'metal_painted' });
    mkObject(d, 'concrete_block', [X(-22.2), 0, Z(2.4)], { yaw: Y(0.06), s: [0.9, 1.1, 2.4], solid: true, m: 'concrete' });
    mkObject(d, 'concrete_block', [X(-22.8), 0, Z(-3.2)], { yaw: Y(-0.1), s: [0.9, 1.1, 2.4], solid: true, m: 'concrete' });
    for (const [x, z] of [[-24.2, 6.6], [-23.5, 7.3], [-24.6, 7.6]]) mkObject(d, 'barrel', [X(x), 0, Z(z)], { yaw: Y(x * 3), s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
    for (const [x, z] of [[-24.0, 15.5], [-23.4, 16.6], [-24.7, 17.4]]) mkObject(d, 'cone', [X(x), 0, Z(z)], { s: [0.34, 0.5, 0.34], solid: 'cyl', m: 'rubber' });

    // North lane (this half): a forklift with pallets, a hesco wall, a lone container to climb.
    mkObject(d, 'forklift', [X(-15.2), 0, Z(12.6)], { yaw: Y(0.6), s: [1.6, 2.1, 1.6], solid: true, m: 'metal_painted' });
    mkObject(d, 'pallet', [X(-13.4), 0, Z(14.2)], { yaw: Y(0.2), s: [1.09, 0.4, 1.1], layers: 3, solid: true, m: 'wood' });
    mkObject(d, 'cardbox', [X(-13.4), 0.4, Z(14.2)], { yaw: Y(1.4), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    mkObject(d, 'hesco', [X(-8.5), 0, Z(14.8)], { yaw: Y(0), s: [2.13, 2.14, 2.13], solid: true, m: 'dirt' });
    mkObject(d, 'hesco', [X(-6.35), 0, Z(14.8)], { yaw: Y(0), s: [2.13, 2.14, 2.13], solid: true, m: 'dirt' });
    term_cont(d, X(-1.2), 0, Z(15.4), Y(-0.22), { moss: true });
    term_crate(d, X(-5.1), 0, Z(16.6), Y(-0.2));
    mkObject(d, 'pallet', [X(-19.4), 0, Z(17.6)], { yaw: Y(-0.1), s: [1.09, 0.54, 1.1], layers: 4, solid: true, m: 'wood' });

    // Middle lane: a container lying askew with both ends open (walk through it), cable reels.
    term_cont(d, X(-14.6), 0, Z(0.4), Y(0.32), { hollow: true, open: 'both' });
    mkObject(d, 'cable_reel', [X(-8.2), 0, Z(-2.6)], { yaw: Y(0.4), s: [1.73, 1.73, 1.43], solid: true, m: 'wood' });
    mkObject(d, 'cable_reel', [X(-6.6), 0, Z(-1.4)], { yaw: Y(1.2), s: [1.73, 1.73, 1.43], solid: true, m: 'wood' });
    for (const [x, z] of [[-9.6, 3.6], [-9.0, 4.4]]) mkObject(d, 'tire', [X(x), 0, Z(z)], { s: [0.9, 0.38, 0.9], solid: 'cyl', m: 'rubber' });

    // South lane: a two-high stack splits it, water totes, a trolley.
    term_stack(d, X(-12.2), Z(-15), Y(0), 2);
    mkObject(d, 'water_tank', [X(-22.0), 0, Z(-16.6)], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
    mkObject(d, 'water_tank', [X(-21.0), 0, Z(-16.6)], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
    mkObject(d, 'water_tank', [X(-21.5), 0, Z(-17.7)], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
    mkObject(d, 'trolley', [X(-5.6), 0, Z(-11.8)], { yaw: Y(0.9), s: [0.9, 0.96, 1.74], solid: true, m: 'metal_painted' });
    for (const [x, z] of [[-4.6, -17.2], [-3.9, -17.6], [-4.3, -16.4]]) mkObject(d, 'barrel', [X(x), 0, Z(z)], { yaw: Y(z), s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
    mkObject(d, 'ammo_crate', [X(-17.6), 0, Z(-18.6)], { yaw: Y(0.1), s: [1.34, 0.92, 1.14], solid: true, m: 'wood' });

    // Floodlights: street lamps along the walls, and one tall mast toward the middle.
    for (const x of [-24, -8]) term_lamp(d, X(x), Z(TERM_Z - 0.4), Y(-Math.PI / 2));
    term_lamp(d, X(-TERM_X + 0.4), Z(10), Y(Math.PI));
    term_lamp(d, X(-TERM_X + 0.4), Z(-16), Y(Math.PI));
    mkObject(d, 'mast', [X(-23.5), 0, Z(-9.5)], { yaw: Y(0), s: [2.7, 14.8, 2.2], solid: true, m: 'metal_painted' });
    mkLight(d, 'spot', [X(-23.5), 15.2, Z(-9.5)], { dir: t.dir([0.75, -0.6, 0.3]), color: TERM_HALIDE, power: 320, range: 44, angle: 0.95 });

    // Grass in the cracks along the wall feet.
    for (let i = 0; i < 9; i++) {
      const x = -28 + i * 3.3 + ((i * 7) % 3) * 0.4;
      mkObject(d, 'grass', [X(x), 0, Z(TERM_Z - 0.35)], { yaw: Y(i), s: [0.6, 0.4, 0.6] });
    }

    // The match's points.
    for (const z of [-4.5, -1.5, 1.5, 4.5]) mkSpawn(d, t.s > 0 ? 'a' : 'b', X(-28), 0, Z(z), Y(-Math.PI / 2));
    for (const [x, z] of [[-24, 11], [-15, 16.5], [-6, 11.5], [-18, -2.5], [-9, 1.5], [-16, -11.6], [-6.5, -15.5], [-2.6, -4.2]]) mkSearch(d, X(x), 0.4, Z(z));
    for (const x of [-20, -4, 12]) mkCam(d, X(x), 4.4, Z(TERM_Z - 0.25), Y(0), -0.5);
    for (const z of [-12, 6]) mkCam(d, X(-TERM_X + 0.25), 4.4, Z(z), Y(-Math.PI / 2), -0.5);
  });

  // Skyline beyond the walls: two gantry cranes over the quay.
  mkObject(d, 'crane', [6, 0, 31], { yaw: 0, s: [51.5, 51.5, 6.84] });
  mkObject(d, 'crane', [-12, 0, -32], { yaw: Math.PI, s: [51.5, 51.5, 6.84] });

  d.bounds = { min: [-TERM_X - 3, -1, -TERM_Z - 3], max: [TERM_X + 3, 12, TERM_Z + 3] };
  return mkFinish(d);
}

export const MAP_TERMINAL = term_build();
