// warehouse.js: Cold Store, the inside of a distribution warehouse at night under strip lights. Made
// for the web version (the Unreal game has no such level): racking aisles for close fights, a steel
// mezzanine at each end that looks down the aisles, a container backed into each loading bay.
//
// Exports: MAP_WAREHOUSE (a map definition, see mapkit.js).
//
// The hall: x -22..22, z -14..14 inside (44 by 28 m), 9 m to the roof. Team A starts at the west end,
// team B at the east. Every piece has a twin turned half round about the middle, (x, z) -> (-x, -z):
// the file places the west half and wh_twin makes the rest. Lit only by its lamps (env.interior).

import { mkMap, mkBox, mkStairs, mkCyl, mkContainer, mkObject, mkLight, mkSpawn, mkCam, mkSearch, mkFinish } from '../mapkit.js';

const WH_X = 22;       // inner faces of the walls
const WH_Z = 14;
const WH_ROOF = 9;
const WH_MEZZ = 3.3;   // the mezzanine's deck
const WH_STRIP = '#e8eeff';
const WH_WARM = '#ffcf8a';

export const MAP_WAREHOUSE = wh_build();

// Calls fn for the west half (s = 1) and for its twin (s = -1). In fn, t.x(), t.z(), t.yaw() give a
// coordinate or a turn as it is for this half; t.box(min, max) gives a box's corners; t.dir(v) a direction;
// t.ramp(dir) the way a ramp rises.
function wh_twin(fn) {
  for (const s of [1, -1]) {
    fn({
      s,
      x: (x) => x * s,
      z: (z) => z * s,
      yaw: (a) => (s > 0 ? a : a + Math.PI),
      dir: (v) => [v[0] * s, v[1], v[2] * s],
      box: (a, b) => [[a[0] * s, a[1], a[2] * s], [b[0] * s, b[1], b[2] * s]],
      ramp: (r) => (s > 0 ? r : (r + 2) & 3),
    });
  }
}

// A rack run along x: two rows of shelving back to back, one 3.04 m bay after another from x0.
function wh_racks(d, t, x0, bays, z) {
  for (let i = 0; i < bays; i++) {
    const x = x0 + 1.52 + i * 3.04;
    for (const side of [-0.47, 0.47]) {
      mkObject(d, 'shelf', [t.x(x), 0, t.z(z + side)], { yaw: t.yaw(side < 0 ? -Math.PI / 2 : Math.PI / 2), s: [0.94, 2.2, 3.04], solid: true, m: 'metal_painted', seed: 31 + i * 7 + (side < 0 ? 0 : 3) + (t.s > 0 ? 0 : 50) });
    }
  }
}

