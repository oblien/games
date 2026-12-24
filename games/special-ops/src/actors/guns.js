// guns.js: the gun models, assembled from a parts kit written here. Everything is geometry made
// at load from engine/geo.js and drawn with the material library: dark phosphate steel and polymer
// (both vertex tinted, worn pale on their chamfers), bare steel where a part is polished by use, glass.
//
// A gun is built in metres, pointing along -Z, +Y up, with the middle of the pistol grip at the origin.
//
// Exported API
//   GUN_WEAPONS                              weaponId -> { model, kind, parts: default part ids, hold, family }
//                                            model: 'tsr9' | 'm4a1' | 'falcon' | 'warden' | 'mastiff' | 'kestrel'
//                                            kind: 'smg' | 'shotgun' | 'sniper' | 'rifle' | 'dmr' | 'pistol' | 'lmg' | 'carbine'
//                                            hold: 'pistol' (held in the hands alone) | 'rifle' (shouldered)
//                                            family: how it is reloaded: 'box' (a magazine and a bolt or charging
//                                            handle) | 'pistol' (a magazine and a slide) | 'revolver' (a cylinder)
//   GUN_SIGHTS                               sight id (and 'iron') -> { relief: metres from the lens of the body
//                                            camera to the sight when aiming }
//   gunInfo(weaponId) -> the row of GUN_WEAPONS (the tsr9 row for an unknown id)
//   buildGun(weaponId, parts, libs, opts) -> gun
//       parts        ['sight_holo', 'grip_vertical', 'magazine_extended'] for a primary, ['muzzle_suppressor',
//                    'muzzle_compensator', 'optic_minidot', 'magazine_pistol', 'laser_module'] for a secondary
//                    (any order; null = the weapon's own; ids of sim/weapons.js WP_PARTS)
//       libs         { mats, geo } (the material library and engine/geo.js)
//       opts.detail  'fp' (every detail, separate moving parts, glass and a glowing reticle) or
//                    'tp' (about a fifth of the triangles, ONE mesh)
//   gun.root          THREE.Group to add to a scene or a hand
//   gun.muzzle        Object3D at the end of the barrel or of the muzzle device (-Z is where the bullet goes)
//   gun.sight         Object3D on the sight line where the eye looks through (the window of an optic, the
//                     rear iron sight); userData: { id, relief }
//   gun.eject         Object3D at the ejection port; +X is the way a case leaves (a revolver: the back of
//                     the cylinder, where its cases come out when it is open)
//   gun.gripR, gripL  Object3D hand frames: origin on the axis of the thing held, +Y along it toward the
//                     thumb, +Z toward the wrist, userData.radius its thickness there (viewmodel.js and
//                     soldier.js put hands on them)
//   gun.mag           Object3D holding the magazine (fp: its own mesh, so a reload can move it); a revolver's
//                     crane and cylinder: it turns about its own Z axis (+ swings the cylinder out to the left)
//   gun.cylinder      a revolver's cylinder inside gun.mag (turns about Z, a sixth a shot), else null
//   gun.ejector       a revolver's ejector rod and star inside the cylinder (pushed along +Z), else null
//   gun.rounds        a revolver's six rounds, on the ejector (hidden when they are thrown out), else null
//   gun.loader        a revolver's speedloader with six rounds, hidden until a reload shows it (fp), else null
//   gun.bolt          Object3D that goes back when the action cycles (bolt in the port, a pistol's slide, a
//                     revolver's hammer)
//   gun.charge        Object3D pulled by hand after a reload (charging handle; the slide on a pistol)
//   gun.butt          Object3D where the gun meets the shoulder (a pistol: the back of the grip)
//   gun.length        metres, muzzle to butt
//   gun.kind, model, weaponId, detail, hold, family
//   gun.triangles     number of triangles
//   gun.meshes        the THREE.Mesh list (fp: several; tp: one)
//   gun.setReticle(v) brightness of the reticle, 0..1 (fp only)
//   gun.dispose()     frees the geometry (materials belong to the library)

import { THREE } from '../three.js';
import { loadModel, modelNow, pieceGeometry, mergePieces, gunMaterial } from './models.js';
import { skinById } from './skins.js';

const PI = Math.PI;

export const GUN_WEAPONS = {
  rook: { model: 'm4a1', kind: 'lmg', parts: ['sight_holo'], hold: 'rifle', family: 'box' },
  shade: { model: 'kestrel', kind: 'carbine', parts: ['sight_reflex'], hold: 'rifle', family: 'box' },
  tsr9: { model: 'tsr9', kind: 'smg', parts: ['sight_reflex'], hold: 'rifle', family: 'box' },
  tsr9_shotgun: { model: 'tsr9', kind: 'shotgun', parts: [], hold: 'rifle', family: 'box' },
  tsr9_long: { model: 'tsr9', kind: 'sniper', parts: ['sight_reflex'], hold: 'rifle', family: 'box' },
  m4a1: { model: 'm4a1', kind: 'rifle', parts: ['sight_holo', 'grip_vertical'], hold: 'rifle', family: 'box' },
  m4a1_dmr: { model: 'm4a1', kind: 'dmr', parts: ['sight_holo'], hold: 'rifle', family: 'box' },
  falcon: { model: 'falcon', kind: 'pistol', parts: [], hold: 'pistol', family: 'pistol' },
  warden: { model: 'warden', kind: 'pistol', parts: [], hold: 'pistol', family: 'pistol' },
  mastiff: { model: 'mastiff', kind: 'pistol', parts: [], hold: 'pistol', family: 'revolver' },
  kestrel: { model: 'kestrel', kind: 'smg', parts: [], hold: 'rifle', family: 'box' },
};

// relief: how far in front of the body camera the sight sits when aiming. The optics use the distances
// logged from the Unreal game (docs/spec/camera.md 12.2); the iron sights sit further back on the gun, so
// their number is the one that leaves the gun where an optic would leave it. A handgun's is set by
// buildGun (at arm's length).
export const GUN_SIGHTS = {
  iron: { relief: 0.26 },
  sight_reflex: { relief: 0.321 },
  sight_holo: { relief: 0.267 },
  sight_arch: { relief: 0.339 },
  sight_circle: { relief: 0.312 },
  sight_alien: { relief: 0.286 },
  sight_tube: { relief: 0.24 },
  // these magnify the world seen while aiming; the eye sits close behind the glass
  sight_prism: { relief: 0.085, zoom: 2.4, scope: true },
  sight_scope: { relief: 0.085, zoom: 4.2, scope: true },
  optic_minidot: { relief: 0.3 },
};

export function gunInfo(weaponId) {
  return GUN_WEAPONS[weaponId] || GUN_WEAPONS.tsr9;
}

// Paint, as sRGB. Phosphate and anodising are charcoal, not black: black has no shape under a sun.
const C = {
  steel: '#33363a',
  steelDark: '#26282b',
  alu: '#2f3134',
  poly: '#222325',
  polyAlt: '#2a2b2d',
  rubber: '#161617',
  hole: '#08080a',
  bare: '#a3a6aa',
  carrier: '#6d7074',
  edgeSteel: '#9a9da1',
  edgePoly: '#5e6063',
  fibre: '#d8431c',
  coat: '#221630',
  amber: '#7a4a12',
  mark: '#b9b6ab',
  brass: '#9c7a36',
};

const WEAR = 0.3;             // share of the edge wear that is painted (see paint())

// ---------------------------------------------------------------- the kit

function createKit(G, fp) {
  const stack = [new THREE.Matrix4()];
  const base = new THREE.Color();
  const edgeC = new THREE.Color();
  const va = new THREE.Vector3();
  const vb = new THREE.Vector3();
  const vc = new THREE.Vector3();
  const fn = new THREE.Vector3();
  const nn = new THREE.Vector3();
  const newPart = (name) => ({ name, origin: new THREE.Vector3(), bins: { steel: [], poly: [], bare: [], glass: [], reticle: [], mask: [] } });
  const k = {
    fp,
    G,
    seg: fp ? 14 : 6,
    body: newPart('body'),
    mag: newPart('mag'),
    bolt: newPart('bolt'),
    charge: newPart('charge'),
    // a revolver's: the cylinder (in the crane, the mag), its ejector, the rounds on it, the speedloader
    cyl: newPart('cyl'),
    ejector: newPart('ejector'),
    rounds: newPart('rounds'),
    loader: newPart('loader'),
    lrounds: newPart('lrounds'),
    part: null,
  };
  k.part = k.body;
  k.use = (p) => { k.part = p; };
  // what of the baked models stands for what is built here: a piece, whose (the gun's own file or the parts'), where;
  // it hangs in the group being built
  k.pieces = [];
  k.place = (name, set, at) => { k.pieces.push({ name, set: set || 'gun', at: at || null, group: k.part.name }); };
  k.own = (...names) => { for (const n of names) k.place(n); };
  k.push = (m) => { stack.push(stack[stack.length - 1].clone().multiply(m)); };
  k.pop = () => { stack.pop(); };
  k.top = () => stack[stack.length - 1];

  // Base colour everywhere; on chamfers (triangles that face away from all three of their vertex normals:
  // only bevel strips and corner triangles do) the paint is worn pale, unevenly.
  function paint(geo, hex, bin, edge) {
    const pos = geo.attributes.position;
    const n = pos.count;
    const col = new Float32Array(n * 3);
    base.set(hex || (bin === 'poly' ? C.poly : bin === 'bare' ? C.bare : C.steel));
    for (let i = 0; i < n; i++) {
      col[i * 3] = base.r;
      col[i * 3 + 1] = base.g;
      col[i * 3 + 2] = base.b;
    }
    // The wear sits on vertices the chamfers share with the flat faces, so it spreads over the faces too:
    // at full strength the charcoal gun came out pale grey in the hands. A fifth of it reads as worn edges.
    const amount = (edge !== undefined ? edge : (bin === 'poly' ? 0.3 : 0.6)) * WEAR;
    if (fp && amount > 0 && geo.index && geo.attributes.normal) {
      edgeC.set(bin === 'poly' ? C.edgePoly : C.edgeSteel);
      const idx = geo.index.array;
      const nor = geo.attributes.normal;
      for (let t = 0; t < idx.length; t += 3) {
        const a = idx[t];
        const b = idx[t + 1];
        const c = idx[t + 2];
        va.fromBufferAttribute(pos, a);
        vb.fromBufferAttribute(pos, b);
        vc.fromBufferAttribute(pos, c);
        fn.subVectors(vb, va).cross(nn.subVectors(vc, va));
        const l = fn.length();
        if (l < 1e-12) continue;
        fn.multiplyScalar(1 / l);
        const d = Math.max(fn.dot(nn.fromBufferAttribute(nor, a)), fn.dot(nn.fromBufferAttribute(nor, b)), fn.dot(nn.fromBufferAttribute(nor, c)));
        if (d > 0.86) continue;
        for (const i of [a, b, c]) {
          const h = Math.sin(pos.getX(i) * 931.7 + pos.getY(i) * 517.3 + pos.getZ(i) * 211.9) * 43758.5453;
          const w = amount * (0.35 + 0.65 * (h - Math.floor(h)));
          col[i * 3] = base.r + (edgeC.r - base.r) * w;
          col[i * 3 + 1] = base.g + (edgeC.g - base.g) * w;
          col[i * 3 + 2] = base.b + (edgeC.b - base.b) * w;
        }
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }

  k.emit = (bin, geo, m, o = {}) => {
    paint(geo, o.c, bin, o.e);
    G.transformGeo(geo, m ? k.top().clone().multiply(m) : k.top());
    k.part.bins[bin].push(geo);
    return geo;
  };
  // A box centred on x, y, z.
  k.box = (bin, sx, sy, sz, x, y, z, o = {}) => k.emit(bin,
    G.boxGeo(sx, sy, sz, { bevel: fp ? (o.b || 0) : 0, skip: o.skip }), G.trs(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0), o);
  // A cylinder along Z from z0 to z1 (z0 < z1); o.r1 is the radius at z1.
  k.cylZ = (bin, r, z0, z1, x, y, o = {}) => k.emit(bin,
    G.cylGeo(r, z1 - z0, { seg: o.seg || k.seg, rTop: o.r1 }), G.trs(x, y, z0, PI / 2, 0, 0), o);
  // A cylinder along X from x0 to x1.
  k.cylX = (bin, r, x0, x1, y, z, o = {}) => k.emit(bin,
    G.cylGeo(r, x1 - x0, { seg: o.seg || (fp ? 10 : 6), rTop: o.r1 }), G.trs(x0, y, z, 0, 0, -PI / 2), o);
  // A cylinder along Y from y0 to y1.
  k.cylY = (bin, r, y0, y1, x, z, o = {}) => k.emit(bin,
    G.cylGeo(r, y1 - y0, { seg: o.seg || (fp ? 10 : 6), rTop: o.r1 }), G.trs(x, y0, z), o);
  // A turned shape along Z: profile [[radius, distance forward of z], ...], listed from the back.
  k.latheZ = (bin, profile, x, y, z, o = {}) => k.emit(bin,
    G.latheGeo(profile, { seg: o.seg || k.seg, crease: o.crease !== undefined ? o.crease : 0.5 }), G.trs(x, y, z, -PI / 2, o.roll || 0, 0), o);
  // The same, hanging down from y: profile [[radius, distance below y], ...].
  k.latheDown = (bin, profile, x, y, z, o = {}) => k.emit(bin,
    G.latheGeo(profile, { seg: o.seg || k.seg, crease: o.crease !== undefined ? o.crease : 0.5 }), G.trs(x, y, z, PI, 0, 0), o);
  // A side outline [[z, y], ...] of the gun given a thickness across X, centred on x.
  k.side = (bin, outline, width, x, o = {}) => k.emit(bin,
    G.extrudeGeo(outline.map((p) => [-p[0], p[1]]), width, { center: true, bevel: fp ? (o.b || 0) : 0, holes: (o.holes || []).map((h) => h.map((p) => [-p[0], p[1]])) }),
    G.trs(x, 0, 0, 0, PI / 2, 0), o);
  // An outline in the XY plane (seen from the shooter) given a depth along Z, centred on z.
  k.frame = (bin, outline, holes, depth, x, y, z, o = {}) => k.emit(bin,
    G.extrudeGeo(outline, depth, { center: true, bevel: fp ? (o.b || 0) : 0, holes: holes || [] }), G.trs(x, y, z), o);
  k.tube = (bin, path, r, o = {}) => k.emit(bin,
    G.tubeGeo(path, r, { radial: o.radial || (fp ? 8 : 5), bend: fp ? (o.bend || 0) : 0, bendSeg: 3 }), null, o);
  // A flat lens outline (XY) for glass and reticle, facing the shooter (+Z).
  k.lens = (bin, outline, x, y, z) => {
    const geo = new THREE.ShapeGeometry(new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1]))));
    geo.applyMatrix4(k.top().clone().multiply(G.trs(x, y, z)));
    k.part.bins[bin].push(geo);
  };
  // A Picatinny rail along Z from z0 (front) to z1, its foot at height y; teeth every 10 mm.
  k.rail = (z0, z1, y, o = {}) => {
    const len = z1 - z0;
    const mid = (z0 + z1) / 2;
    const c = o.c || C.alu;
    k.box('steel', 0.0156, 0.0046, len, 0, y + 0.0023, mid, { c, e: 0 });
    if (!fp) {
      k.box('steel', 0.0212, 0.0048, len, 0, y + 0.007, mid, { c });
      return;
    }
    const n = Math.max(1, Math.floor((len - 0.002) / 0.01));
    const start = mid - (n - 1) * 0.005;
    for (let i = 0; i < n; i++) k.box('steel', 0.0212, 0.0048, 0.0052, 0, y + 0.007, start + i * 0.01, { c, b: 0.0007, e: 0.75, skip: ['-y'] });
  };
  return k;
}

