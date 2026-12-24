// mapkit.js: the constructors a map file builds itself with. This file IS the map format:
// world.js reads def.solids, world/mapbuild.js draws def.solids and def.objects, the match reads
// the spawns, cameras and search points.
//
// Units are metres, Y is up. A position p is [x, y, z]. A yaw is radians about +Y, three.js style:
// a local point (lx, lz) turned by yaw lands at
//     x = cx + lx * cos(yaw) + lz * sin(yaw)
//     z = cz - lx * sin(yaw) + lz * cos(yaw)
// and a body with that yaw looks along (-sin yaw, 0, -cos yaw).
//
// A solid is { k, min, max, yaw, m, tint, vis, col, bullet, dir, tag, grp, pen }:
//   k       'box' | 'ramp' | 'cyl'
//   min,max its own box BEFORE turning; yaw turns it about the box's centre
//   m       material key (the list is in docs/ARCHITECTURE.md)
//   tint    '#rrggbb' or null
//   vis     'plain' (drawn as a box of material m) | 'none' (collision only: an object draws it)
//   col     blocks bodies;  bullet: blocks bullets
//   dir     ramps only: which way the top rises, in the solid's own frame: 0 +x, 1 +z, 2 -x, 3 -z.
//           The top goes from min.y at the low edge to max.y at the high edge; under it is solid.
//   grp     index into def.objects of the object this solid belongs to, or -1
//   pen     0, or thin bodywork: a bullet with more power left than this goes through it (see MK_SHAPES)

export const MK_CONT_WALL = 0.08;   // container wall and roof thickness
export const MK_CONT_FLOOR = 0.14;  // container floor thickness (a body steps onto it)
export const MK_STEP_RISE = 0.18;   // one stair step

export function mkMap(id, name) {
  return {
    id,
    name,
    blurb: '',
    env: {
      sky: 'overcast',            // 'day' | 'overcast' | 'dusk' | 'night' | 'none' (indoors: no sky seen)
      sunDir: [0.35, 0.82, 0.45], // from the ground toward the sun, any length
      sunColor: '#fff1dc',
      sunPower: 3.0,              // directional light intensity
      skyPower: 1.0,              // sky and bounce light
      ambient: '#93a4b6',
      fogColor: '#b3bcc4',
      fogDensity: 0.006,
      exposure: 1.0,
      grade: 'neutral',           // 'neutral' | 'cold' | 'warm' | 'green'
      interior: false,            // true: the lamps light the place, the sun casts no shadow inside
    },
    floorY: 0,
    ground: { m: 'asphalt', size: 400, tint: null },
    bounds: null,                 // { min: [x,y,z], max: [x,y,z] }; mkFinish fills it from the solids
    solids: [],
    objects: [],
    lights: [],
    spawnsA: [],                  // [x, y, z, yaw] first team's starts
    spawnsB: [],
    spawns: [],                   // [x, y, z, yaw] anywhere: where people come back
    cams: [],                     // { p, yaw, pitch, fov, sweep, name } surveillance cameras
    search: [],                   // [x, y, z] where bots go looking
  };
}

export function mkYawFromFwd(fx, fz) {
  return Math.atan2(-fx, -fz);
}

// An Unreal yaw in degrees (forward = (cos A, 0, sin A) in web axes) as a web yaw.
export function mkYawFromUE(deg) {
  const a = deg * Math.PI / 180;
  return Math.atan2(-Math.cos(a), -Math.sin(a));
}

function mk_sorted(min, max) {
  return [
    [Math.min(min[0], max[0]), Math.min(min[1], max[1]), Math.min(min[2], max[2])],
    [Math.max(min[0], max[0]), Math.max(min[1], max[1]), Math.max(min[2], max[2])],
  ];
}

function mk_solid(def, k, min, max, opts) {
  const o = opts || {};
  const mm = mk_sorted(min, max);
  const col = o.col !== false;
  const s = {
    k,
    min: mm[0],
    max: mm[1],
    yaw: o.yaw || 0,
    m: o.m || 'concrete',
    tint: o.tint || null,
    vis: o.vis || 'plain',
    col,
    bullet: o.bullet !== undefined ? !!o.bullet : col,
    dir: o.dir || 0,
    tag: o.tag || '',
    grp: o.grp !== undefined ? o.grp : -1,
    pen: o.pen > 0 ? o.pen : 0,
  };
  def.solids.push(s);
  return s;
}

