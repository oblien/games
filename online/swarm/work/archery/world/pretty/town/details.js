// OWNER: town role. Town detail pass (2026-12-09): makes the plaza read as a lived-in market square.
//   townDetails(B, scene, { houses, colliders, stone }) -> { mats, cover }
//     B         the town's merged builder (scenery.js): paving, kerbs, steps, crates, bunting... go in its per-material parts
//     houses    townHouses() entries + the door x scenery picked ({...h, door})
//     colliders pushed to for every solid prop inside the walkable area (benches, tree pits)
//     mats      extra builder materials to pass to B.build ('cloth' bunting, 'dsign' extra shop signs)
//     cover     ground-cover items for leafyTrees(..., cover) (grass at house feet, tree pits; no extra draw calls)
// Async, after the build: assets/props/props.glb (tools/blender/props.py) merged into one mesh per finish,
// plus chimney smoke (1 Points call). Phones skip small clutter, prop shadows and smoke.
// Walkable area (layout.js TOWN.walk): circle r 15 + gate road + yard stand. The kerb at r 15.3 marks its edge: almost all
// clutter stands on the cobbled band between the kerb and the house fronts, where nobody can walk.
import THREE from '../shared/three.js';
import {
  stoneFace,
  stoneFaceUV
} from '../shared/oldcity.js';
import {
  makeRng
} from '../shared/textures.js';
import {
  TOWN
} from './layout.js';
import {
  hex,
  barrel,
  crate,
  hayBale,
  lantern,
  weaponRack
} from './builder.js';
import {
  treeBorder,
  basket,
  planter
} from './garden.js';

const LOW = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const KERB_R = 15.3,
  BAND_R0 = 15.56,
  BAND_R1 = 18.9,
  Y_PAVE = 0.028;
const PAVING_TILE = 2.85;
const YARD_CUT = 13.45; // the paving stops here at the yard stand (yard.js lays its own dirt from z = 13.4)
const inNorth = (x, z, m = 0) => z < 0 && Math.abs(x) < 3.45 + m; // gate road opening
const inSouth = (x, z, m = 0) => z > 0 && Math.abs(x) < 7.65 + m; // yard opening
const polar = (r, deg) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
const faceIn = (x, z) => Math.atan2(-x, -z); // builder frame rot so local +z faces the plaza centre
/** The ring house standing at `deg` (layout.js townHouses ring, measured like atan2(z, x) in degrees). */
const angDiff = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
const ringHouse = (houses, deg) => houses.find(h => angDiff(Math.atan2(h.z, h.x) * 180 / Math.PI, deg) < 2 && Math.hypot(h.x, h.z) < 23);

/* ---------- textures ---------- */
/** Extra hanging shop signs (4 cells of 256 x 128 on a 512 x 256 canvas): bread, key, herbs, horseshoe. */
const SIGN = {
  bread: 0,
  key: 1,
  herbs: 2,
  shoe: 3
};
const signUV = i => {
  const x = (i % 2) * 0.5,
    y = i < 2 ? 0.5 : 0;
  return [x, y, x + 0.5, y + 0.5];
};
const signTex = () => {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d'),
    paint = '#f1d28a';
  const board = (x, y) => {
    g.fillStyle = '#6a4325';
    g.beginPath();
    g.roundRect ? g.roundRect(x + 6, y + 6, 244, 116, 14) : g.rect(x + 6, y + 6, 244, 116);
    g.fill();
    g.strokeStyle = '#3a2414';
    g.lineWidth = 6;
    g.stroke();
    g.strokeStyle = 'rgba(0,0,0,.18)';
    g.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.moveTo(x + 10, y + i * 32);
      g.lineTo(x + 246, y + i * 32);
      g.stroke();
    }
  };
  // bread (baker)
  board(0, 0);
  g.fillStyle = paint;
  g.beginPath();
  g.ellipse(128, 70, 70, 32, 0, 0, 7);
  g.fill();
  g.strokeStyle = '#6a4325';
  g.lineWidth = 5;
  for (const dx of [-30, 0, 30]) {
    g.beginPath();
    g.moveTo(128 + dx - 10, 50);
    g.lineTo(128 + dx + 10, 88);
    g.stroke();
  }
  // key (locksmith)
  board(256, 0);
  g.strokeStyle = paint;
  g.lineWidth = 10;
  g.beginPath();
  g.arc(320, 64, 22, 0, 7);
  g.stroke();
  g.fillStyle = paint;
  g.fillRect(340, 58, 110, 12);
  g.fillRect(420, 70, 10, 22);
  g.fillRect(438, 70, 10, 16);
  // herbs (apothecary): a flask with leaves
  board(0, 128);
  g.fillStyle = paint;
  g.beginPath();
  g.moveTo(116, 148);
  g.lineTo(140, 148);
  g.lineTo(140, 172);
  g.lineTo(162, 222);
  g.lineTo(94, 222);
  g.lineTo(116, 172);
  g.closePath();
  g.fill();
  g.fillStyle = '#7fb25a';
  for (const [x, y, r] of [
      [60, 190, 0.6],
      [196, 184, -0.6],
      [70, 168, 0.9],
      [188, 208, -0.3]
    ]) {
    g.save();
    g.translate(x, y);
    g.rotate(r);
    g.beginPath();
    g.ellipse(0, 0, 18, 8, 0, 0, 7);
    g.fill();
    g.restore();
  }
  // horseshoe (smith / stable)
  board(256, 128);
  g.strokeStyle = paint;
  g.lineWidth = 14;
  g.beginPath();
  g.arc(384, 186, 34, Math.PI * 0.15, Math.PI * 0.85, true);
  g.stroke();
  g.fillStyle = '#6a4325';
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (1.2 + i * 0.12);
    g.beginPath();
    g.arc(384 + Math.cos(a) * 34, 186 + Math.sin(a) * 34, 2.5, 0, 7);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** Soft round smoke puff (white, alpha). */
