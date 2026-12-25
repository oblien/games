// Converts the two captured arenas into light packages: node art/tools/world.mjs [tusk|lion ...] [--maps] [--sun] [--mesh]
// Without a flag everything is made. CPU only, one to two minutes per arena.
//
// In:  library claudecraft-arena/assets/{world,world2}   (arena.glb 0.5-0.65 M triangles, land.glb 0.2-0.3 M, 37 MB of WebP)
// Out: art/export/world/<id>.glb        walls in sectors <material>_<sector>, floor, gates, barricade. NORMAL, TEXCOORD_0 (atlas), TEXCOORD_1 (baked light), COLOR_0
//      art/export/world/<id>-land.glb   hills, rocks and trees close to the arena. Everything further away is painted on a panorama (world-pano.mjs)
//      art/export/world/<id>/*.webp     colour, normal, orm, baked sky light (lm_*), baked sun shadows (sun_*)
//      art/export/world/<id>.json       banners, fires, lanterns, trees near the arena
//      <work>/far-<id>.bin + .json      the far landscape in full detail, input of world-pano.mjs, not shipped
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Document } from '@gltf-transform/core';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { library } from '../../../../shared/build.mjs';
import { ARENAS } from '../../src/data/arenas.js';
import { dice, insidePillar } from '../../src/world/layout.js';
import { bakeFloor, bakeWalls, compact, cut, eyes, io, merge, onlySeen, parts, placed, readMeshes, simplify, sunMap, triangles } from './world-geometry.mjs';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../export/world'), source = library('claudecraft-arena/assets');
export const work = process.env.WORLD_WORK || join(tmpdir(), 'claudecraft-world');
mkdirSync(work, { recursive: true });
const args = process.argv.slice(2), only = args.filter((a) => !a.startsWith('--')), flags = args.filter((a) => a.startsWith('--')), does = (name) => !flags.length || flags.includes('--' + name);

/** maps: file -> [size, quality]. budget: triangles per material, error in metres. */
const SPEC = {
  tusk: {
    from: 'world', walls: ['pillar', 'wood', 'trim'], near: 132,
    budget: { pillar: [13500, 0.3], wood: [18000, 0.3], trim: [22000, 0.3], ground: [7000, 0.1] },
    maps: {
      wood_c: [1536, 80], wood_n: [1024, 76], wood_orm: [768, 76], trim_c: [1536, 80], trim_n: [1024, 78], trim_orm: [512, 76], pillar_c: [1024, 80], pillar_n: [1024, 78], pillar_orm: [512, 76],
      lm_static: [1024, 86], lm_ground: [512, 90], ground_mask: [1024, 88], dirt_c: [1024, 78], dirt_n: [1024, 78], dirt2_c: [512, 78], gravel_c: [512, 78], gravel_n: [512, 78], grass_c: [512, 78], foot_n: [512, 76],
      tre_c: [512, 76], cliff_c: [512, 76], land_light: [1024, 82], leaves: [512, 82], bark_c: [256, 76], banner_red: [512, 84], banner_blue: [512, 84],
    },
  },
  lion: {
    from: 'world2', walls: ['mur', 'pryd', 'statue'], near: 100,
    budget: { mur: [21000, 0.3], pryd: [15000, 0.3], statue: [9500, 0.2], ground: [6500, 0.12] },
    maps: {
      mur_c: [1536, 80], mur_n: [1024, 74], mur_orm: [768, 76], pryd_c: [1024, 80], pryd_n: [1024, 76], pryd_orm: [512, 76], statue_c: [1024, 80], statue_n: [1024, 76], statue_orm: [512, 76],
      lm_static: [1536, 84], lm_ground: [512, 90], skifer_c: [512, 78], skifer_n: [512, 78], snow_n: [512, 80], fane: [512, 84], lys_c: [512, 80],
    },
  },
};

/**
 * The slate floor is drawn from data, not from a picture. The original keeps four numbers in RGBA, but every picture tool (and some browsers)
 * multiplies colour by alpha, which destroys them. So: gulv = R distance to the joint, G stone number in 16 steps, B light stone.
 * gulv_maske = R snow, G wet, B gold inlay.
 */