const RAIL_H = 0.0094;   // foot to top of a rail

function rrect(w, h, r, seg = 3) {
  const pts = [];
  const cx = w / 2 - r;
  const cy = h / 2 - r;
  for (let c = 0; c < 4; c++) {
    const sx = c === 0 || c === 3 ? 1 : -1;
    const sy = c < 2 ? 1 : -1;
    for (let i = 0; i <= seg; i++) {
      const a = (c * 0.5 + i / seg * 0.5) * PI;
      pts.push([sx * cx + Math.cos(a) * r, sy * cy + Math.sin(a) * r]);
    }
  }
  return pts;
}

function circle(r, n, sy = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([Math.cos(i / n * PI * 2) * r, Math.sin(i / n * PI * 2) * r * sy]);
  return pts;
}

// Flat bottom, straight sides, a half circle on top; the origin is the middle of the height.
function arch(w, h, n) {
  const pts = [[w / 2, -h / 2]];
  const cy = h / 2 - w / 2;
  for (let i = 0; i <= n; i++) pts.push([Math.cos(i / n * PI) * w / 2, cy + Math.sin(i / n * PI) * w / 2]);
  pts.push([-w / 2, -h / 2]);
  return pts;
}

function hexagon(w, h, cut) {
  return [[w / 2 - cut, -h / 2], [w / 2, -h / 2 + cut], [w / 2, h / 2 - cut * 1.6], [w / 2 - cut * 1.6, h / 2],
    [-w / 2 + cut * 1.6, h / 2], [-w / 2, h / 2 - cut * 1.6], [-w / 2, -h / 2 + cut], [-w / 2 + cut, -h / 2]];
}

// A magazine seen from the side: front and rear edges from yTop down to yBot, swept forward by `sweep`
// at the bottom along a curve of the given power (1 = straight and raked).
function magOutline(zf, zr, yTop, yBot, sweep, power, n) {
  const pts = [];
  const off = (t) => sweep * Math.pow(t, power);
  for (let i = 0; i <= n; i++) pts.push([zr - off(i / n), yTop + (yBot - yTop) * i / n]);
  for (let i = n; i >= 0; i--) pts.push([zf - off(i / n), yTop + (yBot - yTop) * i / n]);
  return pts;
}

// A hand frame: the origin on the axis of the thing held, +Y along it toward the thumb, +Z toward the
// wrist; userData.radius is how thick the thing is there (the fingers close round that).
function handFrame(name, pos, yAxis, zAxis, radius) {
  const o = new THREE.Object3D();
  o.name = name;
  o.userData.radius = radius || 0.018;
  o.position.set(pos[0], pos[1], pos[2]);
  const Y = new THREE.Vector3(yAxis[0], yAxis[1], yAxis[2]).normalize();
  const Z = new THREE.Vector3(zAxis[0], zAxis[1], zAxis[2]);
  Z.addScaledVector(Y, -Z.dot(Y)).normalize();
  const X = new THREE.Vector3().crossVectors(Y, Z);
  o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  return o;
}

function point(name, x, y, z) {
  const o = new THREE.Object3D();
  o.name = name;
  o.position.set(x, y, z);
  return o;
}

// ---------------------------------------------------------------- shared parts

// The pistol grip of the two long guns, raked back, with the hand's middle at the origin.
function pistolGrip(k, top) {
  k.side('poly', [[-0.031, top], [0.012, top + 0.006], [0.024, top - 0.002], [0.027, -0.02], [0.038, -0.072], [0.003, -0.078], [-0.012, -0.03], [-0.019, 0.006]],
    0.03, 0, { b: 0.006, c: C.poly });
  if (k.fp) {
    // stippled panels and the plug in the foot
    k.box('poly', 0.0312, 0.05, 0.022, 0, -0.03, 0.012, { rx: -0.27, b: 0.002, c: C.polyAlt });
    k.box('poly', 0.022, 0.004, 0.03, 0, -0.0765, 0.021, { rx: -0.08, b: 0.001, c: C.rubber });
  }
}

function trigger(k, z, yTop, guardFront, guardRear, guardY) {
  k.box('steel', 0.006, 0.026, 0.006, 0, yTop - 0.014, z, { rx: 0.28, b: 0.0015, c: C.steelDark });
  k.tube('steel', [[0, yTop, guardFront], [0, guardY + 0.004, guardFront + 0.004], [0, guardY, guardFront + 0.016], [0, guardY, guardRear - 0.012], [0, guardY + 0.012, guardRear]],
    0.0026, { bend: 0.006, c: C.alu, radial: 6 });
}

// What hangs under the barrel of a long gun: where the left hand goes for each (y1: the rail's underside).
function foregrip(k, has, z, railFoot) {
  const y1 = railFoot - RAIL_H;
  if (has.grip_vertical) return verticalGrip(k, z, railFoot);
  if (has.grip_stubby) {
    k.place('grip_stubby', 'parts', { p: [0, y1 + 0.0006, z] });
    k.latheDown('poly', [[0, 0], [0.016, 0.004], [0.0152, 0.03], [0.018, 0.05], [0, 0.055]], 0, y1, z, { seg: k.fp ? 12 : 6, crease: 0.9 });
    return handFrame('gripL', [0, y1 - 0.03, z], [0, 1, 0.06], [-0.5, -0.42, 0.76], 0.0168);
  }
  if (has.grip_angled) {
    k.place('grip_angled', 'parts', { p: [0, y1 + 0.0006, z] });
    k.side('poly', [[z - 0.045, y1], [z + 0.044, y1], [z + 0.036, y1 - 0.033], [z + 0.016, y1 - 0.044], [z - 0.045, y1 - 0.013]], 0.027, 0, { b: 0.004 });
    return handFrame('gripL', [0, y1 - 0.02, z - 0.004], [0, 0.42, -0.9], [-0.52, -0.62, -0.1], 0.021);
  }
  if (has.grip_bipod) {
    k.place('grip_bipod', 'parts', { p: [0, y1 + 0.0006, z - 0.03] });
    k.box('steel', 0.036, 0.018, 0.04, 0, y1 - 0.009, z - 0.03, { b: 0.002 });
    for (const s of [-1, 1]) k.cylZ('steel', 0.005, z - 0.19, z - 0.03, s * 0.022, y1 - 0.016, { c: C.alu });
  }
  return null;
}

// The end of a long gun's barrel at z: what is screwed on there, and where the round leaves.
function muzzleDevice(k, has, y, z) {
  if (has.muzzle_suppressor_rifle) {
    k.place('muz_suppressor', 'parts', { p: [0, y, z] });
    k.cylZ('steel', 0.0195, z - 0.14, z + 0.056, 0, y, { c: C.steelDark });
    return z - 0.1405;
  }
  if (has.muzzle_brake) {
    k.place('muz_brake', 'parts', { p: [0, y, z] });
    k.cylZ('steel', 0.0124, z - 0.0114, z + 0.042, 0, y, { c: C.steelDark });
    return z - 0.0118;
  }
  if (has.muzzle_hider) {
    k.place('muz_hider', 'parts', { p: [0, y, z] });
    k.cylZ('steel', 0.0122, z - 0.03, z + 0.042, 0, y, { c: C.steelDark });
    return z - 0.0305;
  }
  return z;
}

// The rifle's laser box, its base against the right side of the forend at x.
function rifleLaser(k, x, y, z) {
  k.place('laser_rifle', 'parts', { p: [x, y, z], turn: -PI / 2 });
  k.box('steel', 0.028, 0.046, 0.076, x + 0.013, y, z, { b: 0.003, c: '#8a7657' });
}

function verticalGrip(k, z, railFoot) {
  const y1 = railFoot - RAIL_H;
  k.place('grip_vertical', 'parts', { p: [0, y1 + 0.0006, z] });
  k.box('poly', 0.03, 0.014, 0.036, 0, y1 - 0.006, z, { b: 0.003 });
  k.latheDown('poly', [[0, 0], [0.0135, 0], [0.0155, 0.012], [0.014, 0.04], [0.0155, 0.07], [0.017, 0.078], [0, 0.078]], 0, y1 - 0.012, z, { seg: k.fp ? 12 : 6, crease: 0.9 });
  if (k.fp) k.cylX('steel', 0.005, -0.019, 0.019, y1 - 0.004, z, { c: C.steelDark });
  return handFrame('gripL', [0, y1 - 0.05, z], [0, 1, 0.06], [-0.5, -0.42, 0.76], 0.016);
}

// ---------------------------------------------------------------- sights

// Each sight is built with its origin on top of the rail, under its own middle. Returns the eye point.
function ironSights(k, zRear, zFront, railTop, h) {
  k.place('iron_rear', 'parts', { p: [0, railTop, zRear], s: [1, h / 0.034, 1] });
  k.place('iron_front', 'parts', { p: [0, railTop, zFront], s: [1, h / 0.034, 1] });
  // rear: a base and a leaf with an aperture
  k.box('steel', 0.02, 0.008, 0.024, 0, railTop + 0.004, zRear, { b: 0.0015 });
  k.box('steel', 0.007, h - 0.012, 0.003, 0, railTop + 0.006 + (h - 0.012) / 2, zRear, { c: C.steelDark });
  if (k.fp) {
    k.frame('steel', rrect(0.015, 0.014, 0.004), [circle(0.003, 10)], 0.003, 0, railTop + h, zRear, { b: 0.0006 });
    k.cylX('steel', 0.004, 0.01, 0.014, railTop + 0.01, zRear, { c: C.steelDark });
  } else {
    k.box('steel', 0.015, 0.014, 0.003, 0, railTop + h, zRear);
  }
  // front: a base, two ears and the post
  k.box('steel', 0.02, 0.008, 0.022, 0, railTop + 0.004, zFront, { b: 0.0015 });
  k.box('steel', 0.0022, h - 0.007, 0.0022, 0, railTop + 0.008 + (h - 0.007) / 2 - 0.001, zFront, { c: C.steelDark });
  for (const s of [-1, 1]) k.box('steel', 0.0025, h + 0.002, 0.012, s * 0.0085, railTop + 0.006 + h / 2, zFront, { b: 0.0008, rz: s * 0.12 });
  return [0, railTop + h, zRear];
}

function lensPair(k, outline, x, y, z, reticle) {
  if (!k.fp) return;
  k.lens('glass', outline, x, y, z);
  if (reticle) k.lens('reticle', outline, x, y, z + 0.0004);
}

function sightReflex(k) {
  // an open reflex on a riser: emitter box at the back, one hooped lens at the front
  k.box('steel', 0.03, 0.012, 0.05, 0, 0.006, 0, { b: 0.002 });
  k.box('steel', 0.026, 0.01, 0.042, 0, 0.017, 0.002, { b: 0.002, c: C.alu });
  k.box('steel', 0.022, 0.009, 0.016, 0, 0.0255, 0.014, { b: 0.002, c: C.steelDark });
  k.frame('steel', rrect(0.034, 0.03, 0.006), [rrect(0.027, 0.023, 0.004)], 0.005, 0, 0.036, -0.017, { b: 0.001 });
  if (k.fp) {
    k.cylX('steel', 0.0035, -0.019, 0.019, 0.006, 0.012, { c: C.steelDark });
    k.cylX('steel', 0.004, 0.013, 0.017, 0.018, -0.004, { c: C.steelDark });
  }
  lensPair(k, rrect(0.0275, 0.0235, 0.004), 0, 0.036, -0.017, true);
  return [0, 0.036, -0.017];
}

function sightHolo(k) {
  // a holographic sight: a low box of electronics with a hooded window on top
  k.box('steel', 0.046, 0.02, 0.092, 0, 0.01, 0, { b: 0.003, c: C.steelDark });
  k.box('steel', 0.04, 0.008, 0.03, 0, 0.022, 0.03, { b: 0.002, c: C.steelDark });
  k.frame('steel', rrect(0.046, 0.034, 0.005), [rrect(0.034, 0.024, 0.003)], 0.03, 0, 0.036, -0.004, { b: 0.0012, c: C.steelDark });
  // the roll bar over the hood
  k.frame('steel', rrect(0.054, 0.04, 0.008), [rrect(0.0462, 0.033, 0.005)], 0.008, 0, 0.0365, -0.004, { b: 0.001, c: C.alu });
  if (k.fp) {
    k.cylX('steel', 0.0075, -0.026, 0.026, 0.011, -0.034, { c: C.alu });
    for (const s of [-1, 1]) k.box('poly', 0.008, 0.0015, 0.006, s * 0.008, 0.0265, 0.046, { c: C.rubber });
    k.cylX('steel', 0.0045, 0.023, 0.03, 0.009, 0.02, { c: C.alu });
  }
  lensPair(k, rrect(0.0345, 0.0245, 0.003), 0, 0.036, -0.002, true);
  return [0, 0.036, -0.002];
}

function sightArch(k) {
  k.box('steel', 0.03, 0.011, 0.058, 0, 0.0055, 0, { b: 0.002 });
  k.box('steel', 0.024, 0.008, 0.03, 0, 0.015, 0.014, { b: 0.002, c: C.steelDark });
  k.frame('steel', arch(0.038, 0.038, 8), [arch(0.03, 0.031, 8).map((p) => [p[0], p[1] - 0.0002])], 0.006, 0, 0.034, -0.02, { b: 0.001, c: C.alu });
  if (k.fp) k.cylX('steel', 0.0035, -0.019, 0.019, 0.006, 0.016, { c: C.steelDark });
  lensPair(k, arch(0.0305, 0.0315, 8), 0, 0.0338, -0.02, true);
  return [0, 0.036, -0.02];
}

function sightCircle(k) {
  k.box('steel', 0.028, 0.011, 0.05, 0, 0.0055, 0, { b: 0.002 });
  k.box('steel', 0.012, 0.012, 0.012, 0, 0.016, -0.014, { b: 0.002, c: C.alu });
  k.box('steel', 0.02, 0.01, 0.02, 0, 0.016, 0.012, { b: 0.002, c: C.steelDark });
  k.frame('steel', circle(0.0205, k.fp ? 20 : 10), [circle(0.0165, k.fp ? 20 : 10)], 0.007, 0, 0.038, -0.016, { b: 0.001, c: C.alu });
  lensPair(k, circle(0.0168, 20), 0, 0.038, -0.016, true);
  return [0, 0.038, -0.016];
}

