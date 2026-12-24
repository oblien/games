// props.js: every object kind a map uses, as geometry made by code.
//
// A prop is built in its own frame: the centre of its base at the origin, before its yaw. X is
// obj.s[0], Y (up) obj.s[1], Z obj.s[2]. What comes back is a short list of parts, one per material,
// already merged, ready for world/mapbuild.js to turn into place and merge again by material.
//
// Exports
//   PROP_KINDS                          every kind propParts knows
//   propParts(kind, obj, libs) -> [part]
//       part: { geo, mat, tint, cast, uv, bake }
//         geo    THREE.BufferGeometry in the object's own frame: position, normal, uv (metres, or atlas
//                cells for the decal and foliage keys), color (linear; the paint of each piece), and
//                'sway' (float) on foliage. Shapes are cached and SHARED between calls: never change or
//                dispose them, call propsClear() instead
//         mat    a key of the material library ('corrugated', 'metal_painted', 'decal_number', ...) or one
//                of this module's own: 'foliage', 'moss', 'glow', 'led' (see propOwnMaterial)
//         tint   '#rrggbb' or null: multiplies the colours in geo (a container's paint)
//         cast   false: casts no shadow
//         uv     [du, dv] to add to the UVs of this copy (so no two containers show the same streaks),
//                false: leave them (atlas cells), undefined: the caller may shift them as it likes
//         bake   how world/lightbake.js should light it: 'vertex' | 'box' | 'point' | 'none'
//       obj: a map object (sim/mapkit.js). Read: s, seed, tint, color, axis, hollow, open, doors, moss,
//       layers, steps, dir, m. Hints a caller may add: inner { zn, zp, y0, y1, xn, xp } (the hollow of a
//       container in its own frame, measured from the collision world), glow ('#rrggbb': the lamp is lit),
//       pitch and arm (the surveillance camera's tilt and the length of its wall arm), tube (a strip light's
//       length, for the kind 'light_fixture').
//       libs: { tex, engine } of docs/ARCHITECTURE.md 6 (tex for the stencil atlas, engine.quality for how
//       finely big faces are cut up for baking). An unknown kind gives one console.warn and a plain box.
//   propOwnMaterial(key, libs, shareMap) -> THREE.Material   a NEW material for 'foliage', 'moss', 'glow' or
//                                       'led'; the caller owns and disposes it. userData.time ({ value })
//                                       drives the sway and the blink; userData.owned lists the textures to
//                                       dispose with it. shareMap: the map of a foliage material made before,
//                                       so 'moss' uses the same atlas
//   liveryOf(color) -> { name, frame, paint }      which shipping line a container colour belongs to
//   propsWarm() -> boolean              draws one more cell of the foliage atlas; true while there are more
//                                       (optional: lets a loader spread that work over several turns)
//   propsClear()                        forgets the cached shapes

import { THREE } from '../three.js';
import * as G from '../engine/geo.js';
import { CONTAINER_PAINTS } from '../engine/materials.js';
import { MK_SHELF_LEVELS, MK_SHELF_GOODS } from '../sim/mapkit.js';
import { townKinds } from './town.js';

// ---------------------------------------------------------------- small tools

const PI = Math.PI;
const cache = new Map();
const warned = new Set();
const tmpColor = new THREE.Color();

// Paint a piece gets when the builder names none: the keys that take a paint, and their own colour.
const PAINT = {
  metal_painted: '#6f767c', metal_rust: '#66736b', corrugated: '#7a3b2a', plaster: '#cfc8b8', tile: '#d9d6cc',
  lino: '#7f8b82', rubber: '#1e1e20', plastic: '#2b2d30', adobe: '#d3c0a0', stone: '#cdbd9d', sand: '#cbb694', fabric: '#5b604b', glass: '#b4d2ca', leather: '#3c2b1f',
  decal_number: '#e6e2d6',
};
const ATLAS_KEYS = { decal_sign: 1, decal_number: 1, decal_stripes: 1, decal_leak: 1, foliage: 1, moss: 1, glow: 1, led: 1 };

function rng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function r3(v) {
  return Math.round(v * 1000) / 1000;
}

// The size of an object: its own, or the kind's usual one when the map gives none (or only a scale of 1).
function sizeOf(obj, def) {
  const s = obj && obj.s;
  if (!s || (s[0] === 1 && s[1] === 1 && s[2] === 1)) return def.slice();
  return [s[0] || def[0], s[1] || def[1], s[2] || def[2]];
}

function shade(hex, k) {
  return tmpColor.set(hex).multiplyScalar(k).clone();
}

// A kit collects pieces by material and merges each material's pieces into one geometry at the end.
function makeKit() {
  const groups = new Map();
  const kit = {
    add(mat, color, geo, m, flags) {
      if (m) G.transformGeo(geo, m);
      G.paintGeo(geo, color || PAINT[mat] || '#ffffff');
      const id = mat + (flags ? JSON.stringify(flags) : '');
      let g = groups.get(id);
      if (!g) {
        g = { mat, flags: flags || {}, list: [] };
        groups.set(id, g);
      }
      g.list.push(geo);
      return geo;
    },
    // A box standing on (x, y, z), or centred there with o.center. o: bevel, seg, skip, rot [rx, ry, rz], uv, flags
    box(mat, color, sx, sy, sz, x, y, z, o) {
      const q = o || {};
      const g = G.boxGeo(sx, sy, sz, { bevel: q.bevel || 0, seg: q.seg || 0, skip: q.skip, origin: q.center ? 'center' : 'base' });
      if (q.uv) G.scaleUV(g, 1, 1, q.uv[0], q.uv[1]);
      const r = q.rot || [0, 0, 0];
      return kit.add(mat, color, g, G.trs(x, y, z, r[0], r[1], r[2]), q.flags);
    },
    // An upright cylinder standing on (x, y, z); with o.axis 'x' or 'z' it lies along that axis, centred there.
    cyl(mat, color, r, h, x, y, z, o) {
      const q = o || {};
      const g = q.round ? G.roundedCylGeo(r, h, q.round, { seg: q.seg || 12, steps: 2 }) : G.cylGeo(r, h, { seg: q.seg || 12, rTop: q.rTop, caps: q.caps });
      return kit.add(mat, color, g, axisMatrix(q.axis, h, x, y, z), q.flags);
    },
    lathe(mat, color, profile, x, y, z, o) {
      const q = o || {};
      const g = G.latheGeo(profile, { seg: q.seg || 14, crease: q.crease });
      return kit.add(mat, color, g, axisMatrix(q.axis, q.len || 0, x, y, z), q.flags);
    },
    tube(mat, color, path, radius, o) {
      const q = o || {};
      const g = G.tubeGeo(path, radius, { radial: q.radial || 6, caps: q.caps, closed: q.closed, bend: q.bend || 0, bendSeg: q.bendSeg || 3 });
      return kit.add(mat, color, g, q.m || null, q.flags);
    },
    // A flat rectangle facing +Z, its bottom edge on the origin of m. o: seg, uv [du, dv], flags
    plate(mat, color, w, h, m, o) {
      const q = o || {};
      const g = G.plateGeo(w, h, { seg: q.seg || 0, origin: 'base' });
      if (q.uv) G.scaleUV(g, 1, 1, q.uv[0], q.uv[1]);
      return kit.add(mat, color, g, m, q.flags);
    },
    // A flat rectangle lying down, facing +Y (w along X, d along Z), centred on the origin of m.
    slab(mat, color, w, d, m, o) {
      const q = o || {};
      const g = G.plateGeo(w, d, { seg: q.seg || 0, axis: 'y' });
      if (q.uv) G.scaleUV(g, 1, 1, q.uv[0], q.uv[1]);
      return kit.add(mat, color, g, m, q.flags);
    },
    done(extra) {
      const parts = [];
      for (const g of groups.values()) {
        const part = Object.assign({ geo: G.mergeGeos(g.list), mat: g.mat, tint: null, cast: true }, g.flags, extra || {});
        if (ATLAS_KEYS[g.mat]) {
          part.uv = false;
          if (part.cast === true && g.flags.cast === undefined) part.cast = false;
        }
        parts.push(part);
      }
      return parts;
    },
  };
  return kit;
}

function axisMatrix(axis, len, x, y, z) {
  if (axis === 'x') return G.trs(x, y, z, 0, 0, -PI / 2).multiply(G.trs(0, -len / 2, 0));
  if (axis === 'z') return G.trs(x, y, z, PI / 2, 0, 0).multiply(G.trs(0, -len / 2, 0));
  return G.trs(x, y, z);
}

// A wheel lying along X, centred on (x, y, z): tyre and hub.
function wheel(kit, r, w, x, y, z, hub) {
  kit.cyl('rubber', '#121214', r, w, x, y, z, { axis: 'x', round: Math.min(r * 0.3, w * 0.35), seg: 16 });
  // the rim on both sides: a lip, a dish, the hub with its nuts
  const h = w / 2 + 0.004;
  const ri = r * 0.6;
  const prof = [[ri, 0], [ri, h * 0.2], [ri * 0.9, h * 0.2 - 0.03], [ri * 0.45, h * 0.2 - 0.05], [ri * 0.36, h * 0.2 + 0.02], [0, h * 0.2 + 0.02]];
  for (const s of [-1, 1]) {
    const g = G.latheGeo(prof, { seg: 14 });
    kit.add('metal_painted', hub || '#8a8d90', g, G.trs(x + s * h * 0.8, y, z, 0, 0, -s * PI / 2));
  }
}

// A rectangle of an atlas texture: w by h metres, bottom edge on the origin, facing +Z.
function atlasQuad(w, h, f, both) {
  const g = G.plateGeo(w, h, { origin: 'base', double: !!both });
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, f.u0 + (f.u1 - f.u0) * uv.getX(i) / w, f.v0 + (f.v1 - f.v0) * uv.getY(i) / h);
  return g;
}

// ---------------------------------------------------------------- foliage: one small canvas atlas

const ATLAS_W = 768;
const ATLAS_H = 768;
const CELL = 256;
const CELLS = { grass: 0, plant: 1, ivy: 2, leaves: 3, streak: 4, blotch: 5, frond: 6 };

function cellRect(name) {
  const i = CELLS[name];
  const cx = i % 3;
  const cy = Math.floor(i / 3);
  const m = 5;
  return {
    u0: (cx * CELL + m) / ATLAS_W, u1: ((cx + 1) * CELL - m) / ATLAS_W,
    v0: 1 - ((cy + 1) * CELL - m) / ATLAS_H, v1: 1 - (cy * CELL + m) / ATLAS_H,
  };
}

function leafShape(ctx, x, y, len, wid, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fill();
  ctx.restore();
}

// The atlas is drawn one cell at a time, so a loader can give the page a turn between cells.
let atlas = null;

function atlasState() {
  if (atlas) return atlas;
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  // read back at the end: a canvas kept in memory draws these thousands of small shapes quicker, and gives them back at once
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const rnd = rng(9173);
  const steps = [];
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const cellOrigin = (name) => [(CELLS[name] % 3) * CELL, Math.floor(CELLS[name] / 3) * CELL];
  const inCell = (name, fn) => {
    const o = cellOrigin(name);
    ctx.save();
    ctx.beginPath();
    ctx.rect(o[0] + 6, o[1] + 6, CELL - 12, CELL - 12);
    ctx.clip();
    ctx.translate(o[0], o[1]);
    fn();
    ctx.restore();
  };
  const greens = ['#465c25', '#536a2a', '#617632', '#4b6428', '#6c7b3b', '#394d20'];
  const dry = ['#8d8a50', '#7d7a44', '#9a9460'];

  steps.push(() => inCell('grass', () => {
    for (let i = 0; i < 150; i++) {
      const bx = 128 + (rnd() - 0.5) * 120;
      const lean = (bx - 128) * 0.9 + (rnd() - 0.5) * 70;
      const h = 80 + rnd() * 160;
      const w = 2.4 + rnd() * 2.6;
      ctx.fillStyle = rnd() < 0.2 ? pick(dry) : pick(greens);
      ctx.beginPath();
      ctx.moveTo(bx - w, 250);
      ctx.quadraticCurveTo(bx + lean * 0.3, 250 - h * 0.6, bx + lean, 250 - h);
      ctx.quadraticCurveTo(bx + lean * 0.4 + w, 250 - h * 0.5, bx + w, 250);
      ctx.fill();
    }
  }));

  // a palm's frond from its stalk (below) to its tip: a spine and long narrow leaves off both sides of it
  steps.push(() => inCell('frond', () => {
    for (let i = 0; i < 74; i++) {
      const t = i / 74;
      const y = 250 - t * 236;
      for (const s of [-1, 1]) {
        const len = 118 * (1 - 0.35 * t) * (0.86 + rnd() * 0.16);
        const c = rnd() < 0.12 ? pick(dry) : pick(['#64793a', '#71873f', '#5a7034', '#7d9149', '#879a52']);
        leafShape(ctx, 128, y, len, 3.1, s * (1.02 - 0.5 * t + (rnd() - 0.5) * 0.1), c);
      }
    }
    ctx.strokeStyle = '#a3a868';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 252);
    ctx.lineTo(128, 12);
    ctx.stroke();
  }));

  steps.push(() => inCell('plant', () => {
    for (let s = 0; s < 7; s++) {
      const lean = (s - 3) * 26 + (rnd() - 0.5) * 20;
      const h = 150 + rnd() * 85;
      ctx.strokeStyle = '#4a5f2a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(128 + (s - 3) * 5, 250);
      ctx.quadraticCurveTo(128 + lean * 0.4, 250 - h * 0.6, 128 + lean, 250 - h);
      ctx.stroke();
      for (let k = 0; k < 9; k++) {
        const t = 0.2 + 0.8 * k / 8;
        const x = 128 + lean * t * t * 0.4 + lean * t * 0.6;
        const y = 250 - h * t;
        const side = k % 2 ? 1 : -1;
        leafShape(ctx, x, y, 36 + rnd() * 26, 13 + rnd() * 7, side * (0.7 + rnd() * 0.7), pick(greens));
      }
      leafShape(ctx, 128 + lean, 250 - h, 30, 10, lean * 0.01, pick(dry));
    }
  }));

  steps.push(() => inCell('ivy', () => {
    const tones = ['#2e5526', '#3d6a2b', '#4f7d33', '#274a22', '#5e8a3a'];
    const topEdge = (x) => 14 + 30 * (0.5 + 0.5 * Math.sin(x * 0.045 + 0.8)) + 9 * Math.sin(x * 0.13);
    const sideEdge = (y) => 10 + 20 * (0.5 + 0.5 * Math.sin(y * 0.06 + 2)) + 6 * Math.sin(y * 0.21);
    for (let i = 0; i < 700; i++) {
      const x = 8 + rnd() * 240;
      const y = 8 + Math.pow(rnd(), 1.4) * 190;
      if (y < topEdge(x) || x < sideEdge(y) || x > 256 - sideEdge(y + 47)) continue;
      leafShape(ctx, x, y, 17 + rnd() * 13, 10 + rnd() * 6, (rnd() - 0.5) * 2.4 + PI, pick(tones));
    }
    for (let s = 0; s < 11; s++) {
      let x = 18 + rnd() * 220;
      let y = 150 + rnd() * 30;
      const end = 190 + rnd() * 58;
      while (y < end) {
        leafShape(ctx, x, y, 15 + rnd() * 9, 8 + rnd() * 4, (rnd() - 0.5) * 2 + PI, pick(tones));
        x += (rnd() - 0.5) * 9;
        y += 6 + rnd() * 5;
      }
    }
  }));

  steps.push(() => inCell('leaves', () => {
    const tones = ['#33521f', '#45682a', '#587a33', '#2a431b', '#6a8a3e'];
    // a lumpy spray, not a disc: a card of it must never show as a square
    for (let i = 0; i < 560; i++) {
      const a = rnd() * PI * 2;
      const lobes = 0.5 + 0.22 * Math.sin(a * 3 + 0.7) + 0.16 * Math.sin(a * 5 + 2.1) + 0.12 * Math.sin(a * 8);
      const d = Math.pow(rnd(), 0.55) * 112 * lobes * 1.15;
      if (rnd() < 0.12) continue;
      leafShape(ctx, 128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.95, 20 + rnd() * 16, 9 + rnd() * 6, rnd() * PI * 2, pick(tones));
    }
  }));

  const mossTones = ['#434e25', '#4a552a', '#3d4722', '#505a2d', '#465027'];
  // thousands of specks: gathered by tone and filled as one path each, which is many times quicker
  const pending = mossTones.map(() => []);
  const speck = (x, y, r) => {
    pending[Math.floor(rnd() * mossTones.length)].push(x, y, r);
  };
  const flush = () => {
    pending.forEach((list, k) => {
      ctx.fillStyle = mossTones[k];
      ctx.beginPath();
      for (let i = 0; i < list.length; i += 3) {
        ctx.moveTo(list[i] + list[i + 2], list[i + 1]);
        ctx.arc(list[i], list[i + 1], list[i + 2], 0, PI * 2);
      }
      ctx.fill();
      list.length = 0;
    });
  };
  steps.push(() => inCell('streak', () => {
    // runs down from the top edge: a solid core that breaks up into fine specks toward the tip and the sides
    for (let s = 0; s < 16; s++) {
      const x0 = 14 + rnd() * 228;
      const len = 50 + rnd() * 185;
      const wid = 5 + rnd() * 13;
      for (let y = 0; y < len; y += 2.5) {
        const t = y / len;
        if (rnd() > t * 0.8) speck(x0 + Math.sin(y * 0.05 + s) * 3, 8 + y, wid * 0.5 * (1 - t * 0.75) + 1);
      }
      const n = Math.floor(len * wid / 5);
      for (let i = 0; i < n; i++) {
        const t = Math.pow(rnd(), 1.3);
        speck(x0 + (rnd() - 0.5) * wid * 2.6 * (1 - t * 0.5), 8 + t * len * 1.08, 0.9 + rnd() * 1.7);
      }
    }
    for (let i = 0; i < 1500; i++) speck(8 + rnd() * 240, 8 + Math.pow(rnd(), 2.6) * 70, 1 + rnd() * 2.6);
    flush();
  }));

  steps.push(() => inCell('blotch', () => {
    for (let k = 0; k < 9; k++) {
      const cx = 128 + (rnd() - 0.5) * 120;
      const cy = 128 + (rnd() - 0.5) * 120;
      const rad = 22 + rnd() * 38;
      for (let i = 0; i < 520; i++) {
        const a = rnd() * PI * 2;
        const d = Math.pow(rnd(), 0.8) * rad * 1.5;
        speck(cx + Math.cos(a) * d, cy + Math.sin(a) * d, d < rad * 0.6 ? 2 + rnd() * 4 : 0.9 + rnd() * 1.8);
      }
    }
    flush();
  }));

  atlas = { ctx, steps, next: 0 };
  return atlas;
}