async function slate(from, to) {
  const { data: a, info: A } = await sharp(join(from, 'gulv.webp')).raw().toBuffer({ resolveWithObject: true }), { data: b, info: B } = await sharp(join(from, 'gulv_maske.webp')).raw().toBuffer({ resolveWithObject: true });
  const n = A.width * A.height, stones = Buffer.alloc(n * 3), gold = Buffer.alloc(n);
  for (let i = 0; i < n; i++) (stones[i * 3] = a[i * A.channels]), (stones[i * 3 + 1] = Math.round(a[i * A.channels + 1] / 17) * 17), (stones[i * 3 + 2] = a[i * A.channels + 2]), (gold[i] = a[i * A.channels + 3]);
  const w = 1408, h = Math.round((w * A.height) / A.width), mw = 1024, mh = Math.round((mw * A.height) / A.width);
  await sharp(stones, { raw: { width: A.width, height: A.height, channels: 3 } }).resize(w, h).webp({ quality: 88, effort: 5, smartSubsample: true }).toFile(join(to, 'gulv.webp'));
  const band = async (raw, channels, k, width, height) => {
    const one = channels === 1 ? raw : Buffer.from(Array.from({ length: width * height }, (_, i) => raw[i * channels + k]));
    return sharp(one, { raw: { width, height, channels: 1 } }).resize(mw, mh, { fit: 'fill' }).toColourspace('b-w').raw().toBuffer();
  };
  const bands = [await band(b, B.channels, 0, B.width, B.height), await band(b, B.channels, 1, B.width, B.height), await band(gold, 1, 0, A.width, A.height)], mix = Buffer.alloc(mw * mh * 3);
  for (let i = 0; i < mw * mh; i++) for (let k = 0; k < 3; k++) mix[i * 3 + k] = bands[k][i];
  await sharp(mix, { raw: { width: mw, height: mh, channels: 3 } }).webp({ quality: 88, effort: 5, smartSubsample: true }).toFile(join(to, 'gulv_maske.webp'));
}

/** Grass tufts where the painted mask is green, inside the fence. Int16 x, y, z in centimetres, then size and yaw as bytes. In random order, so any first part is an even lawn. */
async function meadow(mask, height, file) {
  const { data, info } = await sharp(mask).raw().toBuffer({ resolveWithObject: true }), roll = dice(21), rows = [];
  for (let x = -31; x < 31; x += 0.3) for (let z = -47; z < 47; z += 0.3) {
    const px = x + roll() * 0.3, pz = z + roll() * 0.3, room = Math.abs(px) < 4.4 && Math.abs(pz) > 30;
    if (!room && (px / 30.4) ** 2 + (pz / 36.4) ** 2 > 1) continue;
    const at = (Math.min(info.height - 1, ((pz + 56) / 112) * info.height | 0) * info.width + Math.min(info.width - 1, ((px + 44) / 88) * info.width | 0)) * info.channels, green = data[at] / 255;
    if (green < 0.34 + roll() * 0.2 || insidePillar('tusk', px, pz, 0.05)) continue;
    rows.push([roll(), px, height(px, pz), pz, (0.16 + 0.25 * roll() ** 1.6) * (0.62 + 0.55 * green), roll()]);
  }
  rows.sort((a, b) => a[0] - b[0]);
  const bytes = Buffer.alloc(rows.length * 8);
  rows.forEach(([, x, y, z, size, yaw], i) => (bytes.writeInt16LE(Math.round(x * 100), i * 8), bytes.writeInt16LE(Math.round(y * 100), i * 8 + 2), bytes.writeInt16LE(Math.round(z * 100), i * 8 + 4), bytes.writeUInt8(Math.min(255, Math.round(size * 400)), i * 8 + 6), bytes.writeUInt8((yaw * 255) | 0, i * 8 + 7)));
  writeFileSync(file, bytes);
  console.log('  grass', rows.length, 'tufts', (bytes.length / 1024).toFixed(0) + ' KB');
}