const puffTex = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.5, 'rgba(255,255,255,.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/* ---------- ground: flagstone plaza, kerb, cobbled band, tree pits ---------- */
// Worn lines people walk along (plaza centre <-> spawn, stalls, gate, yard): the flagstones are warmer and darker there.
const WEAR = [
  [
    [6.2, 10.6],
    [0, 0]
  ],
  [
    [-15, 0],
    [0, 0]
  ],
  [
    [15, 0],
    [0, 0]
  ],
  [
    [0, -15],
    [0, 0]
  ],
  [
    [0, 13.4],
    [0, 0]
  ],
  [
    [-8.6, 9.4],
    [0, 0]
  ]
];

function segDist(x, z, [
  [ax, az],
  [bx, bz]
]) {
  const vx = bx - ax,
    vz = bz - az,
    t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)));
  return Math.hypot(x - ax - vx * t, z - az - vz * t);
}

function paveCol(x, z) {
  const n = 0.95 + 0.05 * Math.sin(x * 0.47 + Math.sin(z * 0.31) * 2) * Math.cos(z * 0.39 - x * 0.12) + 0.03 * Math.sin(x * 1.7 + z * 1.3);
  let w = 0;
  for (const s of WEAR) {
    const d = segDist(x, z, s);
    w = Math.max(w, Math.exp(-d * d / 2.2));
  }
  const r = Math.hypot(x, z),
    edge = Math.max(0, (r - 13.2) / 2.1) * 0.12,
    k = n - edge;
  return [k * (1 - w * 0.07), k * (1 - w * 0.12), k * (1 - w * 0.2)];
}

function flatTri(B, k, p, q, s, su, col) {
  const ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]);
  if (ny < 0)[q, s] = [s, q];
  const uv = v => [v[0] / su, -v[2] / su],
    c = v => col(v[0], v[2]);
  B.tri(k, p, q, s, uv(p), uv(q), uv(s), c(p), c(q), c(s));
}
const clipSouth = (x, z) => (z > YARD_CUT && Math.abs(x) < 7.66 ? [x, YARD_CUT] : [x, z]);
/** Polar grid ring r0..r1 on the ground (r0 = 0: a disc). skip(x, z) drops cells; clip moves vertices. */
function ringGrid(B, k, r0, r1, nr, seg, y, su, col, skip, clip = (x, z) => [x, z]) {
  const P = (r, a) => {
    const [x, z] = clip(Math.cos(a) * r, Math.sin(a) * r);
    return [x, y, z];
  };
  for (let i = 0; i < nr; i++) {
    const ra = r0 + (r1 - r0) * i / nr,
      rb = r0 + (r1 - r0) * (i + 1) / nr;
    for (let j = 0; j < seg; j++) {
      const a0 = j / seg * Math.PI * 2,
        a1 = (j + 1) / seg * Math.PI * 2,
        am = (a0 + a1) / 2,
        rm = (ra + rb) / 2;
      if (skip && skip(Math.cos(am) * rm, Math.sin(am) * rm)) continue;
      if (ra === 0) {
        flatTri(B, k, P(0, 0), P(rb, a0), P(rb, a1), su, col);
        continue;
      }
      flatTri(B, k, P(ra, a0), P(rb, a0), P(rb, a1), su, col);
      flatTri(B, k, P(ra, a0), P(rb, a1), P(ra, a1), su, col);
    }
  }
}