function sightAlien(k) {
  // angular, two-tone, with fins: not from any catalogue
  k.box('steel', 0.03, 0.01, 0.064, 0, 0.005, 0, { b: 0.002, c: C.steelDark });
  k.frame('steel', hexagon(0.046, 0.036, 0.007), [hexagon(0.033, 0.024, 0.005)], 0.012, 0, 0.034, -0.014, { b: 0.0012, c: '#3d4046' });
  for (const s of [-1, 1]) {
    k.box('steel', 0.003, 0.02, 0.05, s * 0.0215, 0.024, 0.006, { b: 0.001, rx: -0.32, c: '#3d4046' });
    if (k.fp) k.box('poly', 0.0034, 0.004, 0.03, s * 0.0218, 0.03, 0.004, { rx: -0.32, c: '#3fae6a', e: 0 });
  }
  k.box('steel', 0.018, 0.008, 0.02, 0, 0.014, 0.02, { b: 0.002 });
  lensPair(k, hexagon(0.0335, 0.0245, 0.005), 0, 0.034, -0.014, true);
  return [0, 0.034, -0.014];
}

// The three round ones: a tube with its glass at the front; a prism sight and a scope whose eyepiece is the picture
// itself (a mask holds the tube behind it off the screen, see scopeMaterial).
function tubeBody(k, r, z0, z1, y, foot) {
  k.box('steel', 0.028, 0.012, foot, 0, 0.006, 0, { b: 0.002, c: C.steelDark });
  k.box('steel', 0.014, y - 0.012, 0.02, 0, y / 2, 0, { c: C.steelDark });
  k.latheZ('steel', [[r * 0.86, 0], [r, 0], [r, z1 - z0], [r * 0.86, z1 - z0], [r * 0.86, 0]], 0, y, z1, { c: C.steelDark, seg: k.fp ? 24 : 8 });
}

function sightTube(k) {
  tubeBody(k, 0.0172, -0.034, 0.034, 0.038, 0.042);
  lensPair(k, circle(0.0139, 28), 0, 0.038, -0.03, true);
  return [0, 0.038, -0.03];
}

function scopeLens(k, r, y, z) {
  if (!k.fp) return;
  k.lens('mask', circle(r, 40), 0, y, z - 0.0006);
  k.lens('reticle', circle(r, 40), 0, y, z);
}

function sightPrism(k) {
  tubeBody(k, 0.02, -0.052, 0.048, 0.04, 0.076);
  scopeLens(k, 0.01765, 0.04, 0.0478);
  return [0, 0.04, 0.0478];
}

function sightScope(k) {
  tubeBody(k, 0.0215, -0.134, 0.104, 0.044, 0.1);
  scopeLens(k, 0.0188, 0.044, 0.1035);
  return [0, 0.044, 0.1035];
}

// A mini red-dot for a handgun's slide or a short rail: a low housing, a window sloped back. Built
// with its origin on its mounting face.
function sightMini(k) {
  k.box('steel', 0.026, 0.008, 0.042, 0, 0.004, 0.002, { b: 0.0018, c: C.steelDark });
  k.frame('steel', [[-0.0135, -0.006], [0.0135, -0.006], [0.0115, 0.011], [-0.0115, 0.011]],
    [[[-0.0095, -0.0035], [0.0095, -0.0035], [0.0078, 0.0085], [-0.0078, 0.0085]]], 0.006, 0, 0.0145, -0.012, { b: 0.0008, c: C.steelDark });
  if (k.fp) {
    k.box('steel', 0.006, 0.004, 0.008, 0.0105, 0.009, 0.012, { b: 0.001, c: C.alu });
    k.cylX('steel', 0.002, -0.0136, -0.0118, 0.006, 0.01, { c: C.steelDark });
  }
  lensPair(k, [[-0.0095, -0.0035], [0.0095, -0.0035], [0.0078, 0.0085], [-0.0078, 0.0085]], 0, 0.0145, -0.012, true);
  return [0, 0.0168, -0.012];
}

const SIGHT_BUILDERS = {
  sight_reflex: sightReflex,
  sight_holo: sightHolo,
  sight_arch: sightArch,
  sight_circle: sightCircle,
  sight_alien: sightAlien,
  sight_tube: sightTube,
  sight_prism: sightPrism,
  sight_scope: sightScope,
  optic_minidot: sightMini,
};

function mountSight(k, id, x, railTop, z, scale) {
  const build = SIGHT_BUILDERS[id];
  if (!build) return null;
  // the long ones stand where the whole foot is on the rail
  const zs = z + (id === 'sight_scope' ? -0.012 : id === 'sight_prism' ? 0.012 : 0);
  k.place(id, 'parts', { p: [x, railTop, zs] });
  k.push(new THREE.Matrix4().compose(new THREE.Vector3(x, railTop, zs), new THREE.Quaternion(), new THREE.Vector3(scale, scale, scale)));
  const eye = build(k);
  k.pop();
  return [x + eye[0] * scale, railTop + eye[1] * scale, zs + eye[2] * scale];
}

// ---------------------------------------------------------------- M4A1

function buildM4(k, info, has) {
  const B = 0.085;
  const support = info.kind === 'lmg';
  const long = support || info.kind === 'dmr';
  if (support) {
    has.stock_heavy = true;
    has.magazine_drum = true;
  }
  const RT = 0.108;
  const hgFront = long ? -0.49 : -0.4;
  const barrelEnd = long ? -0.6 : -0.511;
  const out = {};
  k.own('receiver', 'tube', has.stock_light ? 'stock_light' : has.stock_heavy ? 'stock_heavy' : 'stock', long ? 'hand_long' : 'hand', long ? 'barrel_long' : 'barrel');

  // upper receiver, flat top
  k.side('steel', [[-0.158, 0.06], [0.04, 0.06], [0.048, 0.068], [0.048, 0.1], [0.04, RT], [-0.158, RT]], 0.03, 0, { b: 0.0025, c: C.alu });
  k.rail(-0.156, 0.04, RT);
  k.box('steel', 0.01, 0.02, 0.016, 0.0165, 0.086, -0.04, { b: 0.003, ry: -0.35, c: C.alu });   // case deflector
  k.cylZ('steel', 0.0055, -0.012, 0.026, 0.0185, 0.09, { c: C.steelDark, seg: 8 });             // forward assist
  if (k.fp) {
    k.box('steel', 0.0022, 0.019, 0.062, 0.0168, 0.0665, -0.083, { rz: -0.55, b: 0.0006, c: C.alu });   // dust cover, open
    k.box('steel', 0.0006, 0.022, 0.066, 0.0152, 0.086, -0.083, { c: C.hole, e: 0 });                   // the port
    for (const s of [-1, 1]) {
      k.cylX('steel', 0.0032, s > 0 ? 0.0118 : -0.0128, s > 0 ? 0.0128 : -0.0118, 0.052, -0.14, { c: C.steelDark, seg: 8 });
      k.cylX('steel', 0.0032, s > 0 ? 0.0118 : -0.0128, s > 0 ? 0.0128 : -0.0118, 0.056, 0.03, { c: C.steelDark, seg: 8 });
    }
    k.box('steel', 0.004, 0.006, 0.02, -0.014, 0.05, 0.008, { rx: 0.5, b: 0.001, c: C.steelDark });    // selector
    k.box('steel', 0.003, 0.02, 0.012, -0.0135, 0.066, -0.092, { b: 0.001, c: C.steelDark });          // bolt catch
    k.cylX('steel', 0.0045, 0.012, 0.0145, 0.05, -0.088, { c: C.steelDark, seg: 8 });                  // magazine release
  }
  // bolt carrier, seen through the port
  k.use(k.bolt);
  k.own('bolt');
  k.box('steel', 0.003, 0.0165, 0.058, 0.0138, 0.086, -0.083, { b: 0.0008, c: C.carrier, e: 0.9 });
  k.bolt.origin.set(0, 0.086, -0.083);
  // charging handle
  k.use(k.charge);
  k.own('charge');
  k.box('steel', 0.036, 0.007, 0.011, 0, 0.1, 0.0535, { b: 0.0018, c: C.steelDark });
  k.box('steel', 0.009, 0.006, 0.018, -0.0165, 0.1, 0.049, { b: 0.0015, c: C.steelDark });
  k.charge.origin.set(0, 0.1, 0.0535);
  k.use(k.body);

  // lower receiver: magazine well, fire control, the ring for the buffer tube
  k.side('steel', [[-0.155, 0.062], [-0.155, 0.01], [-0.096, 0.018], [-0.096, 0.04], [0.012, 0.04], [0.032, 0.05], [0.062, 0.06], [0.062, 0.103], [0.049, 0.103], [0.049, 0.062]],
    0.0245, 0, { b: 0.002, c: C.alu });
  trigger(k, -0.058, 0.04, -0.094, -0.02, 0.003);
  pistolGrip(k, 0.04);

  // buffer tube and stock
  k.cylZ('steel', 0.0146, 0.06, 0.25, 0, B, { c: C.alu });
  k.cylZ('steel', 0.0195, 0.062, 0.071, 0, B, { c: C.steelDark, seg: k.fp ? 12 : 6 });
  k.side('poly', [[0.108, 0.104], [0.282, 0.104], [0.291, 0.096], [0.291, -0.012], [0.276, -0.02], [0.262, -0.008], [0.2, 0.05], [0.15, 0.06], [0.108, 0.064]],
    0.04, 0, { b: 0.004, holes: [[[0.226, 0.05], [0.274, 0.05], [0.274, 0.006]]] });
  k.box('poly', 0.041, 0.112, 0.007, 0, 0.042, 0.2945, { b: 0.002, c: C.rubber, e: 0 });
  if (k.fp) {
    k.box('poly', 0.014, 0.008, 0.05, 0, 0.056, 0.14, { b: 0.002, rx: 0.1, c: C.polyAlt });      // latch
    k.cylX('steel', 0.004, -0.0215, 0.0215, 0.068, 0.12, { c: C.steelDark });
  }
  out.butt = [0, 0.045, 0.298];

  // barrel, gas block, muzzle device
  k.latheZ('steel', [[0, 0], [0.0115, 0], [0.0115, -0.143 - hgFront - 0.03], [0.009, -0.143 - hgFront - 0.026], [0.009, -0.143 - barrelEnd - 0.07],
    [0.0076, -0.143 - barrelEnd - 0.066], [0.0076, -0.143 - barrelEnd - 0.04], [0.009, -0.143 - barrelEnd - 0.036], [0.009, -0.143 - barrelEnd], [0, -0.143 - barrelEnd]],
  0, B, -0.143, { c: C.steel });
  const mz = barrelEnd - 0.03;
  if (long) {
    // a three-chamber brake
    k.box('steel', 0.024, 0.02, 0.05, 0, B, barrelEnd - 0.012, { b: 0.003, c: C.steelDark });
    if (k.fp) for (let i = 0; i < 3; i++) k.box('steel', 0.0245, 0.009, 0.008, 0, B, barrelEnd + 0.004 - i * 0.014, { c: C.hole, e: 0 });
  } else {
    k.latheZ('steel', [[0, 0], [0.0098, 0], [0.011, 0.004], [0.011, 0.036], [0.0098, 0.04], [0.006, 0.04], [0.006, 0.03], [0, 0.03]], 0, B, barrelEnd + 0.01, { c: C.steelDark, crease: 0.4 });
    if (k.fp) for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 1.05;
      k.box('steel', 0.0032, 0.0015, 0.02, Math.sin(a) * 0.0108, B + Math.cos(a) * 0.0108, barrelEnd - 0.012, { rz: -a, c: C.hole, e: 0 });
    }
  }
  out.muzzle = [0, B, muzzleDevice(k, has, B, mz)];
  if (has.laser_rifle) rifleLaser(k, support ? 0.033 : 0.0249, B, hgFront + 0.045);

  // handguard: an eight-sided tube carrying four rails
  const hgLen = -0.158 - hgFront;
  const HG_R = 0.0249;
  const HG_FLAT = HG_R * Math.cos(PI / 8);
  k.latheZ('steel', [[0, 0], [0.0272, 0], [0.0272, 0.009], [HG_R, 0.011], [HG_R, hgLen], [0.019, hgLen], [0.019, hgLen - 0.006], [0, hgLen - 0.006]],
    0, B, -0.158, { seg: 8, roll: PI / 8, crease: 0.4, c: C.alu });
  for (let i = 0; i < 4; i++) {
    k.push(new THREE.Matrix4().makeTranslation(0, B, 0).multiply(new THREE.Matrix4().makeRotationZ(i * PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, -B, 0)));
    if (i === 0) k.rail(hgFront + 0.002, -0.16, RT);
    else if (k.fp || i === 2) k.rail(hgFront + 0.012, -0.176, B + HG_FLAT);
    k.pop();
  }
  if (k.fp) {
    // gas block under the top rail, seen through the gaps
    k.box('steel', 0.02, 0.022, 0.03, 0, B + 0.004, hgFront + 0.04, { c: C.steelDark, e: 0 });
  }
  const railTop = RT + RAIL_H;
  const railFootBottom = B - HG_FLAT;

  // magazine
  k.use(k.mag);
  const ext = has.magazine_extended;
  k.own(magPiece(has));
  if (support) {
    k.cylX('poly', 0.05, -0.038, 0.038, -0.07, -0.133, { c: C.polyAlt });
    k.cylX('steel', 0.025, -0.04, 0.04, -0.07, -0.133, { c: C.alu });
  }
  const yBot = ext ? -0.185 : -0.11;
  const sw = ext ? 0.05 : 0.022;
  k.side('poly', magOutline(-0.152, -0.099, 0.05, yBot, sw, 1.7, k.fp ? 7 : 3), 0.0226, 0, { b: 0.002, c: C.polyAlt });
  k.box('poly', 0.0262, 0.008, 0.06, 0, yBot - 0.002, -0.1255 - sw, { b: 0.002, rx: ext ? -0.46 : -0.3 });
  if (k.fp) {
    for (let i = 0; i < (ext ? 6 : 4); i++) {
      const t = 0.42 + i * 0.12 * (ext ? 0.78 : 1);
      const y = 0.05 + (yBot - 0.05) * t;
      k.box('poly', 0.0236, 0.005, 0.046, 0, y, -0.1255 - sw * Math.pow(t, 1.7), { b: 0.001, rx: -0.2 * t, c: C.poly });
    }
  }
  k.mag.origin.set(0, 0.03, -0.1255);
  k.use(k.body);

  // sight, foregrip
  if (has.sight) out.eye = mountSight(k, has.sight, 0, railTop, -0.05, 1);
  else out.eye = ironSights(k, 0.03, hgFront + 0.022, railTop, 0.034);
  if (support) foregrip(k, { grip_bipod: true }, -0.395, railFootBottom);
  out.gripL = foregrip(k, has, -0.262, railFootBottom);
  if (!out.gripL) out.gripL = handFrame('gripL', [0.004, B, -0.285], [-0.34, 0.09, -0.93], [-0.75, -0.40, 0.6], 0.027);
  out.gripR = handFrame('gripR', [0, 0, 0.002], [0, 1, -0.27], [0.22, -0.3, 1], 0.0185);
  out.eject = [0.017, 0.086, -0.083];
  out.boltTravel = 0.055;
  out.chargeTravel = 0.06;
  return out;
}

// ---------------------------------------------------------------- TSR-9