async function write(file, meshes) {
  const doc = new Document(), buffer = doc.createBuffer(), scene = doc.createScene(), material = doc.createMaterial('m');
  const type = { pos: ['POSITION', 'VEC3'], nor: ['NORMAL', 'VEC3'], uv: ['TEXCOORD_0', 'VEC2'], uv1: ['TEXCOORD_1', 'VEC2'], col: ['COLOR_0', 'VEC4'], extra: ['_EXTRA', 'VEC4'] };
  for (const [name, g] of Object.entries(meshes)) {
    if (!g.idx.length) continue;
    const p = doc.createPrimitive().setMaterial(material).setIndices(doc.createAccessor().setType('SCALAR').setArray(g.pos.length / 3 < 65535 ? Uint16Array.from(g.idx) : g.idx).setBuffer(buffer));
    for (const [key, [semantic, t]] of Object.entries(type)) if (g[key]) p.setAttribute(semantic, doc.createAccessor().setType(t).setArray(g[key]).setBuffer(buffer));
    scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(p)));
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  const bytes = await io.writeBinary(doc);
  writeFileSync(file, bytes);
  const shown = Object.entries(meshes).map(([name, g]) => name + ' ' + triangles(g)).join(', ');
  console.log('  ' + file.split('/').pop(), (bytes.length / 1024).toFixed(0) + ' KB,', Object.values(meshes).reduce((s, g) => s + triangles(g), 0), 'triangles:', shown);
}

/** Which draw call a part belongs to. */
function sector(id, material, c) {
  const [x, , z] = c.at;
  if (id === 'lion' && z < -62) return 'castle';
  const solid = ARENAS[id].solids.find((s) => s.kind !== 'spikes' && Math.hypot(x - s.x, z - s.z) < s.r + 1.2);
  if (solid) return id === 'tusk' && material === 'trim' ? 'stones' : solid.id;
  if (Math.hypot(x, z) < 12 && material !== 'wood') return 'stones';
  if (Math.abs(x) < 10.4 && Math.abs(z) > 33.4) return z > 0 ? 'south' : 'north';
  return 'w' + (Math.floor((Math.atan2(x / 30, z / 36) / Math.PI + 1) * 2) % 4);
}
function split(id, material, g) {
  const { part, list } = parts(g), groups = {};
  const names = list.map((c) => sector(id, material, c));
  for (const name of new Set(names)) groups[name] = cut(g, (x, y, z, i) => names[part[i / 3]] === name);
  return groups;
}

/** One part of a mesh in its own space: foot at the origin, upright, its bend towards +z. */
function piece(g, near, size) {
  const { part, list } = parts(g);
  let best = -1, least = 1e9;
  list.forEach((c, i) => {
    const d = Math.hypot(...c.at.map((v, k) => v - near[k])) + Math.hypot(...c.size.map((v, k) => v - size[k])) * 2;
    if (d < least) (least = d), (best = i);
  });
  const p = cut(g, (x, y, z, i) => part[i / 3] === best), low = list[best].min[1], high = list[best].max[1], foot = [0, 0, 0], tip = [0, 0, 0];
  let a = 0, b = 0;
  for (let i = 0; i < p.pos.length; i += 3) {
    if (p.pos[i + 1] < low + (high - low) * 0.12) (foot[0] += p.pos[i]), (foot[2] += p.pos[i + 2]), a++;
    if (p.pos[i + 1] > high - (high - low) * 0.12) (tip[0] += p.pos[i]), (tip[2] += p.pos[i + 2]), b++;
  }
  foot[0] /= a, foot[2] /= a, tip[0] /= b, tip[2] /= b;
  for (let i = 0; i < p.pos.length; i += 3) (p.pos[i] -= foot[0]), (p.pos[i + 1] -= low), (p.pos[i + 2] -= foot[2]);
  const lean = Math.atan2(tip[0] - foot[0], tip[2] - foot[2]);
  return Object.assign(placed(p, { yaw: -lean }), { high: high - low });
}
/**
 * Four of these stand on the sand of the Tusk Ring: a short fence post in a heap of boulders, ringed by curved tusks that point outwards
 * with dark red tips. Built only from parts of the original fence and gate. Reach 1.9 m, collision radius 1.5 m, pennants hang from the collar.
 */
