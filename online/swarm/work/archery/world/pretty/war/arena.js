import {
  braziersOnFire
} from './flames.js';
import {
  buildHorizon
} from './horizon.js';
import {
  gfx
} from '../shared/gfx.js';
import {
  tournamentStone
} from '../town/joinery.js';
// OWNER: polish role (arena visuals). The war arena is a tournament / siege ground in a walled courtyard just outside
// the town: same sky, warm afternoon sun, stone/timber/clay-tile kit as the town hub (src/town/builder.js).
// Cover: assets/arena/arena.glb (tools/blender/arena.py) models every sim wall IN PLACE inside exactly its footprint
// and height (read from the sim ARENA-LAYOUT block), plus the dressing outside the fence (grandstands with a crowd,
// herald's platform, tents, trebuchet, braziers, pennants). Until it loads (or if it fails) the old box cover, built
// from the same WALLS, stands in. Everything static is merged per material: ~20 draw calls + ~9 for the kit.
// Decoration inside the fence is flat (paths, paving, mud) or tiny (tufts, pebbles, spent arrows): nothing that looks
// like cover but isn't.
// Contract: buildArena(scene) -> { update(state, t), sun }   (update animates the wind flags; t = seconds)
import {
  finish,
  shadeFill
} from '../shared/oldcity.js';
import {
  STYLIZED
} from '../shared/style.js';
import {
  landscape,
  masonry
} from '../shared/vista.js';
import {
  dressWorld
} from '../shared/highlands.js';
import THREE from "../shared/three.js";
import {
  CFG,
  WALLS,
  SPAWNS
} from "../sim.js";
import {
  isTouch
} from "../shared/constants.js";
import {
  makeRng
} from "../shared/textures.js";
import {
  createBuilder,
  townMaterials,
  house,
  curtainWall,
  tower,
  leafyTrees,
  kerb,
  afternoonLight,
  PALETTE,
  hex,
  barrel,
  crate,
  hayBale,
  weaponRack,
  wallTorch,
  banner,
  patch,
} from "../town/builder.js";
import {
  vineTex
} from "../town/textures.js";
// Optional perimeter ivy and roof lighting.
const CASTLE_ON = new URLSearchParams(location.search).get("castle") !== "0";

// The sun court holds the central keep. Blue and red standards mark the two approaches.
const houses = [
  ['#081947', '#155497', '#29949e'],
  ['#520e26', '#aa1b34', '#dc5633'],
  ['#1c1439', '#473274', '#7961a8']
];

function houseOf(w) {
  const x = w.x + w.w / 2;
  return x === CFG.W / 2 ? 2 : Number(x > CFG.W / 2);
}
const fly = 1.92,
  hoist = 1.12,
  folds = 24;

function tournamentCloth(house, hanging) {
  const canvas = document.createElement('canvas');
  const w = canvas.width = hanging ? 384 : 576,
    h = canvas.height = hanging ? 640 : 336;
  const g = canvas.getContext('2d'),
    [dark, mid, light] = houses[house];
  const gold = '#ffcb66',
    pearl = '#fff3bd';

  function poly(points, fill, stroke, width = 1) {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke();
    }
  }

  function edge(i) {
    return hanging ? [
        [i, i],
        [w - i, i],
        [w - i, 528 - i * .56],
        [192, h - 1.16 * i],
        [i, 528 - i * .56]
      ] :
      [
        [i, i],
        [w - 1.87 * i, i],
        [464 - 1.2 * i, 168],
        [w - 1.87 * i, h - i],
        [i, h - i]
      ];
  }
  const dye = g.createLinearGradient(0, 0, hanging ? w : 0, hanging ? 0 : h);
  [dark, mid, light, mid, dark].forEach((c, i) => dye.addColorStop(i / 4, c));
  poly(edge(0), dark);
  g.clip();
  poly(edge(5), gold);
  poly(edge(14), dye);
  poly(edge(26), null, pearl, 3);
  if (hanging) {
    for (const y of [440, 480]) poly([
      [27, y],
      [192, y + 97],
      [357, y],
      [357, y + 15],
      [192, y + 112],
      [27, y + 15]
    ], gold);
    poly([
      [27, 27],
      [357, 27],
      [192, 118]
    ], dark, gold, 4);
  } else {
    for (const side of [-1, 1]) {
      const y = 168 + side * 135;
      poly([
        [340, y],
        [444, 168 + side * 14],
        [492, y],
        [458, y],
        [437, 168 + side * 72],
        [389, y]
      ], gold);
    }
    g.fillStyle = dark;
    g.fillRect(14, 14, 26, h - 28);
  }
  g.save();
  g.translate(hanging ? 192 : 231, hanging ? 272 : 168);

  function ring(r, line, color, fill) {
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    g.lineWidth = line;
    g.strokeStyle = color;
    g.stroke();
  }
  ring(89, 5, gold, dark);
  ring(77, 2, pearl);
  for (let k = 0; k < 8; k++) {
    g.rotate(Math.PI / 4);
    const len = k % 2 ? 131 : 100;
    poly([
      [0, -len],
      [20, -24],
      [0, 0],
      [-20, -24]
    ], gold, dark, 4);
    poly([
      [0, -len + 9],
      [0, -29],
      [-15, -24]
    ], pearl);
  }
  ring(33, 5, gold, mid);
  poly([
    [0, -25],
    [16, 0],
    [0, 25],
    [-16, 0]
  ], pearl);
  if (hanging)
    for (const y of [-196, 176, 284]) poly([
      [0, y - 19],
      [12, y],
      [0, y + 19],
      [-12, y]
    ], pearl);
  g.restore();
  const rand = makeRng(215);
  for (let x = 0; x < w; x += 2) {
    g.fillStyle = 'rgba(20,7,24,' + (.025 + .075 * rand()) + ')';
    g.fillRect(x, 0, 1, h);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    map,
    alphaTest: .45,
    side: THREE.DoubleSide,
    emissiveMap: map,
    emissive: 0xffffff,
    emissiveIntensity: .12,
    roughness: .94
  });
}