function buildTsr9(k, info, has) {
  const B = 0.07;
  const RT = 0.104;
  const kind = info.kind;
  const out = {};
  k.own('body', 'stock', kind === 'shotgun' ? 'barrel_shot' : kind === 'sniper' ? 'barrel_long' : 'barrel', 'under_rail');

  // one polymer shell from the muzzle end of the forend to the stock hinge
  k.side('poly', [[-0.33, RT], [0.086, RT], [0.092, 0.096], [0.092, 0.062], [0.03, 0.036], [-0.07, 0.036], [-0.07, 0.004], [-0.124, 0.0], [-0.13, 0.034], [-0.322, 0.04], [-0.33, 0.05]],
    0.042, 0, { b: 0.004, c: C.poly });
  // the steel trunnion strip along the top and the rail on it
  k.box('steel', 0.03, 0.006, 0.4, 0, RT + 0.0005, -0.124, { b: 0.0015, c: C.alu });
  k.rail(-0.322, 0.074, RT + 0.0035);
  const railTop = RT + 0.0035 + RAIL_H;
  if (k.fp) {
    // forend slots, three a side, and the lugs of the takedown pins
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) k.box('poly', 0.0012, 0.012, 0.038, s * 0.0211, 0.072, -0.165 - i * 0.052, { c: C.hole, e: 0 });
      k.cylX('steel', 0.0035, s > 0 ? 0.0205 : -0.0222, s > 0 ? 0.0222 : -0.0205, 0.05, -0.06, { c: C.steelDark, seg: 8 });
      k.cylX('steel', 0.0035, s > 0 ? 0.0205 : -0.0222, s > 0 ? 0.0222 : -0.0205, 0.056, 0.06, { c: C.steelDark, seg: 8 });
      k.box('poly', 0.0016, 0.006, 0.02, s * 0.0213, 0.05, 0.004, { rx: 0.5, c: C.polyAlt });   // selector, both sides
    }
    k.box('steel', 0.0008, 0.019, 0.056, 0.0209, 0.078, -0.072, { c: C.hole, e: 0 });            // the port
    k.box('poly', 0.008, 0.012, 0.016, 0.0235, 0.079, -0.034, { b: 0.003, ry: -0.3 });           // deflector
    k.box('poly', 0.003, 0.012, 0.01, 0.0215, 0.03, -0.074, { b: 0.001, c: C.polyAlt });         // magazine release
  }
  k.use(k.bolt);
  k.own('bolt');
  k.box('steel', 0.003, 0.016, 0.052, 0.0192, 0.078, -0.072, { b: 0.0008, c: C.carrier, e: 0.9 });
  k.bolt.origin.set(0, 0.078, -0.072);
  k.use(k.charge);
  k.own('charge');
  // charging handle: a knob on the left of the forend
  k.cylX('steel', 0.0055, -0.04, -0.0205, 0.086, -0.235, { c: C.steelDark, seg: k.fp ? 10 : 6 });
  k.box('steel', 0.003, 0.008, 0.02, -0.0215, 0.086, -0.235, { c: C.steelDark });
  k.charge.origin.set(-0.03, 0.086, -0.235);
  k.use(k.body);

  trigger(k, -0.046, 0.036, -0.069, -0.02, 0.0);
  pistolGrip(k, 0.037);

  // folding stock: hinge block, two struts, a butt plate
  k.box('steel', 0.036, 0.04, 0.014, 0, 0.08, 0.098, { b: 0.003, c: C.alu });
  k.tube('steel', [[0.012, 0.094, 0.1], [0.012, 0.094, 0.276]], 0.0058, { c: C.alu });
  k.tube('steel', [[0.012, 0.066, 0.1], [0.012, 0.064, 0.14], [0.012, 0.0, 0.272]], 0.0052, { c: C.alu, bend: 0.02 });
  k.side('poly', [[0.272, 0.106], [0.286, 0.106], [0.29, 0.1], [0.29, -0.012], [0.284, -0.02], [0.272, -0.02]], 0.036, 0.008, { b: 0.004, c: C.rubber, e: 0.1 });
  k.box('poly', 0.03, 0.02, 0.09, 0.01, 0.1, 0.2, { b: 0.006, c: C.polyAlt });   // cheek rest
  out.butt = [0.008, 0.04, 0.291];

  // barrel by variant
  let mz;
  if (kind === 'shotgun') {
    k.latheZ('steel', [[0, 0], [0.0135, 0], [0.0135, 0.29], [0.0165, 0.294], [0.0165, 0.33], [0.0135, 0.334], [0.0105, 0.334], [0.0105, 0.31], [0, 0.31]], 0, B, -0.1, { c: C.steel, crease: 0.4 });
    // a heat shield over the forend's mouth and the ports of the choke
    k.latheZ('steel', [[0.0175, 0], [0.0195, 0.002], [0.0195, 0.05], [0.0175, 0.052]], 0, B, -0.325, { seg: 8, roll: PI / 8, c: C.steelDark, crease: 0.4 });
    if (k.fp) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box('steel', 0.004, 0.009, 0.006, s * 0.0155, B, -0.402 - i * 0.01, { c: C.hole, e: 0 });
    mz = -0.434;
  } else if (kind === 'sniper') {
    // a long fluted barrel in a free-float tube, a brake on the end
    k.latheZ('steel', [[0, 0], [0.011, 0], [0.011, 0.37], [0.0095, 0.376], [0.0095, 0.5], [0, 0.5]], 0, B, -0.1, { c: C.steel, crease: 0.4 });
    k.latheZ('steel', [[0.0205, 0], [0.0225, 0.003], [0.0225, 0.14], [0.02, 0.144], [0.0175, 0.144], [0.0175, 0.0]], 0, B, -0.326, { seg: 8, roll: PI / 8, c: C.alu, crease: 0.4 });
    k.push(new THREE.Matrix4().makeTranslation(0, B, 0).multiply(new THREE.Matrix4().makeRotationZ(PI)).multiply(new THREE.Matrix4().makeTranslation(0, -B, 0)));
    k.rail(-0.462, -0.34, B + 0.021);
    k.pop();
    k.box('steel', 0.026, 0.02, 0.052, 0, B, -0.624, { b: 0.003, c: C.steelDark });
    if (k.fp) {
      for (let i = 0; i < 3; i++) k.box('steel', 0.0265, 0.01, 0.009, 0, B, -0.608 - i * 0.015, { c: C.hole, e: 0 });
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * PI * 2;
        k.box('steel', 0.0022, 0.0012, 0.11, Math.sin(a) * 0.0094, B + Math.cos(a) * 0.0094, -0.53, { rz: -a, c: C.steelDark, e: 0 });
      }
    }
    mz = -0.651;
  } else {
    k.latheZ('steel', [[0, 0], [0.008, 0], [0.008, 0.236], [0.0105, 0.24], [0.0105, 0.272], [0.0092, 0.276], [0.006, 0.276], [0.006, 0.262], [0, 0.262]], 0, B, -0.1, { c: C.steel, crease: 0.4 });
    if (k.fp) for (let i = 0; i < 3; i++) {
      const a = i / 3 * PI * 2;
      k.box('steel', 0.004, 0.002, 0.018, Math.sin(a) * 0.0102, B + Math.cos(a) * 0.0102, -0.357, { rz: -a, c: C.hole, e: 0 });
    }
    k.cylZ('steel', 0.0125, -0.338, -0.33, 0, B, { c: C.steelDark, seg: k.fp ? 12 : 6 });
    mz = -0.376;
  }
  out.muzzle = [0, B, muzzleDevice(k, has, B, mz)];
  if (has.laser_rifle) rifleLaser(k, 0.0214, B, -0.285);

  // bottom rail on the forend
  const footBottom = 0.04 - 0.0005;
  k.push(new THREE.Matrix4().makeRotationZ(PI));
  k.rail(-0.31, -0.19, -footBottom);
  k.pop();

  // magazine by variant
  k.use(k.mag);
  k.own(kind === 'shotgun' ? 'mag_shot' : magPiece(has));
  if (kind === 'shotgun') {
    k.side('poly', magOutline(-0.121, -0.073, 0.03, -0.05, 0.01, 1, 1), 0.024, 0, { b: 0.002, c: C.polyAlt });
    k.cylX('poly', 0.056, -0.031, 0.031, -0.092, -0.104, { seg: k.fp ? 20 : 10, c: C.poly });
    k.cylX('steel', 0.016, -0.034, 0.034, -0.092, -0.104, { seg: k.fp ? 12 : 6, c: C.steelDark });
    if (k.fp) {
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2;
        for (const s of [-1, 1]) k.box('poly', 0.0025, 0.03, 0.006, s * 0.0315, -0.092 + Math.cos(a) * 0.036, -0.104 + Math.sin(a) * 0.036, { rx: a, c: C.polyAlt });
      }
      k.cylX('poly', 0.0575, -0.004, 0.004, -0.092, -0.104, { seg: 20, c: C.polyAlt });
    }
  } else {
    const ext = has.magazine_extended;
    const yBot = ext ? -0.2 : -0.128;
    const sw = ext ? 0.036 : 0.022;
    k.side('poly', magOutline(-0.12, -0.075, 0.03, yBot, sw, 1.25, k.fp ? 5 : 2), 0.0225, 0, { b: 0.002, c: C.polyAlt });
    k.box('poly', 0.026, 0.008, 0.05, 0, yBot - 0.002, -0.0975 - sw, { b: 0.002, rx: -0.2 });
    if (k.fp) {
      // witness holes up the back
      for (let i = 0; i < 4; i++) {
        const t = 0.3 + i * 0.16;
        k.box('poly', 0.0228, 0.004, 0.003, 0, 0.03 + (yBot - 0.03) * t, -0.0745 - sw * Math.pow(t, 1.25), { c: C.hole, e: 0 });
      }
    }
  }
  k.mag.origin.set(0, 0.02, -0.098);
  k.use(k.body);

  if (has.sight) out.eye = mountSight(k, has.sight, 0, railTop, kind === 'sniper' ? -0.06 : -0.045, 1);
  else out.eye = ironSights(k, 0.058, -0.305, railTop, 0.03);
  out.gripL = kind === 'shotgun' ? null : foregrip(k, has, -0.25, footBottom);
  if (!out.gripL) out.gripL = handFrame('gripL', [0, 0.07, kind === 'sniper' ? -0.3 : -0.235], [-0.42, 0.09, -0.91], [-0.75, -0.28, 0.6], 0.027);
  out.gripR = handFrame('gripR', [0, 0, 0.002], [0, 1, -0.27], [0.22, -0.3, 1], 0.0185);
  out.eject = [0.022, 0.078, -0.072];
  out.boltTravel = 0.05;
  out.chargeTravel = 0.07;
  return out;
}

// ---------------------------------------------------------------- a secondary's parts

// A suppressor threaded on the bore at z (its back end), reaching forward; returns the new muzzle z.
function suppressor(k, y, z, r, len) {
  k.place('muz_pistol', 'parts', { p: [0, y, z], s: [r / 0.0172, r / 0.0172, len / 0.155] });
  k.latheZ('steel', [[0, 0], [r * 0.62, 0], [r * 0.62, 0.006], [r * 0.96, 0.01], [r, 0.016], [r, len - 0.008], [r * 0.9, len], [r * 0.36, len],
    [r * 0.36, len - 0.003], [0, len - 0.003]], 0, y, z, { c: C.steelDark, crease: 0.5 });
  if (k.fp) {
    // a knurled band to screw it on by and the maker's ring
    k.cylZ('steel', r + 0.0005, z - 0.03, z - 0.016, 0, y, { c: C.steel });
    k.cylZ('steel', r + 0.0003, z - len + 0.014, z - len + 0.018, 0, y, { c: C.alu });
  }
  return z - len;
}

// A compensator block on a handgun's nose: as wide and tall as the slide, ports cut in its top; returns
// the new muzzle z.
function compensator(k, w, h, yMid, yBore, z, len) {
  k.place('comp_block', 'parts', { p: [0, yMid, z], s: [w / 0.0268, h / 0.03, len / 0.032] });
  k.box('steel', w, h, len, 0, yMid, z - len / 2, { b: 0.002, c: C.steelDark });
  if (k.fp) {
    for (let i = 0; i < 3; i++) k.box('steel', w * 0.42, 0.0025, 0.005, 0, yMid + h / 2 - 0.001, z - 0.007 - i * 0.009, { c: C.hole, e: 0 });
    k.cylZ('steel', 0.0048, z - len - 0.0006, z - len + 0.0004, 0, yBore, { c: C.hole, e: 0, seg: 10 });
  }
  return z - len;
}

// A ported muzzle brake on a round barrel; returns the new muzzle z.
function brake(k, y, z, r, len) {
  k.place('comp_round', 'parts', { p: [0, y, z], s: [r / 0.0100, r / 0.0100, len / 0.034] });
  k.latheZ('steel', [[0, 0], [r, 0], [r * 1.08, 0.004], [r * 1.08, len - 0.003], [r, len], [r * 0.55, len], [r * 0.55, len - 0.004], [0, len - 0.004]],
    0, y, z, { c: C.steelDark, crease: 0.45 });
  if (k.fp) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.box('steel', 0.004, 0.0035, 0.006, s * r * 0.95, y + 0.002, z - 0.008 - i * 0.009, { c: C.hole, e: 0 });
  return z - len;
}

// A laser module clamped under a rail whose underside is at yRail, centred on z (x: off to the side).
function laserModule(k, x, yRail, z) {
  // off to the side it hangs from a side rail, its back to the gun
  k.place('laser_pistol', 'parts', x ? { p: [x - 0.0021, yRail - 0.012, z], turn: PI / 2 } : { p: [x, yRail, z] });
  k.box('steel', 0.017, 0.004, 0.03, x, yRail - 0.002, z, { b: 0.001, c: C.steelDark });
  k.box('poly', 0.025, 0.018, 0.04, x, yRail - 0.013, z, { b: 0.004, c: C.polyAlt });
  k.cylZ('steel', 0.0052, z - 0.0215, z - 0.019, x + 0.006, yRail - 0.014, { c: C.steelDark, seg: k.fp ? 12 : 6 });
  if (k.fp) {
    k.cylZ('poly', 0.0034, z - 0.0219, z - 0.0212, x + 0.006, yRail - 0.014, { c: '#d0160c', e: 0, seg: 10 });
    for (const s of [-1, 1]) k.box('poly', 0.004, 0.006, 0.008, x + s * 0.0128, yRail - 0.012, z + 0.012, { b: 0.001, c: C.rubber });
  }
}

// Which of a long gun's magazines is in.
function magPiece(has) {
  return has.magazine_extended ? 'mag_ext' : has.magazine_drum ? 'mag_drum' : has.magazine_fast ? 'mag_fast' : 'mag';
}

// What each place holds on a secondary, from the parts list.
function secondaryParts(has) {
  return {
    sup: !!has.muzzle_suppressor,
    comp: !has.muzzle_suppressor && !!has.muzzle_compensator,
    dot: !!has.optic_minidot,
    ext: !!has.magazine_pistol,
    fast: !has.magazine_pistol && !!has.magazine_fast_pistol,
    laser: !!has.laser_module,
  };
}

// ---------------------------------------------------------------- Falcon