function wh_build() {
  const d = mkMap('warehouse', 'Cold Store');
  d.blurb = 'Inside a warehouse at night. Racking aisles, a mezzanine at each end, close quarters.';
  d.floorY = 0;
  d.ground = { m: 'concrete', size: 90, tint: '#9a9a96', slab: [-WH_X - 1, -WH_Z - 1, WH_X + 1, WH_Z + 1] };
  d.env.sky = 'none';
  d.env.interior = true;
  d.env.sunDir = [0.3, 0.8, 0.4];
  d.env.sunPower = 0;
  d.env.skyPower = 0.35;
  d.env.ambient = '#4a5566';
  d.env.fogColor = '#272c34';
  d.env.fogDensity = 0.01;
  d.env.exposure = 1.3;
  d.env.grade = 'neutral';

  // The shell: a concrete plinth with steel cladding above it, the roof, its beams.
  const wall = (min, max) => {
    mkBox(d, [min[0], 0, min[2]], [max[0], 2.4, max[2]], { m: 'concrete', tint: '#b8b6ae' });
    mkBox(d, [min[0], 2.4, min[2]], [max[0], WH_ROOF, max[2]], { m: 'corrugated', tint: '#7f8a92' });
  };
  wall([-WH_X - 0.4, 0, -WH_Z - 0.4], [WH_X + 0.4, 0, -WH_Z]);
  wall([-WH_X - 0.4, 0, WH_Z], [WH_X + 0.4, 0, WH_Z + 0.4]);
  wall([-WH_X - 0.4, 0, -WH_Z], [-WH_X, 0, WH_Z]);
  wall([WH_X, 0, -WH_Z], [WH_X + 0.4, 0, WH_Z]);
  // The roof stops bullets and light but not bodies: nobody gets up there, and a roof the navigation
  // could stand on would be the biggest floor of the map.
  mkBox(d, [-WH_X - 0.4, WH_ROOF, -WH_Z - 0.4], [WH_X + 0.4, WH_ROOF + 0.4, WH_Z + 0.4], { m: 'corrugated', tint: '#6b737a', col: false, bullet: true });
  for (const x of [-14.67, -7.33, 0, 7.33, 14.67]) mkBox(d, [x - 0.15, WH_ROOF - 0.7, -WH_Z], [x + 0.15, WH_ROOF, WH_Z], { m: 'metal_painted', tint: '#2f3a44' });

  // The middle: a crate pile both sides reach at once.
  mkObject(d, 'crate', [0.7, 0, 0.75], { yaw: 0.1, s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
  mkObject(d, 'crate', [-0.7, 0, -0.75], { yaw: 0.1 + Math.PI, s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
  mkObject(d, 'plastic_crate', [0.6, 0.87, 0.7], { yaw: 0.4, s: [0.36, 0.36, 0.36] });
  mkObject(d, 'plastic_crate', [-0.6, 0.87, -0.7], { yaw: 0.4 + Math.PI, s: [0.36, 0.36, 0.36] });

  wh_twin((t) => {
    const X = t.x;
    const Z = t.z;
    const Y = t.yaw;

    // Racking: a long run on the south side with a cut through it, a shorter one nearer the middle.
    wh_racks(d, t, -15.0, 2, -8.5);
    wh_racks(d, t, -7.12, 2, -8.5);
    wh_racks(d, t, -12.6, 3, -2.5);

    // The mezzanine against the north wall: a steel deck on posts, a low wall along its edges, stairs.
    const [dmin, dmax] = t.box([-WH_X, WH_MEZZ - 0.3, 7], [-12, WH_MEZZ, WH_Z]);
    mkBox(d, dmin, dmax, { m: 'metal_painted', tint: '#4a535c' });
    for (const [x, z] of [[-12.3, 7.3], [-17.2, 7.3], [-12.3, 12.2]]) mkCyl(d, X(x), 0, Z(z), 0.14, WH_MEZZ - 0.3, { m: 'metal_painted', tint: '#c9a227' });
    const [r1a, r1b] = t.box([-WH_X, WH_MEZZ, 7], [-12, WH_MEZZ + 1.05, 7.08]);
    mkBox(d, r1a, r1b, { m: 'metal_painted', tint: '#c9a227' });
    const [r2a, r2b] = t.box([-12.08, WH_MEZZ, 7], [-12, WH_MEZZ + 1.05, 12.2]);
    mkBox(d, r2a, r2b, { m: 'metal_painted', tint: '#c9a227' });
    const [sa, sb] = t.box([-12, 0, 12.4], [-6.6, WH_MEZZ, WH_Z]);
    mkStairs(d, sa, sb, t.ramp(2), { m: 'metal_painted', tint: '#4a535c', open: true });
    // on the deck
    mkObject(d, 'crate', [X(-14.2), WH_MEZZ, Z(8.4)], { yaw: Y(0.05), s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
    mkObject(d, 'cable_reel', [X(-19.6), WH_MEZZ, Z(8.6)], { yaw: Y(1.2), s: [1.73, 1.73, 1.43], solid: true, m: 'wood' });
    mkObject(d, 'cardbox', [X(-17.4), WH_MEZZ, Z(12.8)], { yaw: Y(0.3), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    mkObject(d, 'cardbox', [X(-16.9), WH_MEZZ, Z(13.2)], { yaw: Y(1.7), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    // under it
    mkObject(d, 'workbench', [X(-17.0), 0, Z(13.4)], { yaw: Y(Math.PI), s: [2.88, 0.8, 0.96], solid: true, m: 'wood' });
    mkObject(d, 'water_tank', [X(-21.2), 0, Z(10.2)], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
    mkObject(d, 'water_tank', [X(-21.2), 0, Z(9.1)], { s: [0.96, 1.02, 0.96], solid: true, m: 'plastic' });
    mkLight(d, 'tube', [X(-17.0), WH_MEZZ - 0.45, Z(13.2)], { color: WH_WARM, power: 12, range: 6, len: 1.2 });

    // The loading bay: a container backed in against the west wall, its doors open toward the hall.
    const ca = t.box([-WH_X + 0.1, 0, -WH_Z + 0.15], [-WH_X + 6.2, 2.5, -WH_Z + 2.59]);
    mkContainer(d, ca[0], ca[1], { yaw: 0, color: t.s > 0 ? '#3b72a3' : '#5f4d5f', hollow: true, open: t.s > 0 ? '+' : '-', rust: 0.4 });
    mkObject(d, 'pallet', [X(-13.6), 0, Z(-12.4)], { yaw: Y(0.1), s: [1.09, 0.4, 1.1], layers: 3, solid: true, m: 'wood' });
    mkObject(d, 'cardbox', [X(-13.6), 0.4, Z(-12.4)], { yaw: Y(1.4), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    mkObject(d, 'pallet_jack', [X(-11.6), 0, Z(-12.8)], { yaw: Y(-0.3), s: [0.58, 1.48, 1.79] });
    mkLight(d, 'spot', [X(-18.8), 5.6, Z(-12.6)], { dir: t.dir([0.4, -1, 0]), color: WH_WARM, power: 40, range: 12, angle: 0.9 });

    // The floor: a forklift, pallets with boxes, barrels, a trolley, the place team A comes in.
    mkObject(d, 'forklift', [X(-4.6), 0, Z(6.4)], { yaw: Y(0.4), s: [1.6, 2.1, 1.6], solid: true, m: 'metal_painted' });
    mkObject(d, 'pallet', [X(-9.4), 0, Z(5.4)], { yaw: Y(-0.2), s: [1.09, 0.27, 1.1], layers: 2, solid: true, m: 'wood' });
    for (const [dx, dz, a] of [[-0.2, -0.2, 0.1], [0.2, 0.15, 1.5], [-0.15, 0.25, 0.9]]) mkObject(d, 'cardbox', [X(-9.4 + dx), 0.27, Z(5.4 + dz)], { yaw: Y(a), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    mkObject(d, 'pallet', [X(-6.2), 0, Z(11.4)], { yaw: Y(0.3), s: [1.09, 0.54, 1.1], layers: 4, solid: true, m: 'wood' });
    for (const [x, z] of [[-19.6, -9.6], [-20.3, -9.1], [-19.9, -8.6]]) mkObject(d, 'barrel', [X(x), 0, Z(z)], { yaw: Y(x * 2), s: [0.66, 0.94, 0.66], solid: 'cyl', m: 'metal_painted' });
    mkObject(d, 'trolley', [X(-4.0), 0, Z(-11.6)], { yaw: Y(1.3), s: [0.9, 0.96, 1.74], solid: true, m: 'metal_painted' });
    // two crates on one another and a wrapped pallet stack break the long sightlines down the middle
    mkObject(d, 'crate', [X(-9.0), 0, Z(1.0)], { yaw: Y(0.08), s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
    mkObject(d, 'crate', [X(-9.0), 0.87, Z(1.0)], { yaw: Y(-0.05), s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
    mkObject(d, 'pallet', [X(-2.6), 0, Z(4.4)], { yaw: Y(0.15), s: [1.09, 0.4, 1.1], layers: 3, solid: true, m: 'wood' });
    for (const [dx, dz, a] of [[-0.2, -0.15, 0.2], [0.2, 0.2, 1.6]]) mkObject(d, 'cardbox', [X(-2.6 + dx), 0.4, Z(4.4 + dz)], { yaw: Y(a), s: [0.36, 0.36, 0.72], solid: true, m: 'wood' });
    mkObject(d, 'crate', [X(-17.6), 0, Z(2.6)], { yaw: Y(0.05), s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
    mkObject(d, 'crate', [X(-17.7), 0, Z(-3.6)], { yaw: Y(-0.12), s: [1.22, 0.87, 1.12], solid: true, m: 'wood' });
    for (const [x, z] of [[-14.67, 5.2], [-14.67, -5.6]]) mkCyl(d, X(x), 0, Z(z), 0.22, WH_ROOF - 0.7, { m: 'metal_painted', tint: '#c9a227' });

    // Strip lights hanging under the beams.
    for (const x of [-18.3, -11, -3.67]) {
      for (const z of [-7.5, 0]) mkLight(d, 'tube', [X(x), WH_ROOF - 1.1, Z(z)], { color: WH_STRIP, power: 48, range: 14, len: 2.4 });
    }
    mkLight(d, 'tube', [X(-6), WH_ROOF - 1.1, Z(7.5)], { color: WH_STRIP, power: 48, range: 14, len: 2.4 });

    // The match's points.
    for (const z of [-4.5, -1.5, 1.5, 4.5]) mkSpawn(d, t.s > 0 ? 'a' : 'b', X(-20.2), 0, Z(z), Y(-Math.PI / 2));
    for (const [x, y, z] of [[-17, 3.7, 10], [-15.5, 0.4, 10.4], [-10, 0.4, -5.5], [-10, 0.4, -11.5], [-5, 0.4, 0.4], [-8, 0.4, 8.6], [-18.6, 0.5, -12.6]]) mkSearch(d, X(x), y, Z(z));
    for (const x of [-8, 2, 12]) mkCam(d, X(x), 6.6, Z(WH_Z - 0.25), Y(0), -0.62);
    for (const z of [-6, 4]) mkCam(d, X(-WH_X + 0.25), 6.6, Z(z), Y(-Math.PI / 2), -0.55);
  });

  d.bounds = { min: [-WH_X - 1, -1, -WH_Z - 1], max: [WH_X + 1, WH_ROOF + 1, WH_Z + 1] };
  return mkFinish(d);
}
