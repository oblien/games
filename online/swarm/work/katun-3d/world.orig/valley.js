// WORLD. The land and everything that stands on it for good. Built once per map, season changes are uniforms.
// SKELETON: ground, brook or lake, forests, rocks, three homes with folds and huts. engine/original-valley.js shows how the
// original filled its valley with grass, flowers, river stones and far forests: bring that density back inside the budgets.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { FINISH, lcg, MeshBuilder, disposeTree } from '../engine/kit.js';
import { addFir, addRock } from '../engine/nature.js';
import { addFence, addHaystack, addHouse } from '../engine/buildings.js';
import { GATE } from '../data/maps.js';

/** Colours the lifted builders ask for */
export const paintKit = (seed = 1) => ({ winter: false, summer: false, autumn: false, region: 0, season: 0, green: 0x5d9c50, moss: 0x216246, light: 0xb2cb7c, shade: 0x29555e, hues: [0x5d9c50, 0x29555e, 0xb2cb7c], rand: lcg(seed) });

function groundMesh(ink, ground) {
  const xs = [], zs = [];
  for (let x = -104; x <= 110; x += Math.abs(x) >= 46 ? 4 : 1) xs.push(x);
  for (let z = -108; z <= 60; z += z < -40 || z >= 38 ? 4 : 1) zs.push(z);
  const n = xs.length * zs.length, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), pigment = new Uint8Array(n * 3), finish = new Uint8Array(n), index = [], s = {};
  const { map } = ground;
  zs.forEach((z, r) => xs.forEach((x, c) => {
    const i = r * xs.length + c, h = ground.height(x, z);
    ground.slope(x, z, s);
    const l = Math.hypot(s.x, 1, s.z), steep = Math.hypot(s.x, s.z);
    const patch = 0.5 + 0.28 * Math.sin(x * 0.23 + z * 0.11) + 0.22 * Math.sin(z * 0.31 - x * 0.09), clover = z < -18 ? 0.25 : 0;
    const floor = Math.hypot(x - map.floor.x, z - map.floor.z) < map.floor.r + 0.4 ? 0.75 : 0;
    position.set([x, h, z], i * 3);
    normal.set([s.x / l, 1 / l, s.z / l], i * 3);
    pigment.set([Math.min(1, patch * 0.8 + clover) * 255, (0.52 + 0.1 * Math.sin(x * 0.7) * Math.sin(z * 0.6)) * 255, Math.max(floor, Math.min(0.8, Math.max(0, steep - 0.55) * 2)) * 255], i * 3);
    if (r && c) index.push(i - xs.length - 1, i - 1, i, i - xs.length - 1, i, i - xs.length);
  }));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('normal', new BufferAttribute(normal, 3));
  geometry.setAttribute('pigment', new BufferAttribute(pigment, 3, true));
  geometry.setAttribute('finishId', new BufferAttribute(finish, 1));
  geometry.setIndex(index);
  ink.env.add(new Mesh(geometry, ink.mat.earth));
}
function water(ink, ground) {
  const b = new MeshBuilder(), { map } = ground, steps = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], shade = (u) => (Math.round(Math.abs(u) * 255) << 16) | 0;
  if (map.brook) {
    const pts = map.brook.pts, half = map.brook.flood + 0.3;
    for (let i = 1; i < pts.length; i++) {
      const cut = Math.ceil(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / 1.5), at = (t) => [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      for (let k = 0; k < cut; k++) for (let s = 1; s < steps.length; s++) {
        const [ax, az] = at(k / cut), [bx, bz] = at((k + 1) / cut), u = steps[s - 1], v = steps[s];
        b.quad([ax, -Math.abs(u) * 0.16, az + u * half], [bx, -Math.abs(u) * 0.16, bz + u * half], [bx, -Math.abs(v) * 0.16, bz + v * half], [ax, -Math.abs(v) * 0.16, az + v * half], shade((u + v) / 2));
      }
    }
  } else {
    const { x, z, rx, rz, grow } = map.lake;
    for (let i = 0; i < 40; i++) for (let s = 0; s < 5; s++) {
      const p = (a, q) => [x + Math.cos((a / 40) * 6.2832) * (rx + grow) * q, 0, z + Math.sin((a / 40) * 6.2832) * (rz + grow) * q];
      b.quad(p(i, s / 5), p(i + 1, s / 5), p(i + 1, (s + 1) / 5), p(i, (s + 1) / 5), shade((s + 0.5) / 5));
    }
  }
  const mesh = b.mesh(ink.env, ink.mat.stream);
  mesh.name = 'water';
  return mesh;
}
function home(ink, ground, h, kit) {
  const at = ground.map.homes[h], y = (p) => ground.height(p.x, p.z);
  const house = new MeshBuilder();
  addHouse(house, kit, 'home', 2);
  house.mesh(ink.props, ink.mat.stone, at.house.x, y(at.house) - 0.1, at.house.z, at.house.yaw, 1.45);
  const hut = new MeshBuilder();
  addHouse(hut, kit, 'hut', 1);
  hut.mesh(ink.props, ink.mat.stone, at.hut.x, y(at.hut) - 0.05, at.hut.z, at.hut.yaw, 0.85);
  const stack = new MeshBuilder();
  addHaystack(stack, kit, 1);
  const pile = stack.mesh(ink.props, ink.mat.stone, at.stack.x, y(at.stack), at.stack.z, 0, 0.75);
  const fence = new MeshBuilder(), f = at.fold, g = at.gate, x0 = f.x - f.hx, x1 = f.x + f.hx, z0 = f.z - f.hz, z1 = f.z + f.hz;
  const run = (ax, az, bx, bz) => addFence(fence, ax, az, bx, bz, Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.1)), 1, ground.height(ax, az));
  const side = (ax, az, bx, bz, nx, nz) => {
    if (g.nx !== nx || g.nz !== nz) return run(ax, az, bx, bz);
    const ux = Math.sign(bx - ax) * GATE, uz = Math.sign(bz - az) * GATE;
    run(ax, az, g.x - ux, g.z - uz);
    run(g.x + ux, g.z + uz, bx, bz);
  };
  side(x0, z0, x1, z0, 0, -1);
  side(x0, z1, x1, z1, 0, 1);
  side(x0, z0, x0, z1, -1, 0);
  side(x1, z0, x1, z1, 1, 0);
  fence.mesh(ink.props, ink.mat.stone);
  ink.ground.pool(f.x, f.z, f.hx * 1.25, f.hz * 1.25, 0.15, 0.55);
  ink.ground.pool(at.house.x, at.house.z, 4, 3.8, 0.75, 0.4);
  ink.ground.pool(g.x + g.nx, g.z + g.nz, 2.6, 2.6, 0, 0.8);
  return { stack: pile };
}