function buildFalcon(k, info, has) {
  const B = 0.06;
  const out = {};
  const P = secondaryParts(has);
  k.own('frame', 'barrel');

  // frame: dust cover with a light rail, trigger guard, grip
  k.side('steel', [[-0.136, 0.034], [-0.136, 0.047], [0.04, 0.047], [0.05, 0.04], [0.036, 0.03], [-0.02, 0.03], [-0.034, 0.034]], 0.0265, 0, { b: 0.002, c: C.alu });
  k.side('poly', [[-0.024, 0.034], [0.03, 0.04], [0.045, 0.036], [0.034, 0.0], [0.05, -0.066], [0.04, -0.08], [0.004, -0.088], [-0.012, -0.03], [-0.026, 0.004]],
    0.03, 0, { b: 0.007, c: C.poly });
  if (k.fp) {
    for (const s of [-1, 1]) k.box('poly', 0.002, 0.07, 0.03, s * 0.0152, -0.03, 0.016, { rx: -0.3, b: 0.0006, c: C.polyAlt });
    for (let i = 0; i < 3; i++) k.box('steel', 0.0268, 0.003, 0.004, 0, 0.0345, -0.126 + i * 0.012, { c: C.hole, e: 0 });
    k.box('steel', 0.003, 0.006, 0.022, -0.0142, 0.043, -0.012, { b: 0.001, c: C.steelDark });   // slide stop
    k.box('steel', 0.004, 0.008, 0.014, -0.0145, 0.05, 0.03, { b: 0.001, rx: 0.4, c: C.steelDark });   // safety
    k.cylX('steel', 0.0035, -0.0165, -0.0138, 0.02, -0.014, { c: C.steelDark, seg: 8 });         // magazine release
  }
  k.box('steel', 0.006, 0.02, 0.006, 0, 0.02, -0.04, { rx: 0.3, b: 0.0015, c: C.steelDark });
  k.tube('steel', [[0, 0.034, -0.082], [0, 0.004, -0.078], [0, -0.002, -0.066], [0, -0.002, -0.03], [0, 0.012, -0.02]], 0.003, { bend: 0.008, c: C.alu, radial: 6 });
  // barrel, fixed to the frame, showing at the muzzle and through the port
  k.cylZ('bare', 0.0066, -0.146, -0.03, 0, B, { seg: k.fp ? 12 : 6 });
  k.cylZ('steel', 0.0042, -0.1466, -0.1458, 0, B, { c: C.hole, e: 0, seg: 8 });
  k.box('steel', 0.01, 0.01, 0.012, 0, 0.066, 0.05, { b: 0.002, rx: 0.5, c: C.steelDark });      // hammer
  let mz = -0.147;
  if (P.sup) mz = suppressor(k, B, -0.146, 0.0165, 0.15);
  else if (P.comp) mz = compensator(k, 0.027, 0.03, 0.06, B, -0.145, 0.032);
  if (P.laser) laserModule(k, 0, 0.034, -0.108);

  // slide (the bolt, and what the hand pulls)
  k.use(k.bolt);
  k.own('slide');
  k.side('steel', [[-0.145, 0.0478], [-0.145, 0.07], [-0.139, 0.0745], [0.042, 0.0745], [0.046, 0.07], [0.046, 0.0478]], 0.027, 0, { b: 0.0028, c: C.steel });
  k.box('steel', 0.0274, 0.012, 0.004, 0, 0.06, -0.1452, { c: C.steelDark, e: 0 });
  if (k.fp) {
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) k.box('steel', 0.0008, 0.02, 0.0022, s * 0.0137, 0.061, 0.012 + i * 0.0045, { rx: 0.2, c: C.hole, e: 0 });
    k.box('steel', 0.0276, 0.0006, 0.034, 0, 0.0747, -0.05, { c: C.hole, e: 0 });
    k.box('steel', 0.0006, 0.012, 0.034, 0.0137, 0.0685, -0.05, { c: C.hole, e: 0 });
    k.box('steel', 0.003, 0.012, 0.012, 0.0142, 0.064, -0.028, { b: 0.001, c: C.steelDark });   // extractor
  }
  // iron sights ride the slide; the mini red-dot, when fitted, sits in a cut ahead of the rear sight
  k.box('steel', 0.004, 0.006, 0.008, 0, 0.0775, -0.136, { b: 0.001, c: C.steelDark });
  for (const s of [-1, 1]) k.box('steel', 0.006, 0.006, 0.008, s * 0.0062, 0.0775, 0.036, { b: 0.001, c: C.steelDark });
  k.box('steel', 0.018, 0.003, 0.008, 0, 0.0755, 0.036, { c: C.steelDark });
  if (k.fp) {
    k.box('steel', 0.0014, 0.0014, 0.0005, 0, 0.0788, -0.1318, { c: C.mark, e: 0 });
    for (const s of [-1, 1]) k.box('steel', 0.0014, 0.0014, 0.0005, s * 0.0062, 0.0788, 0.0402, { c: C.mark, e: 0 });
  }
  out.eye = [0, 0.0795, 0.036];
  if (P.dot) {
    out.eye = mountSight(k, 'optic_minidot', 0, 0.0745, 0.0, 1);
    out.sightId = 'optic_minidot';
  }
  k.bolt.origin.set(0, 0.06, 0);
  k.use(k.body);

  // magazine: the foot shows below the grip; an extended one hangs out
  k.use(k.mag);
  k.own(P.ext ? 'mag_ext' : P.fast ? 'mag_fast' : 'mag');
  k.box('steel', 0.019, 0.112, 0.03, 0, -0.024, 0.02, { rx: -0.3, c: C.steelDark });
  if (P.ext) {
    k.box('poly', 0.03, 0.05, 0.04, 0, -0.106, 0.037, { rx: -0.3, b: 0.005, c: C.polyAlt });
    k.box('poly', 0.032, 0.008, 0.046, 0, -0.134, 0.044, { rx: -0.3, b: 0.003 });
  } else {
    k.box('poly', 0.031, 0.009, 0.045, 0, -0.087, 0.028, { rx: -0.22, b: 0.003 });
  }
  k.mag.origin.set(0, -0.02, 0.02);
  k.use(k.body);

  out.muzzle = [0, B, mz];
  out.butt = [0, 0.03, 0.05];
  out.gripR = handFrame('gripR', [0, -0.012, 0.012], [0, 1, -0.3], [0.14, -0.12, 1], 0.019);
  out.gripL = handFrame('gripL', [-0.003, -0.022, 0.012], [0.2, 1, -0.3], [-0.5, -0.3, 0.8], 0.033);
  out.eject = [0.015, 0.07, -0.05];
  out.boltTravel = 0.04;
  out.chargeTravel = 0.04;
  out.slide = true;
  // where a reload's hands go (gun space): the magazine's foot, the well's mouth, the slide's rear grip
  out.magFoot = [0, P.ext ? -0.138 : -0.092, P.ext ? 0.046 : 0.03];
  out.well = [0, -0.082, 0.03];
  out.slideGrab = [0, 0.062, 0.03];
  return out;
}

// ---------------------------------------------------------------- Warden .45

// A heavy single-stack .45 of our own design: a long steel slide and frame, an exposed hammer under a
// beavertail, a squared guard, a flared well and G10 panels.
function buildWarden(k, info, has) {
  const B = 0.058;
  const out = {};
  const P = secondaryParts(has);

  k.own('frame', 'barrel');
  // frame: dust cover with a short rail, the squared guard, the grip frame with its beavertail
  k.side('steel', [[-0.15, 0.032], [-0.15, 0.046], [0.048, 0.046], [0.058, 0.044], [0.06, 0.038], [0.04, 0.032], [-0.02, 0.028], [-0.04, 0.032]], 0.025, 0, { b: 0.002, c: C.steel });
  k.side('steel', [[-0.022, 0.034], [0.03, 0.04], [0.058, 0.043], [0.064, 0.036], [0.04, 0.028], [0.032, 0.0], [0.044, -0.072], [0.036, -0.084],
    [0.0, -0.088], [-0.012, -0.03], [-0.022, 0.004]], 0.027, 0, { b: 0.004, c: C.steel });
  for (const s of [-1, 1]) k.box('poly', 0.003, 0.072, 0.034, s * 0.0138, -0.03, 0.018, { rx: -0.3, b: 0.001, c: C.polyAlt });
  if (k.fp) {
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box('poly', 0.0008, 0.0016, 0.028, s * 0.0154, -0.006 - i * 0.012, 0.012 + i * 0.0036, { rx: -0.3, c: C.rubber, e: 0 });
    k.box('steel', 0.003, 0.006, 0.026, -0.0136, 0.041, -0.016, { b: 0.001, c: C.steelDark });   // slide stop
    k.box('steel', 0.005, 0.006, 0.016, -0.0145, 0.05, 0.034, { b: 0.001, rx: 0.3, c: C.steelDark });   // thumb safety
    k.cylX('steel', 0.0036, -0.0158, -0.013, 0.018, -0.014, { c: C.steelDark, seg: 8 });         // magazine release
    for (let i = 0; i < 4; i++) k.box('steel', 0.0255, 0.0025, 0.004, 0, 0.0315, -0.14 + i * 0.011, { c: C.hole, e: 0 });
  }
  // flared well round the foot of the grip
  k.box('steel', 0.03, 0.012, 0.052, 0, -0.083, 0.022, { rx: -0.3, b: 0.003, c: C.steelDark });
  // trigger and a squared guard
  k.box('steel', 0.006, 0.018, 0.008, 0, 0.022, -0.036, { b: 0.0015, c: C.alu });
  k.tube('steel', [[0, 0.03, -0.086], [0, 0.0, -0.084], [0, -0.002, -0.07], [0, -0.002, -0.028], [0, 0.012, -0.018]], 0.0032, { bend: 0.004, c: C.steel, radial: 6 });
  // barrel and bushing at the nose
  k.cylZ('bare', 0.0072, -0.17, -0.03, 0, B, { seg: k.fp ? 12 : 6 });
  k.cylZ('steel', 0.0096, -0.171, -0.163, 0, B, { c: C.steelDark, seg: k.fp ? 14 : 6 });
  k.cylZ('steel', 0.0058, -0.1716, -0.1706, 0, B, { c: C.hole, e: 0, seg: 8 });
  let mz = -0.172;
  if (P.sup) mz = suppressor(k, B, -0.171, 0.018, 0.16);
  else if (P.comp) mz = compensator(k, 0.025, 0.032, 0.057, B, -0.17, 0.034);
  if (P.laser) laserModule(k, 0, 0.032, -0.112);

  // the hammer, back under the beavertail
  k.box('steel', 0.008, 0.016, 0.01, 0, 0.06, 0.054, { rx: 0.55, b: 0.002, c: C.steelDark });
  if (k.fp) k.box('steel', 0.009, 0.004, 0.012, 0, 0.069, 0.06, { rx: 0.9, b: 0.001, c: C.steelDark });

  // slide: flat top, a lowered port, cocking serrations front and back
  k.use(k.bolt);
  k.own('slide');
  k.side('steel', [[-0.168, 0.046], [-0.168, 0.0705], [-0.163, 0.075], [0.046, 0.075], [0.05, 0.07], [0.05, 0.046]], 0.0245, 0, { b: 0.0026, c: C.steel });
  if (k.fp) {
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) k.box('steel', 0.0008, 0.018, 0.0018, s * 0.0124, 0.0605, 0.01 + i * 0.0038, { c: C.hole, e: 0 });
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box('steel', 0.0008, 0.016, 0.0018, s * 0.0124, 0.0605, -0.15 + i * 0.0038, { c: C.hole, e: 0 });
    k.box('steel', 0.0006, 0.013, 0.036, 0.0124, 0.065, -0.05, { c: C.hole, e: 0 });                 // the port
    k.box('steel', 0.002, 0.004, 0.03, 0.0125, 0.071, -0.012, { b: 0.0006, c: C.steelDark });    // extractor
    k.box('steel', 0.022, 0.0006, 0.034, 0, 0.0752, -0.05, { c: C.hole, e: 0 });
  }
  // a tall front blade and a ledge rear sight, a dot on each
  k.box('steel', 0.0036, 0.0065, 0.009, 0, 0.0782, -0.158, { b: 0.001, c: C.steelDark });
  for (const s of [-1, 1]) k.box('steel', 0.0058, 0.0065, 0.009, s * 0.0058, 0.0782, 0.04, { b: 0.001, c: C.steelDark });
  k.box('steel', 0.017, 0.003, 0.009, 0, 0.0765, 0.04, { c: C.steelDark });
  if (k.fp) {
    k.box('steel', 0.0016, 0.0016, 0.0005, 0, 0.0798, -0.1534, { c: C.mark, e: 0 });
    for (const s of [-1, 1]) k.box('steel', 0.0014, 0.0014, 0.0005, s * 0.0058, 0.0798, 0.0448, { c: C.mark, e: 0 });
  }
  out.eye = [0, 0.0805, 0.04];
  if (P.dot) {
    out.eye = mountSight(k, 'optic_minidot', 0, 0.075, 0.004, 1);
    out.sightId = 'optic_minidot';
  }
  k.bolt.origin.set(0, 0.06, 0);
  k.use(k.body);

  // single-stack magazine with a base pad; the extended one hangs out a slim polymer sleeve
  k.use(k.mag);
  k.own(P.ext ? 'mag_ext' : P.fast ? 'mag_fast' : 'mag');
  k.box('steel', 0.0165, 0.11, 0.03, 0, -0.026, 0.021, { rx: -0.3, c: C.steelDark });
  if (P.ext) {
    k.box('poly', 0.026, 0.044, 0.036, 0, -0.106, 0.038, { rx: -0.3, b: 0.004, c: C.polyAlt });
    k.box('poly', 0.028, 0.008, 0.04, 0, -0.13, 0.045, { rx: -0.3, b: 0.003 });
  } else {
    k.box('poly', 0.026, 0.008, 0.04, 0, -0.093, 0.032, { rx: -0.3, b: 0.003 });
  }
  k.mag.origin.set(0, -0.02, 0.021);
  k.use(k.body);

  out.muzzle = [0, B, mz];
  out.butt = [0, 0.03, 0.056];
  out.gripR = handFrame('gripR', [0, -0.012, 0.014], [0, 1, -0.32], [0.14, -0.12, 1], 0.0185);
  out.gripL = handFrame('gripL', [-0.003, -0.022, 0.014], [0.2, 1, -0.32], [-0.5, -0.3, 0.8], 0.032);
  out.eject = [0.013, 0.066, -0.05];
  out.boltTravel = 0.045;
  out.chargeTravel = 0.045;
  out.slide = true;
  out.magFoot = [0, P.ext ? -0.135 : -0.098, P.ext ? 0.047 : 0.034];
  out.well = [0, -0.09, 0.03];
  out.slideGrab = [0, 0.061, 0.03];
  return out;
}

// ---------------------------------------------------------------- Mastiff .357