export function mkBox(def, min, max, opts) {
  return mk_solid(def, 'box', min, max, opts);
}

// A wedge: the top rises along dir (0 +x, 1 +z, 2 -x, 3 -z) from min.y to max.y.
export function mkRamp(def, min, max, dir, opts) {
  const o = Object.assign({}, opts || {}, { dir: dir & 3 });
  return mk_solid(def, 'ramp', min, max, o);
}

// Stairs: a ramp to walk on (not drawn) and a 'stairs' object that draws the steps.
export function mkStairs(def, min, max, dir, opts) {
  const o = opts || {};
  const mm = mk_sorted(min, max);
  const rise = mm[1][1] - mm[0][1];
  const obj = {
    k: 'stairs',
    p: [(mm[0][0] + mm[1][0]) / 2, mm[0][1], (mm[0][2] + mm[1][2]) / 2],
    yaw: o.yaw || 0,
    s: [mm[1][0] - mm[0][0], rise, mm[1][2] - mm[0][2]],
    dir: dir & 3,
    steps: Math.max(1, Math.round(rise / MK_STEP_RISE)),
    m: o.m || 'metal_painted',
    tint: o.tint || null,
    rail: o.rail !== false,
    open: !!o.open,               // true: open steel steps (see-through between treads)
  };
  def.objects.push(obj);
  mk_solid(def, 'ramp', mm[0], mm[1], { dir: dir & 3, yaw: o.yaw || 0, m: obj.m, vis: 'none', grp: def.objects.length - 1, bullet: !obj.open });
  return obj;
}

// An upright cylinder (a barrel, a pillar): base centre (x, y, z), radius r, height h.
export function mkCyl(def, x, y, z, r, h, opts) {
  return mk_solid(def, 'cyl', [x - r, y, z - r], [x + r, y + h, z + r], opts);
}

function mk_turn(cx, cz, lx, lz, yaw) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return [cx + lx * c + lz * s, cz - lx * s + lz * c];
}

// A shipping container filling the box min..max (before turning by opts.yaw about its centre).
//   opts.axis   'x' | 'z': its long axis (default: the longer side)
//   opts.color  '#rrggbb' paint
//   opts.hollow true: it can be walked into; its walls, floor and roof are separate thin solids
//   opts.open   which ends are open when hollow: '' (closed both ends) | '-' | '+' | 'both'
//               ('-' is the end at the low coordinate of the long axis, '+' the high one)
//   opts.doors  how the door leaves at an open end are drawn: 'open' | 'ajar' | 'off'
//   opts.rust   0..1 wear
// Returns the object ({ k: 'container', ... }) that world/props.js draws.
export function mkContainer(def, min, max, opts) {
  const o = opts || {};
  const mm = mk_sorted(min, max);
  const lo = mm[0];
  const hi = mm[1];
  const sx = hi[0] - lo[0];
  const sy = hi[1] - lo[1];
  const sz = hi[2] - lo[2];
  const axis = o.axis || (sx >= sz ? 'x' : 'z');
  const yaw = o.yaw || 0;
  const cx = (lo[0] + hi[0]) / 2;
  const cz = (lo[2] + hi[2]) / 2;
  const obj = {
    k: 'container',
    p: [cx, lo[1], cz],
    yaw,
    s: [sx, sy, sz],
    axis,
    color: o.color || '#7a3b2a',
    hollow: !!o.hollow,
    open: o.hollow ? (o.open || '') : '',
    doors: o.doors || 'open',
    rust: o.rust !== undefined ? o.rust : 0.35,
    seed: o.seed !== undefined ? o.seed : def.objects.length * 7919 + 13,
    tag: o.tag || '',
  };
  def.objects.push(obj);
  const grp = def.objects.length - 1;
  const base = { m: 'corrugated', tint: obj.color, vis: 'none', yaw, grp, tag: obj.tag };
  if (!obj.hollow) {
    mk_solid(def, 'box', lo, hi, base);
    return obj;
  }
  const t = MK_CONT_WALL;
  const slab = (lx0, ly0, lz0, lx1, ly1, lz1, m) => {
    // local box (relative to the container's centre, y from its base), turned into place
    const mx = (lx0 + lx1) / 2;
    const mz = (lz0 + lz1) / 2;
    const hx = (lx1 - lx0) / 2;
    const hz = (lz1 - lz0) / 2;
    const c = mk_turn(cx, cz, mx, mz, yaw);
    mk_solid(def, 'box', [c[0] - hx, lo[1] + ly0, c[1] - hz], [c[0] + hx, lo[1] + ly1, c[1] + hz], Object.assign({}, base, { m: m || base.m }));
  };
  const hx2 = sx / 2;
  const hz2 = sz / 2;
  slab(-hx2, 0, -hz2, hx2, MK_CONT_FLOOR, hz2, 'plywood');           // floor
  slab(-hx2, sy - t, -hz2, hx2, sy, hz2);                            // roof
  const openLo = obj.open === '-' || obj.open === 'both';
  const openHi = obj.open === '+' || obj.open === 'both';
  if (axis === 'x') {
    slab(-hx2, 0, -hz2, hx2, sy, -hz2 + t);                          // long sides
    slab(-hx2, 0, hz2 - t, hx2, sy, hz2);
    if (!openLo) slab(-hx2, 0, -hz2, -hx2 + t, sy, hz2);             // ends
    if (!openHi) slab(hx2 - t, 0, -hz2, hx2, sy, hz2);
  } else {
    slab(-hx2, 0, -hz2, -hx2 + t, sy, hz2);
    slab(hx2 - t, 0, -hz2, hx2, sy, hz2);
    if (!openLo) slab(-hx2, 0, -hz2, hx2, sy, -hz2 + t);
    if (!openHi) slab(-hx2, 0, hz2 - t, hx2, sy, hz2);
  }
  return obj;
}