// Stagger the joints in successive courses. Each pair of half-blocks follows
// the same 64-sided circle so the bevels meet even on alternating rows.
function fountainPaving(B) {
  const radii = [3.45, 3.76, 4.32, 4.88, 5.44, 5.69];
  const tones = ['#fff6e3', '#f4e2c5', '#fffaf0', '#efdfca', '#faecd5'].map(hex);
  const border = hex('#d5b997'),
    shadow = hex('#947965');
  const angle = Math.PI / 32,
    bevel = .023;
  const point = (r, a, h) => [r * Math.cos(a), Y_PAVE + h, r * Math.sin(a)];
  const [u, v, u1, v1] = stoneFaceUV, mid = (u + u1) / 2;
  for (let row = 0; row < radii.length - 1; row++) {
    const inner = radii[row],
      outer = radii[row + 1];
    for (let i = 0; i < 32; i++) {
      const a = (2 * i + row % 2) * angle;
      const col = row === 0 || row === radii.length - 2 ? border : tones[(i * 3 + row) % tones.length];
      const ring = (r, inset, h) => [
        point(r, a + inset / r, h), point(r, a + angle, h), point(r, a + 2 * angle - inset / r, h)
      ];
      const foot = [...ring(inner, 0, .002), ...ring(outer, 0, .002).reverse()];
      const top = [...ring(inner + bevel, bevel, .016), ...ring(outer - bevel, bevel, .016).reverse()];
      B.quad('cobble', top[0], top[1], top[4], top[5], [u, v, mid, v1], col);
      B.quad('cobble', top[1], top[2], top[3], top[4], [mid, v, u1, v1], col);
      for (let j = 0; j < 6; j++) {
        const next = (j + 1) % 6;
        B.quad('cobble', foot[j], foot[next], top[next], top[j], stoneFaceUV, shadow, col);
      }
    }
  }
}

// Wedge-shaped coping stays flush around the whole bed, including the
// inner corners. Low planting leaves the path and the tree trunks clear.
function flowerBed(B, {
  x,
  z,
  r
}, seed) {
  const pale = hex('#ffebc8'),
    warm = hex('#e7ca9c'),
    foot = hex('#a68a6c');
  const point = (a, d, y) => [x + d * Math.cos(a), y, z + d * Math.sin(a)];
  const course = [
    [r + .22, .03, foot],
    [r + .22, .18, warm],
    [r + .2, .215, pale],
    [r, .215, pale],
    [r - .02, .18, warm],
    [r - .02, .03, foot]
  ];
  const step = 2 * Math.PI / 18;
  for (let i = 0; i < 18; i++) {
    const a = i * step,
      b = a + step;
    for (let j = 1; j < course.length; j++) {
      const [d0, y0, c0] = course[j - 1], [d1, y1, c1] = course[j];
      const dim = i % 3 === 0 ? .88 : 1;
      B.quad('stone', point(b, d0, y0), point(a, d0, y0), point(a, d1, y1), point(b, d1, y1),
        stoneFaceUV, c0.map(c => c * dim), c1.map(c => c * dim));
    }
  }
  B.push().sub(x, 0, z);
  B.disc('plain', 0, 0, r - .02, .155, 18, 1, hex('#463628'));
  treeBorder(B, r, seed);
  B.pop();
}