function atlasStep() {
  const st = atlasState();
  if (st.next < st.steps.length) st.steps[st.next++]();
  return st.next < st.steps.length;
}

function drawFoliageAtlas() {
  while (atlasStep());
  const ctx = atlas.ctx;
  // The picture as plain bytes, bottom row first. Clear texels take the cell's own green, so the
  // smaller mip levels do not grow a dark rim round every leaf.
  const src = ctx.getImageData(0, 0, ATLAS_W, ATLAS_H).data;
  const out = new Uint8Array(ATLAS_W * ATLAS_H * 4);
  const fill = [[88, 116, 44], [74, 104, 46], [58, 100, 44], [66, 98, 40], [98, 122, 50], [98, 122, 50], [104, 124, 62], [104, 124, 62], [104, 124, 62]];
  for (let y = 0; y < ATLAS_H; y++) {
    for (let x = 0; x < ATLAS_W; x++) {
      const i = (y * ATLAS_W + x) * 4;
      const o = ((ATLAS_H - 1 - y) * ATLAS_W + x) * 4;
      const a = src[i + 3];
      const f = fill[Math.min(2, Math.floor(x / CELL)) + 3 * Math.min(2, Math.floor(y / CELL))];
      if (a < 8) {
        out[o] = f[0]; out[o + 1] = f[1]; out[o + 2] = f[2]; out[o + 3] = 0;
      } else {
        // canvas colours are stored multiplied by alpha: undo it on the soft edges
        const k = 255 / a;
        out[o] = Math.min(255, src[i] * k); out[o + 1] = Math.min(255, src[i + 1] * k); out[o + 2] = Math.min(255, src[i + 2] * k); out[o + 3] = a;
      }
    }
  }
  const tex = new THREE.DataTexture(out, ATLAS_W, ATLAS_H, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

// Baked light and wind for a standard material of our own (the library's materials have their own patch).
function patchFoliage(mat, time) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.propTime = time;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 bakeL;\nattribute float bakeAO;\nattribute float sway;\nuniform float propTime;\nvarying vec4 vPropBake;')
      .replace('#include <begin_vertex>', [
        '#include <begin_vertex>',
        'vPropBake = vec4( bakeL, bakeAO );',
        'float propPh = position.x * 0.9 + position.z * 1.3;',
        'transformed.x += sway * ( 0.035 * sin( propTime * 1.7 + propPh ) + 0.012 * sin( propTime * 4.3 + propPh * 2.3 ) );',
        'transformed.z += sway * 0.03 * cos( propTime * 1.3 + propPh * 1.1 );',
      ].join('\n'));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec4 vPropBake;')
      .replace('#include <aomap_fragment>', [
        '#include <aomap_fragment>',
        'reflectedLight.directDiffuse += diffuseColor.rgb * vPropBake.rgb;',
        'reflectedLight.indirectDiffuse *= vPropBake.a;',
      ].join('\n'));
  };
  mat.customProgramCacheKey = () => 'prop-foliage';
}

export function propOwnMaterial(key, libs, shareMap) {
  const time = { value: 0 };
  let mat;
  if (key === 'foliage' || key === 'moss') {
    const map = shareMap || drawFoliageAtlas();
    mat = new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, vertexColors: true, roughness: 0.82, metalness: 0 });
    if (key === 'moss') {
      mat.roughness = 0.95;
      mat.polygonOffset = true;
      mat.polygonOffsetFactor = -3;
      mat.polygonOffsetUnits = -3;
    }
    patchFoliage(mat, time);
    mat.userData.owned = shareMap ? [] : [map];
  } else if (key === 'led') {
    mat = new THREE.ShaderMaterial({
      uniforms: { propTime: time },
      vertexShader: 'varying float vPh; void main() { vec4 wp = modelMatrix * vec4( position, 1.0 ); vPh = fract( wp.x * 0.173 + wp.z * 0.117 ); gl_Position = projectionMatrix * viewMatrix * wp; }',
      fragmentShader: 'uniform float propTime; varying float vPh; void main() { float on = step( 0.55, fract( propTime * 0.7 + vPh ) ); gl_FragColor = vec4( vec3( 1.0, 0.035, 0.02 ) * mix( 0.5, 16.0, on ), 1.0 ); }',
    });
    mat.toneMapped = false;
    mat.userData.owned = [];
  } else {
    mat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    mat.userData.owned = [];
  }
  mat.name = 'prop_' + key;
  mat.userData.time = time;
  return mat;
}

// A foliage card: both faces drawn, both lit as if they faced the sky, so a tuft has no black side.
function cardGeo(cellName, w, h, m, o) {
  const q = o || {};
  const f = cellRect(cellName);
  const u0 = q.flip ? f.u1 : f.u0;
  const u1 = q.flip ? f.u0 : f.u1;
  const lean = q.lean || 0;
  const sway = q.sway !== undefined ? q.sway : 1;
  const pos = [];
  const nor = [];
  const uv = [];
  const sw = [];
  const idx = [];
  const face = (sign) => {
    const base = pos.length / 3;
    const corners = [[-w / 2, 0, 0, u0, f.v0, 0], [w / 2, 0, 0, u1, f.v0, 0], [w / 2, h, lean, u1, f.v1, 1], [-w / 2, h, lean, u0, f.v1, 1]];
    for (const c of corners) {
      pos.push(c[0], c[1], c[2]);
      if (q.wall) nor.push(0, 0.45, 0.89);
      else nor.push(0, 0.86, 0.5 * sign);
      uv.push(c[3], c[4]);
      sw.push(c[5] * sway * h);
    }
    if (sign > 0) idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    else idx.push(base, base + 2, base + 1, base, base + 3, base + 2);
  };
  face(1);
  if (!q.wall) face(-1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2));
  g.setAttribute('sway', new THREE.BufferAttribute(new Float32Array(sw), 1));
  g.setIndex(idx);
  if (m) G.transformGeo(g, m);
  return g;
}

// ---------------------------------------------------------------- containers

// The frame of a container, in metres. Everything stays inside the collision box.
const C_IN = 0.006;       // frame faces sit this far inside the box; the corner castings are flush with it
const C_POST = 0.15;
const C_RAIL_T = 0.115;
const C_RAIL_B = 0.155;
const C_RECESS = 0.034;   // the corrugated sheet behind the frame's face
const C_INNER = { wall: 0.131, roof: 0.088, floor: 0.138, end: 0.088 };

const LIVERIES = [
  { name: 'ironwake', frame: 'line0', seen: '#5f4d5f', paint: CONTAINER_PAINTS.ironwake },
  { name: 'northline', frame: 'line1', seen: '#4b8d7e', paint: CONTAINER_PAINTS.northline },
  { name: 'tidemark', frame: 'line2', seen: '#3b72a3', paint: CONTAINER_PAINTS.tidemark },
  // the moss coats, as the level's own colours for them (docs/spec/level_yard2.md 6.1)
  { name: 'ironwake', frame: 'line0', seen: '#446367', paint: '#4b7076' },
  { name: 'northline', frame: 'line1', seen: '#566a5c', paint: '#5d7663' },
];

export function liveryOf(color) {
  const c = new THREE.Color(color || '#7a3b2a');
  let best = null;
  let bestD = 1e9;
  for (const l of LIVERIES) {
    const k = tmpColor.set(l.seen);
    const d = Math.hypot(c.r - k.r, c.g - k.g, c.b - k.b);
    if (d < bestD) {
      bestD = d;
      best = l;
    }
  }
  if (bestD < 0.02) return { name: best.name, frame: best.frame, paint: best.paint };
  // A colour of the map's own: keep it as the paint, and letter it by its hue.
  const l = c.b >= c.r && c.b >= c.g ? LIVERIES[2] : c.g >= c.r ? LIVERIES[1] : LIVERIES[0];
  return { name: l.name, frame: l.frame, paint: '#' + c.getHexString() };
}

function stencil(kit, frames, name, height, x, y, m, align) {
  const f = frames && frames[name];
  if (!f) return 0;
  const w = height * f.w / f.h;
  const ox = align === 'right' ? x - w / 2 : align === 'left' ? x + w / 2 : x;
  const g = atlasQuad(w, height, f, false);
  kit.add('decal_number', '#e6e2d6', g, m.clone().multiply(G.trs(ox, y, 0.004)), { cast: false });
  return w;
}