// Something drawn by kind (the list of kinds is in docs/ARCHITECTURE.md). p is the centre of its base.
//   opts.yaw, opts.s ([sx, sy, sz] size where the kind takes one), opts.tint, opts.seed, anything the kind reads
//   opts.solid  true: add a collision box of size opts.s (a kind with a shape in MK_SHAPES gets its parts
//               instead, see mkShapeSolids); 'cyl': a cylinder of radius s[0]/2 and height s[1]
//   opts.m      the material of that collision solid (for footsteps and impacts)
export function mkObject(def, kind, p, opts) {
  const o = opts || {};
  const obj = Object.assign({}, o, { k: kind, p: [p[0], p[1], p[2]], yaw: o.yaw || 0, s: o.s || null });
  delete obj.solid;
  if (obj.seed === undefined) obj.seed = def.objects.length * 7919 + 13;
  def.objects.push(obj);
  if (o.solid === true && o.s && MK_SHAPES[kind]) {
    mkShapeSolids(def, def.objects.length - 1);
  } else if (o.solid && o.s) {
    const grp = def.objects.length - 1;
    const hx = o.s[0] / 2;
    const hz = o.s[2] / 2;
    const so = { m: o.m || 'metal_painted', vis: 'none', yaw: obj.yaw, grp, bullet: o.bullet };
    if (o.solid === 'cyl') mk_solid(def, 'cyl', [p[0] - hx, p[1], p[2] - hx], [p[0] + hx, p[1] + o.s[1], p[2] + hx], so);
    else mk_solid(def, 'box', [p[0] - hx, p[1], p[2] - hz], [p[0] + hx, p[1] + o.s[1], p[2] + hz], so);
  }
  return obj;
}

// ---- collision that follows the drawing --------------------------------------------------------------------
// A kind with a shape here is solid by parts that follow what world/props.js draws, not by one box round it:
// the open cab of a forklift, the space under a lorry, a trailer or a bench, the gap over a shelf's goods stay
// empty. A part is [x0, y0, z0, x1, y1, z1, what, pen, m] in the object's own frame (origin at the middle of
// its foot, before its yaw, sizes from obj.s as the drawing reads them). what: MK_PART_BODY stops bodies,
// MK_PART_SHOT stops bullets, MK_PART_BOTH both. pen > 0: thin bodywork; a round with more power than that
// left goes through, in at one side and out at the other (sim/world.js rayBullet; the power is the weapon's
// pen of sim/weapons.js). Change a drawing in world/props.js and its shape here together.
export const MK_PART_BODY = 1;
export const MK_PART_SHOT = 2;
export const MK_PART_BOTH = 3;
export const MK_PEN_SKIN = 20;     // a vehicle's sheet metal and glass, both sides of it
export const MK_PEN_SHEET = 10;    // one thin steel sheet
export const MK_SHELF_LEVELS = [0.14, 0.78, 1.42, 2.02];
export const MK_SHELF_GOODS = 0.34;   // the tallest thing on a shelf's level
const MK_DISC = [[0.38, 0.97], [0.72, 0.78], [0.97, 0.42]];   // three bands that make a disc: [half height, half width] in radii