// Keep the dimensions of the heraldry independent of wall width. All fittings
// go into the arena's static batches, including those on the shorter cover.
function dressCover(B, scene) {
  const gold = hex('#e8ac4e'),
    brass = hex('#ab682b'),
    steel = hex('#344051'),
    shine = hex('#ffe29a');
  const stud = new THREE.OctahedronGeometry(.038).scale(1, 1, .55);
  const boss = new THREE.CylinderGeometry(.07, .108, .057, 10).rotateX(Math.PI / 2);
  const jewel = new THREE.OctahedronGeometry(.115).scale(.8, 1.34, .48);
  const rim = new THREE.TorusGeometry(.272, .026, 5, 16);
  const weave = new THREE.PlaneGeometry(1, 1, 24, 12);
  const pos = weave.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = .5 - pos.getY(i),
      wave = Math.cos(6 * Math.PI * u + .62 * v);
    pos.setY(i, .5 - v - .009 * (1 - 4 * u * u) * v);
    pos.setZ(i, .109 + .046 * v + (.016 + .014 * v) * wave);
  }
  weave.computeVertexNormals();
  const matrices = houses.map(() => []),
    obj = new THREE.Object3D();
  const box = (x, y, z, w, h, d, col) => B.box('plain', x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2, {
    col,
    bottom: true,
    ao: false
  });
  for (const w of WALLS) {
    const x = w.x + w.w / 2,
      z = w.y + w.h / 2,
      h = w.ht,
      house = houseOf(w);
    B.push().frame(x, 0, z);
    if (h >= 3.3) {
      const shaft = (a, b, y, l, col) => {
        const shape = new THREE.CylinderGeometry(a, b, l, 10);
        B.geo('plain', shape, 0, h + y, 0, 0, col);
        shape.dispose();
      };
      shaft(.032, .051, 1.27, 2.58, steel);
      shaft(.11, .23, .09, .22, brass);
      shaft(.066, .12, .27, .18, gold);
      for (const y of [1.28, 1.43, 2.38, 2.53]) shaft(.067, .067, y, .055, gold);
      shaft(.104, 0, 2.61, .14, brass);
      shaft(0, .104, 2.795, .23, shine);
    }
    for (let j = 0; j < 4; j++) {
      const span = j % 2 ? w.h : w.w,
        depth = (j % 2 ? w.w : w.h) / 2;
      if (span < 1.5) {
        if (h === 1.1 && Math.max(w.w, w.h) === 5) {
          B.push().sub(0, 0, 0, j * Math.PI / 2).sub(0, 0, depth);
          for (const y of [.08, .747]) box(0, y, .016, span, .062, .045, steel);
          for (const u of [-.31, .31]) {
            box(u, .41, .025, .105, .743, .055, steel);
            for (const y of [.135, .69]) B.geo('plain', stud, u, y, .067, 0, gold);
          }
          B.pop();
        }
        continue;
      }
      B.push().sub(0, 0, 0, j * Math.PI / 2).sub(0, 0, depth);
      if (h >= 3) {
        const gate = h === 4 && span === 5,
          top = h * .82;
        const height = gate ? 1.81 : Math.min(h * .64, (span - .74) / .6),
          width = height * .6;
        if (gate) {
          // Let the recessed portcullis show between the two standards.
          box(0, top + .03, .065, 4.22, .067, .074, steel);
          box(0, top + .04, .135, .33, .32, .08, brass);
          B.geo('plain', jewel, 0, top + .04, .186, 0, shine);
          for (const y of [1.05, 1.76]) {
            box(0, y, -.127, 1.18, .094, .065, steel);
            for (const u of [-.46, -.23, 0, .23, .46]) B.geo('plain', stud, u, y, -.083, 0, gold);
          }
        }
        for (const center of gate ? [-1.44, 1.44] : [0]) {
          obj.position.set(...B.world(center, top - height / 2, 0));
          obj.rotation.y = j * Math.PI / 2;
          obj.scale.set(width, height, 1);
          obj.updateMatrix();
          matrices[house].push(obj.matrix.clone());
          for (const t of [-.433, 0, .433]) {
            const u = center + t * width;
            box(u, top + .018, .114, .066, .146, .047, brass);
            box(u, top + .036, .126, .071, .069, .046, gold);
            B.geo('plain', stud, u, top + .033, .146, 0, shine);
          }
        }
        // Bronze straps break up the long stone lintels.
        for (const side of [-1, 1]) {
          const end = side * (span * .5 - .23);
          box(end, h - .287, .099, .16, .106, .055, brass);
          B.geo('plain', stud, end, h - .287, .134, 0, shine);
          if (span > 3) {
            const u = side * (span * .5 - .092);
            for (const y of [.645, h - .69]) {
              box(u, y, .091, .36, .135, .049, steel);
              box(u, y, .123, .362, .024, .03, gold);
              B.geo('plain', stud, u, y, .147, 0, shine);
            }
          }
        }
      } else if (h === 2.1) {
        // The shield centres match the number and spacing in the baked arena.
        const count = Math.max(1, Math.floor(span / 3.5));
        for (let i = 0; i < count; i++) {
          const u = span * ((i + .5) / count - .5);
          B.geo('plain', rim, u, 1.15, .062, 0, gold);
          B.geo('plain', boss, u, 1.15, .088, 0, brass);
          B.geo('plain', stud, u, 1.15, .12, 0, shine);
          for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4;
            B.geo('plain', stud, u + .212 * Math.sin(a), 1.15 + .212 * Math.cos(a), .064, 0, shine);
          }
        }
        for (const side of [-1, 1]) {
          const u = side * (span / 2 - .18);
          box(u, 1.045, .033, .155, 1.5, .11, steel);
          for (const y of [.45, 1.65]) {
            box(u, y, .089, .19, .136, .06, brass);
            B.geo('plain', stud, u, y, .123, 0, shine);
          }
        }
        for (const y of [.493, 1.392]) {
          box(0, y, .017, span, .081, .042, steel);
          for (let i = 0; i < span; i++) B.geo('plain', stud, i + .5 - span / 2, y, .042, 0, gold);
        }
      } else if (span === 5) {
        const n = Math.round(span / .8);
        for (let i = 0; i <= n; i++) {
          const u = (i / n - .5) * (span - .12);
          box(u, .418, .017, .096, .753, .07, steel);
          for (const y of [.135, .69]) {
            box(u, y, .052, .145, .107, .026, brass);
            B.geo('plain', stud, u, y, .068, 0, shine);
          }
        }
        for (const y of [.08, .747]) box(0, y, .028, span, .062, .045, steel);
      }
      B.pop();
    }
    B.pop();
  }
  stud.dispose();
  boss.dispose();
  rim.dispose();
  jewel.dispose();
  matrices.forEach((list, idx) => {
    const cloth = new THREE.InstancedMesh(weave, tournamentCloth(idx, true), list.length);
    list.forEach((m, i) => cloth.setMatrixAt(i, m));
    cloth.receiveShadow = cloth.castShadow = true;
    scene.add(cloth);
  });
}