function barricade(src) {
  const get = (mesh, near, size, share, error = 0.03) => {
    const p = piece(mesh, near, size);
    return Object.assign(simplify(p, share, error), { high: p.high });
  };
  const tusk = get(src.trim, [-4.86, 8.06, -36.51], [2.11, 3.43, 1.51], 0.36, 0.05), post = get(src.wood, [5.15, 3.02, 36.49], [1.55, 6.56, 1.57], 0.34, 0.06), collar = get(src.trim, [12.17, 4.31, -33.62], [1.33, 0.74, 1.33], 0.6), spike = get(src.trim, [-12.21, 5.41, 33.6], [0.75, 2.03, 0.76], 0.7);
  const rocks = [[[30.74, 0.47, 0.07], [1.43, 1.22, 1.35]], [[12.15, 0.43, -33.52], [1.58, 1.15, 1.6]], [[-6.65, 0.41, -36.2], [1.16, 1.08, 1.19]], [[29.38, 0.43, 9.92], [1.47, 1.15, 1.44]]].map(([at, size]) => get(src.trim, at, size, 0.42, 0.05));
  const paint = (g, from, rgb, glow = [1, 1, 1]) => {
    // Dark red tips: reads as "do not touch" from the other end of the arena.
    const col = Float32Array.from(g.col);
    for (let i = 0; i < col.length; i += 4) {
      const t = Math.min(1, Math.max(0, (g.pos[(i / 4) * 3 + 1] / g.high - from) / 0.07));
      for (let k = 0; k < 3; k++) col[i + k] *= glow[k] * (1 - t) + rgb[k] * t;
    }
    return { ...g, col };
  };
  const RED = [0.62, 0.05, 0.03], wood = [], trim = [], TURN = Math.PI * 2;
  /** Thinner than on the gate: across its bend and a little along it. */
  const slim = (g, x, z) => ({ ...g, pos: g.pos.map((v, i) => (i % 3 === 0 ? v * x : i % 3 === 2 ? v * z : v)) });
  const horn = paint(slim(tusk, 0.66, 0.84), 0.72, RED, [1.06, 1.0, 0.9]), top = paint(spike, 0.64, RED, [1.06, 1.0, 0.9]);
  /** foot at `out` metres from the middle in direction a, leaning outwards by `tilt`, the bend of the tusk upwards */
  const lean = (g, a, out, y, tilt, length, spin = Math.PI) => placed(g, { yaw: spin, tilt, roll: a, at: [Math.sin(a) * out, y, Math.cos(a) * out], scale: length / g.high });
  wood.push(placed(post, { yaw: 0.4, scale: 2.45 / post.high, at: [0, -0.05, 0] }));
  trim.push(placed(collar, { yaw: 0.3, scale: 0.68, at: [0, 1.92, 0] }), placed(top, { yaw: 1.1, scale: 1.3 / top.high, at: [0, 2.3, 0] }));
  for (let i = 0; i < 6; i++) trim.push(lean(horn, (i / 6) * TURN + [0.1, -0.12, 0.06, -0.05, 0.14, -0.08][i], 0.34, 0.26, i % 2 ? 0.86 : 1.2, [2.15, 1.95, 2.25, 2.05, 2.1, 1.9][i]));
  for (let i = 0; i < 3; i++) trim.push(lean(horn, ((i + 0.55) / 3) * TURN, 0.16, 0.75, 0.6, [1.5, 1.35, 1.6][i]));
  rocks.forEach((g, i) => trim.push(placed(g, { yaw: i * 1.7, scale: 0.72 / g.high, at: [Math.sin(i * 1.571 + 0.55) * 0.66, -0.1, Math.cos(i * 1.571 + 0.55) * 0.66] })));
  return { wood: merge(wood), trim: merge(trim) };
}