// Forks toward +X (world/props.js forkliftBody).
function mk_shapeForklift(s) {
  const gy = Math.max(1.5, s[1]);
  const top = gy - 0.05;
  return [
    [-0.81, 0, -0.5, 0.78, top + 0.04, 0.5, MK_PART_BODY, 0, 'metal_painted'],       // the whole machine, to a body
    [-0.81, 0, -0.52, -0.25, 1.02, 0.52, MK_PART_BOTH, 0, 'metal_painted'],          // the counterweight
    [-0.25, 0, -0.49, 0.515, 0.62, 0.49, MK_PART_BOTH, 0, 'metal_painted'],          // chassis and engine
    [-0.43, 0.62, -0.39, 0.23, 0.96, 0.39, MK_PART_BOTH, 0, 'metal_painted'],        // the engine cover under the seat
    [0.07, 0, 0.37, 0.65, 0.58, 0.57, MK_PART_BOTH, 0, 'rubber'],                    // front wheels
    [0.07, 0, -0.57, 0.65, 0.58, -0.37, MK_PART_BOTH, 0, 'rubber'],
    [0.635, 0.08, 0.25, 0.725, gy + 0.06, 0.35, MK_PART_SHOT, 0, 'metal_painted'],   // the mast's rails
    [0.635, 0.08, -0.35, 0.725, gy + 0.06, -0.25, MK_PART_SHOT, 0, 'metal_painted'],
    [0.735, 0.2, -0.45, 0.765, 0.62, 0.45, MK_PART_SHOT, 0, 'metal_painted'],        // the carriage plate
    [0.79, 0.03, 0.205, 1.88, 0.1, 0.315, MK_PART_BOTH, 0, 'metal_bare'],            // the forks
    [0.79, 0.03, -0.315, 1.88, 0.1, -0.205, MK_PART_BOTH, 0, 'metal_bare'],
  ];
}

// A box van, cab toward +Z (world/props.js truck): open under the chassis between the wheels and over the cab.
function mk_shapeTruck(s) {
  const X = s[0];
  const Y = s[1];
  const Z = s[2];
  const hx = X / 2;
  const zf = Z / 2;
  const cabTop = 0.78 + Math.min(2.1, Y - 0.78 - 0.25);
  const cabBack = zf - 1.84;
  const az = zf - 1.3;
  const rz = -zf + 1.75;
  const van = -zf + Z - 1.78 - 0.24;
  const tz = zf - 1.84 - 0.62;
  return [
    [-hx, 0.74, -zf, hx, Y, van, MK_PART_BOTH, MK_PEN_SKIN, 'corrugated'],                         // the box van
    [-hx, 0.42, cabBack, hx, 1.3, zf, MK_PART_BOTH, 0, 'metal_painted'],                           // engine under the cab, bumper
    [-hx + 0.03, 1.3, cabBack, hx - 0.03, cabTop, zf - 0.06, MK_PART_BOTH, MK_PEN_SKIN, 'metal_painted'],   // the cab
    [hx - 0.31, 0, az - 0.5, hx - 0.01, 1.0, az + 0.5, MK_PART_BOTH, 0, 'rubber'],                  // wheels
    [-hx + 0.01, 0, az - 0.5, -hx + 0.31, 1.0, az + 0.5, MK_PART_BOTH, 0, 'rubber'],
    [hx - 0.57, 0, rz - 0.5, hx - 0.01, 1.0, rz + 0.5, MK_PART_BOTH, 0, 'rubber'],
    [-hx + 0.01, 0, rz - 0.5, -hx + 0.57, 1.0, rz + 0.5, MK_PART_BOTH, 0, 'rubber'],
    [0.37, 0.6, -zf + 0.15, 0.47, 0.82, zf - 0.35, MK_PART_BOTH, 0, 'metal_painted'],              // chassis rails
    [-0.47, 0.6, -zf + 0.15, -0.37, 0.82, zf - 0.35, MK_PART_BOTH, 0, 'metal_painted'],
    [hx - 0.54, 0.38, tz - 0.45, hx - 0.06, 0.86, tz + 0.45, MK_PART_BOTH, 0, 'metal_bare'],       // fuel tank
  ];
}