function ground(B, rr, colliders, cover) {
  B.frame();
  // flagstone plaza inside the kerb (clipped at the yard stand), and the paved stretch of the gate road
  ringGrid(B, 'cobble', 0, KERB_R, 17, 96, Y_PAVE, PAVING_TILE, paveCol, null, clipSouth);
  fountainPaving(B);
  for (const [z0, z1] of [
      [-KERB_R + 0.2, -20.6]
    ]) {
    const xs = [-3.45, -1.15, 1.15, 3.45],
      zs = [z0, (z0 + z1) / 2, z1];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const a = [xs[i], Y_PAVE, zs[j]],
          b = [xs[i + 1], Y_PAVE, zs[j]],
          c = [xs[i + 1], Y_PAVE, zs[j + 1]],
          d = [xs[i], Y_PAVE, zs[j + 1]];
        flatTri(B, 'cobble', a, b, c, PAVING_TILE, paveCol);
        flatTri(B, 'cobble', a, c, d, PAVING_TILE, paveCol);
      }
  }
  // cobbled band between the kerb and the house fronts (not walkable)
  const bandCol = (x, z) => {
    const r = Math.hypot(x, z),
      k = 0.97 - Math.max(0, r - 17.6) * 0.12 + 0.05 * Math.sin(x * 0.9 + z * 0.6);
    return [k, k * 0.94, k * 0.84];
  };
  ringGrid(B, 'cobble', BAND_R0 - 0.3, BAND_R1, 4, 120, Y_PAVE, PAVING_TILE, bandCol, (x, z) => inNorth(x, z, -0.05) || inSouth(x, z, -0.05), clipSouth);
  // Planted stone rings where a plaza tree stands on the paving.
  const pits = TOWN.trees.map(t => ({
    x: t.x,
    z: t.z,
    r: 1.15 * t.s
  }));
  for (const [i, p] of pits.entries()) {
    flowerBed(B, p, 129 + i);
    if (Math.hypot(p.x, p.z) < 15.2) colliders.push({
      x: p.x,
      z: p.z,
      r: p.r + 0.1
    });
    for (let j = 0; j < (LOW ? 6 : 16); j++) {
      const a = rr() * 6.283,
        d = .46 + rr() * (p.r - .82);
      cover.push({
        x: p.x + Math.cos(a) * d,
        y: .15,
        z: p.z + Math.sin(a) * d,
        kind: rr() < .12 ? 'flower' : 'tuft',
        s: .48 + rr() * .37
      });
    }
  }
  const nearPit = (x, z, m) => pits.some(p => Math.hypot(x - p.x, z - p.z) < p.r + m);
  // kerb stones along the walkable edge
  const kerbCol = hex('#dcd3c4');
  const n = Math.round(2 * Math.PI * (KERB_R + 0.13) / 0.85);
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * Math.PI * 2,
      x = Math.cos(a) * (KERB_R + 0.13),
      z = Math.sin(a) * (KERB_R + 0.13),
      L = 2 * Math.PI * (KERB_R + 0.13) / n;
    if (Math.abs(z) < 3.8 || inNorth(x, z, 0.3) || inSouth(x, z, 0.3) || nearPit(x, z, 0.3)) continue;
    B.push().sub(x, 0, z, -a - Math.PI / 2);
    B.box('stone', -L / 2 + 0.025, 0, -0.14, L / 2 - 0.025, 0.14 + rr() * 0.02, 0.14, {
      su: 1,
      col: kerbCol.map(c => c * (0.92 + rr() * 0.1)),
      ao: false
    });
    B.pop();
  }
  for (const s of [-1, 1])
    for (let z = -KERB_R - 0.3; z > -20.4; z -= 0.85) // gate road kerbs
      B.box('stone', s * 3.45 - 0.14, 0, z - 0.82, s * 3.45 + 0.14, 0.15, z - 0.03, {
        su: 1,
        col: kerbCol,
        ao: false
      });
  // Low tufts in the seam against the walls. Leave the paved band clear.
  for (let i = 0; i < (LOW ? 70 : 260); i++) {
    const a = rr() * 360,
      r = 18.18 + rr() * .58,
      [x, z] = polar(r, a);
    if (Math.abs(z) < 4.3 || inNorth(x, z, 0.5) || inSouth(x, z, 0.5)) continue;
    cover.push({
      x,
      z,
      kind: rr() < 0.06 ? 'flower' : 'tuft',
      s: 0.37 + rr() * 0.43
    });
  }
  return pits;
}

/* ---------- house fronts: door steps, extra signs, chimney spots ---------- */
const EXTRA_SIGNS = {
  153: 'bread',
  27: 'herbs',
  '-27': 'shoe',
  233: 'key'
};

function houseFronts(B, houses, chimneys) {
  const step = hex('#d6cdbf');
  for (const h of houses) {
    const {
      w,
      d
    } = h, dz = d / 2;
    B.frame(h.x, 0, h.z, h.rot);
    if (!h.shop) B.box('stone', h.door - 0.78, 0, dz, h.door + 0.78, 0.16, dz + 0.42, {
      su: 1,
      col: step,
      ao: false
    });
    // extra hanging signs on a few ring houses that have none
    const key = Object.keys(EXTRA_SIGNS).find(k => ringHouse([h], +k)),
      sign = !h.sign && key ? EXTRA_SIGNS[key] : null;
    if (sign) {
      const sx = h.door + Math.sign(-h.door || 1) * 1.6,
        sy = 2.85,
        out = 1.25;
      B.box('iron', sx - 0.04, sy, dz, sx + 0.04, sy + 0.08, dz + out, {});
      B.box('iron', sx - 0.03, sy - 0.5, dz, sx + 0.03, sy, dz + 0.06, {});
      // scroll-work under the arm
      B.box('iron', sx - 0.02, sy - 0.28, dz + 0.05, sx + 0.02, sy - 0.24, dz + 0.55, {});
      const uv = signUV(SIGN[sign]),
        z0 = dz + 0.15,
        z1 = dz + out - 0.05,
        top = sy - 0.05,
        bot = top - 0.58;
      B.quad('dsign', [sx, bot, z0], [sx, bot, z1], [sx, top, z1], [sx, top, z0], [uv[2], uv[1], uv[0], uv[3]]);
    }
    // chimney top (same formula as builder.house) for the smoke
    const D0 = d / 2 + 0.3,
      y = (h.ground ?? 3) + 0.22 + (h.floors || 1) * 2.8,
      yr = y + D0 * Math.tan(0.95);
    const cx = h.chimneyX != null ? h.chimneyX : w / 2 - 1.0,
      cz = -D0 * 0.35;
    chimneys.push(B.world(cx, yr + 1.25, cz));
  }
}