// Integrate fixed-length fabric strips out from the mast. Ripples bend the
// surface without stretching the print or changing the projectile wind.
function mastFlags(scene) {
  const mats = houses.map((_, i) => tournamentCloth(i, false)),
    flags = [];
  for (const w of WALLS)
    if (w.ht >= 3.3) {
      const geo = new THREE.PlaneGeometry(fly, hoist, folds, 1);
      const flag = new THREE.Mesh(geo, mats[houseOf(w)]);
      flag.position.set(w.x + w.w / 2, w.ht + 1.91, w.y + w.h / 2);
      flag.rotation.y = houseOf(w) === 2 ? -.52 : -1.38;
      flag.castShadow = true;
      scene.add(flag);
      flags.push({
        geo,
        phase: w.x * 1.7 + w.y * .8
      });
    }
  return t => {
    for (const {
        geo,
        phase
      }
      of flags) {
      const p = geo.attributes.position,
        beat = t * 3.4 + phase;
      let x = .035,
        y = 0,
        z = 0;
      for (let i = 0; i <= folds; i++) {
        const u = i / folds;
        if (i) {
          const turn = .42 * Math.sin(beat - 7 * u) + .15 * u * Math.sin(beat * 1.45 - 11 * u);
          const sag = .095 + .105 * u + .095 * u * Math.cos(beat - 5 * u);
          const ds = fly / folds;
          x += ds * Math.cos(turn) * Math.cos(sag);
          z += ds * Math.sin(turn) * Math.cos(sag);
          y -= ds * Math.sin(sag);
        }
        p.setXYZ(i, x, y + hoist / 2, z);
        p.setXYZ(i + folds + 1, x, y - hoist / 2, z);
      }
      p.needsUpdate = true;
      geo.computeVertexNormals();
    }
  };
}


// Retire the old kite shields and flat split banners baked into the same
// cloth batch as the perimeter tents and the barricade shields.
function removeOldStandards(mesh) {
  const g = mesh.geometry,
    a = g.attributes.position,
    src = g.index?.array;
  const keep = [],
    p = new THREE.Vector3();
  const towers = WALLS.filter(w => w.ht >= 3.3);
  mesh.updateWorldMatrix(true, false);
  for (let i = 0; i < (src?.length ?? a.count); i += 3) {
    const first = src ? src[i] : i;
    p.fromBufferAttribute(a, first).applyMatrix4(mesh.matrixWorld);
    if (towers.some(w => p.y > 1 && p.y < w.ht && p.x > w.x - .05 && p.x < w.x + w.w + .05 &&
        p.z > w.y - .05 && p.z < w.y + w.h + .05)) continue;
    keep.push(first, src ? src[i + 1] : i + 1, src ? src[i + 2] : i + 2);
  }
  g.setIndex(keep);
}