// A six-shot double-action revolver of our own design: a 4-inch barrel over a full underlug, a cylinder
// that swings out to the left on its crane, a ribbed top strap, rubber grips.
function buildMastiff(k, info, has) {
  const B = 0.066;                // bore
  const CY = B - 0.0135;          // cylinder axis (the top chamber is on the bore)
  const CZ0 = -0.066;             // cylinder front
  const CZ1 = -0.024;             // cylinder back (the recoil shield)
  const CR = 0.0205;
  const RING = 0.0135;            // chambers round the axis
  const out = {};
  const P = secondaryParts(has);

  k.own('frame', 'barrel', P.dot ? 'plate' : 'rear');
  // frame: the top strap, the recoil shield, the strap under the cylinder, the front round the barrel's
  // shank, and the grip frame with the hammer's housing
  k.box('steel', 0.024, 0.009, 0.06, 0, B + 0.0125, -0.046, { b: 0.002, c: C.steel });
  if (k.fp) k.box('steel', 0.008, 0.0012, 0.05, 0, B + 0.0172, -0.05, { c: C.hole, e: 0 });          // the sighting groove
  k.box('steel', 0.03, 0.06, 0.012, 0, 0.054, -0.018, { b: 0.003, c: C.steel });
  k.box('steel', 0.022, 0.009, 0.05, 0, CY - CR - 0.004, -0.046, { b: 0.002, c: C.steel });
  k.box('steel', 0.026, 0.052, 0.012, 0, 0.056, -0.072, { b: 0.003, c: C.steel });
  k.side('steel', [[-0.016, 0.083], [0.012, 0.083], [0.03, 0.074], [0.036, 0.056], [0.03, 0.036], [0.024, 0.03], [-0.004, 0.026], [-0.016, 0.03]], 0.026, 0, { b: 0.003, c: C.steel });
  // grip: rubber, finger grooves at the front
  k.side('poly', [[-0.006, 0.034], [0.026, 0.038], [0.04, 0.02], [0.05, -0.03], [0.05, -0.07], [0.034, -0.084], [0.004, -0.084], [-0.008, -0.07],
    [-0.004, -0.052], [-0.012, -0.036], [-0.008, -0.018], [-0.016, 0.0], [-0.014, 0.02]], 0.033, 0, { b: 0.007, c: C.rubber, e: 0.2 });
  if (k.fp) {
    k.cylX('steel', 0.004, -0.017, 0.017, 0.0, 0.03, { c: C.steelDark, seg: 8 });                // the grip screw
    k.box('steel', 0.004, 0.008, 0.012, -0.0148, 0.054, -0.012, { b: 0.001, c: C.steelDark });     // cylinder latch
    k.cylX('steel', 0.0035, 0.012, 0.0152, 0.06, -0.006, { c: C.steelDark, seg: 8 });             // side plate screw
  }
  // trigger and guard
  k.box('steel', 0.006, 0.022, 0.007, 0, 0.018, -0.024, { rx: 0.25, b: 0.0015, c: C.bare });
  k.tube('steel', [[0, 0.028, -0.058], [0, 0.0, -0.054], [0, -0.004, -0.042], [0, -0.003, -0.01], [0, 0.026, 0.002]], 0.003, { bend: 0.007, c: C.steel, radial: 6 });
  // barrel: the tube, a vent rib on it, the full underlug that hides the ejector rod, the front sight
  k.cylZ('steel', 0.0098, -0.178, -0.072, 0, B, { c: C.steel, seg: k.fp ? 14 : 6 });
  k.box('steel', 0.009, 0.006, 0.106, 0, B + 0.0108, -0.125, { b: 0.0015, c: C.steel });
  k.box('steel', 0.017, 0.022, 0.106, 0, CY - 0.006, -0.125, { b: 0.004, c: C.steel });
  k.cylZ('steel', 0.0062, -0.1786, -0.1776, 0, B, { c: C.hole, e: 0, seg: 10 });
  k.side('steel', [[-0.172, B + 0.012], [-0.158, B + 0.012], [-0.16, B + 0.024], [-0.166, B + 0.024]], 0.0032, 0, { c: C.steelDark });
  if (k.fp) {
    k.box('poly', 0.0034, 0.004, 0.003, 0, B + 0.0212, -0.1605, { c: C.fibre, e: 0 });
    for (let i = 0; i < 6; i++) k.box('steel', 0.0092, 0.0025, 0.003, 0, B + 0.014, -0.085 - i * 0.016, { c: C.hole, e: 0 });
  }
  // the rear sight: a notch in the back of the top strap
  for (const s of [-1, 1]) k.box('steel', 0.0068, 0.006, 0.01, s * 0.0062, B + 0.019, -0.022, { b: 0.0008, c: C.steelDark });
  out.eye = [0, B + 0.022, -0.018];
  let mz = -0.179;
  if (P.comp) mz = brake(k, B, -0.178, 0.0098, 0.03);
  if (P.laser) laserModule(k, 0, CY - 0.017, -0.13);
  if (P.dot) {
    // a plate on the top strap, the dot on it
    k.box('steel', 0.02, 0.005, 0.044, 0, B + 0.0195, -0.048, { b: 0.0012, c: C.steelDark });
    out.eye = mountSight(k, 'optic_minidot', 0, B + 0.022, -0.048, 1);
    out.sightId = 'optic_minidot';
  }

  // the hammer: rocks back a little as the cylinder turns
  k.use(k.bolt);
  k.own('hammer');
  k.box('steel', 0.008, 0.026, 0.012, 0, 0.068, 0.022, { rx: -0.35, b: 0.002, c: C.steelDark });
  k.box('steel', 0.01, 0.005, 0.016, 0, 0.083, 0.03, { rx: 0.25, b: 0.0012, c: C.steelDark });
  k.bolt.origin.set(0, 0.07, 0.02);
  k.use(k.body);

  // the crane (gun.mag): its arm in front of the cylinder, its pivot low on the left
  k.use(k.mag);
  k.own('crane');
  const PX = -0.012;
  const PY = CY - 0.0215;
  k.cylZ('steel', 0.0042, -0.07, -0.03, PX, PY, { c: C.steel, seg: k.fp ? 10 : 6 });
  k.box('steel', 0.008, 0.026, 0.004, PX * 0.5, (PY + CY) / 2, CZ0 - 0.002, { rz: 0.3, b: 0.001, c: C.steel });
  k.mag.origin.set(PX, PY, -0.05);
  // the cylinder: fluted between the chambers, the chambers' mouths in its face
  k.use(k.cyl);
  k.own('cylinder');
  k.latheZ('steel', [[0, 0], [CR - 0.002, 0], [CR, 0.002], [CR, CZ1 - CZ0 - 0.003], [CR - 0.003, CZ1 - CZ0], [0, CZ1 - CZ0]], 0, CY, CZ1, { c: C.steel, seg: k.fp ? 24 : 8 });
  if (k.fp) {
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * PI * 2 + PI / 6;
      k.box('steel', 0.0042, 0.003, 0.026, Math.sin(a) * (CR - 0.0008), CY + Math.cos(a) * (CR - 0.0008), (CZ0 + CZ1) / 2 + 0.002, { rz: -a, c: C.steelDark, e: 0 });
      const c = (i / 6) * PI * 2;
      k.cylZ('steel', 0.0047, CZ0 - 0.0004, CZ0 + 0.0006, Math.sin(c) * RING, CY + Math.cos(c) * RING, { c: C.hole, e: 0, seg: 10 });
    }
  }
  k.cyl.origin.set(0, CY, (CZ0 + CZ1) / 2);
  // the ejector: its rod forward along the axis (in the underlug while closed) and the star behind
  k.use(k.ejector);
  k.own('ejector');
  k.cylZ('bare', 0.0032, -0.152, CZ0, 0, CY, { seg: k.fp ? 10 : 6 });
  k.cylZ('steel', 0.0045, -0.158, -0.148, 0, CY, { c: C.steelDark, seg: k.fp ? 10 : 6 });
  k.cylZ('bare', 0.0118, CZ1 - 0.0005, CZ1 + 0.0012, 0, CY, { seg: k.fp ? 18 : 6 });
  k.ejector.origin.set(0, CY, (CZ0 + CZ1) / 2);
  // six rounds on the star: brass cases in the chambers, their rims at the back
  k.use(k.rounds);
  k.own('rounds');
  for (let i = 0; i < 6; i++) {
    const c = (i / 6) * PI * 2;
    const x = Math.sin(c) * RING;
    const y = CY + Math.cos(c) * RING;
    k.cylZ('steel', 0.0048, CZ1 - 0.034, CZ1 + 0.0002, x, y, { c: C.brass, e: 0.4, seg: k.fp ? 10 : 5 });
    if (k.fp) {
      k.cylZ('steel', 0.0055, CZ1 + 0.0002, CZ1 + 0.0014, x, y, { c: C.brass, e: 0.4, seg: 10 });
      k.cylZ('steel', 0.0016, CZ1 + 0.0014, CZ1 + 0.0017, x, y, { c: C.carrier, e: 0, seg: 8 });
    }
  }
  k.rounds.origin.set(0, CY, (CZ0 + CZ1) / 2);
  // the speedloader: six fresh rounds held in a ring, a knurled knob behind (shown only in a reload)
  if (k.fp) {
    k.use(k.loader);
    k.own('loader');
    k.push(new THREE.Matrix4().makeTranslation(0, CY, CZ1));
    k.cylZ('poly', 0.0185, 0.0012, 0.011, 0, 0, { c: C.polyAlt, seg: 18 });
    k.cylZ('steel', 0.0085, 0.011, 0.024, 0, 0, { c: C.steelDark, seg: 12 });
    // its rounds apart: they stay in the chambers when it lets go
    k.use(k.lrounds);
    k.own('lrounds');
    for (let i = 0; i < 6; i++) {
      const c = (i / 6) * PI * 2;
      const x = Math.sin(c) * RING;
      const y = Math.cos(c) * RING;
      k.cylZ('steel', 0.0048, -0.033, 0.0012, x, y, { c: C.brass, e: 0.4, seg: 10 });
      k.latheZ('steel', [[0, 0], [0.0046, 0], [0.0044, 0.004], [0.0032, 0.009], [0.0012, 0.0115], [0, 0.0118]], x, y, -0.033, { c: '#8a8d90', seg: 10 });
    }
    k.pop();
    k.loader.origin.set(0, CY, CZ1);
    k.lrounds.origin.set(0, CY, CZ1);
  }
  k.use(k.body);

  out.muzzle = [0, B, mz];
  out.butt = [0, 0.03, 0.05];
  out.gripR = handFrame('gripR', [0, -0.014, 0.018], [0, 1, -0.26], [0.14, -0.12, 1], 0.0195);
  out.gripL = handFrame('gripL', [-0.003, -0.024, 0.018], [0.2, 1, -0.26], [-0.5, -0.3, 0.8], 0.034);
  out.eject = [0, CY, CZ1 + 0.004];
  out.ejectOnCylinder = true;
  out.boltTravel = 0.006;
  out.chargeTravel = 0;
  out.cylinder = { axis: [0, CY, (CZ0 + CZ1) / 2], back: CZ1, ring: RING, radius: CR };
  return out;
}

// ---------------------------------------------------------------- Kestrel PDW

// A compact personal defence weapon of our own design: a polymer body with the magazine in the grip, a
// folding front grip, a full-length top rail, a T charging handle at the back and a telescoping stock.
function buildKestrel(k, info, has) {
  const B = 0.07;
  const RT = 0.1;
  const out = {};
  const P = secondaryParts(has);
  const quiet = info.kind === 'carbine';
  if (quiet) {
    P.ext = has.magazine_extended;
    P.fast = has.magazine_fast;
  }

  k.own('body', 'barrel');
  // the body, the grip round the magazine, the folding front grip
  k.side('poly', [[-0.17, RT], [0.066, RT], [0.076, 0.092], [0.076, 0.05], [0.05, 0.034], [0.026, 0.03], [-0.03, 0.03], [-0.042, 0.04], [-0.1, 0.04],
    [-0.116, 0.034], [-0.162, 0.036], [-0.17, 0.05]], 0.04, 0, { b: 0.005, c: C.poly });
  k.side('poly', [[-0.024, 0.034], [0.026, 0.034], [0.032, -0.02], [0.036, -0.078], [0.03, -0.086], [-0.016, -0.086], [-0.022, -0.03]], 0.032, 0, { b: 0.006, c: C.poly });
  k.side('poly', [[-0.142, 0.036], [-0.112, 0.036], [-0.112, 0.02], [-0.118, -0.035], [-0.132, -0.04], [-0.142, -0.035], [-0.146, 0.02]], 0.026, 0, { b: 0.005, c: C.polyAlt });
  k.rail(-0.166, 0.064, RT);
  const railTop = RT + RAIL_H;
  // side rails at the front, the guard, the trigger
  for (const s of [-1, 1]) {
    k.push(new THREE.Matrix4().makeTranslation(0, B, 0).multiply(new THREE.Matrix4().makeRotationZ(-s * PI / 2)).multiply(new THREE.Matrix4().makeTranslation(0, -B, 0)));
    k.rail(-0.165, -0.11, B + 0.0195);
    k.pop();
  }
  trigger(k, -0.038, 0.03, -0.062, -0.018, -0.002);
  if (k.fp) {
    for (const s of [-1, 1]) {
      k.box('poly', 0.0016, 0.006, 0.018, s * 0.0205, 0.056, 0.012, { rx: 0.5, c: C.polyAlt });          // selector
      for (let i = 0; i < 4; i++) k.box('poly', 0.0012, 0.008, 0.012, s * 0.0201, 0.072, -0.03 - i * 0.02, { c: C.hole, e: 0 });
    }
    k.box('steel', 0.0008, 0.018, 0.05, 0.0203, 0.078, -0.06, { c: C.hole, e: 0 });                  // the port
    k.box('poly', 0.0035, 0.012, 0.01, -0.0175, 0.02, -0.02, { b: 0.001, c: C.polyAlt });           // magazine release
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.box('poly', 0.001, 0.004, 0.03, s * 0.0162, -0.012 - i * 0.013, 0.006, { c: C.rubber, e: 0 });
  }
  // the barrel out of the nose, a thread cap
  k.cylZ('steel', 0.0076, -0.236, -0.168, 0, B, { c: C.steel, seg: k.fp ? 12 : 6 });
  let mz = -0.238;
  if (quiet) {
    mz = suppressor(k, B, -0.222, 0.022, 0.232);
    if (has.laser_rifle) rifleLaser(k, 0.024, B, -0.235);
  } else if (P.sup) mz = suppressor(k, B, -0.236, 0.0185, 0.17);
  else if (P.comp) mz = brake(k, B, -0.236, 0.0102, 0.036);
  else {
    k.own('cap');
    k.cylZ('steel', 0.0096, -0.25, -0.232, 0, B, { c: C.steelDark, seg: k.fp ? 12 : 6 });
    k.cylZ('steel', 0.0052, -0.2506, -0.2496, 0, B, { c: C.hole, e: 0, seg: 8 });
    mz = -0.251;
  }
  if (P.laser) laserModule(k, 0.031, B + 0.012, -0.138);
  // the stock: two rods back to a butt plate
  for (const s of [-1, 1]) k.cylZ('steel', 0.0042, 0.06, 0.205, s * 0.013, 0.08, { c: C.alu, seg: k.fp ? 8 : 5 });
  k.side('poly', [[0.198, 0.098], [0.214, 0.098], [0.216, 0.09], [0.216, 0.018], [0.21, 0.01], [0.198, 0.012]], 0.04, 0, { b: 0.004, c: C.rubber, e: 0.1 });
  out.butt = [0, 0.055, 0.216];

  k.use(k.bolt);
  k.own('bolt');
  k.box('steel', 0.003, 0.016, 0.046, 0.0188, 0.078, -0.06, { b: 0.0008, c: C.carrier, e: 0.9 });
  k.bolt.origin.set(0, 0.078, -0.06);
  // the T charging handle under the back of the rail
  k.use(k.charge);
  k.own('charge');
  k.box('steel', 0.044, 0.007, 0.01, 0, 0.094, 0.07, { b: 0.0018, c: C.steelDark });
  k.box('steel', 0.012, 0.006, 0.03, 0, 0.094, 0.056, { b: 0.0015, c: C.steelDark });
  k.charge.origin.set(0, 0.094, 0.07);
  k.use(k.body);

  // the magazine in the grip; an extended one hangs well out
  k.use(k.mag);
  k.own(P.ext ? 'mag_ext' : P.fast ? 'mag_fast' : 'mag');
  const yBot = P.ext ? -0.15 : -0.095;
  k.side('poly', [[-0.012, 0.024], [0.016, 0.024], [0.022 + (yBot + 0.09) * -0.06, yBot], [-0.008 + (yBot + 0.09) * -0.06, yBot]], 0.022, 0, { b: 0.002, c: C.polyAlt });
  k.box('poly', 0.03, 0.009, 0.038, 0, yBot - 0.004, 0.006 - (yBot + 0.09) * 0.06, { b: 0.003, c: C.poly });
  k.mag.origin.set(0, 0.0, 0.004);
  k.use(k.body);

  if (quiet && has.sight) {
    out.eye = mountSight(k, has.sight, 0, railTop, -0.045, 1);
  } else if (P.dot) {
    out.eye = mountSight(k, 'optic_minidot', 0, railTop, -0.02, 1);
    out.sightId = 'optic_minidot';
  } else {
    out.eye = ironSights(k, 0.04, -0.15, railTop, 0.028);
  }
  out.muzzle = [0, B, mz];
  out.gripR = handFrame('gripR', [0, 0, 0.004], [0, 1, -0.12], [0.22, -0.3, 1], 0.0185);
  out.gripL = handFrame('gripL', [0, -0.005, -0.128], [0, 1, 0.06], [-0.5, -0.42, 0.76], 0.017);
  out.eject = [0.022, 0.078, -0.06];
  out.boltTravel = 0.04;
  out.chargeTravel = 0.05;
  out.magFoot = [0, yBot - 0.008, 0.006 - (yBot + 0.09) * 0.06];
  out.well = [0, -0.07, 0.004];
  return out;
}