/* ---------- bunting across the plaza ---------- */
const FLAG_COLS = ['#b73c26', '#efb34a', '#116374', '#fff3cc'].map(hex);

function bunting(B, a, b, sag, rr) {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]),
    n = Math.floor(L / 0.55);
  const P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  const dx = (b[0] - a[0]) / L,
    dz = (b[2] - a[2]) / L,
    rope = hex('#4a3a2a');
  for (let i = 0; i < n; i++) {
    const p = P(i / n),
      q = P((i + 1) / n);
    B.quad('cloth', [p[0], p[1] - 0.025, p[2]], [q[0], q[1] - 0.025, q[2]], [q[0], q[1] + 0.025, q[2]], [p[0], p[1] + 0.025, p[2]], [0, 0, 1, 1], rope);
    if (i === 0) continue;
    const c = P(i / n),
      hw = 0.17,
      sw = (rr() - 0.5) * 0.08,
      col = FLAG_COLS[i % FLAG_COLS.length];
    B.tri('cloth', [c[0] - dx * hw, c[1], c[2] - dz * hw], [c[0] + dx * hw, c[1], c[2] + dz * hw], [c[0] + dz * sw, c[1] - 0.4, c[2] - dx * sw], [0, 1], [1, 1], [0.5, 0], col, col, col.map(v => v * 0.85));
  }
}
/* ---------- placed props ---------- */
function rolledHay(B, x, z, angle, r, length) {
  hayBale(B, x, z, angle, r, length);
  B.push().sub(x, r, z, angle);
  const straw = hex('#997036');
  for (const s of [-1, 1]) {
    const point = (t, w) => [s * (length / 2 + .004), r * (t + w) * Math.cos(9 * Math.PI * t), r * (t + w) * Math.sin(9 * Math.PI * t)];
    const n = LOW ? 48 : 80;
    for (let i = 0; i < n; i++) {
      const a = .06 + .86 * i / n,
        b = .06 + .86 * (i + 1) / n;
      B.quad('cloth', point(a, 0), point(b, 0), point(b, .028), point(a, .028), undefined, straw);
    }
  }
  B.pop();
}
// Prop footprints for colliders (radius, metres): only props inside the walkable area need them.
function scatter(B, houses, rr, place, colliders) {
  const P = (kind, x, z, rot = 0, s = 1, y = 0, small = false) => {
    if (!(small && LOW)) place.push({
      kind,
      at: [x, y, z],
      rot,
      s
    });
  };
  const local = (h, lx, lz) => {
    B.frame(h.x, 0, h.z, h.rot);
    return B.world(lx, 0, lz);
  };
  // vignettes in front of the ring houses (house frame: front = +z at d/2; the door is at h.door, a window at -h.door)
  const V = {
    bench(h) {
      const p = local(h, 0, h.d / 2 + 0.3);
      P('prop_bench', p[0], p[2], h.rot);
      const q = local(h, 0.95, h.d / 2 + 0.32);
      P('prop_pots', q[0], q[2], h.rot + 0.5, 0.9, 0, true);
    },
    market(h) {
      const zt = h.d / 2 + 1.05;
      B.frame(h.x, 0, h.z, h.rot);
      // trestle table under a striped lean-to awning
      B.box('wood', -1.0, 0.74, zt - 0.38, 1.0, 0.8, zt + 0.38, {
        su: 1,
        col: hex('#c89a6a')
      });
      for (const x of [-0.85, 0.85])
        for (const z of [-0.3, 0.3]) B.box('wood', x - 0.04, 0, zt + z - 0.04, x + 0.04, 0.74, zt + z + 0.04, {
          su: 1
        });
      const ay = 2.75,
        fz = h.d / 2 + 2.0,
        tint = hex(['#c8402e', '#3f6a8e', '#d8a030'][Math.floor(rr() * 3)]);
      B.quad('awning', [-1.5, 2.25, fz], [1.5, 2.25, fz], [1.5, ay, h.d / 2 + 0.05], [-1.5, ay, h.d / 2 + 0.05], [-1.5, 0, 1.5, 1], tint);
      B.quad('awning', [-1.5, 2.05, fz], [1.5, 2.05, fz], [1.5, 2.25, fz], [-1.5, 2.25, fz], [-1.5, 0, 1.5, 0.25], tint);
      for (const x of [-1.42, 1.42]) B.box('wood', x - 0.05, 0, fz - 0.12, x + 0.05, 2.25, fz - 0.02, {
        su: 1
      });
      for (const [kind, x, dz] of [
          ['prop_apples', -0.5, -0.1],
          ['prop_veg', 0.45, 0.05],
          ['prop_apples', 0.0, 0.2]
        ]) {
        const p = local(h, x, zt + dz);
        P(kind, p[0], p[2], h.rot + rr(), 0.9, 0.8, true);
      }
      let p = local(h, 1.55, zt + 0.2);
      P('prop_sacks', p[0], p[2], h.rot + 2.2, 1, 0, true);
      p = local(h, -1.45, zt - 0.2);
      P('prop_veg', p[0], p[2], h.rot, 1, 0, true);
      B.frame(h.x, 0, h.z, h.rot);
      crate(B, -1.55, zt + 0.55, 0.5, 0.2);
      crate(B, -1.5, zt + 0.5, 0.45, 0.6, 0.5);
    },
    cart(h) {
      const p = local(h, 0.2, h.d / 2 + 1.5);
      P('prop_cart', p[0], p[2], h.rot + 1.1);
      const q = local(h, -1.0, h.d / 2 + 0.45);
      P('prop_sacks', q[0], q[2], h.rot + 0.4, 1, 0, true);
    },
    logs(h) {
      const p = local(h, 0.1, h.d / 2 + 0.32);
      P('prop_logs', p[0], p[2], h.rot);
      B.frame(h.x, 0, h.z, h.rot);
      rolledHay(B, 0.4, h.d / 2 + 1.6, 0.4, 0.5, 1.0);
    },
    tavern(h) {
      for (const x of [-0.6, 0.9]) {
        const p = local(h, x, h.d / 2 + 0.3);
        P('prop_bench', p[0], p[2], h.rot, 0.8);
      }
      B.frame(h.x, 0, h.z, h.rot);
      barrel(B, 0.15, h.d / 2 + 1.4, 1.0);
      barrel(B, 0.85, h.d / 2 + 1.55, 0.3);
      barrel(B, 0.5, h.d / 2 + 1.5, 0.7, 0.8);
      crate(B, -0.6, h.d / 2 + 1.5, 0.6, 0.3);
    },
    planters(h) {
      for (const x of [-1.0, 1.0]) {
        const p = local(h, x, h.d / 2 + 0.6);
        P('prop_planter', p[0], p[2], h.rot + rr());
      }
      const q = local(h, 0, h.d / 2 + 0.3);
      P('prop_bench', q[0], q[2], h.rot, 0.8);
    },
    tailor(h) {
      const p = local(h, 0.1, h.d / 2 + 0.35);
      P('prop_pots', p[0], p[2], h.rot);
      const q = local(h, -1.0, h.d / 2 + 0.6);
      P('prop_planter', q[0], q[2], h.rot);
    },
  };
  const plan = {
    126: 'planters',
    153: 'market',
    180: 'logs',
    207: 'tavern',
    233: 'cart',
    54: 'bench',
    27: 'market',
    0: 'tailor',
    '-27': 'logs',
    '-53': 'cart'
  };
  for (const k in plan) {
    const h = ringHouse(houses, +k);
    if (h && !h.shop) V[plan[k]](h);
  }
  // the alley mouths between ring houses: crates, barrels, hay, pots
  B.frame();
  [40.5, 13.5, -13.5, -40, 139.5, 166.5, 193.5, 220].forEach((a, i) => {
    const [x, z] = polar(18.7, a), rot = faceIn(x, z), t = i % 4;
    if (Math.abs(z) < 5) return; // leave the window boxes clear
    B.push().sub(x, 0, z, rot);
    if (t === 0) {
      crate(B, -0.4, 0, 0.7, 0.1);
      crate(B, -0.35, 0.05, 0.55, 0.5, 0.7);
      barrel(B, 0.55, 0.1, 2);
    } else if (t === 1) {
      barrel(B, -0.4, 0, 1);
      barrel(B, 0.3, -0.25, 2.1);
      rolledHay(B, 0.1, 0.7, 0.3, 0.45, 0.9);
    } else if (t === 2) {
      crate(B, 0, -0.1, 0.75, 0.3);
      crate(B, 0.75, 0.1, 0.6, 1.1);
    } else {
      rolledHay(B, -0.2, 0, 1.3, 0.55, 1.1);
      crate(B, 0.7, 0.35, 0.55, 0.2);
    }
    B.pop();
    const p = polar(18.0, a + (i % 2 ? 2.5 : -2.5));
    P(i % 2 ? 'prop_pots' : 'prop_sacks', p[0], p[1], rot + i, 0.9, 0, true);
  });
  // benches round the fountain (walkable: colliders) and planters at the gate road and the yard entrance
  for (const a of [40, 140, 228, 312]) {
    const [x, z] = polar(8.6, a), rot = faceIn(x, z);
    P('prop_bench', x, z, rot);
    for (const s of [-0.5, 0.5]) colliders.push({
      x: x + Math.cos(rot) * s,
      z: z - Math.sin(rot) * s,
      r: 0.42
    });
  }
  for (const s of [-1, 1]) {
    if (s < 0) P('prop_planter', -4.35, -17.4, 0); // (the gate warden stands on the east side)
    P('prop_planter', s * 6.95, 12.9, 0.3 * s);
    colliders.push({
      x: s * 6.95,
      z: 12.9,
      r: 0.62
    }); // yard entrance (walkable: collider)
  }
  P('prop_trough', -12.9, 6.9, faceIn(-12.9, 6.9) + Math.PI / 2);
  // the yard stand: a rack of practice bows and spears on the west fence, straw bales on the east (walkable: colliders)
  B.frame();
  weaponRack(B, -7.0, 17.6, Math.PI / 2);
  rolledHay(B, 6.85, 17.1, Math.PI / 2, 0.5, 1.0);
  rolledHay(B, 6.85, 18.25, Math.PI / 2 + 0.2, 0.45, 0.9);
  for (const z of [16.95, 18.25]) colliders.push({
    x: -7.0,
    z,
    r: 0.5
  }, {
    x: 6.85,
    z,
    r: 0.55
  });
  P('prop_cart', 13.2, 8.2, 2.4);
}