// A flat platform trolley: the deck is a step, the handle a thin frame.
function mk_shapeTrolley(s) {
  const X = s[0];
  const zl = s[2] - 0.16;
  const hz = -s[2] / 2 + 0.03;
  return [
    [-X / 2, 0, 0.06 - zl / 2, X / 2, 0.251, 0.06 + zl / 2, MK_PART_BOTH, 0, 'metal_painted'],
    [-X / 2 + 0.04, 0.2, hz - 0.02, X / 2 - 0.04, s[1], hz + 0.02, MK_PART_BODY, 0, 'metal_bare'],
  ];
}

// A generator on a trailer: the housing, two wheels; the tow bar and the room under it are open.
function mk_shapeGenerator(s) {
  const X = s[0];
  const Z = s[2];
  const bodyL = Z * 0.72;
  const bz = -Z / 2 + bodyL / 2 + 0.06;
  const topY = Math.min(s[1] - 0.16, 1.7);
  const wz = bz - bodyL * 0.08;
  return [
    [-X / 2 + 0.02, 0.34, bz - bodyL / 2, X / 2 - 0.02, topY, bz + bodyL / 2, MK_PART_BOTH, 0, 'metal_painted'],
    [X / 2 - 0.21, 0, wz - 0.33, X / 2, 0.66, wz + 0.33, MK_PART_BOTH, 0, 'rubber'],
    [-X / 2, 0, wz - 0.33, -X / 2 + 0.21, 0.66, wz + 0.33, MK_PART_BOTH, 0, 'rubber'],
  ];
}

// A bench: its top, legs and shelf, the tool board and its posts at the back; nothing in the way under the top
// but to a body.
function mk_shapeWorkbench(s) {
  const X = s[0];
  const Y = s[1];
  const Z = s[2];
  const zb = -Z / 2 + 0.035;
  const parts = [
    [-X / 2, Y - 0.05, -Z / 2, X / 2, Y, Z / 2, MK_PART_BOTH, 0, 'wood'],
    [-X / 2, 0, -Z / 2, X / 2, Y - 0.05, Z / 2, MK_PART_BODY, 0, 'wood'],
    [-X / 2 + 0.07, 0.2, -Z / 2 + 0.07, X / 2 - 0.07, 0.218, Z / 2 - 0.07, MK_PART_SHOT, 0, 'wood'],
    [-X / 2 + 0.03, Y, zb - 0.02, X / 2 - 0.03, Y + 1.37, zb + 0.02, MK_PART_BODY, 0, 'metal_painted'],
    [-X / 2 + 0.07, Y + 0.1, zb - 0.006, X / 2 - 0.07, Y + 0.82, zb + 0.006, MK_PART_SHOT, MK_PEN_SHEET, 'metal_painted'],
  ];
  for (const sx of [-1, 1]) {
    parts.push([sx > 0 ? X / 2 - 0.07 : -X / 2 + 0.03, Y, zb - 0.02, sx > 0 ? X / 2 - 0.03 : -X / 2 + 0.07, Y + 1.37, zb + 0.02, MK_PART_SHOT, 0, 'metal_painted']);
    for (const sz of [-1, 1]) {
      const x = sx * (X / 2 - 0.06);
      const z = sz * (Z / 2 - 0.06);
      parts.push([x - 0.025, 0, z - 0.025, x + 0.025, Y - 0.05, z + 0.025, MK_PART_SHOT, 0, 'metal_painted']);
    }
  }
  return parts;
}