// A container lying along X, doors at +X, standing on y = 0.
function containerShape(L, H, W, o) {
  const kit = makeKit();
  const P = { paint: true };
  const seg = o.seg;
  const hx = L / 2;
  const hz = W / 2;
  const openLo = o.hollow && (o.open === '-' || o.open === 'both');
  const openHi = o.hollow && (o.open === '+' || o.open === 'both');
  // the smooth steel of the frame shows a paint lighter than the ribbed sheet does: hold it back to match
  const frame = '#d4d4d4';
  const cast = '#c0c0c0';
  const inner = o.inner || { zn: -hz + C_INNER.wall, zp: hz - C_INNER.wall, y0: C_INNER.floor, y1: H - C_INNER.roof, xn: -hx + C_INNER.end, xp: hx - C_INNER.end };
  const spanX = L - 2 * (C_IN + C_POST);
  const spanZ = W - 2 * (C_IN + C_POST);
  const wallH = H - C_IN - C_RAIL_T - C_RAIL_B;

  // corner posts and castings
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      kit.box('metal_painted', frame, C_POST, H - C_IN, C_POST, sx * (hx - C_IN - C_POST / 2), 0, sz * (hz - C_IN - C_POST / 2), { bevel: 0.01, skip: ['-y'], flags: P });
      for (const top of [0, 1]) {
        kit.box('metal_painted', cast, 0.178, 0.118, 0.162, sx * (hx - 0.089), top ? H - 0.118 : 0, sz * (hz - 0.081), { bevel: 0.009, skip: [top ? '-y' : '+y'], flags: P });
      }
    }
  }
  // side rails
  for (const sz of [-1, 1]) {
    kit.box('metal_painted', frame, spanX, C_RAIL_T, 0.09, 0, H - C_IN - C_RAIL_T, sz * (hz - C_IN - 0.045), { bevel: 0.008, skip: ['+x', '-x'], flags: P });
    kit.box('metal_painted', frame, spanX, C_RAIL_B, 0.09, 0, 0, sz * (hz - C_IN - 0.045), { bevel: 0.008, skip: ['+x', '-x', '-y'], flags: P });
  }
  // end rails: the header and the sill at each end. At an open end the sill is level with the floor.
  for (const sx of [-1, 1]) {
    const open = sx < 0 ? openLo : openHi;
    const sill = open ? Math.min(C_RAIL_B, inner.y0 + 0.002) : C_RAIL_B;
    kit.box('metal_painted', frame, 0.09, C_RAIL_T, spanZ, sx * (hx - C_IN - 0.045), H - C_IN - C_RAIL_T, 0, { bevel: 0.008, skip: ['+z', '-z'], flags: P });
    kit.box('metal_painted', frame, 0.09, sill, spanZ, sx * (hx - C_IN - 0.045), 0, 0, { bevel: open ? 0.004 : 0.008, skip: ['+z', '-z', '-y'], flags: P });
  }

  // the corrugated shell: two sides, the roof, and the underside
  const phase = 0;
  for (const sz of [-1, 1]) {
    kit.plate('corrugated', '#ffffff', spanX, wallH, G.trs(0, C_RAIL_B, sz * (hz - C_RECESS), 0, sz > 0 ? 0 : PI, 0), { seg, uv: [phase + (sz > 0 ? 0 : 1.12), C_RAIL_B], flags: P });
  }
  kit.slab('corrugated', '#f2f2f2', L - 0.18, W - 0.18, G.trs(0, H - 0.012, 0), { seg, uv: [phase + 0.56, 0], flags: P });
  kit.add('metal_painted', '#2b2724', G.plateGeo(L - 0.2, W - 0.2, { axis: 'y', seg: seg * 2 }), G.trs(0, 0.05, 0, PI, 0, 0));
  if (o.under) {
    // the cross members under the floor, where a container stands on end or bridges a gap
    const n = Math.round(L / 0.62);
    for (let i = 1; i < n; i++) kit.box('metal_painted', '#3b3632', 0.06, 0.05, W - 0.2, -hx + i * L / n, 0.002, 0, { skip: ['+y', '+z', '-z'] });
    for (const sz of [-1, 1]) kit.box('metal_painted', '#3b3632', L - 0.2, 0.05, 0.05, 0, 0.002, sz * 0.32, { skip: ['+y', '+x', '-x'] });
  }

  // the far end: a corrugated sheet, or open
  if (!openLo) {
    kit.plate('corrugated', '#ffffff', spanZ, wallH, G.trs(-(hx - C_RECESS), C_RAIL_B, 0, 0, -PI / 2, 0), { seg, uv: [phase + 0.84, C_RAIL_B], flags: P });
  }
  // the door end
  if (!openHi) {
    const dw = spanZ / 2 - 0.004;
    const dh = wallH - 0.006;
    const dx = hx - 0.085;
    for (const s of [-1, 1]) {
      const zc = s * (dw / 2 + 0.004);
      kit.box('metal_painted', '#dadada', 0.03, dh, dw, dx, C_RAIL_B + 0.003, zc, { bevel: 0.006, skip: ['-x'], flags: P });
      for (const fy of [0.3, 0.68]) kit.box('metal_painted', '#cccccc', 0.014, 0.07, dw - 0.12, dx + 0.015, C_RAIL_B + dh * fy, zc, { skip: ['-x'], flags: P });
      // lock rods with their keepers, guides and handles
      for (const fr of [0.27, 0.76]) {
        const rz = s * (0.004 + dw * fr);
        const rxp = dx + 0.047;
        kit.cyl('metal_bare', '#c9ccce', 0.017, dh + 0.05, rxp, C_RAIL_B - 0.02, rz, { seg: 6, caps: false });
        kit.box('metal_bare', '#b4b7ba', 0.05, 0.075, 0.085, rxp - 0.005, C_RAIL_B - 0.03, rz, { skip: ['-x'] });
        kit.box('metal_bare', '#b4b7ba', 0.05, 0.075, 0.085, rxp - 0.005, C_RAIL_B + dh - 0.04, rz, { skip: ['-x'] });
        kit.box('metal_bare', '#b4b7ba', 0.042, 0.05, 0.07, rxp - 0.008, C_RAIL_B + dh * 0.5, rz, { skip: ['-x'] });
        const hy = C_RAIL_B + (fr < 0.5 ? 1.02 : 1.14);
        const hl = 0.33;
        kit.box('metal_bare', '#c2c5c8', 0.014, 0.034, hl, rxp + 0.006, hy, rz - s * hl / 2 * (fr < 0.5 ? -1 : 1), { skip: ['-x'] });
        kit.box('metal_bare', '#a9acaf', 0.03, 0.06, 0.05, rxp - 0.004, hy - 0.012, rz - s * (hl - 0.03) * (fr < 0.5 ? -1 : 1), { skip: ['-x'] });
      }
      for (const fy of [0.1, 0.36, 0.64, 0.9]) {
        kit.box('metal_painted', '#c8c8c8', 0.03, 0.11, 0.075, dx + 0.012, C_RAIL_B + dh * fy - 0.055, s * (spanZ / 2 - 0.012), { bevel: 0.005, skip: ['-x'], flags: P });
      }
    }
  }

  // inside a hollow container: walls, ceiling, the plywood floor, and its closed end
  if (o.hollow) {
    const x0 = openLo ? -hx + 0.012 : inner.xn;
    const x1 = openHi ? hx - 0.012 : inner.xp;
    const len = x1 - x0;
    const xc = (x0 + x1) / 2;
    const ih = inner.y1 - inner.y0;
    const dark = '#c4c4c4';
    kit.plate('corrugated', dark, len, ih, G.trs(xc, inner.y0, inner.zp, 0, PI, 0), { seg, uv: [phase, inner.y0], flags: P });
    kit.plate('corrugated', dark, len, ih, G.trs(xc, inner.y0, inner.zn, 0, 0, 0), { seg, uv: [phase + 1.4, inner.y0], flags: P });
    kit.add('corrugated', dark, G.plateGeo(len, inner.zp - inner.zn, { axis: 'y', seg }), G.trs(xc, inner.y1, (inner.zp + inner.zn) / 2, PI, 0, 0), P);
    kit.slab('wood', '#e9e2d6', len, inner.zp - inner.zn, G.trs(xc, inner.y0, (inner.zp + inner.zn) / 2), { seg, uv: [phase * 3, 0.03] });
    if (!openLo) kit.plate('corrugated', dark, inner.zp - inner.zn, ih, G.trs(inner.xn, inner.y0, (inner.zp + inner.zn) / 2, 0, PI / 2, 0), { seg, uv: [phase + 0.28, inner.y0], flags: P });
    if (!openHi) kit.plate('metal_painted', '#b0b0b0', inner.zp - inner.zn, ih, G.trs(inner.xp, inner.y0, (inner.zp + inner.zn) / 2, 0, -PI / 2, 0), { seg, flags: P });
    // the door leaves of an open end, when the map does not place them itself
    if (o.doors === 'open' || o.doors === 'ajar') {
      const ang = o.doors === 'open' ? 262 : 100;
      const lw = spanZ / 2 - 0.004;
      for (const sx of [-1, 1]) {
        if (!(sx < 0 ? openLo : openHi)) continue;
        for (const sz of [-1, 1]) {
          // hinged at the corner post: 0 is shut across the opening, and it swings outward and round
          const f = ang * PI / 180;
          const a = sx > 0 ? (sz < 0 ? f : PI - f) : (sz < 0 ? -f : PI + f);
          const m = G.trs(sx * (hx - 0.03), C_RAIL_B, sz * (spanZ / 2 + 0.03), 0, a, 0).multiply(G.trs(0, 0, lw / 2));
          leafPieces(kit, 0.05, wallH - 0.01, lw, m, P, '#dadada');
        }
      }
    }
  }

  return kit.done();
}

// What differs from one container to the next of the same build: its lettering and its moss.
function containerMarks(L, H, W, o, libs) {
  const kit = makeKit();
  const hx = L / 2;
  const hz = W / 2;
  const rnd = rng(o.variant * 977 + 31);
  const openHi = o.hollow && (o.open === '+' || o.open === 'both');
  const spanX = L - 2 * (C_IN + C_POST);
  const wallH = H - C_IN - C_RAIL_T - C_RAIL_B;

  // lettering: closed containers only (the open ones are drawn without, docs/spec/level_yard2.md 6.1)
  if (!o.hollow && libs && libs.tex) {
    let frames = null;
    try {
      frames = libs.tex.get('decal_number').frames;
    } catch (err) {
      frames = null;
    }
    if (frames) {
      const idName = 'id' + (o.variant % 8);
      for (const sz of [-1, 1]) {
        const m = G.trs(0, 0, sz * (hz - C_RECESS), 0, sz > 0 ? 0 : PI, 0);
        stencil(kit, frames, o.frame, 0.4, -0.55 + (o.variant % 3) * 0.3, 1.36, m);
        stencil(kit, frames, idName, 0.1, spanX / 2 - 0.22, 2.08, m, 'right');
        stencil(kit, frames, o.variant % 2 ? 'size1' : 'size0', 0.085, spanX / 2 - 0.22, 1.94, m, 'right');
        stencil(kit, frames, 'gross', 0.042, spanX / 2 - 0.22, 0.76, m, 'right');
        stencil(kit, frames, 'tare', 0.042, spanX / 2 - 0.22, 0.69, m, 'right');
        stencil(kit, frames, 'net', 0.042, spanX / 2 - 0.22, 0.62, m, 'right');
      }
      if (!openHi) {
        const m = G.trs(hx - 0.07, 0, 0, 0, PI / 2, 0);
        stencil(kit, frames, idName, 0.085, 0.62, 2.05, m);
        stencil(kit, frames, 'gross', 0.04, 0.62, 1.86, m);
        stencil(kit, frames, 'tare', 0.04, 0.62, 1.79, m);
        stencil(kit, frames, 'cap', 0.04, 0.62, 1.72, m);
      }
    }
  }

  // moss: streaks down the sides from the roof, growth along the top rails, patches on the roof
  if (o.moss) {
    const streak = cellRect('streak');
    const blotch = cellRect('blotch');
    const green = () => shade('#ffffff', 0.7 + rnd() * 0.25);
    for (const sz of [-1, 1]) {
      const m = G.trs(0, 0, sz * (hz - C_RECESS + 0.006), 0, sz > 0 ? 0 : PI, 0);
      const n = Math.max(3, Math.round(L / 1.1));
      for (let i = 0; i < n; i++) {
        const w = 0.8 + rnd() * 0.9;
        const h = 0.7 + rnd() * 1.35;
        const x = -spanX / 2 + w / 2 + rnd() * (spanX - w);
        kit.add('moss', green(), atlasQuad(w, h, rnd() < 0.5 ? streak : { u0: streak.u1, u1: streak.u0, v0: streak.v0, v1: streak.v1 }, false),
          m.clone().multiply(G.trs(x, C_RAIL_B + wallH - h, 0)), { cast: false });
      }
      const mr = G.trs(0, 0, sz * (hz - 0.002), 0, sz > 0 ? 0 : PI, 0);
      const topOnly = { u0: streak.u0, u1: streak.u1, v0: streak.v1 - (streak.v1 - streak.v0) * 0.26, v1: streak.v1 };
      for (let i = 0; i < 3; i++) {
        const w = 1.2 + rnd() * 1.2;
        kit.add('moss', green(), atlasQuad(w, 0.108, topOnly, false), mr.clone().multiply(G.trs(-spanX / 2 + w / 2 + rnd() * (spanX - w), H - C_IN - 0.112, 0)), { cast: false });
      }
    }
    for (let i = 0; i < Math.max(3, Math.round(L / 1.3)); i++) {
      const w = Math.min(W - 0.5, 0.9 + rnd() * 1.1);
      const d = w * (0.75 + rnd() * 0.25);
      const g = G.transformGeo(atlasQuad(w, d, blotch, false), G.trs(0, -d / 2, 0));
      const quarter = Math.floor(rnd() * 2) * PI;
      kit.add('moss', green(), g, G.trs((rnd() - 0.5) * (L - w - 0.4), H - 0.008, (rnd() - 0.5) * (W - d - 0.3), -PI / 2, 0, quarter), { cast: false });
    }
  }
  return kit.done();
}

// The pieces of one door leaf: a slab t thick, h high, w long (along Z), standing on the origin of m.
function leafPieces(kit, t, h, w, m, flags, color) {
  const put = (mat, col, sx, sy, sz, x, y, z, o) => {
    const q = o || {};
    const g = G.boxGeo(sx, sy, sz, { bevel: q.bevel || 0, origin: 'base', skip: q.skip });
    kit.add(mat, col, g, m.clone().multiply(G.trs(x, y, z)), mat === 'metal_painted' ? flags : undefined);
  };
  const st = t * 0.45;
  const ft = t * 0.22;
  const xs = -t / 2 + st / 2;
  const xf = -t / 2 + st + ft / 2;
  put('metal_painted', color, st, h, w, xs, 0, 0, { bevel: 0.005 });
  // a frame round the outside face and two cross ribs
  put('metal_painted', color, ft, 0.07, w, xf, 0, 0, { skip: ['-x'] });
  put('metal_painted', color, ft, 0.07, w, xf, h - 0.07, 0, { skip: ['-x'] });
  put('metal_painted', color, ft, h - 0.14, 0.06, xf, 0.07, -w / 2 + 0.03, { skip: ['-x', '+y', '-y'] });
  put('metal_painted', color, ft, h - 0.14, 0.06, xf, 0.07, w / 2 - 0.03, { skip: ['-x', '+y', '-y'] });
  for (const fy of [0.33, 0.66]) put('metal_painted', color, ft * 0.6, 0.06, w - 0.12, xf - ft * 0.2, h * fy, 0, { skip: ['-x', '+z', '-z'] });
  // two lock rods with handles
  const xr = -t / 2 + st + ft + 0.016;
  for (const fz of [-0.24, 0.24]) {
    const g = G.cylGeo(0.016, h - 0.02, { seg: 6, caps: false });
    kit.add('metal_bare', '#c4c7ca', g, m.clone().multiply(G.trs(xr, 0.01, w * fz)));
    put('metal_bare', '#b4b7ba', 0.03, 0.06, 0.07, xr - 0.014, h * 0.5, w * fz, { skip: ['-x'] });
    put('metal_bare', '#c0c3c6', 0.01, 0.032, 0.3, xr + 0.006, Math.min(1.05, h * 0.46), w * fz + 0.13, { skip: ['-x'] });
  }
  // hinge knuckles on the hinged edge
  for (const fy of [0.1, 0.37, 0.63, 0.9]) put('metal_painted', color, t * 0.8, 0.11, 0.04, 0, h * fy - 0.055, -w / 2 + 0.012, { bevel: 0.004 });
}

function containerParts(obj, libs) {
  const s = obj.s || [6.101, 2.501, 2.54];
  const upright = obj.axis === 'y';
  const lying = obj.axis === 'z';
  // long, high, wide
  const L = upright ? s[1] : lying ? s[2] : s[0];
  const H = upright ? s[2] : s[1];
  const W = upright ? s[0] : lying ? s[0] : s[2];
  const livery = liveryOf(obj.color);
  const dens = (libs && libs.engine && libs.engine.quality && libs.engine.quality.bakeDensity) || 1;
  const seed = obj.seed || 0;
  const variant = Math.abs(Math.floor(seed / 7)) % 8;
  const inn = obj.inner;
  const under = upright || !!obj.hollow || !!obj.pitch;
  const size = [r3(L), r3(H), r3(W), obj.axis || 'x', obj.hollow ? 1 : 0, obj.open || ''].join('|');
  // on end: its long axis becomes Y (doors up), its roof looks along +Z. Along Z: a quarter turn.
  const stand = (parts) => {
    if (!upright && !lying) return parts;
    const m = new THREE.Matrix4();
    if (upright) m.set(0, 0, 1, 0, 1, 0, 0, L / 2, 0, 1, 0, -H / 2, 0, 0, 0, 1);
    else m.makeRotationY(-PI / 2);
    for (const p of parts) G.transformGeo(p.geo, m);
    return parts;
  };
  // the steel is the same for every container of one build; only what is painted and grown on it differs
  const bodyKey = ['container', size, obj.hollow ? obj.doors || '' : '', under ? 1 : 0, dens, inn ? [inn.zn, inn.zp, inn.y0, inn.y1, inn.xn, inn.xp].map(r3).join(',') : ''].join('|');
  let body = cache.get(bodyKey);
  if (!body) {
    body = stand(containerShape(L, H, W, { hollow: !!obj.hollow, open: obj.open || '', doors: obj.doors || 'off', inner: inn || null, seg: 2.5 / dens, under }));
    cache.set(bodyKey, body);
  }
  const markKey = ['marks', size, livery.frame, variant, obj.moss ? 1 : 0].join('|');
  let marks = cache.get(markKey);
  if (!marks) {
    marks = stand(containerMarks(L, H, W, { hollow: !!obj.hollow, open: obj.open || '', moss: !!obj.moss, variant, frame: livery.frame }, libs));
    cache.set(markKey, marks);
  }
  // This copy's own paint (a little lighter or darker than the next one) and its own stretch of the sheet.
  const rnd = rng(seed + 5);
  const k = 0.9 + rnd() * 0.2;
  const paint = '#' + tmpColor.set(livery.paint).multiplyScalar(k).getHexString();
  const du = Math.floor(rnd() * 8) * G.RIB.pitch;
  const out = [];
  for (const p of body) out.push({ geo: p.geo, mat: p.mat, tint: p.paint ? paint : null, cast: p.cast, uv: p.mat === 'corrugated' ? [du, 0] : undefined, bake: 'vertex' });
  for (const p of marks) out.push({ geo: p.geo, mat: p.mat, tint: null, cast: false, uv: false, bake: 'vertex' });
  return out;
}

// ---------------------------------------------------------------- the smaller things

const BARREL_PAINTS = ['#2c5a86', '#8c3026', '#3f5c3c', '#b98f1f', '#34383b', '#7b8084'];
const CRATE_PAINTS = ['#b3372a', '#2f5d8a', '#3f7d4a', '#c9a227', '#55595c'];
const CARD = '#b08c5e';