/** Flower baskets hanging on the lamp posts (opposite side from the lantern arm), and two more lamps at the gate road. */
function lamps(B, rr, colliders) {
  B.frame();
  const extra = [
    [-4.4, -15.6],
    [4.4, -15.6]
  ];
  for (const [x, z] of extra) lantern(B, x, 0, z, false);
  for (const [x, z] of [...TOWN.lampPosts, ...extra]) {
    B.box('iron', x - 0.42, 2.62, z - 0.02, x, 2.66, z + 0.02, {});
    for (const dx of [-.128, .128]) {
      const wire = new THREE.CylinderGeometry(.01, .01, .35, 4).rotateZ(Math.atan2(dx, .32));
      B.geo('iron', wire, x - .4 + dx / 2, 2.46, z);
      wire.dispose();
    }
    const g = new THREE.SphereGeometry(0.2, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    B.geo('wood', g, x - 0.4, 2.3, z, 0, hex('#8a6040'));
    g.dispose();
    basket(B, x - .4, 2.296, z, rr);
  }
}

/* ---------- public ---------- */
export function townDetails(B, scene, {
  houses,
  colliders,
  stone
}) {
  const rr = makeRng(907),
    cover = [],
    place = [],
    chimneys = [];
  const std = o => new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0,
    ...o
  });
  const mats = {
    cloth: std({
      side: THREE.DoubleSide,
      roughness: 0.95
    }),
    dsign: std({
      map: signTex(),
      side: THREE.DoubleSide
    }),
  };
  ground(B, rr, colliders, cover);
  houseFronts(B, houses, chimneys);
  // bunting: long festive strings crossing above the fountain, between houses across the plaza
  B.frame();
  const front = deg => {
    const h = ringHouse(houses, deg);
    return h ? B.frame(h.x, 0, h.z, h.rot).world(0, 7.25, h.d / 2 + 0.36) : null;
  };
  for (const [a, b, sag] of [
      [126, 54, 1.2],
      [233, -53, 1.4]
    ]) {
    const p = front(a),
      q = front(b);
    B.frame();
    if (p && q) bunting(B, p, q, sag, rr);
  }
  scatter(B, houses, rr, place, colliders);
  for (const {
      kind,
      at,
      rot
    }
    of place) {
    if (kind === 'prop_planter') planter(B.frame(...at, rot), 1 + Math.abs(Math.round(at[0] * 911 + at[2] * 43)));
  }
  lamps(B, rr, colliders);
  B.frame();
  loadProps(scene, place, LOW ? null : chimneys, stone);
  return {
    mats,
    cover
  };
}