/** The original flattens far hills and moves its floating islands (function d1 of the captured code). */
function flatten(meshes, info) {
  const low = (x, y, z) => {
    if (y <= 9) return y;
    const r = Math.min(1, Math.max(0, (Math.hypot(x, z) - 75) / 85));
    return y - (y - 9) * 0.58 * r * r * (3 - 2 * r);
  };
  const tan6 = Math.tan((6 * Math.PI) / 180), island = (x, y, z) => info.islands.find(([ix, iy, iz, r]) => (x - ix) ** 2 + (z - iz) ** 2 < r * r * 2.2 && y > iy - r * 2.6);
  const drop = ([x, y, z]) => Math.min(0, 4 + Math.hypot(x, z) * tan6 - y), side = ([x, , z]) => (Math.abs(x) < 20 && z > 200 ? 66 : 0);
  for (const [name, g] of Object.entries(meshes)) {
    const rocks = name.startsWith('rocksFar');
    if (!rocks && !name.startsWith('land')) continue;
    for (let i = 0; i < g.pos.length / 3; i++) {
      const [x, y, z] = [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], on = rocks && g.col[i * 4 + 3] >= 0.505 && island(x, y, z);
      if (on) (g.pos[i * 3] = x + side(on)), (g.pos[i * 3 + 1] = y + drop(on));
      else g.pos[i * 3 + 1] = low(x, y, z);
    }
  }
  for (const t of info.trees) {
    const on = island(t[1], t[2], t[3]);
    if (on) {
      (t[1] += side(on)), (t[2] += drop(on));
      continue;
    }
    t[2] = low(t[1], t[2], t[3]);
    const r = Math.hypot(t[1], t[3]);
    if (t[0].startsWith('tree') && r < 150) t[4] = Math.max(t[4] * 0.5, Math.min(t[4], (4 + r * tan6 - t[2]) / 13));
  }
  for (const f of info.falls) {
    if (f.free) {
      const on = island(f.x, f.top, f.z) ?? info.islands[0];
      (f.x += side(on)), (f.top += drop(on)), (f.bottom += drop(on));
    } else {
      (f.top = low(f.x, f.top, f.z)), (f.bottom = low(f.x, f.bottom, f.z));
      for (const s of f.stream) s[1] = low(s[0], s[1], s[2]);
    }
  }
}

/** Leaves are many small cards. Keep some of them and make those larger. */
function thinLeaves(g, every, grow) {
  const { part, list } = parts(g), pos = Float32Array.from(g.pos), kept = (i) => Math.floor(i / every) !== Math.floor((i - 1) / every);
  for (let i = 0; i < g.idx.length; i++) {
    const c = list[part[(i / 3) | 0]], v = g.idx[i] * 3;
    for (let k = 0; k < 3; k++) pos[v + k] = c.at[k] + (g.pos[v + k] - c.at[k]) * grow;
  }
  return cut({ ...g, pos }, (x, y, z, i) => kept(part[i / 3]));
}

function saveFar(id, meshes, info) {
  const chunks = [], head = { ...info, meshes: {} };
  let at = 0;
  for (const [name, g] of Object.entries(meshes)) {
    head.meshes[name] = {};
    for (const [key, data] of Object.entries(g)) {
      if (!ArrayBuffer.isView(data)) continue;
      head.meshes[name][key] = [at, data.length, data.constructor.name];
      chunks.push(Buffer.from(data.buffer, data.byteOffset, data.byteLength));
      at += data.byteLength;
    }
  }
  writeFileSync(join(work, 'far-' + id + '.bin'), Buffer.concat(chunks));
  writeFileSync(join(work, 'far-' + id + '.json'), JSON.stringify(head));
  console.log('  far landscape', (at / 1e6).toFixed(1) + ' MB', Object.entries(meshes).map(([n, g]) => n + ' ' + triangles(g)).join(', '));
}