/** @param {import('../engine/ink.js').Ink} ink @param {import('../sim/ground.js').Ground} ground */
export function buildValley(ink, ground) {
  for (const layer of [ink.env, ink.props]) for (const child of [...layer.children]) if (child.name !== 'keep') {
    disposeTree(child);
    child.geometry?.dispose();
    layer.remove(child);
  }
  ink.ground.clear();
  const { map } = ground, kit = paintKit(7), forest = new MeshBuilder(), far = new MeshBuilder(), stones = new MeshBuilder();
  groundMesh(ink, ground);
  const parts = { water: water(ink, ground), homes: map.homes.map((_, h) => home(ink, ground, h, kit)) };
  for (const t of ground.trees) {
    addFir(forest, t.x, ground.height(t.x, t.z) - 0.1, t.z, 4.6 * t.s, kit, 1, true);
    ink.ground.pool(t.x, t.z, 1.7, 1.7, 0.75);
  }
  for (const r of ground.rocks) {
    addRock(stones, r.x, ground.height(r.x, r.z) - 0.15, r.z, 0.85 * r.s, 0.8 * r.s, 0.8 * r.s, kit);
    ink.ground.pool(r.x, r.z, 1.4, 1.4, 0.8);
  }
  for (let i = 0; i < 260; i++) {
    const x = -78 + kit.rand() * 160, z = -92 + kit.rand() * 128;
    if ((Math.abs(x) < 38 && z > -36) || Math.abs(x - map.river.x) < 6) continue;
    addFir(far, x, ground.height(x, z) - 0.2, z, 4.5 + kit.rand() * 4.5, kit, 2, false);
  }
  if (map.well) {
    stones.finish = FINISH.limestone;
    stones.rod([map.well.x, -0.1, map.well.z], [map.well.x, 0.75, map.well.z], map.well.r, map.well.r * 0.92, 0xb9b2a2, 14, 0x2a4450);
  }
  for (const p of map.planks) for (let i = 0; i < 9; i++) {
    stones.finish = FINISH.plank;
    stones.box(p.x, 0.08, p.z + ((i + 0.5) / 9 - 0.5) * p.hz * 2, p.hx * 2, 0.1, (p.hz * 2) / 9 - 0.04, 0xa67c4e);
  }
  forest.mesh(ink.props, ink.mat.woodland);
  far.mesh(ink.env, ink.mat.woodland);
  stones.mesh(ink.props, ink.mat.stone);
  ink.uniforms.road.value.forEach((v, i) => v.set(...(map.road[Math.min(i, map.road.length - 1)])));
  ink.ground.pool(map.floor.x, map.floor.z, map.floor.r * 1.15, map.floor.r * 1.15, 0, 0.9);
  ink.ground.saveValley();
  ink.touch();
  return parts;
}