/* ---------- async: Blender props and smoke ---------- */
function loadProps(scene, place, chimneys, stone) {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0
  });
  (async () => {
    let kit = null;
    try {
      const {
        GLTFLoader
      } = await import('three/addons/loaders/GLTFLoader.js');
      const gl = await new GLTFLoader().loadAsync('assets/props/props.glb?plaza=2');
      kit = {};
      gl.scene.traverse(o => {
        if (o.isMesh) kit[o.name] = o.geometry;
      });
    } catch (e) {
      console.warn('town props unavailable', e);
      return;
    }
    // The planter and trough shells share the fountain material. The plants
    // are already in the garden batch, so omit the old clipped shrubs.
    const painted = {
      name: 'town-props',
      material: mat,
      pos: [],
      nor: [],
      col: []
    };
    const carved = {
      name: 'town-carved',
      material: stone,
      pos: [],
      nor: [],
      col: [],
      uv: []
    };
    const m = new THREE.Matrix4(),
      nm = new THREE.Matrix3(),
      q = new THREE.Quaternion(),
      v = new THREE.Vector3(),
      up = new THREE.Vector3(0, 1, 0),
      s = new THREE.Vector3();

    function append(g0, {
      pos,
      nor,
      col,
      uv
    }) {
      if (!g0) return;
      if (uv && !g0.attributes.uv) stoneFace(g0);
      const g = g0.index ? g0.toNonIndexed() : g0;
      const P = g.attributes.position,
        N = g.attributes.normal,
        C = g.attributes.color;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m);
        pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        nor.push(v.x, v.y, v.z);
        if (C) col.push(C.getX(i), C.getY(i), C.getZ(i));
        else col.push(1, 1, 1);
        if (uv) uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i));
      }
      if (g !== g0) g.dispose();
    }
    for (const p of place) {
      m.compose(v.fromArray(p.at), q.setFromAxisAngle(up, p.rot || 0), s.setScalar(p.s || 1));
      nm.getNormalMatrix(m);
      if (p.kind !== 'prop_planter') append(kit[p.kind], painted);
      append(kit[p.kind + '_stone'], carved);
    }
    for (const {
        name,
        material,
        pos,
        nor,
        col,
        uv
      }
      of [painted, carved]) {
      if (!pos.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.computeBoundingSphere();
      const mesh = new THREE.Mesh(g, material);
      mesh.name = name;
      mesh.castShadow = !LOW;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      mesh.updateMatrix();
      scene.add(mesh);
    }
    if (chimneys && chimneys.length) smoke(scene, chimneys.filter((c, i) => i % 2 === 0));
  })();
}