// A shelving unit: whole to a body; to a bullet each level's boards and the goods on it, the gap over them open.
function mk_shapeShelf(s) {
  const X = s[0];
  const Y = s[1];
  const Z = s[2];
  const parts = [[-X / 2, 0, -Z / 2, X / 2, Y, Z / 2, MK_PART_BODY, 0, 'metal_painted']];
  const levels = MK_SHELF_LEVELS.filter((y) => y < Y - 0.1);
  for (let i = 0; i < levels.length; i++) {
    const y = levels[i];
    const room = i < levels.length - 1 ? levels[i + 1] - y - 0.14 : 0.5;
    parts.push([-X / 2 + 0.03, y - 0.1, -Z / 2 + 0.03, X / 2 - 0.03, y + 0.018 + Math.min(room, MK_SHELF_GOODS), Z / 2 - 0.03, MK_PART_SHOT, 0, 'wood']);
  }
  return parts;
}

// A cable drum on its rims, its axis along z: whole to a body; to a bullet the two flanges and the cable
// wound between them, the ring of air round the cable open.
function mk_shapeReel(s) {
  const R = Math.min(s[0], s[1]) / 2;
  const W = s[2];
  const fo = W / 2 - 0.034;
  const fi = fo - 0.07;
  const rc = R * 0.64;
  const parts = [[-R, 0, -W / 2, R, 2 * R, W / 2, MK_PART_BODY, 0, 'wood']];
  for (const b of MK_DISC) {
    parts.push([-b[1] * R, R - b[0] * R, -fo, b[1] * R, R + b[0] * R, -fi, MK_PART_SHOT, 0, 'wood']);
    parts.push([-b[1] * R, R - b[0] * R, fi, b[1] * R, R + b[0] * R, fo, MK_PART_SHOT, 0, 'wood']);
    parts.push([-b[1] * rc, R - b[0] * rc, -fi, b[1] * rc, R + b[0] * rc, fi, MK_PART_SHOT, 0, 'rubber']);
  }
  return parts;
}

// A water tote in its cage: a box (the level's collision of it was a cylinder).
function mk_shapeTank(s) {
  return [[-s[0] / 2, 0, -s[2] / 2, s[0] / 2, s[1], s[2] / 2, MK_PART_BOTH, 0, 'plastic']];
}

// A lattice mast: its plinth and head platform; the lattice stops a body, not a bullet.
function mk_shapeMast(s) {
  const b0 = Math.min(s[0], s[2]) * 0.42;
  const b1 = b0 * 0.3;
  const top = s[1] - 1.5;
  const pl = b0 + 0.35;
  const parts = [
    [-pl, 0, -pl, pl, 0.3, pl, MK_PART_BOTH, 0, 'concrete'],
    [-0.75, top, -0.75, 0.75, top + 0.06, 0.75, MK_PART_BOTH, 0, 'metal_painted'],
  ];
  const cuts = [0, 0.12, 0.35, 1];
  for (let i = 0; i < 3; i++) {
    const h = b0 + (b1 - b0) * cuts[i];
    parts.push([-h, 0.3 + (top - 0.3) * cuts[i], -h, h, 0.3 + (top - 0.3) * cuts[i + 1], h, MK_PART_BODY, 0, 'metal_painted']);
  }
  return parts;
}

const MK_SHAPES = {
  forklift: mk_shapeForklift, truck: mk_shapeTruck, trolley: mk_shapeTrolley, generator: mk_shapeGenerator,
  workbench: mk_shapeWorkbench, shelf: mk_shapeShelf, cable_reel: mk_shapeReel, water_tank: mk_shapeTank, mast: mk_shapeMast,
};

export function mkHasShape(kind) {
  return !!MK_SHAPES[kind];
}

// The parts of object def.objects[index] as solids (vis 'none': the object draws itself), turned by its yaw.
export function mkShapeParts(kind, s) {
  return MK_SHAPES[kind] ? MK_SHAPES[kind](s) : [];
}

export function mkShapeSolids(def, index) {
  const obj = def.objects[index];
  const parts = mkShapeParts(obj.k, obj.s);
  const c = Math.cos(obj.yaw || 0);
  const sn = Math.sin(obj.yaw || 0);
  const p = obj.p;
  for (let i = 0; i < parts.length; i++) {
    const q = parts[i];
    const lx = (q[0] + q[3]) / 2;
    const lz = (q[2] + q[5]) / 2;
    const hx = (q[3] - q[0]) / 2;
    const hz = (q[5] - q[2]) / 2;
    const cx = p[0] + lx * c + lz * sn;
    const cz = p[2] - lx * sn + lz * c;
    mk_solid(def, 'box', [cx - hx, p[1] + q[1], cz - hz], [cx + hx, p[1] + q[4], cz + hz], {
      yaw: obj.yaw || 0, m: q[8], vis: 'none', grp: index, col: (q[6] & MK_PART_BODY) !== 0, bullet: (q[6] & MK_PART_SHOT) !== 0, pen: q[7],
    });
  }
}

