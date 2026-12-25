// Sun Court: the tournament arena of the original, baked. Cover comes from assets/arena/arena.glb (modelled exactly on the walls of the map data),
// everything around it from war/arena.js and war/horizon.js.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { getMap } from '../../src/data/maps.js';
import { Rays, Soup, dropBackFaces, meanColour, onSheet, shade, tidy, write } from './geo.mjs';
import { createMask } from './mask.mjs';
const req = createRequire(import.meta.url), { NodeIO } = req('@gltf-transform/core'), { ALL_EXTENSIONS } = req('@gltf-transform/extensions');

/** Name of a mesh of the original -> our surface class and tint. */
const IRON = [0.05, 0.043, 0.036], CLASSES = {
  stone: ['stone'], pstone: ['stone'], prubble: ['stone'], stone_detail: ['stone'], cobble: null, grass: null, dirt: null, dirt_detail: null, roof: ['roof'], wood: ['wood'], timber: ['timber'],
  plain: ['plain'], plain_detail: ['plain'], cloth: ['cloth'], iron: ['plain', IRON], glass: ['plain', [0.86, 0.5, 0.2]], glow: ['plain', [1.5, 0.9, 0.36]], crowd_detail: null,
};

export default async function ({ X, THREE, ORIGINAL, out, work, quick, reuse }) {
  const map = getMap('sunCourt'), soup = new Soup(), scene = new THREE.Scene(), bake = (globalThis.__bake = {});
  X.buildArena(scene);
  scene.updateMatrixWorld(true);
  const M = new THREE.Matrix4(), box = new THREE.Box3(), size = new THREE.Vector3();
  let ground = null;
  scene.traverse((o) => {
    if (!o.isMesh || o.name.startsWith('arena-standin')) return;
    if (o.isInstancedMesh && o.name.startsWith('cloth-')) {
      for (let i = 0; i < o.count; i++) o.getMatrixAt(i, M), soup.add('cards', hanging(THREE), M, { sheet: 'hang' + o.name.slice(6) });
      return;
    }
    const name = o.name.replace(/^town-/, '');
    if (name === 'grass') ground = o.geometry;
    else if (name === 'vine') soup.add('cards', o.geometry, null, { sheet: 'vine' });
    else if (name === 'sign') soup.add('cards', o.geometry, null, { uv: signUv(X) });
    else if (name.startsWith('Horizon ')) {
      const k = name.slice(8);
      soup.add('far.' + (k === 'firs' ? 'cards' : k), o.geometry, null, k === 'firs' ? { sheet: 'firs' } : {});
    } else if (name === 'Mill sails') soup.add('sails.plain', o.geometry, null);
    else if (o.material?.isMeshBasicMaterial && o.material.alphaTest) soup.add('cards', o.geometry, null, { sheet: 'leaf' });
    else if (CLASSES[name]) soup.add(CLASSES[name][0], o.geometry, o.matrixWorld, { tint: CLASSES[name][1] });
    else if (CLASSES[name] === undefined) console.log('  left out:', name || o.material?.type, o.geometry.attributes.position.count);
  });
  const sails = scene.getObjectByName('Mill sails');

  // The cover itself, one mesh per material, in place
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await req('draco3dgltf').createDecoderModule() });
  const kit = await io.read(path.join(ORIGINAL, '../assets/arena/arena.glb'));
  for (const node of kit.getRoot().listNodes()) {
    const name = node.getName(), c = CLASSES[name];
    if (!node.getMesh()) continue;
    if (!c) { if (c === undefined) console.log('  unknown kit part', name); continue; }
    for (const p of node.getMesh().listPrimitives()) {
      const g = new THREE.BufferGeometry();
      for (const [to, from, n] of [['position', 'POSITION', 3], ['normal', 'NORMAL', 3], ['uv', 'TEXCOORD_0', 2], ['color', 'COLOR_0', 0]]) {
        const a = p.getAttribute(from);
        if (!a) continue;
        const k = a.getElementSize(), list = new Float32Array(a.getCount() * k), el = [];
        for (let i = 0; i < a.getCount(); i++) a.getElement(i, el), list.set(el, i * k);
        g.setAttribute(to, new THREE.BufferAttribute(list, k));
      }
      if (p.getIndices()) g.setIndex([...p.getIndices().getArray()]);
      M.fromArray(node.getWorldMatrix());
      const mesh = new THREE.Mesh(g);
      mesh.applyMatrix4(M);
      if (name === 'cloth') X.removeOldStandards(mesh);
      soup.add(c[0], g, M, { tint: name === 'iron' ? [0.8, 0.8, 0.84] : c[1] });
    }
  }
  console.log('  collected', Math.round(soup.count()), [...soup.parts.keys()].map((k) => k + ' ' + Math.round(soup.count(k))).join(', '));

  // The banner of the king stands on the rear edge of the keep, the top stays free.
  const viewer = { x0: -4.5, x1: 68.5, y0: 0.2, y1: 14, z0: -4.5, z1: 48.5 }, solid = ['stone', 'wood', 'roof', 'plain', 'timber', 'cloth'], kept = path.join(work, 'sunCourt.soup');
  if (reuse && fs.existsSync(kept)) soup.load(kept);
  else {
  for (const key of [...solid, 'far.stone', 'far.plain', 'far.roof']) if (soup.parts.has(key)) dropBackFaces(soup, key, viewer);
  for (const key of solid) soup.filter(key, (p, k) => Math.max(p.pos[k * 9 + 1], p.pos[k * 9 + 4], p.pos[k * 9 + 7]) > 0.004);
  console.log('  facing the court', Math.round(soup.count()));
  // Nobody comes closer than 18 m to the walls around the court: plain blocks there, no studs. Inside the fence keep what gives the look.
  const outside = (c) => Math.max(-c[0], c[0] - 64, -c[2], c[2] - 44);
  const limestone = await meanColour(path.join(out, 'limestone.webp'));
  let turn = 0;
  for (const key of solid) await tidy(soup, key, (c, size, n, lo) => {
    const d = outside(c);
    if (d > 3 && key === 'stone' && size > 0.2 && size < 2.4 && n < 90) return { to: 'plain', tint: limestone, box: n > 10 };
    if (d > 7) return size < 0.26 ? { drop: true } : key === 'stone' && n > 10 ? { box: true, error: 0.05, weight: 0.03 } : { error: Math.min(0.12, 0.07 * size), weight: 0.03 };
    if (d > 0.6) return size < 0.12 ? { drop: true } : key === 'stone' && n > 14 && size < 3 ? { box: true, error: 0.03, weight: 0.05 } : { error: Math.min(0.06, 0.07 * size), weight: 0.03 };
    if (key === 'plain' && (size < 0.05 || (lo[1] < 0.05 && size < 0.6 && n > 8 && turn++ % 5 < 2))) return { drop: true };
    return { error: Math.min(0.016, 0.09 * size), weight: 0.02 };
  });
  for (const key of ['far.stone', 'far.plain', 'far.roof']) await tidy(soup, key, (c, size) => (size < 0.5 ? { drop: true } : { error: Math.min(0.3, 0.05 * size), weight: 0.1 }));
  console.log('  thinned', Math.round(soup.count()), solid.map((k) => k + ' ' + Math.round(soup.count(k))).join(', '));
  if (!quick) shade(soup, solid, new Rays(soup, solid), { count: 20, reach: 1.6 });
  console.log('  not buried', Math.round(soup.count()), solid.map((k) => k + ' ' + Math.round(soup.count(k))).join(', '));

  soup.pour('cloth', 'cards', sheetUv('white', 0.5, 0.5));
  soup.save(kept);
  }

  const chunk = (x, y, z) => {
    const over = [-x, x - 64, -z, z - 44], most = Math.max(...over);
    return most < 0.6 ? (x < 32 ? 'midA' : 'midB') : ['west', 'east', 'north', 'south'][over.indexOf(most)];
  };
  soup.split(chunk);
  // The king's banner stands on the rear corner of the keep, so that the top stays free for a fight.
  const pole = new THREE.CylinderGeometry(0.04, 0.055, 3.1, 7).translate(33.62, 5.5, 19.86), knob = new THREE.IcosahedronGeometry(0.11, 1).translate(33.62, 7.12, 19.86);
  soup.add('midB.plain', pole, null, { tint: [0.2, 0.11, 0.05] }).add('midB.plain', knob, null, { tint: [1.1, 0.72, 0.22] });

  // Shadow casters: simple bodies that nobody sees, one mesh
  casters(soup, map, THREE, bake.trees);

  // Ground: a coarse grid with the lush and dry tints of the original, a wide skirt under the mountains
  const tint = groundTint(ground);
  soup.add('ground.ground', grid(THREE, -22, -22, 86, 66, 36, 30, tint, 380), null);

  const area = { x: 32, z: 22, size: 112 }, mask = createMask(area);
  for (const line of bake.paths) mask.way(line);
  for (const [x, z, r, bare, burnt] of bake.worn) mask.spot(x, z, r, bare, burnt);
  for (const s of map.solids) mask.foot(s);
  mask.paved(32, 22, 6.5, 0.12, 2);
  map.spawns.flat().forEach((p, i) => mask.paved(p.x, p.z, 1.5, 0.16, i));
  map.stands.forEach((p, i) => mask.paved(p.x, p.z, 2.9, 0.07, i + 4));
  for (const s of map.solids) if (s.h >= 3) mask.paved((s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, Math.max(s.x1 - s.x0, s.z1 - s.z0) * 0.5 + 0.85, 0.1, s.i);
  await mask.save(path.join(out, 'sunCourt-ground.webp'));

  const trees = bake.trees.map((t) => [Math.round(t.x * 10) / 10, Math.round(t.z * 10) / 10, Math.round((t.s ?? 1) * 100) / 100, kind(t), t.far && !t.fringe ? 1 : 0]);
  const report = await write(soup, path.join(out, 'sunCourt.glb'), {
    tiled: (k) => !/cards|plain|cast/.test(k), flex: () => false, noUv: (k) => /plain|cast|ground/.test(k), flat: (k) => !/cards/.test(k),
    error: (k) => (/^mid/.test(k) ? 0.006 : /^far/.test(k) ? 0.12 : /^(ground|cast|sails)/.test(k) ? 0 : 0.028),
    grid: (k) => (/^mid/.test(k) ? 0.002 : /^far/.test(k) ? 0.02 : 0.006), fine: (k) => /^(mid|ground)/.test(k),
    extras: { area, trees, sails: sails ? [...sails.position.toArray(), sails.rotation.y].map((v) => Math.round(v * 1000) / 1000) : null, braziers: X.BRAZIERS },
  });
  for (const [k, a, b, v] of report) console.log('  ' + k.padEnd(16), Math.round(a), '->', b, 'triangles', v, 'vertices');
  console.log('  total', report.reduce((s, r) => s + r[2], 0), 'triangles', report.reduce((s, r) => s + r[3], 0), 'vertices');
}