/** Thin wood smoke from chimneys: one Points draw call, puffs rise, drift with the wind, grow and fade. */
function smoke(scene, chimneys) {
  const PER = 9,
    n = chimneys.length * PER,
    base = new Float32Array(n * 3),
    seed = new Float32Array(n),
    pos = new Float32Array(n * 3);
  chimneys.forEach((c, i) => {
    for (let k = 0; k < PER; k++) {
      const j = i * PER + k;
      base.set(c, j * 3);
      seed[j] = (k + Math.random() * 0.5) / PER;
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('base', new THREE.BufferAttribute(base, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      map: {
        value: puffTex()
      },
      time: {
        value: 0
      },
      scale: {
        value: 600
      }
    },
    vertexShader: `attribute vec3 base; attribute float seed; uniform float time, scale; varying float vA;
      void main() {
        float age = fract(time * 0.085 + seed);
        vec3 p = base + vec3(age * 2.6 + sin(seed * 40.0 + time * 0.7) * 0.25 * age, age * 5.5, -age * 1.2 + cos(seed * 30.0 + time * 0.5) * 0.2 * age);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (0.5 + age * 2.6) * scale / -mv.z;
        vA = 0.34 * smoothstep(0.0, 0.12, age) * (1.0 - age);
      }`,
    fragmentShader: `uniform sampler2D map; varying float vA;
      void main() { vec4 t = texture2D(map, gl_PointCoord); gl_FragColor = vec4(vec3(0.86, 0.85, 0.83), t.a * vA); }`,
  });
  const pts = new THREE.Points(g, mat);
  pts.name = 'town-smoke';
  pts.frustumCulled = false;
  pts.renderOrder = 3;
  const buf = new THREE.Vector2();
  pts.onBeforeRender = (r, sc, cam) => {
    mat.uniforms.time.value = performance.now() / 1000;
    r.getDrawingBufferSize(buf);
    mat.uniforms.scale.value = buf.y * 0.5 / Math.tan((cam.fov || 60) * Math.PI / 360);
  };
  scene.add(pts);
}