export function buildArena(scene) {
  const cx = CFG.W / 2,
    cz = CFG.H / 2,
    rr = makeRng(11),
    M = 22;
  const X0 = -M,
    X1 = CFG.W + M,
    Z0 = -M,
    Z1 = CFG.H + M;
  const updateHorizon = buildHorizon(scene, cx, cz);
  scene.fog = new THREE.Fog(0xbfcfd8, 35, 172);
  const {
    sun
  } = afternoonLight(scene, {
    x: cx,
    z: cz
  }, {
    x: -46,
    y: 45,
    z: 24
  }, 44, isTouch ? 1024 : 2048);

  let animate;
  const mats = townMaterials();
  {
    const span = STYLIZED ? 760 : 420,
      ground = new THREE.PlaneGeometry(span, span); // reaches under the mountains, so no sky shows at their feet
    const uv = ground.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * span / 4.2, uv.getY(i) * span / 4.2);
    const field = new THREE.Mesh(ground, new THREE.MeshStandardMaterial({
      map: mats.grass.map,
      roughness: 1,
      color: 0xd6e2c4
    }));
    field.rotation.x = -Math.PI / 2;
    field.position.set(cx, -0.03, cz);
    field.receiveShadow = true;
    scene.add(field);
  }

  const B = createBuilder(),
    BC = createBuilder(); // BC: stand-in box cover, dropped when the Blender kit loads
  mats.vine = new THREE.MeshStandardMaterial({
    map: vineTex(),
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaTest: 0.45,
    roughness: 0.8
  });
  // ---- worn paths (polylines of blobs) and paving: used by the ground tint too -------------------------------------
  const PATHS = [
    [
      [cx, Z0 + 1],
      [cx, 3],
      [cx - 1, 9.5],
      [cx - 4.5, 14.5],
      [cx - 7, 22],
      [cx - 4.5, 29.5],
      [cx, 33],
      [cx + 4.5, 29.5],
      [cx + 7, 22],
      [cx + 4.5, 14.5],
      [cx + 1, 9.5]
    ],
    [
      [X0 + 2, cz + 0.5],
      [3, cz + 0.5],
      [10, cz - 1],
      [18.5, cz],
      [cx - 7, 22]
    ],
    [
      [cx + 7, 22],
      [45.5, cz],
      [54, cz + 1],
      [61, cz - 0.5],
      [X1 - 2, cz - 0.5]
    ],
    [
      [3, 3],
      [9, 6.5],
      [cx - 4.5, 14.5]
    ],
    [
      [61, 41],
      [55, 37.5],
      [cx + 4.5, 29.5]
    ],
    [
      [61, 3],
      [52, 6],
      [cx + 4.5, 14.5]
    ],
    [
      [3, 41],
      [12, 37],
      [cx - 4.5, 29.5]
    ],
    [
      [cx, 33],
      [cx, 38],
      [cx, Z1 - 1]
    ],
  ];
  // Bare earth where fighters crouch behind cover and burnt rings under the fires. The new look wears them into the turf;
  // the classic look keeps its cut-out patches further down.
  const worn = [];
  if (STYLIZED) {
    const wr = makeRng(5);
    for (const w of WALLS)
      for (let i = 0, n = 1 + Math.round((w.w + w.h) / 5); i < n; i++) {
        const along = w.w >= w.h,
          t = wr(),
          side = wr() < .5 ? -1 : 1,
          off = .45 + wr() * .6;
        worn.push([along ? w.x + t * w.w : w.x + w.w / 2 + side * (w.w / 2 + off), along ? w.y + w.h / 2 + side * (w.h / 2 + off) : w.y + t * w.h, .75 + wr() * .7, .85, 0]);
      }
    for (const [x, z] of BRAZIERS) worn.push([x, z, 1.15, .9, .55]);
  }
  landscape(mats, PATHS, WALLS, true, worn);
  const pathPts = [];
  for (const line of PATHS)
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i], [bx, bz] = line[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.1));
      for (let k = 0; k < n; k++) pathPts.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]);
    }
  const PAVED = [
    [cx, cz, 6.2], ...SPAWNS.map(([x, y]) => [x, y, 1.5])
  ];
  const pathDist = (x, z) => {
    let d = 1e9;
    for (const [px, pz] of pathPts) {
      const e = (px - x) ** 2 + (pz - z) ** 2;
      if (e < d) d = e;
    }
    return Math.sqrt(d);
  };
  const wallDist = (x, z) => {
    let d = 1e9;
    for (const w of WALLS) {
      const dx = Math.max(w.x - x, 0, x - (w.x + w.w)),
        dz = Math.max(w.y - z, 0, z - (w.y + w.h));
      d = Math.min(d, Math.hypot(dx, dz));
    }
    return d;
  };

  // ---- ground: 1 m grid inside the courtyard wall, vertex-tinted (lush / dry patches, worn edges, contact shade) ----
  {
    const lush = [0.62, 0.82, .83],
      dry = [1.22, 1.13, 0.83],
      worn = [1.3, 1.12, 0.82];
    const noise = (x, z) => Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) * 0.5 + Math.sin(z * 0.27 + x * 0.07) * 0.35 + Math.sin((x + z) * 0.6) * 0.15;
    const colAt = (x, z) => {
      const n = noise(x, z) * 0.5 + 0.5;
      let c = lush.map((v, i) => v + (dry[i] - v) * Math.pow(n, 1.6));
      const pd = pathDist(x, z);
      if (pd < 2.2) {
        const t = 1 - pd / 2.2;
        c = c.map((v, i) => v + (worn[i] - v) * t * 0.9);
      }
      const wd = wallDist(x, z);
      if (wd < 1.4) {
        const k = 0.6 + 0.4 * wd / 1.4;
        c = c.map(v => v * k);
      }
      const md = Math.min(Math.abs(x - X0), Math.abs(x - X1), Math.abs(z - Z0), Math.abs(z - Z1));
      if (md < 2.5) {
        const k = 0.62 + 0.38 * md / 2.5;
        c = c.map(v => v * k);
      }
      return c;
    };
    const S = isTouch ? 2 : 1,
      nx = Math.round((X1 - X0) / S),
      nz = Math.round((Z1 - Z0) / S),
      cols = [];
    for (let j = 0; j <= nz; j++) {
      const row = [];
      for (let i = 0; i <= nx; i++) row.push(colAt(X0 + i * S, Z0 + j * S));
      cols.push(row);
    }
    const uv = (x, z) => [x / 4, -z / 4];
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const xa = X0 + i * S,
          xb = xa + S,
          za = Z0 + j * S,
          zb = za + S;
        const a = [xa, 0, zb],
          b = [xb, 0, zb],
          c = [xb, 0, za],
          d = [xa, 0, za];
        B.tri('grass', a, b, c, uv(xa, zb), uv(xb, zb), uv(xb, za), cols[j + 1][i], cols[j + 1][i + 1], cols[j][i + 1]);
        B.tri('grass', a, c, d, uv(xa, zb), uv(xb, za), uv(xa, za), cols[j + 1][i], cols[j][i + 1], cols[j][i]);
      }
    const pr = makeRng(5);
    // Paths are blended directly into the grass material.
    // paving: a cobbled square round the centre tower, small cobbled pads at every spawn, flagstone aprons under pillars
    const darkRim = [0.7, 0.68, 0.64];
    const kr = makeRng(91),
      tones = ['#b9ad9c', '#a79c92', '#c9bda6', '#9a95a0', '#b5a58e'].map(hex);
    for (const [x, z, r] of PAVED) {
      const edge = patch(B, 'cobble', x, z, r + 0.35, 0.02, pr, 2, STYLIZED ? [1, 1, 1] : darkRim, 22);
      if (!STYLIZED) patch(B, 'cobble', x, z, r, 0.026, pr, 2, [1, 1, 1], 22);
      if (STYLIZED && !isTouch) kerb(B, x, z, edge, 0.02, kr, tones);
    }
    for (const w of WALLS)
      if (w.ht >= 3) {
        const x = w.x + w.w / 2,
          z = w.y + w.h / 2,
          edge = patch(B, 'cobble', x, z, Math.max(w.w, w.h) * 0.5 + 0.75, 0.022, pr, 2, STYLIZED ? [0.92, 0.9, 0.87] : [0.78, 0.76, 0.72], 16);
        if (STYLIZED && !isTouch) kerb(B, x, z, edge, 0.02, kr, tones);
      }
    // trampled mud where fighters crouch behind cover, scorch marks from fire arrows, burnt earth under the braziers
    const mud = [0.66, 0.58, 0.5],
      scorch = [0.34, 0.3, 0.27];
    if (!STYLIZED)
      for (const w of WALLS) {
        const n = 1 + Math.round((w.w + w.h) / 5);
        for (let i = 0; i < n; i++) {
          const along = w.w >= w.h,
            t = pr(),
            side = pr() < 0.5 ? -1 : 1,
            off = 0.5 + pr() * 0.7;
          const x = along ? w.x + t * w.w : w.x + w.w / 2 + side * (w.w / 2 + off),
            z = along ? w.y + w.h / 2 + side * (w.h / 2 + off) : w.y + t * w.h;
          patch(B, 'dirt', x, z, 0.6 + pr() * 0.6, 0.016, pr, 3, mud, 12);
        }
      }
    if (!STYLIZED)
      for (let i = 0; i < 9; i++) {
        const x = 4 + pr() * (CFG.W - 8),
          z = 4 + pr() * (CFG.H - 8);
        if (wallDist(x, z) > 1.2) patch(B, 'dirt', x, z, 0.35 + pr() * 0.4, 0.018, pr, 2, scorch, 10);
      }
    if (!STYLIZED)
      for (const [x, z] of BRAZIERS) patch(B, 'dirt', x, z, 1.1, 0.02, pr, 2, scorch, 12);
  }

  // ---- cover (from the sim layout): coursed stone with a plinth and cap, timber barricades with posts and a rail ---
  for (const w of WALLS) {
    const x0 = w.x,
      x1 = w.x + w.w,
      z0 = w.y,
      z1 = w.y + w.h,
      ht = w.ht,
      tone = 0.9 + rr() * 0.1,
      B = BC;
    if (ht >= 1.9) {
      const col = [tone * 1.0, tone * 0.97, tone * 0.93];
      B.box('stone', x0, 0, z0, x1, ht, z1, {
        su: 2,
        col,
        top: false
      });
      B.box('stone', x0 - 0.07, 0, z0 - 0.07, x1 + 0.07, 0.4, z1 + 0.07, {
        su: 2,
        col: col.map(c => c * 0.8)
      });
      B.box('stone', x0 - 0.1, ht, z0 - 0.1, x1 + 0.1, ht + 0.18, z1 + 0.1, {
        su: 1,
        col: hex('#e6dccb'),
        ao: false,
        bottom: true
      });
      if (w.w >= 2 && w.h >= 2 && ht >= 3.3)
        for (const [ax, az] of [
            [x0, z0],
            [x1, z0],
            [x0, z1],
            [x1, z1]
          ]) { // quoins at the corners
          const qx = ax + 0.12 * Math.sign((x0 + x1) / 2 - ax),
            qz = az + 0.12 * Math.sign((z0 + z1) / 2 - az);
          for (let y = 0.5; y < ht - 0.3; y += 0.9) B.box('stone', qx - 0.18, y, qz - 0.18, qx + 0.18, y + 0.4, qz + 0.18, {
            su: 1,
            col: hex('#efe6d6'),
            ao: false
          });
        }
    } else {
      const along = w.w >= w.h,
        len = along ? w.w : w.h;
      B.box('wood', x0, 0, z0, x1, ht - 0.08, z1, {
        su: 2,
        col: hex('#f0e4d4')
      });
      B.box('wood', x0 - 0.04, ht - 0.1, z0 - 0.04, x1 + 0.04, ht, z1 + 0.04, {
        su: 1,
        col: hex('#b08058'),
        ao: false,
        bottom: true
      });
      const n = Math.max(2, Math.round(len / 1.6) + 1);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1),
          px = along ? x0 + t * w.w : x0 + w.w / 2,
          pz = along ? z0 + w.h / 2 : z0 + t * w.h,
          hw = along ? 0.09 : w.w / 2 + 0.05,
          hd = along ? w.h / 2 + 0.05 : 0.09;
        B.box('wood', px - hw, 0, pz - hd, px + hw, ht + 0.12, pz + hd, {
          su: 0.5,
          col: hex('#9a7048')
        });
      }
    }
  }

  // ---- fence round the play area (merged) ----
  {
    const posts = [];
    for (let x = 0; x <= CFG.W; x += 2) posts.push([x, 0], [x, CFG.H]);
    for (let y = 2; y < CFG.H; y += 2) posts.push([0, y], [CFG.W, y]);
    const fc = hex('#a07a50');
    for (const [x, z] of posts) B.box('wood', x - 0.07, 0, z - 0.07, x + 0.07, 1.12, z + 0.07, {
      su: 0.5,
      col: fc
    });
    for (const hgt of [0.45, 0.9]) {
      B.box('wood', 0, hgt - 0.04, -0.03, CFG.W, hgt + 0.04, 0.03, {
        su: 2,
        col: fc,
        ao: false,
        bottom: true
      });
      B.box('wood', 0, hgt - 0.04, CFG.H - 0.03, CFG.W, hgt + 0.04, CFG.H + 0.03, {
        su: 2,
        col: fc,
        ao: false,
        bottom: true
      });
      B.box('wood', -0.03, hgt - 0.04, 0, 0.03, hgt + 0.04, CFG.H, {
        su: 2,
        col: fc,
        ao: false,
        bottom: true
      });
      B.box('wood', CFG.W - 0.03, hgt - 0.04, 0, CFG.W + 0.03, hgt + 0.04, CFG.H, {
        su: 2,
        col: fc,
        ao: false,
        bottom: true
      });
    }
  }

  // ---- the courtyard: curtain wall with corner towers 22 m outside the fence (arrows are culled 20 m out, so none
  // fly through it), an arched gate on the town side, banners + torches on the inner faces, practice-yard dressing.
  {
    const col = hex('#efe6da');
    // plain stand-ins (BC); the detailed walls, towers and gatehouse come from the Blender kit (tools/blender/perimeter.py)
    curtainWall(BC, X0, Z1, X1, Z1, 5.5, 1.4, col);
    curtainWall(BC, X1, Z0, X1, Z1, 5.5, 1.4, col);
    curtainWall(BC, X0, Z0, X0, Z1, 5.5, 1.4, col);
    curtainWall(BC, X0, Z0, cx - 4.5, Z0, 5.5, 1.4, col);
    curtainWall(BC, cx + 4.5, Z0, X1, Z0, 5.5, 1.4, col);
    for (const [x, z] of [
        [X0, Z0],
        [X1, Z0],
        [X0, Z1],
        [X1, Z1]
      ]) tower(BC, x, z, 2.8, 10, PALETTE.roofs[3], col);
    tower(BC, cx - 6, Z0, 2.2, 8.5, PALETTE.roofs[1], col);
    tower(BC, cx + 6, Z0, 2.2, 8.5, PALETTE.roofs[1], col);
    BC.box('stone', cx - 4.5, 4.2, Z0 - 1.1, cx + 4.5, 6.4, Z0 + 1.1, {
      su: 2,
      col,
      bottom: true,
      ao: false
    });
    B.box('wood', cx - 3.6, 0, Z0 - 0.3, cx + 3.6, 4.2, Z0 + 0.1, {
      su: 1.5,
      col: hex('#f0c8a0')
    });
    for (const y of [0.9, 2.2, 3.5]) B.box('iron', cx - 3.6, y, Z0 + 0.1, cx + 3.6, y + 0.14, Z0 + 0.15, {});
    // inner faces: (frame origin on the wall face, local +z pointing into the courtyard, length along local x)
    const faces = [{
        x: cx,
        z: Z0 + 0.7,
        r: 0,
        len: X1 - X0,
        skip: 9
      }, {
        x: cx,
        z: Z1 - 0.7,
        r: Math.PI,
        len: X1 - X0
      },
      {
        x: X0 + 0.7,
        z: cz,
        r: Math.PI / 2,
        len: Z1 - Z0
      }, {
        x: X1 - 0.7,
        z: cz,
        r: -Math.PI / 2,
        len: Z1 - Z0
      },
    ];
    const vr = makeRng(31);
    faces.forEach((f, fi) => {
      B.push().sub(f.x, 0, f.z, f.r);
      const n = Math.floor((f.len - 12) / 9);
      for (let i = 0; i <= n; i++) {
        const x = -(n * 9) / 2 + i * 9;
        if (f.skip && Math.abs(x) < f.skip) continue;
        if (i % 2 === 0) banner(B, x, 4.9, 0.02, (i / 2 + fi) % 2 ? 'bannerBlue' : 'bannerRed', 1.3, 2.6);
        else wallTorch(B, x, 2.3, 0.0);
        if (CASTLE_ON && i < n && vr() < 0.7) { // ivy hanging from the parapet, between the banner/torch spots (clear of the buttresses)
          const vx = x + 1.6 + vr() * 1.6,
            w = 0.9 + vr() * 0.9,
            y0 = 1.2 + vr() * 1.6;
          // Drape one continuous plant over the corbels and down the wall.
          const left = vx - w * .75,
            right = vx + w * .75,
            flip = i % 2;
          const a = [left, 4.4, .33],
            b = [right, 4.4, .33],
            split = (4.4 - y0) / (5.6 - y0);
          B.quad('vine', a, b, [right, 5.6, .4], [left, 5.6, .4], [flip, split, 1 - flip, 1]);
          B.quad('vine', [left, y0, .06], [right, y0, .06], b, a, [flip, 0, 1 - flip, split]);
        }
      }
      B.pop();
    });
    // target butts along the inside of the wall
    for (const [x, z, r] of [
        [cx - 18, Z1 - 4, Math.PI],
        [cx + 18, Z1 - 4, Math.PI],
        [X1 - 4, cz, -Math.PI / 2],
        [X0 + 4, cz + 8, Math.PI / 2]
      ]) {
      B.push().sub(x, 0, z, r);
      B.box('wood', -1.2, 0, -0.5, 1.2, 1.1, 0.5, {
        su: 1,
        col: hex('#e8cf86')
      });
      const d = (rad, y, c) => {
        const g = new THREE.CylinderGeometry(rad, rad, 0.06, 20);
        g.rotateX(Math.PI / 2);
        B.geo('plain', g, 0, 1.75, 0.1 + y, 0, hex(c));
      };
      d(0.7, 0, '#d9b86a');
      d(0.5, 0.02, '#b8342a');
      d(0.32, 0.04, '#f3ead6');
      d(0.15, 0.06, '#e2a531');
      B.box('wood', -0.08, 0, -0.1, 0.08, 2.4, 0.06, {
        su: 1
      });
      B.pop();
    }
    // practice-yard dressing in the band between fence and wall (never inside the fence)
    const pr = makeRng(23);
    const props = [
      ['rack', cx - 12, Z0 + 2.2, 0],
      ['rack', cx + 12, Z0 + 2.2, 0],
      ['rack', X0 + 2.2, cz - 9, Math.PI / 2],
      ['rack', X1 - 2.2, cz + 9, -Math.PI / 2],
      ['hay', cx + 22, Z1 - 3, 0.3],
      ['hay', cx + 23.6, Z1 - 4.4, 1.4],
      ['hay', X0 + 3.5, Z0 + 5, 0.8],
      ['hay', X1 - 4, Z0 + 4.5, 2.2],
      ['hay', X0 + 4, Z1 - 5, 0.1],
      ['barrels', cx - 9, Z1 - 2.2],
      ['barrels', X1 - 2.4, cz - 14],
      ['barrels', X0 + 2.6, cz + 15],
      ['barrels', cx + 16, Z0 + 2.4],
      ['crates', cx - 24, Z1 - 2.6],
      ['crates', X1 - 2.8, Z1 - 7],
      ['crates', X0 + 2.8, Z0 + 9],
      ['crates', cx + 8.5, Z0 + 2.6],
    ];
    for (const [kind, x, z, r] of props) {
      if (kind === 'rack') weaponRack(B, x, z, r);
      else if (kind === 'hay') {
        hayBale(B, x, z, r);
        if (pr() < 0.6) hayBale(B, x + 1.3 * Math.sin(r), z + 1.3 * Math.cos(r), r + 0.2 + pr() * 0.3);
      } else if (kind === 'barrels') {
        barrel(B, x, z, pr() * 6);
        barrel(B, x + 0.75, z + 0.2, pr() * 6);
        barrel(B, x + 0.3, z + 0.7, pr() * 6, 0.9);
      } else {
        const a = pr() * 0.6;
        crate(B, x, z, 0.8, a);
        crate(B, x + 0.9, z + 0.1, 0.7, a + 0.2);
        crate(B, x + 0.4, z + 0.05, 0.6, a + 0.5, 0.8);
      }
    }
    // town roofs beyond the north (sim y < 0) wall
    for (let i = 0; i < 9; i++) {
      const x = -10 + i * 10.5 + (rr() - 0.5) * 3,
        z = Z0 - 14 - rr() * 16;
      B.frame(x, 0, z, (rr() - 0.5) * 0.6);
      house(B, {
        w: 8 + rr() * 2,
        d: 7.5,
        floors: 1 + (i % 2),
        roof: PALETTE.roofs[i % 5],
        plaster: PALETTE.plaster[i % 5],
        stone: PALETTE.stone[i % 3],
        dormer: i % 3 === 0,
        dormerX: 0,
        door: -2,
        windows: [2],
        lantern: false
      });
    }
    B.frame();
  }
  tournamentStone(B, WALLS);
  dressCover(B, scene);
  for (const m of B.build(mats, {
      noCast: ['grass', 'dirt', 'cobble', 'glow', 'sign', 'vine'],
      noReceive: ['glow']
    })) scene.add(m);
  const standIn = BC.build(mats, {
    noCast: []
  });
  for (const m of standIn) {
    m.name = 'arena-standin-' + m.name;
    scene.add(m);
  }
  const kit = loadKit(scene, mats, standIn);

  // ---- trees between the fence and the courtyard wall, more outside it; grass tufts, flowers and stones everywhere ----
  {
    const trees = [];
    for (let i = 0; i < 26; i++) {
      const side = i % 4,
        t = rr(),
        d = 6 + rr() * 11;
      const [x, z] = side === 0 ? [t * CFG.W, -d] : side === 1 ? [t * CFG.W, CFG.H + d] : side === 2 ? [-d, t * CFG.H] : [CFG.W + d, t * CFG.H];
      if (side === 0 && Math.abs(x - cx) < 7) continue; // keep the gate clear
      if (KEEP_OUT.some(([kx, kz, kr]) => Math.hypot(kx - x, kz - z) < kr)) continue; // stands, tents, trebuchet
      trees.push({
        x,
        z,
        s: 0.85 + rr() * 0.5
      });
    }
    for (let i = 0; i < 40; i++) {
      const a = rr() * Math.PI * 2,
        d = 60 + rr() * 60;
      trees.push({
        x: cx + Math.cos(a) * d * 1.1,
        z: cz + Math.sin(a) * d,
        s: 0.9 + rr() * 0.7,
        far: true
      });
    }
    // Layered groves outside the rail, avoiding the entrance and spectator structures.
    const grove = makeRng(312);
    for (const side of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const x = side < 0 ? -4 - grove() * 8 : CFG.W + 4 + grove() * 8;
        const z = (i + grove()) * CFG.H / 12;
        if (KEEP_OUT.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 1)) continue;
        trees.push({
          x,
          z,
          kind: ['oak', 'maple0', 'maple1', 'fir0'][i % 4],
          s: 1.02 + grove() * .48
        });
      }
    const cr = makeRng(41),
      cover = [];
    const inField = (x, z) => x > 0.3 && x < CFG.W - 0.3 && z > 0.3 && z < CFG.H - 0.3;
    const ok = (x, z) => wallDist(x, z) > 0.5 && pathDist(x, z) > 1.4 && !PAVED.some(([px, pz, r]) => Math.hypot(px - x, pz - z) < r + 0.6);
    const N = isTouch ? 600 : 2400;
    for (let i = 0; i < N; i++) {
      const x = X0 + 1.5 + cr() * (X1 - X0 - 3),
        z = Z0 + 1.5 + cr() * (Z1 - Z0 - 3);
      if (!ok(x, z)) continue;
      const inside = inField(x, z),
        k = cr();
      if (inside && k < 0.3) continue; // a bit sparser where people fight
      cover.push({
        x,
        z,
        kind: k > 0.985 ? 'rock' : k > 0.86 ? 'flower' : 'tuft',
        s: k > 0.985 ? 0.15 + cr() * 0.25 : 0.7 + cr() * 0.7
      });
    } { // Dense short meadow in spatial batches, with fewer on phones.
      const P = isTouch ? 220 : 580; // patches of thick grass with bare lawn between (reads as a meadow, not stray stalks)
      for (let i = 0; i < P; i++) {
        const near = i % 3 !== 0;
        const px = near ? cr() * CFG.W : X0 + 1 + cr() * (X1 - X0 - 2),
          pz = near ? cr() * CFG.H : Z0 + 1 + cr() * (Z1 - Z0 - 2),
          r = 1.1 + cr() * 1.7,
          k = Math.round(17 + cr() * 20);
        for (let t = 0; t < k; t++) {
          const a = cr() * 6.283,
            d = Math.sqrt(cr()) * r,
            x = px + Math.cos(a) * d,
            z = pz + Math.sin(a) * d;
          if (x < X0 + 0.4 || x > X1 - 0.4 || z < Z0 + 0.4 || z > Z1 - 0.4) continue;
          if (wallDist(x, z) > 0.3 && pathDist(x, z) > 1.0 && !PAVED.some(([qx, qz, qr]) => Math.hypot(qx - x, qz - z) < qr + 0.3)) cover.push({
            x,
            z,
            kind: 'short',
            s: (0.75 + cr() * 0.5) * (1.15 - 0.5 * d / r)
          });
        }
      }
    }
    // Drifts of wildflowers just outside the rail, leaving the paths clear.
    const edgeRng = makeRng(605);
    for (const side of [0, 1, 2, 3]) {
      const length = side < 2 ? CFG.W : CFG.H;
      for (let along = 1; along < length; along += 2 + edgeRng() * 4) {
        const depth = .95 + edgeRng() * 1.43;
        for (let k = 0; k < (isTouch ? 9 : 22); k++) {
          const a = along + (edgeRng() - .5) * 3.4,
            d = depth + edgeRng() * 1.45 - .69;
          const x = side < 2 ? a : side === 2 ? -d : CFG.W + d;
          const z = side >= 2 ? a : side === 0 ? -d : CFG.H + d;
          if (ok(x, z)) cover.push({
            x,
            z,
            s: .77 + edgeRng() * .69,
            kind: k % 9 === 0 ? 'flower' : k % 5 === 0 ? 'tuft' : 'short'
          });
        }
      }
    } { // A thin base layer even on phones. Full-tier extras stay last for runtime scaling.
      const lr = makeRng(907),
        m = 3,
        area = (CFG.W + 2 * m) * (CFG.H + 2 * m);
      const base = Math.round(area * (isTouch ? 1.25 : 2)),
        n = gfx.tier === 2 ? Math.round(area * 10) : base;
      for (let i = 0; i < n; i++) {
        const x = lr() * (CFG.W + 2 * m) - m,
          z = lr() * (CFG.H + 2 * m) - m,
          worn = pathDist(x, z),
          h = lr();
        if (lr() > (worn - 0.85) / 1.1 || wallDist(x, z) < 0.12 || PAVED.some(([qx, qz, qr]) => Math.hypot(qx - x, qz - z) < qr + 0.15)) continue;
        cover.push({
          x,
          z,
          kind: 'short',
          s: (0.62 + h * 0.5) * Math.min(1, 0.55 + (worn - 0.85) * 0.3),
          full: i >= base
        });
      }
    }
    for (let x = 0; x <= CFG.W; x += 2)
      for (const z of [0, CFG.H]) cover.push({
        x: x + 0.25,
        z: z + 0.2,
        kind: 'tuft',
        s: 1 + cr() * 0.5
      }); // tall grass at the posts
    for (let z = 2; z < CFG.H; z += 2)
      for (const x of [0, CFG.W]) cover.push({
        x: x + 0.2,
        z: z + 0.25,
        kind: 'tuft',
        s: 1 + cr() * 0.5
      });
    for (const f of [
        [X0, Z0, X1, Z0],
        [X0, Z1, X1, Z1],
        [X0, Z0, X0, Z1],
        [X1, Z0, X1, Z1]
      ]) // weeds along the foot of the wall
      for (let t = 0.02; t < 0.98; t += 0.012) {
        const x = f[0] + (f[2] - f[0]) * t + Math.sign(cx - f[0]) * (f[0] === f[2] ? 0.9 + cr() * 0.4 : 0),
          z = f[1] + (f[3] - f[1]) * t + Math.sign(cz - f[1]) * (f[1] === f[3] ? 0.9 + cr() * 0.4 : 0);
        if (Math.abs(x - cx) > 4.5 || f[1] !== Z0) cover.push({
          x,
          z,
          kind: cr() < 0.12 ? 'flower' : 'tuft',
          s: 0.9 + cr() * 0.6
        });
      }
    for (const z of [-17, CFG.H + 17])
      for (let i = 0; i < 14; i++) {
        const x = 2 + i * 4.6;
        if (Math.abs(x - cx) > 6 && !KEEP_OUT.some(([a, b, r]) => Math.hypot(a - x, b - z) < r + 1)) trees.push({
          x,
          z,
          s: 1.17 + grove() * .48,
          far: true,
          fringe: true,
          kind: ['maple0', 'fir0', 'birch0'][i % 3]
        });
      }
    // Beyond the rail only the taller forms read from the playable field.
    const visibleCover = cover.filter(({
      x,
      z,
      kind
    }, i) => {
      const edge = Math.max(-x, x - CFG.W, -z, z - CFG.H);
      if (edge < 3 || kind === 'rock' || kind === 'flower') return true;
      return kind === 'tuft' && i % 3 === 0;
    });
    leafyTrees(scene, trees, 17, visibleCover);
    animate = dressWorld(scene, cx, cz, true, trees.filter(t => !t.far).map(t => [t.x - cx, t.z - cz, t.s]));
  }

  // ---- wind flags on the tall pillars ----
  const ivy = [];
  for (const w of WALLS) {
    if (w.ht < 2.1 || Math.min(w.w, w.h) < 1.4) continue;
    for (const side of [-1, 1]) {
      const a = side > 0 ? 0 : Math.PI;
      ivy.push([w.x + w.w * .5 + side * (w.w * .5 - .45), w.ht + .05, w.y + w.h * .5 + side * (w.h * .5 + .04), a, .75, 1.6]);
      ivy.push([w.x + w.w * .5 + side * (w.w * .5 + .04), w.ht + .05, w.y + w.h * .5 - side * (w.h * .5 - .49), a + Math.PI / 2, .84, 1.3]);
    }
  }
  masonry(scene, ivy);
  const updateFlags = mastFlags(scene);

  function update(s, t) {
    animate(t);
    if (kit.flames) kit.flames.emissiveIntensity = 1.7 + Math.sin(t * 9.1) * 0.25 + Math.sin(t * 23.7) * 0.18;
    updateFlags(t);
    updateHorizon(t);
  }
  return {
    update,
    sun
  };
}