const kind = (t) => (t.kind ? ({ oak: 0, maple0: 1, maple1: 2, birch0: 3, fir0: 4 }[t.kind] ?? 0) : t.far && Math.sin(t.x * 12.9 + t.z * 78.2) > 0.1 ? 4 : 0);

/** The hanging standards of the original with fewer folds. */
let weave;
export function hanging(THREE) {
  if (weave) return weave;
  weave = new THREE.PlaneGeometry(1, 1, 9, 4);
  const pos = weave.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i), v = 0.5 - pos.getY(i), wave = Math.cos(6 * Math.PI * u + 0.62 * v);
    pos.setY(i, 0.5 - v - 0.009 * (1 - 4 * u * u) * v);
    pos.setZ(i, 0.109 + 0.046 * v + (0.016 + 0.014 * v) * wave);
  }
  weave.computeVertexNormals();
  return weave;
}
/** uv of the old sign picture (512) -> our sheet: only its two banners are used here. */
export const signUv = (X) => (u, v) => {
  const inside = ([x, y, w, h]) => u >= x / 512 - 1e-4 && u <= (x + w) / 512 + 1e-4 && v >= 1 - (y + h) / 512 - 1e-4 && v <= 1 - y / 512 + 1e-4;
  for (const [cell, to] of [['bannerRed', 'red'], ['bannerBlue', 'blue']]) {
    const c = X.ATLAS[cell];
    if (inside(c)) return sheetUv(to, (u * 512 - c[0]) / c[2], (v * 512 - (512 - c[1] - c[3])) / c[3]);
  }
  return sheetUv('white', 0.5, 0.5);
};
const sheetUv = (name, u, v) => onSheet(name, Math.max(0, Math.min(1, u)), Math.max(0, Math.min(1, v)));