for (const [id, spec] of Object.entries(SPEC)) {
  if (only.length && !only.includes(id)) continue;
  console.log(id);
  const from = join(source, spec.from), began = Date.now(), time = () => ((Date.now() - began) / 1000).toFixed(0) + ' s';
  mkdirSync(join(out, id), { recursive: true });
  const info = JSON.parse(readFileSync(join(from, 'arena.json'), 'utf8'));

  if (does('maps')) {
    for (const [name, [size, quality]] of Object.entries(spec.maps)) {
      const image = sharp(join(from, 'tex', name + '.webp')), { width, height } = await image.metadata(), scale = Math.min(1, size / Math.max(width, height));
      await image.resize(Math.round(width * scale), Math.round(height * scale), { kernel: 'lanczos3' }).webp({ quality, effort: 4, smartSubsample: true, alphaQuality: 90 }).toFile(join(out, id, name + '.webp'));
    }
    if (id === 'lion') {
      // The snow map covers 2.7 km. Only its middle is close enough to be seen in 3D.
      const { width } = await sharp(join(from, 'tex/fjell.webp')).metadata(), side = Math.round(width * 0.33);
      await sharp(join(from, 'tex/fjell.webp')).extract({ left: (width - side) >> 1, top: (width - side) >> 1, width: side, height: side }).resize(768, 768).webp({ quality: 82 }).toFile(join(out, id, 'fjell_near.webp'));
    }
    if (id === 'lion') await slate(join(from, 'tex'), join(out, id));
    console.log('  maps', time());
  }
  if (!does('mesh') && !does('sun')) continue;

  const src = await readMeshes(join(from, 'arena.glb')), h = info.height, field = new Float32Array(readFileSync(join(from, 'height.bin')).buffer.slice(0));
  const height = (x, z) => {
    const u = Math.min(h.nx - 1.001, Math.max(0, ((x + h.hx) / (2 * h.hx)) * (h.nx - 1))), v = Math.min(h.nz - 1.001, Math.max(0, ((z + h.hz) / (2 * h.hz)) * (h.nz - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * h.nx + i;
    return (field[o] * (1 - a) + field[o + 1] * a) * (1 - b) + (field[o + h.nx] * (1 - a) + field[o + h.nx + 1] * a) * b;
  };
  const spikes = id === 'tusk' ? barricade(src) : null, places = ARENAS[id].solids.filter((s) => s.kind === 'spikes');
  console.log('  read', time());

  if (does('sun')) {
    const casters = spec.walls.map((name) => src[name]);
    if (spikes) for (const p of places) casters.push(...Object.values(spikes).map((g) => placed(g, { at: [p.x, 0, p.z], yaw: Math.atan2(p.x, p.z) })));
    const sun = sunMap(casters, ARENAS[id].sun.dir);
    console.log('  sun map', time());
    const floor = bakeFloor(sun, 1024, 1303, 44, 56, height);
    await sharp(floor, { raw: { width: 1024, height: 1303, channels: 1 } }).webp({ quality: 84, effort: 5 }).toFile(join(out, id, 'sun_ground.webp'));
    console.log('  sun on the floor', time());
    const size = 1536, walls = bakeWalls(sun, spec.walls.map((name) => cut(src[name], (x, y, z) => z > -62)), size);
    await sharp(walls, { raw: { width: size, height: size, channels: 1 } }).webp({ quality: 74, effort: 5 }).toFile(join(out, id, 'sun_static.webp'));
    console.log('  sun on the walls', time());
  }
  if (!does('mesh')) continue;

  const cameras = eyes(), meshes = {}, far = {};
  for (const name of spec.walls) {
    const small = parts(src[name]), groups = split(id, name, cut(src[name], (x, y, z, i) => Math.max(...small.list[small.part[i / 3]].size) > 0.13)); // nails nobody notices
    if (groups.castle) (far[name] = groups.castle), delete groups.castle;
    for (const key in groups) groups[key] = onlySeen(groups[key], cameras);
    const all = Object.values(groups).reduce((s, g) => s + triangles(g), 0), [goal, error] = spec.budget[name];
    console.log('  ' + name, triangles(src[name]), '-> seen', all);
    for (const key in groups) meshes[name + '_' + key] = simplify(groups[key], goal / all, error);
  }
  meshes.ground = simplify(src.ground, spec.budget.ground[0] / triangles(src.ground), spec.budget.ground[1]);
  for (const name of ['gateLower', 'gateUpper']) meshes[name] = simplify(src[name], id === 'tusk' ? 0.25 : 0.8, 0.02);
  if (spikes) (meshes.barricade_wood = spikes.wood), (meshes.barricade_trim = spikes.trim);
  if (src.glod) (meshes.glow = cut(src.glod, (x, y, z) => z > -62)), (far.glow = cut(src.glod, (x, y, z) => z <= -62));
  await write(join(out, id + '.glb'), meshes);
  console.log('  arena', time());

  // The landscape: 3D close to the arena, a painting behind it.
  const land = await readMeshes(join(from, 'land.glb')), near = {}, R = spec.near;
  if (id === 'tusk') {
    const extra = JSON.parse(readFileSync(join(from, 'land.json'), 'utf8'));
    flatten(land, extra);
    const pick = (test) => merge(Object.entries(land).filter(([name]) => test(name)).map(([, g]) => g));
    const hills = pick((n) => /^land\d/.test(n)), rocks = pick((n) => /^rocks/.test(n)), { part, list } = parts(rocks);
    const close = list.map((c) => Math.hypot(Math.max(Math.abs(c.min[0]), Math.abs(c.max[0])), Math.max(Math.abs(c.min[2]), Math.abs(c.max[2]))) < 165);
    const nearHills = cut(hills, (x, y, z) => Math.hypot(x, z) < R + 12), nearRocks = cut(rocks, (x, y, z, i) => close[part[i / 3]]);
    // Four slices each, so that what lies behind the camera costs nothing.
    const slice = (g, n) => (Array.from({ length: n }, (_, k) => cut(g, (x, y, z) => Math.floor((Math.atan2(x, z) / Math.PI + 1) * (n / 2)) % n === k)));
    const hillsLow = simplify(nearHills, 0.28, 0.5, { weights: 0.4 }), rocksLow = simplify(onlySeen(nearRocks, [[0, 14, 0], ...cameras]), 0.22, 0.25, { weights: 0.4 });
    slice(hillsLow, 4).forEach((g, k) => (near['hills_' + k] = g));
    slice(rocksLow, 4).forEach((g, k) => (near['rocks_' + k] = g));
    for (const [name, g] of Object.entries(land)) {
      if (/_stamme$/.test(name) && /^tree[AB]/.test(name)) near[name] = simplify(g, 0.24, 0.12);
      if (/_lov$/.test(name) && /^(tree[AB]|bush)/.test(name)) near[name] = thinLeaves(g, name.startsWith('bush') ? 2 : 4, name.startsWith('bush') ? 1.3 : 1.62);
      if (/^(tree|bush)/.test(name)) far[name] = g;
    }
    far.hills = hills;
    far.rocks = cut(rocks, (x, y, z, i) => !close[part[i / 3]]);
    const closeTree = (t) => Math.hypot(t[1], t[3]) < R && !/tree[CD]/.test(t[0]);
    saveFar(id, far, { trees: extra.trees.filter((t) => !closeTree(t)), falls: extra.falls, islands: extra.islands });
    info.trees = extra.trees.filter(closeTree);
  } else {
    const hills = merge(Object.values(land)), trees = JSON.parse(readFileSync(join(from, 'trees.json'), 'utf8')), firs = await readMeshes(join(from, 'traer.glb'));
    const nearHills = cut(hills, (x, y, z) => Math.hypot(x, z) < R - 14 && !(z < -58 && Math.abs(x) < 48)), low = simplify(nearHills, 0.16, 0.4);
    for (let k = 0; k < 4; k++) near['hills_' + k] = cut(low, (x, y, z) => Math.floor((Math.atan2(x, z) / Math.PI + 1) * 2) % 4 === k);
    for (const [name, g] of Object.entries(firs)) (near[name] = simplify(g, 0.5, 0.12)), (far[name] = g);
    far.hills = hills;
    const closeTree = (t) => Math.hypot(t[0], t[2]) < R && !(t[2] < -58 && Math.abs(t[0]) < 48);
    saveFar(id, far, { trees: trees.filter((t) => !closeTree(t)) });
    info.trees = trees.filter(closeTree);
  }
  if (id === 'tusk') await meadow(join(from, 'tex/ground_mask.webp'), height, join(out, 'tusk-grass.bin'));
  await write(join(out, id + '-land.glb'), near);
  delete info.height;
  writeFileSync(join(out, id + '.json'), JSON.stringify(info, (k, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
  console.log('  done', time(), info.trees.length, 'trees in 3D');
}