// Dressing positions in tools/blender/arena.py (sim x, y = three x, z). Trees keep clear of these; scorch under braziers.
const BRAZIERS = [
  [-2.2, -2.2],
  [66.2, -2.2],
  [-2.2, 46.2],
  [66.2, 46.2],
  [28.8, -2.6],
  [35.2, -2.6],
  [28.8, 46.6],
  [35.2, 46.6],
  [-2.4, 22],
  [66.4, 22]
];
const KEEP_OUT = [
  [10, 53, 6],
  [16, 53, 6],
  [22, 53, 6],
  [42, 53, 6],
  [48, 53, 6],
  [54, 53, 6], // grandstands (south)
  [-7.5, 28, 4.5],
  [-7.5, 34, 4.5],
  [-7.5, 39, 4],
  [-6.5, 15, 4.5], // west stand, herald's platform
  [73, 6, 4],
  [77.5, 13.5, 4],
  [73.5, 39, 4],
  [8, -11, 4],
  [57, -11.5, 4],
  [76.5, 27, 6], // tents, trebuchet
  [-15.5, -20.2, 3.6],
  [79.5, -20.2, 3.6],
  [-15.5, 64.2, 3.6],
  [79.5, 64.2, 3.6], // wall stairs by the corner towers (perimeter.py)
];