const BUILD = {
  door_leaf(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.11, 2.265, 1.243]);
    const thinX = s[0] <= s[2];
    const m = thinX ? new THREE.Matrix4() : G.trs(0, 0, 0, 0, PI / 2, 0);
    leafPieces(kit, Math.min(s[0], s[2]), s[1], Math.max(s[0], s[2]), m, undefined, obj.tint || '#6a4a52');
    return kit.done();
  },

  concrete_block(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [2.5, 2.5, 2.5]);
    // The map's colour for concrete is what it looked like lit: take only a hint of its hue.
    const c = new THREE.Color(obj.tint || '#ffffff');
    const mx = Math.max(c.r, c.g, c.b, 0.001);
    const col = new THREE.Color(0.5 + 0.5 * c.r / mx, 0.5 + 0.5 * c.g / mx, 0.5 + 0.5 * c.b / mx);
    const thin = Math.min(s[0], s[2]);
    if (thin < 0.6 && s[1] < 1.6) {
      // a low wall: a foot, a waist, a chamfered top
      const along = s[0] >= s[2];
      const len = Math.max(s[0], s[2]);
      const prof = [[-thin / 2, 0], [thin / 2, 0], [thin / 2, 0.16], [thin * 0.36, 0.3], [thin * 0.32, s[1] - 0.03], [thin * 0.26, s[1]],
        [-thin * 0.26, s[1]], [-thin * 0.32, s[1] - 0.03], [-thin * 0.36, 0.3], [-thin / 2, 0.16]];
      const g = G.extrudeGeo(prof, len, { center: true, bevel: 0.012 });
      kit.add('concrete', col, g, along ? G.trs(0, 0, 0, 0, PI / 2, 0) : null);
      for (const e of [-1, 1]) {
        const hook = G.tubeGeo([[-0.07, s[1] - 0.02, 0], [-0.07, s[1] + 0.06, 0], [0.07, s[1] + 0.06, 0], [0.07, s[1] - 0.02, 0]], 0.009, { radial: 5, bend: 0.03 });
        kit.add('metal_rust', '#5a4a40', hook, along ? G.trs(e * len * 0.3, 0, 0) : G.trs(0, 0, e * len * 0.3, 0, PI / 2, 0));
      }
    } else {
      kit.box('concrete', col, s[0], s[1], s[2], 0, 0, 0, { bevel: Math.min(0.05, thin * 0.1), skip: ['-y'] });
      // lifting loops cast into the top
      for (const e of [-1, 1]) {
        const hook = G.tubeGeo([[-0.12, s[1] - 0.03, 0], [-0.12, s[1] + 0.11, 0], [0.12, s[1] + 0.11, 0], [0.12, s[1] - 0.03, 0]], 0.014, { radial: 5, bend: 0.05 });
        kit.add('metal_rust', '#5a4a40', hook, G.trs(e * s[0] * 0.25, 0, 0, 0, PI / 2, 0));
      }
    }
    return kit.done();
  },

  crate(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.22, 0.87, 1.12]);
    const rnd = rng((obj.seed || 0) % 4 + 11);
    const X = s[0];
    const Z = s[2];
    const wood = obj.tint ? '#b9b1a8' : '#ffffff';
    const dark = obj.tint ? '#8f8880' : '#cfc6b8';
    const t = 0.024;
    const Y = s[1] - t * 0.8;   // the top of the lid; its two battens stand on it up to the full height
    // the boards of each side are in the texture; the box is the boards, the battens are real
    kit.box('wood', wood, X - 2 * t, Y - t, Z - 2 * t, 0, 0, 0, { skip: ['-y', '+y'], uv: [rnd() * 2, Math.floor(rnd() * 6) * 0.15] });
    const bw = 0.09;
    const up = Y - t - 2 * bw;
    for (const sz of [-1, 1]) {
      const z = sz * (Z / 2 - t / 2);
      kit.box('wood', dark, X, bw, t, 0, 0, z, { bevel: 0.004, skip: ['-y'], uv: [rnd() * 2, 0.03] });
      kit.box('wood', dark, X, bw, t, 0, Y - t - bw, z, { bevel: 0.004, uv: [rnd() * 2, 0.33] });
      for (const sx of [-1, 1]) kit.box('wood', dark, up, bw, t, sx * (X / 2 - bw / 2), bw + up / 2, z, { center: true, rot: [0, 0, PI / 2], uv: [rnd() * 2, 0.63] });
      const dl = Math.hypot(X - 2 * bw, up) - 0.04;
      kit.box('wood', dark, dl, bw, t * 0.8, 0, bw + up / 2, z - sz * 0.003, { center: true, rot: [0, 0, sz * Math.atan2(up, X - 2 * bw)], uv: [rnd() * 2, 0.93] });
    }
    for (const sx of [-1, 1]) {
      const x = sx * (X / 2 - t / 2);
      kit.box('wood', dark, t, bw, Z - 2 * t, x, 0, 0, { skip: ['-y', '+z', '-z'], uv: [rnd() * 2, 0.18] });
      kit.box('wood', dark, t, bw, Z - 2 * t, x, Y - t - bw, 0, { skip: ['+z', '-z'], uv: [rnd() * 2, 0.48] });
      for (const fz of [-1, 0, 1]) kit.box('wood', dark, up, bw, t, x, bw + up / 2, fz * (Z / 2 - t - bw / 2), { center: true, rot: [0, PI / 2, PI / 2], uv: [rnd() * 2, 0.78] });
    }
    // the lid: boards across, two battens on top
    kit.box('wood', wood, X, t, Z, 0, Y - t, 0, { bevel: 0.004, uv: [rnd() * 2, 0.6] });
    for (const sx of [-1, 1]) kit.box('wood', dark, bw, t * 0.8, Z, sx * (X / 2 - bw * 1.2), Y, 0, { bevel: 0.004, skip: ['-y'], uv: [rnd(), 0.45] });
    return kit.done();
  },

  ammo_crate(obj, libs) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.34, 0.92, 1.14]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const olive = '#959a66';
    const lidY = Y * 0.78;
    kit.box('wood', olive, X - 0.03, lidY, Z - 0.03, 0, 0, 0, { bevel: 0.008, skip: ['-y'], uv: [0.3, 0.03] });
    kit.box('wood', '#8b9060', X, Y - lidY - 0.006, Z, 0, lidY + 0.006, 0, { bevel: 0.01, uv: [0.9, 0.06] });
    for (const sz of [-1, 1]) {
      for (const fx of [-0.3, 0.3]) kit.box('wood', '#7f8457', lidY - 0.02, 0.09, 0.022, fx * X, (lidY - 0.02) / 2, sz * (Z / 2 - 0.006), { center: true, rot: [0, 0, PI / 2], bevel: 0.004 });
      for (const fx of [-0.3, 0.3]) {
        kit.box('metal_bare', '#9a9da0', 0.06, 0.1, 0.014, fx * X, lidY - 0.05, sz * (Z / 2 + 0.008), { bevel: 0.003 });
        kit.box('metal_bare', '#84878a', 0.035, 0.04, 0.02, fx * X, lidY + 0.02, sz * (Z / 2 + 0.008), {});
      }
    }
    for (const sx of [-1, 1]) {
      // a rope handle on each end, on two cleats
      const x = sx * (X / 2 - 0.004);
      kit.box('wood', '#7f8457', 0.024, 0.09, Z * 0.5, x, lidY * 0.55, 0, { bevel: 0.004 });
      const rope = G.tubeGeo([[x + sx * 0.02, lidY * 0.6, -Z * 0.17], [x + sx * 0.07, lidY * 0.42, -Z * 0.08], [x + sx * 0.07, lidY * 0.42, Z * 0.08], [x + sx * 0.02, lidY * 0.6, Z * 0.17]], 0.012, { radial: 5, bend: 0.05 });
      kit.add('fabric', '#b8a582', rope);
      for (const sz of [-1, 1]) kit.box('metal_bare', '#84878a', 0.012, 0.05, 0.05, sx * (X / 2 - 0.012), lidY - 0.03, sz * (Z / 2 - 0.03), {});
    }
    // metal corners
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('metal_bare', '#8e9194', 0.05, 0.05, 0.05, sx * (X / 2 - 0.022), 0, sz * (Z / 2 - 0.022), { bevel: 0.004, skip: ['-y'] });
    if (libs && libs.tex) {
      let frames = null;
      try {
        frames = libs.tex.get('decal_number').frames;
      } catch (err) {
        frames = null;
      }
      if (frames) {
        const id = frames['id' + ((obj.seed || 0) % 8)];
        if (id) {
          for (const sz of [-1, 1]) {
            const g = atlasQuad(0.05 * id.w / id.h, 0.05, id, false);
            kit.add('decal_number', '#d9c66a', g, G.trs(0, lidY * 0.42, sz * (Z / 2 - 0.013), 0, sz > 0 ? 0 : PI, 0), { cast: false });
          }
        }
      }
    }
    return kit.done();
  },

  cardbox(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.36, 0.36, 0.72]);
    const rnd = rng((obj.seed || 0) % 5 + 3);
    const col = shade(CARD, 0.88 + rnd() * 0.24);
    kit.box('plaster', col, s[0], s[1], s[2], 0, 0, 0, { bevel: 0.005, skip: ['-y'], uv: [rnd() * 2, rnd() * 2] });
    const along = s[2] >= s[0];
    const tape = '#c9ad7c';
    // packing tape along the top seam and a hand's width down each end
    if (along) {
      kit.box('plastic', tape, 0.05, 0.002, s[2] + 0.004, 0, s[1], 0, { skip: ['-y'] });
      for (const e of [-1, 1]) kit.box('plastic', tape, 0.05, 0.08, 0.002, 0, s[1] - 0.08, e * (s[2] / 2 + 0.001), {});
    } else {
      kit.box('plastic', tape, s[0] + 0.004, 0.002, 0.05, 0, s[1], 0, { skip: ['-y'] });
      for (const e of [-1, 1]) kit.box('plastic', tape, 0.002, 0.08, 0.05, e * (s[0] / 2 + 0.001), s[1] - 0.08, 0, {});
    }
    // a paper label on one side
    if (along) kit.box('plaster', '#d8d4c8', 0.002, 0.07, 0.11, s[0] / 2 + 0.001, s[1] * 0.45, s[2] * 0.2, { skip: ['-x'] });
    else kit.box('plaster', '#d8d4c8', 0.11, 0.07, 0.002, s[0] * 0.2, s[1] * 0.45, s[2] / 2 + 0.001, { skip: ['-z'] });
    return kit.done();
  },

  plastic_crate(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.36, 0.36, 0.36]);
    const col = CRATE_PAINTS[(obj.seed || 0) % CRATE_PAINTS.length];
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const t = 0.014;
    kit.box('plastic', col, X - 0.02, 0.014, Z - 0.02, 0, 0, 0, { skip: ['-y'] });
    for (const sz of [-1, 1]) {
      kit.box('plastic', col, X - 0.02, Y - 0.03, t, 0, 0, sz * (Z / 2 - 0.01 - t / 2), {});
      for (const fx of [-0.3, 0, 0.3]) kit.box('plastic', col, 0.022, Y - 0.05, 0.008, fx * X, 0, sz * (Z / 2 - 0.006), { skip: [sz > 0 ? '-z' : '+z'] });
      kit.box('plastic', '#101112', X * 0.3, 0.035, 0.004, 0, Y * 0.72, sz * (Z / 2 - 0.008), {});
    }
    for (const sx of [-1, 1]) {
      kit.box('plastic', col, t, Y - 0.03, Z - 0.02 - 2 * t, sx * (X / 2 - 0.01 - t / 2), 0, 0, { skip: ['+z', '-z'] });
      for (const fz of [-0.3, 0, 0.3]) kit.box('plastic', col, 0.008, Y - 0.05, 0.022, sx * (X / 2 - 0.006), 0, fz * Z, { skip: [sx > 0 ? '-x' : '+x'] });
    }
    // the rim: a hoop round the top
    for (const sz of [-1, 1]) kit.box('plastic', col, X, 0.03, 0.026, 0, Y - 0.03, sz * (Z / 2 - 0.013), { bevel: 0.004 });
    for (const sx of [-1, 1]) kit.box('plastic', col, 0.026, 0.03, Z - 0.052, sx * (X / 2 - 0.013), Y - 0.03, 0, { bevel: 0.004, skip: ['+z', '-z'] });
    return kit.done();
  },

  pallet(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.09, 0.13, 1.1]);
    const layers = Math.max(1, obj.layers || Math.round(s[1] / 0.13) || 1);
    const h = s[1] / layers;
    const rnd = rng((obj.seed || 0) % 3 + 41);
    const bt = h * 0.17;
    for (let l = 0; l < layers; l++) {
      const m = G.trs((rnd() - 0.5) * 0.03, l * h, (rnd() - 0.5) * 0.03, 0, (rnd() - 0.5) * 0.05, 0);
      const tone = shade('#ffffff', 0.78 + rnd() * 0.22);
      const put = (sx, sy, sz, x, y, z, skip) => {
        const g = G.boxGeo(sx, sy, sz, { origin: 'base', skip });
        G.scaleUV(g, 1, 1, rnd() * 3, Math.floor(rnd() * 8) * 0.15);
        kit.add('wood', tone, g, m.clone().multiply(G.trs(x, y, z)));
      };
      // five deck boards, three stringers, three bottom boards
      for (let i = 0; i < 5; i++) put(s[0], bt, s[2] * 0.13, 0, h - bt, (i - 2) * s[2] * 0.2175, null);
      for (let i = -1; i <= 1; i++) put(s[0] * 0.09, h - 2 * bt, s[2], i * s[0] * 0.455, bt, 0, ['+y', '-y']);
      for (let i = -1; i <= 1; i++) put(s[0], bt, s[2] * 0.1, 0, 0, i * s[2] * 0.45, ['-y']);
    }
    return kit.done();
  },

  barrel(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.66, 0.94, 0.66]);
    const r = Math.min(s[0], s[2]) / 2;
    const H = s[1];
    const v = (obj.seed || 0) % 7;
    const rb = r - 0.013;
    const prof = [[0, 0], [r - 0.012, 0], [r, 0.012], [r, 0.036], [rb, 0.048]];
    for (const fy of [0.34, 0.66]) prof.push([rb, H * fy - 0.03], [r - 0.002, H * fy - 0.011], [r - 0.002, H * fy + 0.011], [rb, H * fy + 0.03]);
    prof.push([rb, H - 0.048], [r, H - 0.036], [r, H - 0.01], [r - 0.009, H], [r - 0.02, H - 0.004], [r - 0.028, H - 0.024], [0, H - 0.024]);
    const rusty = v === 6;
    kit.lathe(rusty ? 'metal_rust' : 'metal_painted', rusty ? '#6f6a62' : BARREL_PAINTS[v % BARREL_PAINTS.length], prof, 0, 0, 0, { seg: 16 });
    kit.cyl('metal_bare', '#a4a7aa', 0.032, 0.014, r * 0.55, H - 0.024, 0, { seg: 6 });
    kit.cyl('metal_bare', '#a4a7aa', 0.018, 0.012, -r * 0.5, H - 0.024, r * 0.2, { seg: 6 });
    return kit.done();
  },

  cone(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.34, 0.5, 0.34]);
    const b = Math.min(s[0], s[2]);
    const H = s[1];
    const orange = '#e2581c';
    kit.box('rubber', '#1d1d1f', b, 0.03, b, 0, 0, 0, { bevel: 0.008, skip: ['-y'] });
    const r0 = b * 0.36;
    const r1 = b * 0.085;
    const at = (f) => r0 + (r1 - r0) * f;
    const y = (f) => 0.03 + (H - 0.03) * f;
    kit.lathe('plastic', orange, [[at(0), y(0)], [at(0.42), y(0.42)]], 0, 0, 0, { seg: 12 });
    kit.lathe('plastic', '#e9e6dc', [[at(0.42), y(0.42)], [at(0.68), y(0.68)]], 0, 0, 0, { seg: 12 });
    kit.lathe('plastic', orange, [[at(0.68), y(0.68)], [at(1), y(1)], [0, y(1)]], 0, 0, 0, { seg: 12 });
    return kit.done();
  },

  tire(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.9, 0.38, 0.9]);
    const R = Math.min(s[0], s[2]) / 2;
    const H = s[1];
    const ri = R * 0.56;
    const e = Math.min(0.09, H * 0.28);
    const prof = [[ri, H * 0.22], [ri + 0.035, H * 0.08], [R - e, 0], [R - e * 0.3, e * 0.3], [R, e]];
    // the tread: four ribs with three grooves between them
    const g = 0.016;
    const rib = (H - 2 * e - 3 * g) / 4;
    let y = e;
    for (let k = 0; k < 4; k++) {
      y += rib;
      prof.push([R, y]);
      if (k < 3) {
        prof.push([R - 0.013, y + 0.003]);
        y += g;
        prof.push([R - 0.013, y - 0.003], [R, y]);
      }
    }
    prof.push([R - e * 0.3, H - e * 0.3], [R - e, H], [ri + 0.035, H * 0.92], [ri, H * 0.78], [ri + 0.02, H * 0.5], [ri, H * 0.22]);
    kit.lathe('rubber', '#111113', prof, 0, 0, 0, { seg: 18, crease: 1.0 });
    return kit.done();
  },

  cable_reel(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.73, 1.73, 1.43]);
    const R = Math.min(s[0], s[1]) / 2;
    const W = s[2];
    const ft = 0.07;
    // two plank flanges standing on their rims, the drum between them wound with cable
    const fo = W / 2 - 0.034;   // the outer face of a flange
    for (const sz of [-1, 1]) {
      const flange = G.transformGeo(G.roundedCylGeo(R, ft, 0.012, { seg: 24, steps: 2 }), axisMatrix('z', ft, 0, R, sz * (fo - ft / 2)));
      kit.add('wood', '#d9cfbf', G.metreUV(flange));
      for (const a of [0.5, 2.1]) kit.box('wood', '#b9ae9c', R * 1.7, 0.11, 0.024, 0, R, sz * (fo + 0.01), { center: true, rot: [0, 0, a], bevel: 0.005 });
      kit.cyl('metal_bare', '#8c8f92', 0.15, 0.03, 0, R, sz * (fo + 0.017), { axis: 'z', seg: 10 });
      kit.cyl('metal_rust', '#4f4640', 0.055, 0.034, 0, R, sz * (fo + 0.017), { axis: 'z', seg: 8 });
    }
    const len = 2 * (fo - ft);
    const rc = R * 0.64;
    const n = Math.max(4, Math.round(len / 0.085));
    const prof = [];
    for (let i = 0; i <= n; i++) {
      const y = len * i / n;
      if (i > 0) prof.push([rc, y - len / n / 2]);
      prof.push([rc - 0.022, y]);
    }
    kit.lathe('rubber', '#161618', prof, 0, R, 0, { axis: 'z', len, seg: 18, crease: 2 });
    return kit.done();
  },

  trolley(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.9, 0.96, 1.74]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const deckY = 0.2;
    const zl = Z - 0.16;
    kit.box('metal_painted', '#27507a', X, 0.045, zl, 0, deckY, 0.06, { bevel: 0.012 });
    kit.box('rubber', '#232325', X - 0.06, 0.006, zl - 0.06, 0, deckY + 0.045, 0.06, { skip: ['-y'] });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const x = sx * (X / 2 - 0.1);
        const z = 0.06 + sz * (zl / 2 - 0.14);
        kit.box('metal_bare', '#8d9093', 0.07, 0.03, 0.09, x, deckY - 0.03, z, {});
        kit.box('metal_bare', '#8d9093', 0.012, 0.1, 0.05, x - 0.03, deckY - 0.12, z, {});
        kit.box('metal_bare', '#8d9093', 0.012, 0.1, 0.05, x + 0.03, deckY - 0.12, z, {});
        kit.cyl('rubber', '#1c1c1e', 0.075, 0.04, x, 0.075, z, { axis: 'x', seg: 10, round: 0.012 });
      }
    }
    const hz = -Z / 2 + 0.03;
    kit.tube('metal_bare', '#b6b9bc', [[-X / 2 + 0.06, deckY + 0.02, hz], [-X / 2 + 0.06, Y - 0.02, hz], [X / 2 - 0.06, Y - 0.02, hz], [X / 2 - 0.06, deckY + 0.02, hz]], 0.016, { bend: 0.09, radial: 6 });
    kit.tube('metal_bare', '#b6b9bc', [[-X / 2 + 0.06, Y * 0.6, hz], [X / 2 - 0.06, Y * 0.6, hz]], 0.012, { radial: 5, caps: false });
    return kit.done();
  },

  pallet_jack(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.58, 1.48, 1.79]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const red = '#b53a26';
    const zh = -Z / 2 + 0.42;
    const fl = Z / 2 - zh - 0.02;
    for (const sx of [-1, 1]) {
      const x = sx * (X / 2 - 0.085);
      kit.box('metal_painted', red, 0.165, 0.05, fl - 0.12, x, 0.085, zh + (fl - 0.12) / 2, { bevel: 0.008 });
      kit.box('metal_painted', red, 0.13, 0.035, 0.14, x, 0.078, zh + fl - 0.06, { bevel: 0.01, rot: [0.08, 0, 0] });
      kit.cyl('plastic', '#d8c9a0', 0.04, 0.09, x, 0.04, zh + fl - 0.2, { axis: 'x', seg: 8 });
    }
    kit.box('metal_painted', red, X, 0.4, 0.1, 0, 0.085, zh - 0.05, { bevel: 0.012 });
    kit.box('metal_painted', red, 0.2, 0.1, 0.2, 0, 0.1, zh - 0.2, { bevel: 0.015 });
    kit.cyl('metal_bare', '#b9bcbf', 0.045, 0.32, 0, 0.2, zh - 0.2, { seg: 8 });
    for (const sx of [-1, 1]) kit.cyl('plastic', '#d8c9a0', 0.09, 0.05, sx * 0.06, 0.09, zh - 0.21, { axis: 'x', seg: 10 });
    // the tiller, with a loop to pull it by
    const ty = Y - 0.14;
    const tz = zh - 0.36;
    kit.tube('metal_painted', red, [[0, 0.5, zh - 0.2], [0, ty, tz]], 0.022, { radial: 6 });
    kit.tube('rubber', '#1b1b1d', [[-0.11, ty, tz], [-0.16, ty + 0.14, tz - 0.02], [0.16, ty + 0.14, tz - 0.02], [0.11, ty, tz]], 0.016, { radial: 6, bend: 0.04 });
    kit.box('metal_painted', '#1f2022', 0.05, 0.11, 0.02, 0, ty + 0.01, tz + 0.02, {});
    return kit.done();
  },

  shelf(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.94, 2.2, 3.04]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const rnd = rng((obj.seed || 0) % 2 + 61);
    const blue = '#2d4f7c';
    const orange = '#c9601f';
    const px = X / 2 - 0.035;
    for (const fz of [-1, 0, 1]) {
      const z = fz * (Z / 2 - 0.03);
      for (const sx of [-1, 1]) kit.box('metal_painted', blue, 0.07, Y, 0.055, sx * px, 0, z, { bevel: 0.005, skip: ['-y'] });
      for (const fy of [0.12, 0.5, 0.92]) kit.box('metal_painted', blue, X - 0.14, 0.03, 0.02, 0, Y * fy, z, { skip: ['+x', '-x'] });
      const dl = Math.hypot(X - 0.14, Y * 0.38);
      for (const k of [0, 1]) {
        kit.box('metal_painted', blue, dl, 0.028, 0.018, 0, Y * (0.31 + k * 0.4), z, { center: true, rot: [0, 0, (k ? -1 : 1) * Math.atan2(Y * 0.38, X - 0.14)] });
      }
    }
    const levels = MK_SHELF_LEVELS.filter((y) => y < Y - 0.1);
    levels.forEach((y, li) => {
      for (const sx of [-1, 1]) kit.box('metal_painted', orange, 0.045, 0.1, Z - 0.1, sx * (px - 0.01), y - 0.1, 0, { bevel: 0.005, skip: ['+z', '-z'] });
      kit.box('wood', '#d6cdbc', X - 0.1, 0.018, Z - 0.14, 0, y, 0, { skip: ['-y'], rot: [0, 0, 0] });
      // what is stored on this level: inside the shelf and no taller than its collision allows (sim/mapkit.js)
      let z = -Z / 2 + 0.18;
      const room = li < levels.length - 1 ? levels[li + 1] - y - 0.14 : 0.5;
      for (let item = 0, most = Math.ceil(Z / 0.35) + 1; item < most; item++) { // each item takes at least 0.35 m
        const w = 0.3 + rnd() * 0.35;
        if (z + w > Z / 2 - 0.06) break;
        const d = 0.4 + rnd() * 0.3;
        const h = Math.min(room, MK_SHELF_GOODS - 0.08 + rnd() * 0.08);
        if (rnd() < 0.8) {
          const x = (rnd() - 0.5) * 0.1;
          if (rnd() < 0.72) {
            kit.box('plaster', shade(CARD, 0.85 + rnd() * 0.3), d, h, w, x, y + 0.018, z + w / 2, { bevel: 0.005, skip: ['-y'], rot: [0, (rnd() - 0.5) * 0.12, 0], uv: [rnd() * 2, rnd() * 2] });
            kit.box('plastic', '#c9ad7c', d + 0.004, 0.002, 0.05, x, y + 0.018 + h, z + w / 2, { skip: ['-y'] });
          } else {
            kit.box('plastic', CRATE_PAINTS[Math.floor(rnd() * CRATE_PAINTS.length)], d * 0.9, Math.min(h, 0.3), w, x, y + 0.018, z + w / 2, { bevel: 0.012, skip: ['-y'] });
          }
        }
        z += w + 0.05 + rnd() * 0.12;
      }
    });
    return kit.done();
  },

  workbench(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [2.88, 0.8, 0.96]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const steel = '#2c3632';
    kit.box('wood', '#e8dfd0', X, 0.05, Z, 0, Y - 0.05, 0, { bevel: 0.008 });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) kit.box('metal_painted', steel, 0.05, Y - 0.05, 0.05, sx * (X / 2 - 0.06), 0, sz * (Z / 2 - 0.06), { bevel: 0.004, skip: ['-y', '+y'] });
      kit.box('metal_painted', steel, 0.04, 0.05, Z - 0.17, sx * (X / 2 - 0.06), 0.16, 0, { skip: ['+z', '-z'] });
    }
    for (const sz of [-1, 1]) {
      kit.box('metal_painted', steel, X - 0.17, 0.06, 0.03, 0, Y - 0.11, sz * (Z / 2 - 0.06), { skip: ['+x', '-x', '+y'] });
      kit.box('metal_painted', steel, X - 0.17, 0.04, 0.03, 0, 0.16, sz * (Z / 2 - 0.06), { skip: ['+x', '-x'] });
    }
    kit.box('wood', '#cfc6b4', X - 0.14, 0.018, Z - 0.14, 0, 0.2, 0, {});
    // the back: two uprights, a board to hang tools on, and the strip lamp over the bench
    const zb = -Z / 2 + 0.035;
    for (const sx of [-1, 1]) kit.box('metal_painted', steel, 0.04, 1.37, 0.04, sx * (X / 2 - 0.05), Y, zb, { skip: ['-y'] });
    kit.box('metal_painted', '#4d5a55', X - 0.14, 0.72, 0.012, 0, Y + 0.1, zb, { bevel: 0.003 });
    kit.box('metal_painted', steel, X - 0.06, 0.04, 0.04, 0, Y + 1.33, zb, { skip: ['+x', '-x'] });
    const lz = -0.3;
    const ly = 2.07;
    for (const sx of [-1, 1]) kit.box('metal_painted', steel, 0.03, 0.03, Math.abs(lz - zb) + 0.04, sx * 0.8, ly + 0.07, (lz + zb) / 2, {});
    kit.box('metal_painted', '#d4d6d2', 1.84, 0.07, 0.17, 0, ly, lz, { bevel: 0.01 });
    if (obj.glow) kit.add('glow', new THREE.Color(obj.glow).multiplyScalar(14), G.plateGeo(1.74, 0.1, { axis: 'y' }), G.trs(0, ly - 0.002, lz, PI, 0, 0), { cast: false });
    else kit.add('plastic', '#d9dbd6', G.plateGeo(1.74, 0.1, { axis: 'y' }), G.trs(0, ly - 0.002, lz, PI, 0, 0), { cast: false });
    // things left on it
    const vx = -X / 2 + 0.38;
    const vz = Z / 2 - 0.16;
    kit.box('metal_painted', '#35506b', 0.16, 0.05, 0.2, vx, Y, vz, { bevel: 0.006 });
    kit.box('metal_painted', '#35506b', 0.12, 0.1, 0.05, vx, Y + 0.05, vz - 0.05, { bevel: 0.005 });
    kit.box('metal_painted', '#35506b', 0.12, 0.1, 0.04, vx, Y + 0.05, vz + 0.07, { bevel: 0.005 });
    kit.cyl('metal_bare', '#b0b3b6', 0.012, 0.3, vx, Y + 0.085, vz + 0.02, { axis: 'z', seg: 6 });
    kit.cyl('metal_bare', '#b0b3b6', 0.006, 0.18, vx, Y + 0.085, vz + 0.17, { axis: 'x', seg: 5 });
    kit.box('metal_painted', '#a8322a', 0.52, 0.2, 0.23, X * 0.2, Y, -0.05, { bevel: 0.012, rot: [0, 0.2, 0] });
    kit.box('metal_painted', '#8f2a24', 0.53, 0.035, 0.24, X * 0.2, Y + 0.2, -0.05, { bevel: 0.008, rot: [0, 0.2, 0] });
    kit.cyl('metal_painted', '#c9a227', 0.05, 0.13, -X * 0.08, Y, 0.1, { seg: 10 });
    kit.cyl('metal_painted', '#55595c', 0.04, 0.16, -X * 0.03, Y, 0.02, { seg: 10 });
    kit.box('wood', '#cfc5b4', 0.42, 0.14, 0.3, X * 0.38, Y, 0.18, { bevel: 0.006, rot: [0, -0.35, 0] });
    for (let i = 0; i < 4; i++) kit.box('metal_bare', '#a0a3a6', 0.035, 0.22 + (i % 2) * 0.08, 0.012, -X * 0.3 + i * 0.16, Y + 0.3, zb + 0.016, {});
    return kit.done();
  },

  generator(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.28, 1.86, 4.66]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const paint = (obj.seed || 0) % 2 ? '#b08f24' : '#3d5a4e';
    const bodyL = Z * 0.72;
    const bz = -Z / 2 + bodyL / 2 + 0.06;
    const topY = Math.min(Y - 0.16, 1.7);
    kit.box('metal_painted', '#2b2d2f', X - 0.22, 0.13, bodyL, 0, 0.34, bz, { bevel: 0.01 });
    kit.box('metal_painted', paint, X - 0.04, topY - 0.47, bodyL - 0.06, 0, 0.47, bz, { bevel: 0.05 });
    // louvres and doors on both long sides
    for (const sx of [-1, 1]) {
      const x = sx * (X / 2 - 0.02);
      kit.box('plastic', '#141516', 0.012, 0.6, bodyL * 0.3, x, 0.72, bz - bodyL * 0.2, { skip: [sx > 0 ? '-x' : '+x'] });
      for (let i = 0; i < 7; i++) kit.box('metal_painted', paint, 0.03, 0.012, bodyL * 0.3, x + sx * 0.008, 0.76 + i * 0.08, bz - bodyL * 0.2, { center: true, rot: [0, 0, sx * 0.6] });
      kit.box('metal_painted', shade(paint, 0.9), 0.012, 0.86, bodyL * 0.34, x + sx * 0.004, 0.62, bz + bodyL * 0.2, { bevel: 0.004, skip: [sx > 0 ? '-x' : '+x'] });
      kit.box('metal_bare', '#9a9da0', 0.02, 0.1, 0.03, x + sx * 0.012, 1.0, bz + bodyL * 0.05, {});
      wheel(kit, 0.33, 0.21, sx * (X / 2 - 0.105), 0.33, bz - bodyL * 0.08, '#6c6f72');
      kit.box('metal_painted', '#2b2d2f', 0.24, 0.035, 0.84, sx * (X / 2 - 0.12), 0.7, bz - bodyL * 0.08, { bevel: 0.012 });
    }
    // the control panel at the back end
    const ez = bz - bodyL / 2 + 0.03;
    kit.box('plastic', '#1a1b1c', X * 0.5, 0.4, 0.012, -X * 0.12, 0.95, ez - 0.006, { skip: ['+z'] });
    for (let i = 0; i < 3; i++) kit.cyl('plastic', '#d9dbd6', 0.045, 0.012, -X * 0.3 + i * 0.14, 1.2, ez - 0.012, { axis: 'z', seg: 10 });
    kit.cyl('plastic', '#b3261e', 0.03, 0.03, X * 0.02, 1.04, ez - 0.02, { axis: 'z', seg: 8 });
    // exhaust, lifting eye, tow bar and jockey wheel
    kit.cyl('metal_rust', '#5a5049', 0.05, Y - topY, X * 0.22, topY, bz - bodyL * 0.3, { seg: 8 });
    kit.box('metal_rust', '#5a5049', 0.14, 0.012, 0.14, X * 0.22, Y, bz - bodyL * 0.3, { rot: [0.5, 0, 0] });
    kit.tube('metal_painted', '#2b2d2f', [[-0.1, topY - 0.02, bz], [-0.1, topY + 0.1, bz], [0.1, topY + 0.1, bz], [0.1, topY - 0.02, bz]], 0.018, { bend: 0.04, radial: 5 });
    const fz = bz + bodyL / 2 - 0.05;
    const hz = Z / 2 - 0.08;
    for (const sx of [-1, 1]) kit.tube('metal_painted', '#2b2d2f', [[sx * (X / 2 - 0.2), 0.4, fz], [sx * 0.04, 0.42, hz - 0.1]], 0.035, { radial: 6 });
    kit.box('metal_painted', '#2b2d2f', 0.1, 0.07, 0.24, 0, 0.39, hz - 0.12, { bevel: 0.01 });
    kit.cyl('metal_bare', '#8f9295', 0.05, 0.05, 0, 0.4, hz, { seg: 8 });
    kit.cyl('metal_bare', '#a2a5a8', 0.025, 0.5, 0.1, 0.12, hz - 0.5, { seg: 6 });
    kit.cyl('rubber', '#1b1b1d', 0.1, 0.06, 0.1, 0.1, hz - 0.5, { axis: 'x', seg: 10, round: 0.015 });
    return kit.done();
  },

  ac_unit(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.31, 0.78, 0.61]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const white = '#c9cbc6';
    kit.box('metal_painted', white, X, Y - 0.05, Z, 0, 0.05, 0, { bevel: 0.018 });
    for (const sx of [-1, 1]) kit.box('metal_painted', '#55595c', 0.06, 0.05, Z + 0.06, sx * X * 0.36, 0, 0, { skip: ['-y'] });
    const fr = Math.min(Y * 0.38, X * 0.26);
    const fx = -X * 0.17;
    const fy = 0.05 + (Y - 0.05) / 2;
    const zf = Z / 2;
    kit.cyl('plastic', '#0f1011', fr, 0.008, fx, fy, zf + 0.002, { axis: 'z', seg: 20 });
    kit.cyl('plastic', '#2a2c2e', fr * 0.3, 0.02, fx, fy, zf + 0.012, { axis: 'z', seg: 10 });
    const ring = [];
    for (let i = 0; i < 18; i++) ring.push([fx + Math.cos(i / 18 * PI * 2) * fr, fy + Math.sin(i / 18 * PI * 2) * fr, zf + 0.018]);
    kit.tube('metal_painted', white, ring, 0.012, { closed: true, radial: 4 });
    for (let i = -4; i <= 4; i++) {
      const dy = i * fr * 0.21;
      kit.box('metal_painted', white, 2 * Math.sqrt(fr * fr - dy * dy), 0.008, 0.008, fx, fy + dy, zf + 0.02, { center: true });
    }
    for (let i = 0; i < 6; i++) kit.box('metal_painted', shade(white, 0.85), X * 0.22, 0.012, 0.016, X * 0.3, 0.2 + i * 0.085, zf + 0.004, { center: true, rot: [0.5, 0, 0] });
    kit.box('plastic', '#18191a', X * 0.24, Y * 0.66, 0.004, X * 0.3, 0.15, zf - 0.001, { skip: ['-z'] });
    kit.tube('metal_bare', '#b08a5a', [[X / 2 - 0.01, 0.2, -Z * 0.2], [X / 2 + 0.07, 0.2, -Z * 0.2], [X / 2 + 0.07, -0.02, -Z * 0.2]], 0.012, { bend: 0.03, radial: 5 });
    // the coil at the back, behind its guard
    kit.box('plastic', '#161718', X - 0.16, Y - 0.2, 0.006, 0, 0.12, -zf - 0.001, { skip: ['+z'] });
    for (let i = 0; i < 9; i++) kit.box('metal_painted', shade(white, 0.9), X - 0.14, 0.01, 0.012, 0, 0.15 + i * (Y - 0.26) / 8, -zf - 0.008, { skip: ['+z'] });
    for (let i = -2; i <= 2; i++) kit.box('metal_painted', shade(white, 0.9), 0.012, Y - 0.2, 0.012, i * X * 0.2, 0.12, -zf - 0.01, { skip: ['+z', '-y', '+y'] });
    return kit.done();
  },

  water_tank(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [0.96, 1.02, 0.96]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const galv = '#b9bcbf';
    kit.box('metal_bare', galv, X, 0.025, Z, 0, 0.1, 0, {});
    for (const fx of [-1, 0, 1]) kit.box('metal_bare', galv, 0.1, 0.1, Z, fx * (X / 2 - 0.05), 0, 0, { skip: ['-y', '+y'] });
    kit.box('plastic', '#d3d7d2', X - 0.07, Y - 0.19, Z - 0.07, 0, 0.125, 0, { bevel: 0.06 });
    kit.box('plastic', '#bfc8cc', X - 0.064, (Y - 0.19) * 0.55, Z - 0.064, 0, 0.127, 0, { bevel: 0.06, skip: ['-y', '+y'] });
    kit.cyl('plastic', '#1f4f86', 0.11, 0.035, 0, Y - 0.066, 0, { seg: 12 });
    kit.cyl('plastic', '#1f4f86', 0.035, 0.09, 0, 0.19, Z / 2 - 0.03, { axis: 'z', seg: 8 });
    // the cage
    const b = 0.018;
    const cy0 = 0.125;
    const ch = Y - cy0;
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 6; i++) kit.box('metal_bare', galv, b, ch, b, (i / 5 - 0.5) * (X - b), cy0, sz * (Z / 2 - b / 2), { skip: ['-y'] });
      for (let i = 0; i < 4; i++) kit.box('metal_bare', galv, X, b, b, 0, cy0 + (i + 0.5) * ch / 4, sz * (Z / 2 - b / 2), { skip: ['+x', '-x'] });
    }
    for (const sx of [-1, 1]) {
      for (let i = 1; i < 5; i++) kit.box('metal_bare', galv, b, ch, b, sx * (X / 2 - b / 2), cy0, (i / 5 - 0.5) * (Z - b), { skip: ['-y'] });
      for (let i = 0; i < 4; i++) kit.box('metal_bare', galv, b, b, Z - 2 * b, sx * (X / 2 - b / 2), cy0 + (i + 0.5) * ch / 4, 0, { skip: ['+z', '-z'] });
    }
    for (const sx of [-1, 1]) kit.box('metal_bare', galv, b, b, Z - 2 * b, sx * (X / 2 - b / 2), Y - b, 0, { skip: ['+z', '-z'] });
    for (const sz of [-1, 1]) kit.box('metal_bare', galv, X, b, b, 0, Y - b, sz * (Z / 2 - b / 2), {});
    return kit.done();
  },

  forklift(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.6, 2.1, 1.6]);
    // forks toward +X; the body is narrower than its collision box
    return forkliftBody(kit, s[1], '#c9831a', '#0f1011');
  },

  truck(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [2.06, 3.2, 6.92]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const v = (obj.seed || 0) % 3;
    const cab = ['#c8cbc7', '#2f5d8a', '#8f3328'][v];
    const body = ['#8f9aa0', '#c9c6ba', '#a3a89f'][v];
    const dark = '#141516';
    const zf = Z / 2;
    const cabL = 1.78;
    const cabZ = zf - cabL / 2 - 0.06;
    const cabY = 0.78;
    const cabH = Math.min(2.1, Y - cabY - 0.25);
    // chassis
    for (const sx of [-1, 1]) kit.box('metal_painted', dark, 0.1, 0.22, Z - 0.5, sx * 0.42, 0.6, -0.1, { skip: ['+y'] });
    // wheels: one axle under the cab, twin wheels under the body
    const wr = 0.5;
    const az = zf - 1.3;
    const rz = -zf + 1.75;
    for (const sx of [-1, 1]) {
      wheel(kit, wr, 0.3, sx * (X / 2 - 0.16), wr, az, '#7f8285');
      wheel(kit, wr, 0.56, sx * (X / 2 - 0.29), wr, rz, '#7f8285');
      kit.box('metal_painted', dark, 0.6, 0.04, 1.3, sx * (X / 2 - 0.31), wr * 2 + 0.08, rz, { bevel: 0.015 });
      kit.box('rubber', '#1b1b1d', 0.56, 0.5, 0.012, sx * (X / 2 - 0.31), 0.56, rz - 0.66, {});
    }
    // the cab: flat front, glass, grille, bumper, mirrors, steps
    kit.box('metal_painted', cab, X - 0.06, cabH, cabL, 0, cabY, cabZ, { bevel: 0.07 });
    const front = cabZ + cabL / 2;
    kit.box('glass', '#3a4a52', X - 0.34, cabH * 0.38, 0.02, 0, cabY + cabH * 0.5, front - 0.004, { bevel: 0.006 });
    kit.box('plastic', '#101112', X - 0.3, cabH * 0.44, 0.012, 0, cabY + cabH * 0.47, front - 0.01, { skip: ['-z'] });
    kit.box('plastic', '#141516', X - 0.6, cabH * 0.2, 0.03, 0, cabY + cabH * 0.16, front - 0.008, { bevel: 0.006, skip: ['-z'] });
    for (let i = 0; i < 4; i++) kit.box('metal_bare', '#8b8e91', X - 0.66, 0.018, 0.012, 0, cabY + cabH * (0.185 + i * 0.045), front + 0.024, { skip: ['-z'] });
    kit.box('metal_painted', dark, X, 0.3, 0.2, 0, 0.42, front - 0.04, { bevel: 0.03 });
    for (const sx of [-1, 1]) {
      kit.box('glass', '#d9dcd0', 0.26, 0.13, 0.02, sx * (X / 2 - 0.26), 0.52, front + 0.052, { bevel: 0.004 });
      kit.box('glass', '#3a4a52', 0.02, cabH * 0.34, cabL * 0.5, sx * (X / 2 - 0.034), cabY + cabH * 0.52, cabZ + 0.12, { bevel: 0.006 });
      kit.box('plastic', '#101112', 0.012, cabH * 0.4, cabL * 0.56, sx * (X / 2 - 0.03), cabY + cabH * 0.49, cabZ + 0.12, { skip: [sx > 0 ? '-x' : '+x'] });
      kit.box('plastic', '#141516', 0.012, 0.03, 0.12, sx * (X / 2 - 0.026), cabY + cabH * 0.4, cabZ - 0.36, {});
      kit.box('plastic', '#141516', 0.06, 0.34, 0.17, sx * (X / 2 + 0.11), cabY + cabH * 0.5, front - 0.1, { bevel: 0.012 });
      kit.tube('metal_bare', '#6f7275', [[sx * (X / 2 - 0.03), cabY + cabH * 0.62, front - 0.12], [sx * (X / 2 + 0.11), cabY + cabH * 0.62, front - 0.1]], 0.012, { radial: 4 });
      kit.box('metal_bare', '#6f7275', 0.2, 0.03, 0.4, sx * (X / 2 - 0.12), 0.5, cabZ + 0.3, {});
    }
    kit.cyl('metal_bare', '#9a9da0', 0.24, 0.9, X / 2 - 0.3, 0.62, cabZ - cabL / 2 - 0.62, { axis: 'z', seg: 12 });
    kit.cyl('metal_rust', '#57504a', 0.055, 1.5, -X / 2 + 0.2, cabY + 0.4, cabZ - cabL / 2 - 0.09, { seg: 8 });
    // the body: a ribbed box van with two doors at the back
    const by = 0.86;
    const bl = Z - cabL - 0.24;
    const bz = -zf + bl / 2;
    const bh = Y - by;
    kit.box('metal_painted', dark, X - 0.2, 0.12, bl, 0, by - 0.12, bz, {});
    const e = 0.07;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) kit.box('metal_painted', body, e, bh, e, sx * (X / 2 - e / 2), by, bz + sz * (bl / 2 - e / 2), { bevel: 0.008 });
      for (const top of [0, 1]) kit.box('metal_painted', body, e, e, bl - 2 * e, sx * (X / 2 - e / 2), top ? Y - e : by, bz, { bevel: 0.008, skip: ['+z', '-z'] });
      kit.plate('corrugated', body, bl - 2 * e, bh - 2 * e, G.trs(sx * (X / 2 - 0.02), by + e, bz, 0, sx * PI / 2, 0), { uv: [sx * 0.56, 0.1] });
    }
    for (const sz of [-1, 1]) {
      for (const top of [0, 1]) kit.box('metal_painted', body, X - 2 * e, e, e, 0, top ? Y - e : by, bz + sz * (bl / 2 - e / 2), { bevel: 0.008, skip: ['+x', '-x'] });
    }
    kit.plate('corrugated', body, X - 2 * e, bh - 2 * e, G.trs(0, by + e, bz + bl / 2 - 0.02), { uv: [0.28, 0.1] });
    kit.slab('metal_painted', shade(body, 0.92), X - 2 * e, bl - 2 * e, G.trs(0, Y - 0.015, bz));
    const back = bz - bl / 2;
    for (const sx of [-1, 1]) {
      kit.box('metal_painted', shade(body, 0.95), X / 2 - e - 0.006, bh - 2 * e, 0.03, sx * (X / 4 - e / 2 + 0.002), by + e, back + 0.03, { bevel: 0.006 });
      kit.cyl('metal_bare', '#c2c5c8', 0.016, bh - 2 * e + 0.04, sx * 0.22, by + e - 0.02, back + 0.004, { seg: 6, caps: false });
      kit.box('metal_bare', '#b4b7ba', 0.3, 0.03, 0.012, sx * 0.36, by + 1.0, back + 0.002, {});
      kit.box('plastic', '#b3261e', 0.16, 0.09, 0.03, sx * (X / 2 - 0.2), 0.62, back + 0.02, { bevel: 0.006 });
    }
    kit.box('metal_painted', dark, X - 0.1, 0.1, 0.08, 0, 0.44, back + 0.06, { bevel: 0.01 });
    for (const sx of [-1, 1]) kit.box('metal_painted', dark, 0.06, 0.24, 0.06, sx * 0.5, 0.52, back + 0.06, {});
    return kit.done();
  },

  hesco(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [2.13, 2.14, 2.13]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    // the liner bulges a little between its wires; the fill heaps up in the middle
    const liner = G.boxGeo(X - 0.06, Y - 0.04, Z - 0.06, { origin: 'base', bevel: 0.06, seg: 0.55, skip: ['-y', '+y'] });
    const p = liner.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.035 * Math.sin(PI * p.getY(i) / (Y - 0.04)) * Math.abs(Math.cos(PI * p.getX(i) / X) * Math.cos(PI * p.getZ(i) / Z) - 0.2);
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    liner.computeVertexNormals();
    kit.add('fabric', '#a1977f', liner);
    const top = G.plateGeo(X - 0.1, Z - 0.1, { axis: 'y', seg: 0.36 });
    const tp = top.attributes.position;
    const rnd = rng(77);
    for (let i = 0; i < tp.count; i++) {
      const edge = Math.max(Math.abs(tp.getX(i)) / (X / 2 - 0.05), Math.abs(tp.getZ(i)) / (Z / 2 - 0.05));
      tp.setY(i, (1 - edge * edge) * 0.14 + (edge < 0.95 ? (rnd() - 0.5) * 0.05 : 0));
    }
    top.computeVertexNormals();
    kit.add('dirt', '#d8cdb8', top, G.trs(0, Y - 0.12, 0));
    const wire = '#aeb1b4';
    const b = 0.008;
    const n = Math.round(X / 0.2);
    for (const sz of [-1, 1]) {
      const z = sz * (Z / 2 - b / 2);
      for (let i = 0; i <= n; i++) kit.box('metal_bare', wire, b, Y, b, (i / n - 0.5) * (X - b), 0, z, { skip: ['-y'] });
      for (let i = 1; i <= n; i++) kit.box('metal_bare', wire, X, b, b, 0, i * (Y - b) / n, z, { skip: ['+x', '-x'] });
    }
    for (const sx of [-1, 1]) {
      const x = sx * (X / 2 - b / 2);
      for (let i = 1; i < n; i++) kit.box('metal_bare', wire, b, Y, b, x, 0, (i / n - 0.5) * (Z - b), { skip: ['-y'] });
      for (let i = 1; i <= n; i++) kit.box('metal_bare', wire, b, b, Z, x, i * (Y - b) / n, 0, { skip: ['+z', '-z'] });
    }
    return kit.done();
  },

  barbed_wire(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.16, 0.88, 0.86]);
    const L = s[0];
    const R = Math.min(s[1], s[2]) / 2 - 0.01;
    const rnd = rng((obj.seed || 0) % 3 + 5);
    // two coils wound against each other, with a barb every hand's width
    for (const dir of [-1, 1]) {
      const turns = 5;
      const per = 12;
      const path = [];
      for (let i = 0; i <= turns * per; i++) {
        const t = i / (turns * per);
        const a = dir * i / per * PI * 2 + (dir > 0 ? 0.6 : 0);
        const r = R * (0.92 + 0.08 * Math.sin(i * 1.7));
        path.push([-L / 2 + t * L + Math.sin(i * 0.9) * 0.012, R + 0.01 + Math.cos(a) * r, Math.sin(a) * r]);
      }
      kit.tube('metal_bare', '#b4b7ba', path, 0.0045, { radial: 3, caps: false });
      for (let i = 1; i < path.length; i += 2) {
        const q = path[i];
        kit.box('metal_bare', '#c6c9cc', 0.045, 0.006, 0.006, q[0], q[1], q[2], { center: true, rot: [rnd() * 3, rnd() * 3, rnd() * 3] });
      }
    }
    return kit.done();
  },

  crane(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [51.5, 51.5, 6.84]);
    const X = s[0];
    const Y = s[1];
    const Z = s[2];
    const yellow = '#c79a2c';
    const white = '#c9cbc6';
    const dark = '#1f2123';
    const lx = X / 2 - 3.2;
    const lz = Z / 2 - 0.8;
    const gy = Y * 0.76;
    const leg = 1.5;
    // four legs on bogies, tied at the bottom, a third of the way up and at the top
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        kit.box('metal_painted', yellow, leg, gy - 1.8, leg, sx * lx, 1.8, sz * lz, { bevel: 0.08 });
        kit.box('metal_painted', dark, 2.6, 1.0, 1.1, sx * lx, 0, sz * lz, { bevel: 0.06 });
        for (const w of [-0.8, 0.8]) kit.cyl('metal_bare', '#6b6e71', 0.42, 0.5, sx * lx + w, 0.42, sz * lz, { axis: 'z', seg: 10 });
      }
      kit.box('metal_painted', yellow, 1.3, 1.4, Z - 0.4, sx * lx, 1.0, 0, { bevel: 0.06 });
      kit.box('metal_painted', yellow, 0.9, 1.0, 2 * lz - leg, sx * lx, gy * 0.36, 0, { bevel: 0.05, skip: ['+z', '-z'] });
      kit.box('metal_painted', yellow, 1.2, 1.4, 2 * lz - leg, sx * lx, gy - 1.4, 0, { bevel: 0.05, skip: ['+z', '-z'] });
      // cross bracing between the two legs of this side
      const bh = gy * 0.36 - 2.4;
      for (const k of [-1, 1]) kit.tube('metal_painted', yellow, [[sx * lx, 2.4, k * (lz - 0.4)], [sx * lx, 2.4 + bh, -k * (lz - 0.4)]], 0.16, { radial: 5 });
      // stairs up one leg: a zigzag of flights
      if (sx < 0) {
        const fl = 9;
        for (let i = 0; i < fl; i++) {
          const y0 = 2 + i * (gy - 4) / fl;
          const y1 = 2 + (i + 1) * (gy - 4) / fl;
          const a = i % 2 ? 1 : -1;
          kit.tube('metal_painted', dark, [[sx * lx - 1.2, y0, a * 1.4], [sx * lx - 1.2, y1, -a * 1.4]], 0.09, { radial: 4 });
          kit.box('metal_painted', dark, 0.9, 0.06, 0.8, sx * lx - 1.2, y1, -a * 1.5, {});
        }
      }
    }
    // the twin girders with the trolley's rails, walkways and end ties
    for (const sz of [-1, 1]) {
      kit.box('metal_painted', yellow, X, 2.3, 1.1, 0, gy, sz * (lz - 0.1), { bevel: 0.08 });
      kit.box('metal_painted', dark, X - 1, 0.08, 0.7, 0, gy + 2.3, sz * (lz - 0.1) + sz * 0.9, {});
      const rail = [];
      for (let i = 0; i <= 12; i++) rail.push([-X / 2 + 0.6 + i * (X - 1.2) / 12, gy + 3.4, sz * (lz + 1.1)]);
      kit.tube('metal_painted', dark, rail, 0.035, { radial: 3, caps: false });
      for (let i = 0; i <= 12; i += 2) kit.box('metal_painted', dark, 0.06, 1.1, 0.06, rail[i][0], gy + 2.3, sz * (lz + 1.1), {});
    }
    for (const sx of [-1, 1]) kit.box('metal_painted', yellow, 0.8, 1.8, 2 * lz, sx * (X / 2 - 0.4), gy + 0.2, 0, { bevel: 0.05 });
    // the trolley: machinery house on top, the cab under it, ropes down to the spreader
    const tx = X * (((obj.seed || 0) % 5) / 5 - 0.4) * 0.6;
    kit.box('metal_painted', white, 6.2, 3.1, 2 * lz + 1.4, tx, gy + 2.5, 0, { bevel: 0.1 });
    kit.box('metal_painted', '#a8322a', 6.4, 0.3, 2 * lz + 1.6, tx, gy + 5.6, 0, { bevel: 0.05 });
    kit.box('metal_painted', white, 2.4, 2.5, 2.3, tx + 4.4, gy - 2.7, 0, { bevel: 0.1 });
    kit.box('glass', '#35474f', 0.04, 1.3, 2.0, tx + 5.62, gy - 2.1, 0, {});
    kit.box('glass', '#35474f', 2.0, 0.9, 0.04, tx + 4.5, gy - 1.9, 1.17, {});
    kit.box('metal_painted', dark, 1.0, 0.25, 2.3, tx + 4.4, gy - 0.2, 0, {});
    const sy = gy - 9;
    for (const ax of [-2.4, 2.4]) for (const sz of [-1, 1]) kit.tube('metal_bare', '#3d4043', [[tx + ax, gy, sz * 0.9], [tx + ax, sy + 0.5, sz * 0.9]], 0.07, { radial: 3, caps: false });
    kit.box('metal_painted', yellow, 6.1, 0.5, 0.4, tx, sy, 0.95, { bevel: 0.04 });
    kit.box('metal_painted', yellow, 6.1, 0.5, 0.4, tx, sy, -0.95, { bevel: 0.04 });
    for (const ax of [-2.9, 0, 2.9]) kit.box('metal_painted', yellow, 0.4, 0.4, 2.3, tx + ax, sy + 0.05, 0, {});
    // the apex over one end, with stays down to the girders
    const ax0 = -lx;
    for (const sz of [-1, 1]) {
      kit.tube('metal_painted', yellow, [[ax0 - 1.2, gy + 2.2, sz * (lz - 0.1)], [ax0, Y - 0.6, 0]], 0.3, { radial: 5 });
      kit.tube('metal_painted', yellow, [[ax0 + 1.2, gy + 2.2, sz * (lz - 0.1)], [ax0, Y - 0.6, 0]], 0.3, { radial: 5 });
      kit.tube('metal_bare', '#4a4d50', [[ax0, Y - 0.6, 0], [ax0 + X * 0.45, gy + 2.3, sz * (lz - 0.1)]], 0.07, { radial: 3, caps: false });
    }
    kit.box('metal_painted', '#a8322a', 0.9, 0.9, 0.9, ax0, Y - 0.9, 0, { bevel: 0.08 });
    return kit.done({ cast: false });
  },

  mast(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [2.7, 14.8, 2.2]);
    const Y = s[1];
    const b0 = Math.min(s[0], s[2]) * 0.42;
    const b1 = b0 * 0.3;
    const top = Y - 1.5;
    const n = 8;
    const half = (f) => b0 + (b1 - b0) * f;
    kit.box('concrete', '#ffffff', b0 * 2 + 0.7, 0.3, b0 * 2 + 0.7, 0, 0, 0, { bevel: 0.03, skip: ['-y'] });
    for (let i = 0; i < n; i++) {
      const f0 = i / n;
      const f1 = (i + 1) / n;
      const y0 = 0.3 + (top - 0.3) * f0;
      const y1 = 0.3 + (top - 0.3) * f1;
      const col = i % 2 ? '#c9cbc6' : '#a8322a';
      const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (let k = 0; k < 4; k++) {
        const a = c[k];
        const d = c[(k + 1) % 4];
        kit.tube('metal_painted', col, [[a[0] * half(f0), y0, a[1] * half(f0)], [a[0] * half(f1), y1, a[1] * half(f1)]], 0.05, { radial: 4, caps: false });
        kit.tube('metal_painted', col, [[a[0] * half(f1), y1, a[1] * half(f1)], [d[0] * half(f1), y1, d[1] * half(f1)]], 0.028, { radial: 3, caps: false });
        const flip = (i + k) % 2;
        kit.tube('metal_painted', col, [[(flip ? d : a)[0] * half(f0), y0, (flip ? d : a)[1] * half(f0)], [(flip ? a : d)[0] * half(f1), y1, (flip ? a : d)[1] * half(f1)]], 0.024, { radial: 3, caps: false });
      }
    }
    // the head: a platform, a rail, floodlights looking out and down, an aerial
    kit.box('metal_painted', '#3a3d40', 1.5, 0.06, 1.5, 0, top, 0, {});
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('metal_painted', '#3a3d40', 0.04, 0.9, 0.04, sx * 0.72, top, sz * 0.72, {});
    kit.tube('metal_painted', '#3a3d40', [[-0.72, top + 0.9, -0.72], [0.72, top + 0.9, -0.72], [0.72, top + 0.9, 0.72], [-0.72, top + 0.9, 0.72]], 0.025, { closed: true, radial: 4 });
    for (let i = 0; i < 4; i++) {
      const a = i * PI / 2 + PI / 4;
      const m = G.trs(Math.cos(a) * 0.62, top + 1.1, Math.sin(a) * 0.62, 0, -a + PI / 2, 0).multiply(G.trs(0, 0, 0, 0.6, 0, 0));
      kit.add('metal_painted', '#2a2c2e', G.boxGeo(0.5, 0.36, 0.2, { bevel: 0.02 }), m);
      kit.add('glass', '#c9d2d6', G.boxGeo(0.44, 0.3, 0.02, {}), m.clone().multiply(G.trs(0, 0, 0.1)));
    }
    kit.cyl('metal_bare', '#b4b7ba', 0.025, 1.4, 0, top + 0.06, 0, { seg: 5 });
    return kit.done({ cast: false });
  },

  lamp(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [1.88, 7.74, 0.98]);
    const X = s[0];
    const Y = s[1];
    const grey = '#70777c';
    // the pole stands at the +X end, the head hangs over the -X end
    const px = X / 2 - 0.22;
    const hx = -X / 2 + 0.24;
    const hy = Y - 0.44;
    kit.box('concrete', '#ffffff', 0.46, 0.2, 0.46, px, 0, 0, { bevel: 0.02, skip: ['-y'] });
    kit.box('metal_painted', grey, 0.3, 0.03, 0.3, px, 0.2, 0, { bevel: 0.005 });
    const poleTop = Y - 1.05;
    kit.lathe('metal_painted', grey, [[0.095, 0.23], [0.095, 1.3], [0.08, 1.36], [0.055, poleTop]], px, 0, 0, { seg: 8, crease: 2 });
    kit.box('metal_painted', shade(grey, 0.85), 0.012, 0.36, 0.1, px - 0.094, 0.6, 0, { skip: ['+x'] });
    kit.tube('metal_painted', grey, [[px, poleTop - 0.05, 0], [px - 0.06, Y - 0.38, 0], [px - 0.5, Y - 0.05, 0], [hx + 0.26, hy + 0.1, 0]], 0.045, { bend: 0.3, bendSeg: 4, radial: 6 });
    kit.box('metal_painted', shade(grey, 0.9), 0.5, 0.13, 0.3, hx, hy, 0, { bevel: 0.035, rot: [0, 0, 0.06] });
    if (obj.glow) {
      kit.add('glow', new THREE.Color(obj.glow).multiplyScalar(26), G.plateGeo(0.42, 0.2, { axis: 'y' }), G.trs(hx - 0.04, hy - 0.004, 0, PI, 0, 0.06), { cast: false });
      kit.add('glow', new THREE.Color(obj.glow).multiplyScalar(26), G.boxGeo(0.36, 0.03, 0.15, { bevel: 0.012, skip: ['+y'] }), G.trs(hx - 0.04, hy - 0.016, 0, 0, 0, 0.06), { cast: false });
    } else {
      kit.box('glass', '#c9d2d6', 0.4, 0.03, 0.18, hx - 0.04, hy - 0.03, 0, { bevel: 0.012, rot: [0, 0, 0.06] });
    }
    return kit.done();
  },

  tree(obj) {
    const kit = makeKit();
    const rnd = rng((obj.seed || 0) % 4 + 211);
    const s = sizeOf(obj, [7, 10.5, 7]);
    const k = 0.85 + rnd() * 0.4;
    const H = s[1] * k;
    const W = Math.max(s[0], s[2]) * k;
    const bark = '#a58d70';
    const ty = H * 0.5;
    kit.tube('concrete_dark', bark, [[0, -0.3, 0], [0.1, H * 0.2, 0.06], [-0.05, ty, -0.04], [0.08, H * 0.74, 0.05]], [0.34, 0.27, 0.2, 0.08], { radial: 7 });
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + rnd();
      kit.tube('concrete_dark', bark, [[0, ty * (0.75 + i * 0.1), 0], [Math.cos(a) * W * 0.2, ty * (0.95 + i * 0.1), Math.sin(a) * W * 0.2], [Math.cos(a) * W * 0.34, ty * (1.15 + i * 0.08), Math.sin(a) * W * 0.34]], [0.13, 0.08, 0.03], { radial: 5 });
    }
    // the crown: leaf cards at every angle about a few centres, and some lying flat for the view from above
    const cy = H * 0.68;
    for (let i = 0; i < 26; i++) {
      const a = rnd() * PI * 2;
      const d = Math.sqrt(rnd()) * W * 0.3;
      const size = W * (0.42 + rnd() * 0.3);
      const y = cy + (rnd() - 0.5) * H * 0.34 - size / 2;
      const tone = shade('#ffffff', 0.6 + rnd() * 0.45);
      kit.add('foliage', tone, cardGeo('leaves', size, size, G.trs(Math.cos(a) * d, y, Math.sin(a) * d, (rnd() - 0.5) * 0.7, rnd() * PI, (rnd() - 0.5) * 1.2), { sway: 0.012, flip: rnd() < 0.5 }), null, { cast: false });
    }
    for (let i = 0; i < 5; i++) {
      const a = rnd() * PI * 2;
      const size = W * (0.5 + rnd() * 0.25);
      kit.add('foliage', shade('#ffffff', 0.85 + rnd() * 0.3), cardGeo('leaves', size, size, G.trs(Math.cos(a) * W * 0.16, cy + (rnd() - 0.2) * H * 0.2, Math.sin(a) * W * 0.16 + size / 2, -PI / 2 + (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.3), 0, rnd() * 3), { sway: 0.012 }), null, { cast: false });
    }
    return kit.done({ cast: false });
  },

  plant(obj) {
    const kit = makeKit();
    const rnd = rng((obj.seed || 0) % 5 + 71);
    const s = sizeOf(obj, [0.65, 0.75 + rnd() * 0.6, 0.65]);
    const w = Math.max(s[0], s[2]) * 1.25;
    const h = s[1] * 1.05;
    for (let i = 0; i < 3; i++) {
      const tone = shade('#ffffff', 0.75 + rnd() * 0.4);
      kit.add('foliage', tone, cardGeo('plant', w, h, G.trs(0, -0.02, 0, 0, i * PI / 3 + rnd() * 0.4, 0), { lean: (rnd() - 0.5) * 0.1, flip: rnd() < 0.5 }), null, { cast: false });
    }
    return kit.done({ cast: false });
  },

  grass(obj) {
    const kit = makeKit();
    const rnd = rng((obj.seed || 0) % 5 + 91);
    const k = 0.8 + rnd() * 0.6;
    const s = sizeOf(obj, [0.62 * k, 0.4 * k, 0.62 * k]);
    const w = Math.max(s[0], s[2]) * 1.2;
    const h = s[1] * 1.15;
    for (let i = 0; i < 3; i++) {
      const tone = shade('#ffffff', 0.62 + rnd() * 0.3);
      kit.add('foliage', tone, cardGeo('grass', w, h, G.trs((rnd() - 0.5) * 0.08, 0, (rnd() - 0.5) * 0.08, 0, i * PI / 3 + rnd() * 0.5, 0), { lean: (rnd() - 0.5) * 0.08, flip: rnd() < 0.5 }), null, { cast: false });
    }
    return kit.done({ cast: false });
  },

  ivy(obj) {
    const kit = makeKit();
    const rnd = rng((obj.seed || 0) % 4 + 131);
    const s = sizeOf(obj, [0.56, 1.75, 2.87]);
    const W = s[2];
    const H = s[1];
    // it grows on a wall that stands behind it at -X, and hangs into +X. With a size, the object's origin is
    // the foot of its bounds; without one (a bare scale) it is the edge the growth hangs down from.
    const unit = !obj.s || (obj.s[0] === 1 && obj.s[1] === 1 && obj.s[2] === 1);
    const drop = unit ? -(H - 0.08) : 0;
    const face = G.trs(0, 0, 0, 0, PI / 2, 0);
    const layers = [[0.0, 1, 1, 0], [0.05, 0.72, 0.8, 0.14], [0.09, 0.55, 0.62, -0.2]];
    for (const [off, fw, fh, shift] of layers) {
      const tone = shade('#ffffff', 0.7 + rnd() * 0.4);
      const m = G.trs(off - 0.03, drop + H * (1 - fh), shift * W, 0, 0, 0).multiply(face).multiply(G.trs(0, 0, 0, off ? -0.06 : 0, 0, 0));
      kit.add(off ? 'foliage' : 'moss', tone, cardGeo('ivy', W * fw, H * fh, m, { wall: true, sway: off ? 0.02 : 0, flip: rnd() < 0.5 }), null, { cast: false });
    }
    return kit.done({ cast: false });
  },

  stairs(obj) {
    const kit = makeKit();
    const s = sizeOf(obj, [3, 2.6, 1.2]);
    const n = Math.max(1, obj.steps || Math.round(s[1] / 0.18));
    const dir = (obj.dir || 0) & 3;
    const mat = obj.m || 'metal_painted';
    const along = dir === 0 || dir === 2 ? s[0] : s[2];
    const wide = dir === 0 || dir === 2 ? s[2] : s[0];
    const run = along / n;
    const rise = s[1] / n;
    // built rising toward +X, then turned to its direction
    const m = G.trs(0, 0, 0, 0, -dir * PI / 2, 0);
    const col = obj.tint || (PAINT[mat] ? '#5a6166' : '#ffffff');
    for (let i = 0; i < n; i++) {
      const g = G.boxGeo(run + 0.02, obj.open ? 0.04 : rise * (i + 1), wide - 0.08, { origin: 'base', bevel: 0.006 });
      kit.add(mat, col, g, m.clone().multiply(G.trs(-along / 2 + (i + 0.5) * run, obj.open ? rise * (i + 1) - 0.04 : 0, 0)));
    }
    const slope = Math.atan2(s[1], along);
    const len = Math.hypot(s[1], along);
    for (const sz of [-1, 1]) {
      kit.add('metal_painted', '#3f4548', G.boxGeo(len, 0.2, 0.04, { bevel: 0.006 }), m.clone().multiply(G.trs(0, s[1] / 2 - 0.02, sz * (wide / 2 - 0.02), 0, 0, slope)));
      if (obj.rail !== false) {
        kit.add('metal_painted', '#3f4548', G.tubeGeo([[-along / 2, 0.95, 0], [along / 2, s[1] + 0.95, 0]], 0.02, { radial: 5 }), m.clone().multiply(G.trs(0, 0, sz * (wide / 2 - 0.02))));
        for (let i = 0; i <= 3; i++) {
          const f = i / 3;
          kit.add('metal_painted', '#3f4548', G.cylGeo(0.016, 0.95, { seg: 5, caps: false }), m.clone().multiply(G.trs(-along / 2 + f * along, f * s[1], sz * (wide / 2 - 0.02))));
        }
      }
    }
    return kit.done();
  },

  // The fitting of a lamp that hangs on nothing else: the light is at the origin and shines along -Y.
  // obj.glow is its colour, obj.tube the length of a strip light (0: a bulkhead lamp).
  light_fixture(obj) {
    const kit = makeKit();
    const len = obj.tube ? obj.tube : 0.22;
    kit.box('metal_painted', '#c9cbc6', len + 0.08, 0.07, 0.15, 0, 0.012, 0, { bevel: 0.012 });
    kit.box('metal_painted', '#8d9093', 0.1, 0.03, 0.1, 0, 0.082, 0, {});
    const glow = new THREE.Color(obj.glow || '#fff2d6').multiplyScalar(18);
    kit.add('glow', glow, G.boxGeo(len, 0.02, 0.09, { bevel: 0.008, skip: ['+y'] }), G.trs(0, 0.004, 0), { cast: false });
    return kit.done({ bake: 'none' });
  },

  // A surveillance camera in its own frame: the lens is at the origin and looks along -Z. obj.pitch tilts
  // the housing, obj.arm is how far behind it the wall is.
  cctv(obj) {
    const kit = makeKit();
    const pitch = obj.pitch || 0;
    const arm = Math.max(0.3, Math.min(1.2, obj.arm || 0.5));
    const tilt = G.trs(0, 0, 0, pitch, 0, 0);
    const white = '#cfd1cc';
    const put = (mat, col, geo, m, flags) => kit.add(mat, col, geo, tilt.clone().multiply(m), flags);
    put('metal_painted', white, G.boxGeo(0.105, 0.095, 0.3, { bevel: 0.012 }), G.trs(0, 0, 0.2));
    put('metal_painted', '#b9bbb6', G.boxGeo(0.125, 0.012, 0.36, { bevel: 0.004 }), G.trs(0, 0.056, 0.19));
    put('plastic', '#101112', G.cylGeo(0.036, 0.03, { seg: 12 }), G.trs(0, 0, 0.05, -PI / 2, 0, 0));
    put('glass', '#20282c', G.cylGeo(0.027, 0.006, { seg: 12 }), G.trs(0, 0, 0.026, -PI / 2, 0, 0));
    put('led', '#ff2010', G.boxGeo(0.012, 0.012, 0.008, {}), G.trs(0.036, -0.03, 0.048), { cast: false });
    // the mount: a stem up from the housing, an arm back to a plate on the wall
    const c = Math.cos(pitch);
    const sn = Math.sin(pitch);
    const jy = 0.05 * c - 0.2 * sn;
    const jz = 0.05 * sn + 0.2 * c;
    const ay = Math.max(jy + 0.1, 0.2);
    kit.tube('metal_painted', white, [[0, jy, jz], [0, ay, jz], [0, ay, arm]], 0.017, { bend: 0.04, radial: 6 });
    kit.cyl('metal_painted', white, 0.03, 0.03, 0, jy - 0.005, jz, { seg: 8 });
    kit.box('metal_painted', white, 0.13, 0.13, 0.016, 0, ay - 0.065, arm - 0.008, { bevel: 0.004 });
    kit.tube('rubber', '#18181a', [[0.03, 0.02 * c - 0.33 * sn, 0.02 * sn + 0.33 * c], [0.03, ay - 0.05, arm - 0.12], [0.03, ay - 0.03, arm - 0.01]], 0.006, { bend: 0.05, radial: 4 });
    return kit.done();
  },
};