/** Boxes and simple crowns that only the sun sees. */
export function casters(soup, map, THREE, trees = []) {
  const add = (g, x, y, z, ry = 0) => soup.add('cast.cast', g, new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
  for (const s of map.solids) {
    if (s.type === 'cyl') add(new THREE.CylinderGeometry(s.r - 0.03, s.r - 0.03, s.h, 18), s.x, s.h / 2 - 0.02, s.z);
    else add(new THREE.BoxGeometry(s.x1 - s.x0 - 0.06, s.h, s.z1 - s.z0 - 0.06), (s.x0 + s.x1) / 2, s.h / 2 - 0.03, (s.z0 + s.z1) / 2);
  }
  // everything bigger outside: a coarse copy of what stands there
  for (const [key, p] of [...soup.parts]) {
    if (!/^(west|east|north|south)\.(wood|plain|stone|timber|roof)$/.test(key)) continue;
    for (let k = 0; k < p.pos.length / 9; k++) {
      const a = p.pos, o = k * 9, area = Math.hypot((a[o + 4] - a[o + 1]) * (a[o + 8] - a[o + 2]) - (a[o + 5] - a[o + 2]) * (a[o + 7] - a[o + 1]), (a[o + 5] - a[o + 2]) * (a[o + 6] - a[o]) - (a[o + 3] - a[o]) * (a[o + 8] - a[o + 2]), (a[o + 3] - a[o]) * (a[o + 7] - a[o + 1]) - (a[o + 4] - a[o + 1]) * (a[o + 6] - a[o])) / 2;
      if (area > 0.32 && Math.max(a[o + 1], a[o + 4], a[o + 7]) > 0.9) {
        const c = soup.part('cast.cast');
        for (let i = o; i < o + 9; i++) c.pos.push(a[i]), c.nor.push(p.nor[i]);
        for (let i = 0; i < 6; i++) c.uv.push(0);
        for (let i = 0; i < 12; i++) c.col.push(1);
        for (let i = 0; i < 3; i++) c.flex.push(0);
      }
    }
  }
  const crown = new THREE.IcosahedronGeometry(1, 1), cone = new THREE.ConeGeometry(1, 1, 7, 1, true), trunk = new THREE.CylinderGeometry(0.16, 0.26, 1, 5, 1, true), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (const t of trees) {
    if (t.far) continue;
    const s = t.s ?? 1, k = kind(t);
    soup.add('cast.cast', trunk, m.compose(new THREE.Vector3(t.x, 2 * s, t.z), q, new THREE.Vector3(s, 4 * s, s)));
    if (k === 4) soup.add('cast.cast', cone, m.compose(new THREE.Vector3(t.x, 5.2 * s, t.z), q, new THREE.Vector3(2.4 * s, 7 * s, 2.4 * s)));
    else soup.add('cast.cast', crown, m.compose(new THREE.Vector3(t.x, 5 * s, t.z), q, new THREE.Vector3(2.9 * s, 2.3 * s, 2.9 * s)));
  }
}

function groundTint(geometry) {
  const P = geometry.attributes.position, C = geometry.attributes.color, at = new Map();
  for (let i = 0; i < P.count; i++) at.set(Math.round(P.getX(i)) + ',' + Math.round(P.getZ(i)), [C.getX(i), C.getY(i), C.getZ(i)]);
  return (x, z) => at.get(Math.round(x) + ',' + Math.round(z)) ?? [0.8, 0.86, 0.66];
}
/** Flat ground with vertex tints and a skirt that reaches under the mountains. uv: 4 m per tile, counted from the origin. */
export function grid(THREE, x0, z0, x1, z1, nx, nz, tint, reach, y = 0) {
  const pos = [], col = [], nor = [], uv = [], index = [];
  const xs = [x0 - reach, ...Array.from({ length: nx + 1 }, (_, i) => x0 + ((x1 - x0) * i) / nx), x1 + reach], zs = [z0 - reach, ...Array.from({ length: nz + 1 }, (_, i) => z0 + ((z1 - z0) * i) / nz), z1 + reach];
  for (const z of zs) for (const x of xs) {
    const c = tint(Math.max(x0, Math.min(x1, x)), Math.max(z0, Math.min(z1, z)));
    pos.push(x, y, z); nor.push(0, 1, 0); uv.push(0, 0); col.push(...c);
  }
  const w = xs.length;
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; index.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  return g;
}