/** assets/arena/arena.glb: one mesh per material, modelled in place (world coords). Replaces the stand-in box cover. */
function loadKit(scene, mats, standIn) {
  const kit = {
    flames: null,
    meshes: []
  };
  (async () => {
    let gl;
    try {
      const [{
        GLTFLoader
      }, {
        DRACOLoader
      }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js')]);
      const base = new URL('../vendor/three/', import.meta.url).href;
      // The hosted game's script policy can block WebAssembly in the decoder worker.
      const draco = new DRACOLoader().setDecoderConfig({
        type: 'js'
      }).setDecoderPath(base + 'libs/draco/gltf/');
      gl = await new GLTFLoader().setDRACOLoader(draco).loadAsync('assets/arena/arena.glb?v=pavise1');
      draco.dispose();
    } catch (e) {
      console.warn('arena kit unavailable, keeping the box cover', e);
      return;
    }
    const own = {
      pstone: mats.stone,
      prubble: mats.stone,
      iron: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.5,
        metalness: 0.55
      }),
      cloth: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        side: THREE.DoubleSide
      }),
      glow: mats.glow.clone(),
    };
    if (CASTLE_ON) {
      const roof = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: .75
      });
      own.roof = shadeFill(finish(roof, 'slate'), 1.14);
    }
    const list = [];
    gl.scene.traverse(o => {
      if (o.isMesh) list.push(o);
    });
    for (const o of list) {
      const key = o.name,
        detail = /_detail$/.test(key);
      if (key === 'cloth') removeOldStandards(o);
      o.removeFromParent();
      if (key === 'crowd_detail' || (isTouch && detail)) {
        o.geometry.dispose();
        continue;
      } // no crowd (user: spectators looked like targets); phones: no stuck arrows or pebbles
      o.material = own[key] || mats[key.replace(/_detail$/, '')] || mats.plain;
      o.castShadow = !detail && key !== 'glow' && key !== 'dirt';
      o.receiveShadow = key !== 'glow';
      o.name = 'arena-kit-' + key;
      o.matrixAutoUpdate = false;
      o.updateMatrix();
      scene.add(o);
      kit.meshes.push(o);
    }
    for (const m of standIn) {
      scene.remove(m);
      m.geometry.dispose();
    }
    kit.flames = own.glow;
    braziersOnFire(scene, BRAZIERS); // the embers glow in the kit, the fire is drawn live
  })();
  return kit;
}