// The forklift, forks toward +X.
function forkliftBody(kit, Y, yellow, black) {
  const gy = Math.max(1.5, Y);
  const wz = 0.47;
  for (const sz of [-1, 1]) {
    wheel(kit, 0.29, 0.2, 0.36, 0.29, sz * wz, '#c9a227');
    wheel(kit, 0.22, 0.17, -0.5, 0.22, sz * (wz - 0.04), '#c9a227');
  }
  kit.box('metal_painted', yellow, 0.56, 0.78, 1.04, -0.53, 0.24, 0, { bevel: 0.09 });
  kit.box('metal_painted', yellow, 0.95, 0.42, 0.98, 0.04, 0.2, 0, { bevel: 0.04 });
  kit.box('metal_painted', black, 0.66, 0.34, 0.78, -0.1, 0.62, 0, { bevel: 0.04 });
  kit.box('rubber', '#1a1a1c', 0.46, 0.09, 0.46, -0.12, 0.96, 0, { bevel: 0.03 });
  kit.box('rubber', '#1a1a1c', 0.09, 0.44, 0.46, -0.34, 1.0, 0, { bevel: 0.03, rot: [0, 0, 0.12] });
  kit.tube('metal_painted', black, [[0.32, 0.62, 0], [0.2, 1.18, 0]], 0.03, { radial: 6 });
  kit.cyl('plastic', '#141516', 0.17, 0.03, 0.2, 1.19, 0, { seg: 12 });
  // the overhead guard
  const top = gy - 0.05;
  for (const sz of [-1, 1]) {
    kit.tube('metal_painted', black, [[-0.72, 1.0, sz * 0.46], [-0.66, top, sz * 0.46], [0.34, top, sz * 0.46], [0.5, 0.66, sz * 0.46]], 0.032, { bend: 0.1, radial: 6 });
  }
  for (let i = 0; i < 5; i++) kit.box('metal_painted', black, 0.035, 0.03, 0.92, -0.6 + i * 0.22, top - 0.01, 0, {});
  kit.cyl('plastic', '#e2681c', 0.05, 0.09, -0.55, top + 0.02, 0.3, { seg: 8 });
  // the mast, its carriage and the forks
  const mx = 0.68;
  const mh = gy - 0.02;
  for (const sz of [-1, 1]) {
    kit.box('metal_painted', black, 0.09, mh, 0.1, mx, 0.08, sz * 0.3, { bevel: 0.008 });
    kit.box('metal_bare', '#3f4245', 0.045, 0.5, 0.11, mx + 0.11, 0.07, sz * 0.26, {});
    kit.box('metal_bare', '#3f4245', 1.02, 0.045, 0.11, mx + 0.6, 0.05, sz * 0.26, { bevel: 0.006 });
    kit.box('metal_bare', '#3f4245', 0.14, 0.03, 0.1, mx + 1.16, 0.052, sz * 0.26, { rot: [0, 0, -0.1] });
  }
  for (const fy of [0.3, 0.55, 0.98]) kit.box('metal_painted', black, 0.05, 0.07, 0.86, mx, mh * fy, 0, {});
  kit.box('metal_painted', black, 0.03, 0.42, 0.9, mx + 0.07, 0.2, 0, {});
  for (let i = -2; i <= 2; i++) kit.box('metal_painted', black, 0.02, 0.7, 0.025, mx + 0.08, 0.62, i * 0.2, {});
  kit.box('metal_painted', black, 0.02, 0.03, 0.88, mx + 0.08, 1.3, 0, {});
  kit.cyl('metal_bare', '#b9bcbf', 0.035, mh * 0.8, mx - 0.01, 0.12, 0, { seg: 8 });
  for (const sz of [-1, 1]) kit.cyl('glass', '#d9dcd0', 0.05, 0.03, mx - 0.1, top - 0.2, sz * 0.4, { axis: 'x', seg: 8 });
  return kit.done();
}