// The Shade's vented jacket and cheek rest wrap the same grip and action as the PDW.
function shadeFurniture(k) {
  const finish = '#465955';
  k.side('steel', [[-0.322, 0.089], [-0.308, 0.099], [-0.164, 0.099], [-0.158, 0.042],
    [-0.184, 0.036], [-0.298, 0.041], [-0.322, 0.052]], 0.049, 0, { b: 0.005, c: finish });
  k.side('steel', [[0.084, 0.09], [0.10, 0.099], [0.198, 0.099], [0.207, 0.084],
    [0.207, 0.026], [0.18, 0.036], [0.16, 0.061], [0.084, 0.068]], 0.037, 0, { b: 0.004, c: finish });
  k.cylZ('steel', 0.024, -0.333, -0.313, 0, 0.07, { c: C.steelDark });
  if (!k.fp) return;
  k.box('steel', 0.033, 0.007, 0.095, 0, 0.10, 0.151, { c: C.rubber, b: 0.003 });
  for (const side of [-1, 1]) {
    // Cover the PDW stamp on the shared receiver. The two raised characters face out on either side.
    const plateX = side * 0.0215;
    k.box('steel', 0.004, 0.031, 0.068, plateX, 0.076, 0.019, { b: 0.0016, c: finish });
    for (const z of [-0.009, 0.047]) k.cylX('steel', 0.002, side * 0.0235 - 0.0006, side * 0.0235 + 0.0006, 0.076, z, { c: C.steelDark });
    const stamp = (points) => k.side('steel', points.map(([x, y]) => [0.019 - side * x * 0.001, 0.076 + y * 0.001]),
      0.0006, side * 0.0236, { c: C.mark, e: 0 });
    stamp([[-2, 7], [-12, 7], [-12, -1], [-5, -1], [-5, -4], [-12, -4], [-12, -7], [-2, -7], [-2, 2], [-9, 2], [-9, 4], [-2, 4]]);
    stamp([[2, 7], [2, -3], [9, -3], [9, -7], [12, -7], [12, 7], [9, 7], [9, 0], [5, 0], [5, 7]]);
    for (let i = 0; i < 6; i++) {
      k.box('steel', 0.0015, 0.009, 0.013, side * 0.0244, 0.076, -0.19 - 0.022 * i, { b: 0.001, c: C.hole });
    }
    k.box('steel', 0.002, 0.004, 0.115, side * 0.0244, 0.056, -0.245, { c: C.polyAlt });
    k.cylX('steel', 0.0035, side * 0.019 - 0.001, side * 0.019 + 0.001, 0.073, 0.184, { c: C.steelDark });
  }
  for (let i = 0; i < 4; i++) k.cylZ('steel', 0.0227, -0.355 - i * 0.007, -0.352 - i * 0.007, 0, 0.07, { c: C.alu });
}

// The Rook carries a ribbed heat shield, a low handle offset from the sights and a heavy barrel.
function rookFurniture(k) {
  const finish = '#74664e';
  k.cylZ('steel', 0.015, -0.587, -0.478, 0, 0.085, { c: C.steelDark });
  k.cylZ('steel', 0.018, -0.514, -0.482, 0, 0.085, { c: C.alu });
  k.tube('steel', [[-0.027, 0.091, -0.335], [-0.042, 0.145, -0.355], [-0.042, 0.145, -0.46],
    [-0.027, 0.091, -0.48]], 0.006, { radial: 6, bend: 0.009, c: C.steelDark });
  k.cylZ('steel', 0.010, -0.454, -0.36, -0.042, 0.145, { c: C.polyAlt });
  for (const side of [-1, 1]) {
    k.box('steel', 0.009, 0.052, 0.166, side * 0.028, 0.083, -0.405, { b: 0.004, c: finish });
    k.box('steel', 0.007, 0.034, 0.064, side * 0.016, 0.041, -0.126, { b: 0.003, c: finish });
    if (!k.fp) continue;
    for (let i = 0; i < 7; i++) {
      const z = -0.345 - i * 0.02;
      k.box('steel', 0.0018, 0.021, 0.011, side * 0.032, 0.085, z, { rx: -0.3, b: 0.001, c: C.hole });
      if (side < 0) k.cylZ('steel', 0.0105, -0.368 - i * 0.013, -0.365 - i * 0.013, -0.042, 0.145, { c: C.rubber });
    }
    for (const z of [-0.33, -0.479]) k.cylX('steel', 0.003, side * 0.033 - 0.001, side * 0.033 + 0.001, 0.083, z, { c: C.steelDark });
  }
}

// ---------------------------------------------------------------- the reticle

const RETICLE_KIND = {
  sight_reflex: 0, sight_holo: 1, sight_arch: 2, sight_circle: 3, sight_alien: 4, optic_minidot: 5, sight_tube: 6, sight_prism: 7, sight_scope: 8,
};
const RETICLE_COLOR = {
  sight_reflex: [1.0, 0.035, 0.02], sight_holo: [1.0, 0.04, 0.025], sight_arch: [1.0, 0.36, 0.03], sight_circle: [1.0, 0.035, 0.02],
  sight_alien: [0.15, 1.0, 0.35], optic_minidot: [1.0, 0.03, 0.02], sight_tube: [1.0, 0.035, 0.02], sight_prism: [1.0, 0.05, 0.02], sight_scope: [1.0, 0.04, 0.02],
};

// The reticle is drawn at infinity along the sight's own axis: what is lit depends on the direction
// from the eye through the glass, not on where the glass is, so it stays on the target when the gun
// moves and is cut off by the window's edge, like the real thing.
const RETICLE_VERT = `
varying vec3 vView;
varying vec3 vF;
varying vec3 vR;
varying vec3 vU;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = mv.xyz;
  vF = normalize((modelViewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
  vR = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vU = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const RETICLE_FRAG = `