// A lamp. kind 'point' | 'spot' | 'tube'. It is baked into the static geometry; dyn: true also makes
// it a real-time light on tiers that can afford one.
//   opts.color '#rrggbb', opts.power (brightness at 1 m; falls with distance squared), opts.range (m, cut-off),
//   opts.dir ([x,y,z], spots and tubes), opts.angle (spot half-angle, radians), opts.len (tube length),
//   opts.flicker, opts.dyn
export function mkLight(def, kind, p, opts) {
  const o = opts || {};
  const l = {
    k: kind,
    p: [p[0], p[1], p[2]],
    dir: o.dir || [0, -1, 0],
    color: o.color || '#fff2d6',
    power: o.power !== undefined ? o.power : 40,
    range: o.range !== undefined ? o.range : 14,
    angle: o.angle !== undefined ? o.angle : 0.9,
    len: o.len || 1.2,
    flicker: !!o.flicker,
    dyn: !!o.dyn,
  };
  def.lights.push(l);
  return l;
}

// team: 'a' | 'b' | 'any'
export function mkSpawn(def, team, x, y, z, yaw) {
  const s = [x, y, z, yaw || 0];
  if (team === 'a') def.spawnsA.push(s);
  else if (team === 'b') def.spawnsB.push(s);
  else def.spawns.push(s);
  return s;
}

// A surveillance camera hanging at (x, y, z), looking along yaw and pitch (pitch negative: down).
//   opts.fov (degrees, default 75), opts.sweep (radians either side of yaw it pans, default 0.45), opts.name
export function mkCam(def, x, y, z, yaw, pitch, opts) {
  const o = opts || {};
  const n = def.cams.length + 1;
  const c = {
    p: [x, y, z],
    yaw: yaw || 0,
    pitch: pitch !== undefined ? pitch : -0.45,
    fov: o.fov || 75,
    sweep: o.sweep !== undefined ? o.sweep : 0.45,
    name: o.name || ('CAM ' + (n < 10 ? '0' : '') + n),
  };
  def.cams.push(c);
  return c;
}

export function mkSearch(def, x, y, z) {
  def.search.push([x, y, z]);
}

// Fills the bounds from the solids (unless the map set them) and checks the map has what a match needs.
export function mkFinish(def) {
  if (!def.bounds) {
    const lo = [1e9, def.floorY, 1e9];
    const hi = [-1e9, def.floorY + 3, -1e9];
    for (let i = 0; i < def.solids.length; i++) {
      const s = def.solids[i];
      const cx = (s.min[0] + s.max[0]) / 2;
      const cz = (s.min[2] + s.max[2]) / 2;
      const hx = (s.max[0] - s.min[0]) / 2;
      const hz = (s.max[2] - s.min[2]) / 2;
      const c = Math.abs(Math.cos(s.yaw));
      const sn = Math.abs(Math.sin(s.yaw));
      const ex = hx * c + hz * sn;
      const ez = hx * sn + hz * c;
      lo[0] = Math.min(lo[0], cx - ex);
      hi[0] = Math.max(hi[0], cx + ex);
      lo[2] = Math.min(lo[2], cz - ez);
      hi[2] = Math.max(hi[2], cz + ez);
      lo[1] = Math.min(lo[1], s.min[1]);
      hi[1] = Math.max(hi[1], s.max[1] + 3);
    }
    if (lo[0] > hi[0]) {
      lo[0] = -20; hi[0] = 20; lo[2] = -20; hi[2] = 20;
    }
    def.bounds = { min: lo, max: hi };
  }
  if (!def.spawnsA.length || !def.spawnsB.length) throw new Error('map ' + def.id + ': each team needs at least one start');
  if (!def.cams.length) throw new Error('map ' + def.id + ': needs at least one surveillance camera');
  return def;
}