Object.assign(BUILD, townKinds({ makeKit, rng, sizeOf, cardGeo }));

export const PROP_KINDS = ['container'].concat(Object.keys(BUILD));

// How each kind is lit by the baker when the part does not say.
const BAKE_MODE = { grass: 'point', plant: 'point', ivy: 'point', tree: 'none', crane: 'none', mast: 'none' };

// How many different copies of a kind there are: the builder reads the seed modulo the same number.
const VARIANTS = { crate: 4, ammo_crate: 8, cardbox: 5, plastic_crate: 5, pallet: 3, barrel: 7, shelf: 2, generator: 2, truck: 3, barbed_wire: 3, crane: 5,
  tree: 4, plant: 5, grass: 5, ivy: 4, palm: 4, scrub: 6, rubble: 5, vat: 7, kiln: 3 };

function shapeKey(kind, obj) {
  const s = obj.s || [0, 0, 0];
  return [kind, r3(s[0]), r3(s[1]), r3(s[2]), (obj.seed || 0) % (VARIANTS[kind] || 1), obj.tint || '', obj.layers || 0, obj.glow || '',
    obj.steps || 0, obj.dir || 0, obj.m || '', obj.open ? 1 : 0, obj.rail === false ? 0 : 1, r3(obj.pitch || 0), r3(obj.arm || 0), r3(obj.tube || 0), obj.v || ''].join('|');
}