varying vec3 vView;
varying vec3 vF;
varying vec3 vR;
varying vec3 vU;
uniform int uKind;
uniform vec3 uColor;
uniform float uGain;
float disc(float d, float r, float aa) { return 1.0 - smoothstep(r - aa, r + aa, d); }
float ring(float d, float r, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(d - r)); }
float seg(vec2 p, vec2 a, vec2 b, float w, float aa) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return 1.0 - smoothstep(w - aa, w + aa, length(pa - ba * h));
}
void main() {
  vec3 V = normalize(vView);
  float f = dot(V, vF);
  if (f < 0.5) discard;
  // every reticle drawn about a fifth smaller than its figures below (dots, rings and strokes alike)
  vec2 a = vec2(dot(V, vR), dot(V, vU)) / f * 1.28;
  float aa = max(fwidth(a.x), fwidth(a.y)) * 0.8 + 1.0e-5;
  float d = length(a);
  float m = 0.0;
  if (uKind == 0) {
    m = disc(d, 0.0026, aa);
  } else if (uKind == 1) {
    m = max(disc(d, 0.0015, aa), ring(d, 0.0118, 0.0008, aa));
    vec2 q = abs(a);
    m = max(m, seg(q, vec2(0.0, 0.0118), vec2(0.0, 0.0146), 0.0007, aa));
    m = max(m, seg(q, vec2(0.0118, 0.0), vec2(0.0146, 0.0), 0.0007, aa));
  } else if (uKind == 2) {
    m = disc(d, 0.0019, aa);
    vec2 q = vec2(abs(a.x), a.y);
    m = max(m, seg(q, vec2(0.0, -0.0042), vec2(0.0062, -0.0112), 0.0008, aa));
    m = max(m, ring(d, 0.013, 0.0007, aa) * step(0.004, a.y));
  } else if (uKind == 3) {
    m = max(disc(d, 0.0016, aa), ring(d, 0.0074, 0.0008, aa));
  } else if (uKind == 4) {
    m = disc(d, 0.0015, aa);
    for (int i = 0; i < 3; i++) {
      float t = float(i) * 2.0943951 + 1.5707963;
      vec2 dir = vec2(cos(t), sin(t));
      m = max(m, seg(a, dir * 0.0052, dir * 0.0118, 0.0008, aa));
    }
    m = max(m, ring(d, 0.0118, 0.0006, aa) * step(0.5, fract(atan(a.y, a.x) * 0.9549 + 0.25)));
  } else {
    // a mini red-dot: a plain dot, a little larger than the reflex's
    m = disc(d, 0.0032, aa);
  }
  // lit pixels carry the gun's depth, so the fog of the far world is not laid over them
  if (m < 0.04) discard;
  gl_FragColor = vec4(uColor * uGain, m);
}
`;

// A scope's eyepiece: the world behind shows through it whole (a mask drawn first keeps the tube off), with the
// reticle etched in black, its middle lit, and the dark ring of the eye box closing in when the eye is off it.
const SCOPE_VERT = `
varying vec2 vP;
varying vec3 vView;
varying vec3 vF;
varying vec3 vR;
varying vec3 vU;
void main() {
  vP = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = mv.xyz;
  vF = normalize((modelViewMatrix * vec4(0.0, 0.0, -1.0, 0.0)).xyz);
  vR = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz);
  vU = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  gl_Position = projectionMatrix * mv;
}
`;
const SCOPE_FRAG = `
varying vec2 vP;
varying vec3 vView;
varying vec3 vF;
varying vec3 vR;
varying vec3 vU;
uniform int uKind;
uniform vec3 uColor;
uniform float uGain;
uniform float uFov;
float ln(float d, float w, float aa) { return 1.0 - smoothstep(w - aa, w + aa, abs(d)); }
void main() {
  vec3 V = normalize(vView);
  float f = max(dot(V, vF), 0.05);
  vec2 a = vec2(dot(V, vR), dot(V, vU)) / f / uFov;      // 1: the rim of the picture, seen from the right place
  vec2 q = vP * 2.0 - 1.0;                              // on the glass
  float aa = max(fwidth(a.x), fwidth(a.y)) * 0.75;
  float d = length(a);
  // the rim, and the shadow of an eye off the axis
  float dark = smoothstep(0.90, 0.985, length(q));
  dark = max(dark, smoothstep(0.80, 1.04, length(q + (a - q) * 1.6)));
  float ink = 0.0;
  float lit = 0.0;
  if (uKind == 7) {
    // a chevron over a drop ladder in a broken circle
    vec2 b = vec2(abs(a.x), a.y);
    lit = ln(b.y + b.x * 1.25, 0.013, aa) * step(b.x, 0.062) * step(-0.09, b.y);
    ink = max(ink, ln(a.x, 0.0035, aa) * step(a.y, -0.11) * step(-0.46, a.y));
    for (int i = 1; i < 4; i++) ink = max(ink, ln(a.y + 0.10 + float(i) * 0.105, 0.0035, aa) * step(b.x, 0.085 - float(i) * 0.018));
    ink = max(ink, ln(d - 0.62, 0.006, aa) * step(0.24, min(b.x, abs(a.y))));
    ink = max(ink, ln(a.y, 0.012, aa) * step(0.70, b.x));
  } else {
    // a mil cross: fine lines with ticks, heavy outside, a lit dot
    vec2 b = abs(a);
    float gap = step(0.028, d);
    float thin = max(ln(a.x, 0.0026, aa), ln(a.y, 0.0026, aa)) * gap * step(d, 0.56);
    float heavy = max(ln(a.x, 0.011, aa) * step(0.56, b.y) * step(a.y, 0.0), ln(a.y, 0.011, aa) * step(0.56, b.x));
    ink = max(max(thin, heavy), ln(a.x, 0.0026, aa) * step(0.56, a.y));
    float s = 0.105;
    vec2 m = abs(fract(b / s + 0.5) - 0.5) * s;
    vec2 k = floor(b / s + 0.5);
    ink = max(ink, ln(m.x, 0.0026, aa) * step(b.y, 0.017) * step(0.5, k.x) * step(k.x, 5.5));
    ink = max(ink, ln(m.y, 0.0026, aa) * step(b.x, 0.017) * step(0.5, k.y) * step(k.y, 5.5));
    lit = 1.0 - smoothstep(0.008 - aa, 0.008 + aa, d);
  }
  float glass = 0.04 + 0.08 * smoothstep(0.55, 0.95, length(q));
  vec3 col = mix(vec3(0.012, 0.018, 0.03), vec3(0.0), max(ink, dark));
  float al = max(max(dark, ink * 0.94), glass);
  lit *= 1.0 - dark;
  col = mix(col, uColor * uGain * 0.6, lit);
  gl_FragColor = vec4(col, max(al, lit));
}
`;
// The mask: the eyepiece's disc in the depth buffer alone, before anything else of the gun.
let maskMat = null;
function maskMaterial() {
  if (!maskMat) maskMat = new THREE.MeshBasicMaterial({ name: 'scope-mask', colorWrite: false });
  return maskMat;
}

function scopeMaterial(id, fov) {
  const c = RETICLE_COLOR[id];
  return new THREE.ShaderMaterial({
    uniforms: { uKind: { value: RETICLE_KIND[id] }, uColor: { value: new THREE.Vector3(c[0], c[1], c[2]) }, uGain: { value: 5 }, uFov: { value: fov } },
    vertexShader: SCOPE_VERT, fragmentShader: SCOPE_FRAG, transparent: true, depthWrite: true, side: THREE.FrontSide,
  });
}

function reticleMaterial(id) {
  const kind = RETICLE_KIND[id];
  const c = RETICLE_COLOR[id];
  return new THREE.ShaderMaterial({
    uniforms: {
      uKind: { value: kind },
      uColor: { value: new THREE.Vector3(c[0], c[1], c[2]) },
      uGain: { value: 5 },
    },
    vertexShader: RETICLE_VERT,
    fragmentShader: RETICLE_FRAG,
    transparent: true,
    depthWrite: true,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
}

// ---------------------------------------------------------------- assembly

const UV_SCALE = { steel: 2, poly: 2, bare: 3, glass: 1 };

// Phosphated steel is a flat charcoal skin, not paint: the library's painted metal (made for containers,
// with fading and rust that no tint reaches) cannot be made dark enough. The steel parts use the
// library's fine-grained 'plastic' surface instead, as an entry of their own (asking for a white tint
// makes one and changes no colour) with a little more sheen than the polymer; bare steel is real metal.
function steelMaterial(mats) {
  // No close-up detail layer on a gun: at arm's length its fine normals scatter the sky across a dark skin
  // and the charcoal comes out pale grey.
  const m = mats.get('plastic', { vertexTint: true, tint: '#ffffff', detail: false });
  m.roughness = 0.8;
  return m;
}

const PRIMARY_PARTS = ['grip_vertical', 'grip_stubby', 'grip_angled', 'grip_bipod', 'muzzle_suppressor_rifle', 'muzzle_brake', 'muzzle_hider', 'laser_rifle',
  'magazine_extended', 'magazine_fast', 'magazine_drum', 'stock_light', 'stock_heavy'];
const SECONDARY_PARTS = ['muzzle_suppressor', 'muzzle_compensator', 'optic_minidot', 'magazine_pistol', 'magazine_fast_pistol', 'laser_module'];

function normaliseParts(parts, info) {
  const list = Array.isArray(parts) ? parts : (parts && typeof parts === 'object' ? Object.values(parts) : info.parts);
  const has = { sight: null };
  for (const id of PRIMARY_PARTS) has[id] = false;
  for (const id of SECONDARY_PARTS) has[id] = false;
  for (const id of list || []) {
    if (!id || typeof id !== 'string') continue;
    if (id !== 'optic_minidot' && SIGHT_BUILDERS[id]) has.sight = id;
    else if (id in has && id !== 'sight') has[id] = true;
  }
  return has;
}

const BUILDERS = { m4a1: buildM4, tsr9: buildTsr9, falcon: buildFalcon, warden: buildWarden, mastiff: buildMastiff, kestrel: buildKestrel };
// A gun's moving parts and the part each hangs in (a revolver's cylinder turns in its crane, the
// ejector rides in the cylinder, the rounds on the ejector).
const GROUPS = [['body', null], ['mag', null], ['bolt', null], ['charge', null], ['cyl', 'mag'], ['ejector', 'cyl'], ['rounds', 'ejector'], ['loader', null], ['lrounds', 'loader']];
const BINS = ['mask', 'steel', 'poly', 'bare', 'glass', 'reticle'];
const SOLID = ['steel', 'poly', 'bare'];
const SEE = { glass: 1, reticle: 1, mask: 1 };

// The baked guns (assets/models/gun_*): all of them, the parts' file first. Resolves when they are there (or not).
export const GUN_SETS = ['hand', 'gun_hands', 'gun_parts', 'gun_m4a1', 'gun_falcon', 'gun_tsr9', 'gun_kestrel', 'gun_warden', 'gun_mastiff', 'gun_charge'];
export function loadGunModels(opts) {
  return Promise.all(GUN_SETS.map((id) => loadModel(id, opts).catch((err) => { console.warn('gun model ' + id + ': ' + err.message); return null; })));
}

// The disc of a scope's eyepiece: its picture coordinates run 0..1 across it.
function discRadius(geo) {
  geo.computeBoundingBox();
  return (geo.boundingBox.max.x - geo.boundingBox.min.x) / 2;
}
function discUV(geo) {
  geo.computeBoundingBox();
  const b = geo.boundingBox;
  const p = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y));
}

// One attachment by itself, for a picture or the shop's table: the weapon with only it on, everything the bare weapon has
// too out of sight, and real glass in a scope whose lens is black until an eye is behind it.
let displayLens = null;
export function buildPart(weaponId, partId, libs) {
  const gun = buildGun(weaponId, [partId], libs, { detail: 'fp' });
  const bare = buildGun(weaponId, [], libs, { detail: 'fp' });
  const has = new Set();
  bare.root.traverse((o) => { if (o.isMesh && o.name) has.add(o.name); });
  try { bare.dispose(); } catch { /* geometry only */ }
  if (!displayLens) displayLens = new THREE.MeshStandardMaterial({ color: 0x3c5272, metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
  const scoped = !!(GUN_SIGHTS[partId] && GUN_SIGHTS[partId].scope);
  let left = 0;
  gun.root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.name ? has.has(o.name) : !/^(sight|optic)_/.test(partId)) { o.visible = false; return; }
    if (scoped && !o.name) { o.material = displayLens; o.renderOrder = 0; }
    left++;
  });
  if (!left) gun.root.traverse((o) => { if (o.isMesh) o.visible = true; });
  if (gun.setReticle) gun.setReticle(1);
  return gun;
}

export function buildGun(weaponId, parts, libs, opts = {}) {
  const info = gunInfo(weaponId);
  const fp = opts.detail !== 'tp';
  const G = libs.geo;
  const mats = libs.mats;
  const has = normaliseParts(parts, info);
  const longGun = info.model === 'm4a1' || info.model === 'tsr9' || info.kind === 'carbine';
  // a primary's sight, foregrip and magazine fit the long guns; the others take a secondary's parts
  if (!longGun) { has.sight = null; for (const id of PRIMARY_PARTS) has[id] = false; }
  const k = createKit(G, fp);
  const spec = (BUILDERS[info.model] || buildTsr9)(k, info, has, weaponId);
  const own = modelNow('gun_' + info.model);
  const kit = modelNow('gun_parts');
  const baked = !!(own && kit) && opts.plain !== true;
  const skin = opts.skin ? skinById(opts.skin) : null;

  const root = new THREE.Group();
  root.name = 'gun:' + weaponId;
  const meshes = [];
  const owned = [];
  let triangles = 0;
  let reticleMat = null;
  const sightId = spec.sightId || has.sight || 'iron';

  const count = (geo) => (geo.index ? geo.index.count : geo.attributes.position.count) / 3;
  const addMesh = (parent, geo, mat, order) => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = !fp;
    mesh.receiveShadow = true;
    if (order) mesh.renderOrder = order;
    parent.add(mesh);
    meshes.push(mesh);
    owned.push(geo);
    triangles += count(geo);
    return mesh;
  };

  const groups = {};
  if (fp) {
    for (const [name, parentName] of GROUPS) {
      const p = k[name];
      const empty = !BINS.some((bin) => p.bins[bin].length);
      if (empty && name !== 'body' && name !== 'mag' && name !== 'bolt' && name !== 'charge') continue;
      const g = new THREE.Group();
      g.name = name;
      g.position.copy(p.origin);
      if (parentName) g.position.sub(k[parentName].origin);
      (parentName ? groups[parentName] : root).add(g);
      groups[name] = g;
      const back = new THREE.Matrix4().makeTranslation(-p.origin.x, -p.origin.y, -p.origin.z);
      if (baked) {
        for (const q of k.pieces) {
          if (q.group !== name) continue;
          const set = q.set === 'gun' ? own : kit;
          const geo = pieceGeometry(set, 0, q.name);
          if (!geo) continue;
          const mesh = new THREE.Mesh(geo, gunMaterial(set, skin));
          mesh.name = q.name;
          mesh.receiveShadow = true;
          if (q.at) {
            mesh.position.fromArray(q.at.p);
            if (q.at.s) mesh.scale.fromArray(q.at.s);
            if (q.at.turn) mesh.rotation.z = q.at.turn;
          }
          mesh.position.sub(p.origin);
          g.add(mesh);
          meshes.push(mesh);
          triangles += count(geo);
        }
      }
      for (const bin of BINS) {
        if (!p.bins[bin].length) continue;
        if (baked && !SEE[bin]) {
          for (const src of p.bins[bin]) src.dispose();
          continue;
        }
        let geo;
        if (SEE[bin]) {
          geo = THREE.BufferGeometryUtils.mergeGeometries(p.bins[bin], false);
          for (const src of p.bins[bin]) src.dispose();
        } else {
          geo = G.mergeGeos(p.bins[bin]);
          G.scaleUV(geo, UV_SCALE[bin]);
        }
        geo.applyMatrix4(back);
        if (bin === 'steel') addMesh(g, geo, steelMaterial(mats));
        else if (bin === 'poly') addMesh(g, geo, mats.get('plastic', { vertexTint: true, detail: false }));
        else if (bin === 'bare') addMesh(g, geo, mats.get('metal_bare'));
        else if (bin === 'glass') addMesh(g, geo, mats.get('glass', { doubleSide: true }), 2).castShadow = false;
        else if (bin === 'mask') addMesh(g, geo, maskMaterial(), -2).castShadow = false;
        else {
          const sc = GUN_SIGHTS[sightId];
          if (sc && sc.scope) {
            discUV(geo);
            reticleMat = scopeMaterial(sightId, discRadius(geo) / sc.relief);
          } else reticleMat = reticleMaterial(sightId);
          addMesh(g, geo, reticleMat, 3).castShadow = false;
        }
      }
    }
    if (groups.loader) groups.loader.visible = false;
  } else {
    const all = [];
    for (const name of ['body', 'mag', 'bolt', 'charge', 'cyl', 'ejector', 'rounds']) for (const bin of SOLID) all.push(...k[name].bins[bin]);
    if (baked) {
      for (const src of all) src.dispose();
      // the light models: the gun in one mesh, its parts in another (a turned one by itself: its normals turn with it)
      const lists = { gun: [], parts: [] };
      const key = { gun: weaponId, parts: weaponId };
      const add = (geo, set) => {
        const mesh = new THREE.Mesh(geo, gunMaterial(set, skin));
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        root.add(mesh);
        meshes.push(mesh);
        triangles += count(geo);
        return mesh;
      };
      const lod = opts.near ? 0 : 1;
      for (const q of k.pieces) {
        if (q.group === 'loader' || q.group === 'lrounds') continue;
        if (q.at && q.at.turn) {
          const geo = pieceGeometry(kit, lod, q.name);
          if (!geo) continue;
          const mesh = add(geo, kit);
          mesh.position.fromArray(q.at.p);
          mesh.rotation.z = q.at.turn;
        } else {
          lists[q.set].push([q.name, q.at]);
          key[q.set] += ',' + q.name;
        }
      }
      if (lists.gun.length) add(mergePieces(key.gun, own, lod, lists.gun), own);
      if (lists.parts.length) add(mergePieces(key.parts, kit, lod, lists.parts), kit);
    } else {
      // one mesh: one dark surface is enough at this distance
      const geo = G.mergeGeos(all);
      G.scaleUV(geo, 2);
      addMesh(root, geo, steelMaterial(mats));
    }
    for (const name of ['mag', 'bolt', 'charge']) {
      groups[name] = point(name, k[name].origin.x, k[name].origin.y, k[name].origin.z);
      root.add(groups[name]);
    }
  }

  // The fixed furniture has no extra textures. Merge it into one mesh for either level of detail.
  if (info.kind === 'carbine' || info.kind === 'lmg') {
    const trim = createKit(G, fp);
    if (info.kind === 'carbine') shadeFurniture(trim);
    else rookFurniture(trim);
    const geo = G.mergeGeos(trim.body.bins.steel);
    G.scaleUV(geo, UV_SCALE.steel);
    addMesh(root, geo, steelMaterial(mats)).name = 'furniture';
  }
  const muzzle = point('muzzle', spec.muzzle[0], spec.muzzle[1], spec.muzzle[2]);
  const sight = point('sight', spec.eye[0], spec.eye[1], spec.eye[2]);
  sight.userData = Object.assign({ id: sightId }, GUN_SIGHTS[sightId]);
  if (info.hold === 'pistol') sight.userData.relief = sightId === 'iron' ? 0.37 : 0.38;
  const eject = point('eject', spec.eject[0], spec.eject[1], spec.eject[2]);
  const butt = point('butt', spec.butt[0], spec.butt[1], spec.butt[2]);
  root.add(muzzle, butt, spec.gripR, spec.gripL);
  // A revolver's cases come out of the back of its cylinder, wherever the crane has swung it.
  if (spec.ejectOnCylinder && groups.cyl) {
    eject.position.sub(k.cyl.origin);
    groups.cyl.add(eject);
  } else root.add(eject);
  // On a pistol the sight rides the slide.
  (spec.slide && fp ? groups.bolt : root).add(sight);
  if (spec.slide && fp) sight.position.sub(k.bolt.origin);
  const v3 = (a) => (a ? new THREE.Vector3(a[0], a[1], a[2]) : null);

  const gun = {
    root,
    muzzle,
    sight,
    eject,
    butt,
    gripR: spec.gripR,
    gripL: spec.gripL,
    mag: groups.mag,
    bolt: groups.bolt,
    charge: spec.slide ? groups.bolt : groups.charge,
    cylinder: groups.cyl || null,
    ejector: groups.ejector || null,
    rounds: groups.rounds || null,
    loader: groups.loader || null,
    loaderRounds: groups.lrounds || null,
    boltTravel: spec.boltTravel,
    chargeTravel: spec.chargeTravel,
    // where a reload's hands go, in the gun's space (null: the view model works it out)
    magFoot: v3(spec.magFoot),
    well: v3(spec.well),
    slideGrab: v3(spec.slideGrab),
    length: spec.butt[2] - spec.muzzle[2],
    kind: info.kind,
    model: info.model,
    hold: info.hold,
    family: info.family,
    weaponId,
    detail: fp ? 'fp' : 'tp',
    baked,
    skin: skin ? skin.id : '',
    triangles: Math.round(triangles),
    meshes,
    setReticle(v) {
      if (reticleMat) reticleMat.uniforms.uGain.value = 5 * Math.max(0, v);
    },
    dispose() {
      for (const geo of owned) geo.dispose();
      if (reticleMat) reticleMat.dispose();
      if (root.parent) root.parent.remove(root);
    },
  };
  return gun;
}