export function propParts(kind, obj, libs) {
  const o = obj || {};
  if (kind === 'container') return containerParts(o, libs);
  const fn = BUILD[kind];
  if (!fn) {
    if (!warned.has(kind)) {
      warned.add(kind);
      console.warn('props: unknown object kind "' + kind + '": drawn as a plain box');
    }
    const key = shapeKey('?', o);
    let parts = cache.get(key);
    if (!parts) {
      const kit = makeKit();
      const s = sizeOf(o, [1, 1, 1]);
      kit.box('metal_painted', '#7b8186', s[0], s[1], s[2], 0, 0, 0, { bevel: Math.min(0.02, Math.min(s[0], s[1], s[2]) * 0.2), skip: ['-y'] });
      parts = kit.done({ bake: 'box' });
      cache.set(key, parts);
    }
    return parts;
  }
  const key = shapeKey(kind, o);
  let parts = cache.get(key);
  if (!parts) {
    parts = fn(o, libs);
    const mode = BAKE_MODE[kind] || 'box';
    for (const p of parts) if (!p.bake) p.bake = mode;
    cache.set(key, parts);
  }
  return parts;
}

// Draws one more cell of the foliage atlas; true while cells are left. A loader calls it in a loop with a
// rest between calls; propOwnMaterial draws whatever is still missing.
export function propsWarm() {
  return atlasStep();
}

export function propsClear() {
  for (const parts of cache.values()) for (const p of parts) p.geo.dispose();
  cache.clear();
}
