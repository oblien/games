// WORLD. The valley: land, woods and homes put together. Built once per map, season changes are uniforms.
// Everything that changes state at a home (fence, gate, stack, fire, site, flags) belongs to src/actors.
import { MeshBuilder, disposeTree, FINISH, lcg, pick, tint } from '../engine/kit.js';
import { addBarrel, addFence, addHaystack, addHouse } from '../engine/buildings.js';
import { addFern, addFlower } from '../engine/nature.js';
import { GATE } from '../data/maps.js';
import { createField, noise } from './field.js';
import { buildLand } from './land.js';
import { createWoods } from './woods.js';

/** Colours the lifted builders ask for */
export const paintKit = (seed = 1) => ({ winter: false, summer: false, autumn: false, region: 0, season: 0, green: 0x5d9c50, moss: 0x216246, light: 0xb2cb7c, shade: 0x29555e, hues: [0x5d9c50, 0x29555e, 0xb2cb7c], rand: lcg(seed) });

/** What src/actors draws by now. It sets these when its own fences and stacks are ready, see docs/notes/world.md */
export const DRAWN_BY_ACTORS = { fences: false, stacks: false };

const HOUSE = 1.45, HUT = 0.95;
/** Local point of a scaled and turned model in the world */
const out = (at, s, x, z) => ({ x: at.x + (x * Math.cos(at.yaw) + z * Math.sin(at.yaw)) * s, z: at.z + (z * Math.cos(at.yaw) - x * Math.sin(at.yaw)) * s });

function yardThings(field, home, h, stones, leaf, rand) {
  const { house } = home, y = (p) => field.height(p.x, p.z), kit = paintKit(20 + h);
  const barrel = out(house, HOUSE, 2.05, 1.15), b = stones.at(house.x, house.z);
  const tub = new MeshBuilder();
  addBarrel(tub, 0, 0, 0, 1);
  b.stamp(tub, barrel.x, y(barrel), barrel.z, 0.4, 1.25);
  // firewood against the wall
  b.finish = FINISH.crossbeam;
  const side = -1, turn = house.yaw;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - (row % 2); i++) {
    const p = out(house, HOUSE, side * 2.16, -0.9 + (i + (row % 2) * 0.5) * 0.235), l = 0.34, c = tint(pick([0x8a5f3a, 0x7a5233, 0x966a44], rand), rand() * 0.14), dx = Math.cos(turn) * l, dz = -Math.sin(turn) * l;
    b.rod([p.x - dx, y(p) + 0.17 + row * 0.29, p.z - dz], [p.x + dx, y(p) + 0.17 + row * 0.29, p.z + dz], 0.155, 0.15, c, 6, 0xe0b880);
  }
  // a garden behind the house and hives beside it
  const g = leaf.at(house.x, house.z), plot = out(house, HOUSE, 0, -2.75);
  for (let i = 0; i < 24; i++) {
    const p = { x: plot.x + ((i % 8) - 3.5) * 0.52, z: plot.z + (Math.floor(i / 8) - 1) * 0.5 };
    g.finish = FINISH.turf;
    addFern(g, p.x, y(p), p.z, 0.22 + rand() * 0.14, i % 3 ? 0x60a040 : 0xa06838, 5);
    g.finish = FINISH.plain;
    if (i % 2) addFlower(g, p.x, y(p), p.z, 0.4 + rand() * 0.2, kit);
  }
  for (let i = 0; i < 2; i++) {
    const p = out(house, HOUSE, 2.3 + i * 0.05, -0.75 + i * 0.75), c = [0x6c93b0, 0xd9b35c, 0xb0604a][(h + i) % 3];
    b.finish = FINISH.plank;
    b.box(p.x, y(p) + 0.42, p.z, 0.5, 0.56, 0.5, c, turn, tint(c, 0.2), tint(c, -0.3));
    b.box(p.x, y(p) + 0.76, p.z, 0.62, 0.1, 0.62, 0x7a5233, turn, 0x9a7850);
    for (const o of [-0.17, 0.17]) b.box(p.x + o, y(p) + 0.08, p.z, 0.07, 0.24, 0.4, 0x5a4030, turn);
  }
  // washing between two poles, in the colours of nobody in particular
  const a = out(house, HOUSE, -2.6, -2.1), c = out(house, HOUSE, 2.3, -2.1);
  b.finish = FINISH.post;
  for (const p of [a, c]) b.rod([p.x, y(p) - 0.2, p.z], [p.x, y(p) + 2, p.z], 0.07, 0.05, 0x8a6a48, 5);
  b.finish = FINISH.plain;
  const line = (t) => [a.x + (c.x - a.x) * t, y(a) + 1.9 - Math.sin(t * Math.PI) * 0.24, a.z + (c.z - a.z) * t];
  for (let i = 0; i < 6; i++) b.rod(line(i / 6), line((i + 1) / 6), 0.018, 0.018, 0xd8c9a0, 3);
  for (let i = 0; i < 5; i++) {
    const p = line(0.12 + i * 0.17), q = line(0.12 + i * 0.17 + 0.11), low = 0.7 + rand() * 0.5, sway = 0.1 + rand() * 0.1, hue = pick([0xf3ead6, 0xc9503a, 0x5c86a8, 0xe5b95a, 0xf3ead6], rand);
    b.quad(p, q, [q[0], q[1] - low, q[2] + sway], [p[0], p[1] - low, p[2] + sway * 1.4], hue, hue, tint(hue, -0.16), tint(hue, -0.1));
  }
}

/** Fence and haystack of a home, until actors draw them with their gates, holes and bundles */
function standIns(ink, ground, at, kit) {
  const y = (p) => ground.height(p.x, p.z);
  let stack = null;
  if (!DRAWN_BY_ACTORS.stacks) {
    const b = new MeshBuilder();
    addHaystack(b, kit, 1);
    stack = b.mesh(ink.props, ink.mat.stone, at.stack.x, y(at.stack), at.stack.z, 0, 0.75);
  }
  if (DRAWN_BY_ACTORS.fences) return stack;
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
  return stack;
}

/** Paths that feet have made: from door to gate, from gate to floor, down from the trails */
function wear(ink, ground) {
  const { map } = ground, mask = ink.ground;
  const path = (a, b, r = 1, worn = 0.62) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.8), bend = (noise(a.x, b.z) - 0.5) * 2.4;
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = Math.sin(t * Math.PI) * bend, x = a.x + (b.x - a.x) * t + s * ((b.z - a.z) / (n * 0.8)), z = a.z + (b.z - a.z) * t - s * ((b.x - a.x) / (n * 0.8));
      mask.pool(x, z, r * (0.85 + 0.4 * noise(x, z)), r * (0.85 + 0.4 * noise(z, x)), 0, worn * (0.75 + 0.4 * noise(x * 0.7, z * 0.7)));
    }
  };
  map.homes.forEach((home) => {
    const { gate, house, larder, fold, fire, stack, hut, vat } = home, front = { x: gate.x + gate.nx * 1.4, z: gate.z + gate.nz * 1.4 };
    mask.pool(fold.x, fold.z, fold.hx * 1.2, fold.hz * 1.2, 0.12, 0.5);
    mask.pool(house.x, house.z, 4.3, 4.1, 0.75, 0.42, 0, 0.5);
    mask.pool(front.x, front.z, 2.6, 2.6, 0, 0.75);
    mask.pool(fire.x, fire.z, 2.2, 2.2, 0.1, 0.85);
    mask.pool(stack.x, stack.z, 2.3, 2.3, 0.35, 0.6);
    path(larder, fire, 1.1);
    path(fire, { x: gate.x + gate.nx * 2.2, z: gate.z + gate.nz * 2.2 }, 0.9, 0.5);
    path(larder, stack, 0.8, 0.5);
    path(front, map.floor, 1, 0.5);
    mask.pool(hut.x, hut.z, 2.6, 2.4, 0.7, 0.4, 0, 0.35);
    path(hut, vat, 1.1, 0.7);
  });
  path(map.floor, { x: map.planks[0].x, z: map.planks[0].z }, 1.2, 0.6);
  mask.pool(map.floor.x, map.floor.z, map.floor.r * 1.28, map.floor.r * 1.28, 0, 0.8);
  mask.pool(map.caravan.x, map.caravan.z, 3.4, 2.4, 0, 0.7);
  if (map.well) {
    mask.pool(map.well.x, map.well.z, 2.6, 2.4, 0.5, 0.85);
    path(map.well, map.caravan, 1, 0.5);
  }
  path({ x: map.gully.ax, z: map.gully.az + 0.5 }, map.caravan, 1.3, 0.75);
  for (const t of map.trails) {
    path({ x: t.ax, z: t.az }, { x: t.bx, z: t.bz }, 1.9, 0.72);
    path({ x: t.ax, z: t.az }, { x: t.ax * 0.55, z: -4.6 }, 1.3, 0.55);
    path({ x: t.bx, z: t.bz }, { x: t.bx * 0.72, z: -26 }, 1.3, 0.5);
  }
}

/** Neighbours who only watch: a hamlet above the pasture and two farms beyond the fields */
function backdrop(ink, field) {
  const b = new MeshBuilder(), kit = paintKit(91), rand = lcg(5);
  const list = [[-13.5, -46.5, 'home', 0.3], [-7.6, -49.5, 'hut', -0.2], [4.6, -48, 'home', 0.1], [11, -46.2, 'hut', -0.35], [8.8, -52.5, 'home', 0.2], [-44, -9.5, 'home', 0.9], [-46.5, 19, 'hut', 1.1], [51, -14, 'home', -0.8], [52.5, 5, 'hut', -1]];
  for (const [x, z, kind, yaw] of list) {
    const m = new MeshBuilder(), y = field.ground.height(x, z);
    addHouse(m, kit, kind, 1, true);
    b.stamp(m, x, y - 0.25, z, yaw, 1.15 + rand() * 0.25);
    ink.ground.pool(x, z, 3.4, 3.4, 0.6, 0.3, 0, 0.6);
  }
  for (const [ax, az, bx, bz] of [[-20, -42.5, -4, -43.5], [0, -44, 14, -42], [-52, 6, -42, 9], [46, -20, 47, -6]]) addFence(b, ax, az, bx, bz, Math.round(Math.hypot(bx - ax, bz - az) / 1.6), 1, Math.min(field.ground.height(ax, az), field.ground.height(bx, bz)));
  b.mesh(ink.props, ink.mat.stone);
}

/** @param {import('../engine/ink.js').Ink} ink @param {import('../sim/ground.js').Ground} ground @param {ReturnType<typeof import('./grass.js').createGrass>} [grass] @param {any} [before] parts of the last map */
export function buildValley(ink, ground, grass = null, before = null) {
  before?.woods.clear();
  for (const layer of [ink.env, ink.props]) for (const child of [...layer.children]) if (child.name !== 'keep' && child.material !== undefined && !child.userData.guest) {
    disposeTree(child);
    child.geometry?.dispose();
    child.dispose?.();
    layer.remove(child);
  }
  ink.ground.clear();
  const { map } = ground, field = createField(ground), kit = paintKit(7), rand = lcg(6021);
  const { water, stones, leaf } = buildLand(ink, field), smoke = [];
  wear(ink, ground);
  const homes = map.homes.map((at, h) => {
    const house = new MeshBuilder(), hut = new MeshBuilder(), y = (p) => ground.height(p.x, p.z);
    addHouse(house, kit, 'home', 2);
    house.mesh(ink.props, ink.mat.stone, at.house.x, y(at.house) - 0.1, at.house.z, at.house.yaw, HOUSE);
    addHouse(hut, kit, 'hut', 1);
    hut.mesh(ink.props, ink.mat.stone, at.hut.x, y(at.hut) - 0.05, at.hut.z, at.hut.yaw, HUT);
    yardThings(field, at, h, stones, leaf, rand);
    smoke.push({ ...out(at.house, HOUSE, 0.826, -0.722), y: y(at.house) + 5.05 * HOUSE, hut: false, home: h }, { ...out(at.hut, HUT, 0.826, -0.722), y: y(at.hut) + 4.4 * HUT, hut: true, home: h });
    return { stack: standIns(ink, ground, at, kit), chimney: smoke.at(-2) };
  });
  backdrop(ink, field);
  stones.draw(ink.props, ink.mat.stone);
  leaf.draw(ink.env, ink.mat.leaf);
  const woods = createWoods(ink, field);
  ink.uniforms.road.value.forEach((v, i) => v.set(...map.road[Math.min(i, map.road.length - 1)]));
  ink.uniforms.clover.value.forEach((v, i) => v.set(map.clover[i].x, map.clover[i].z, map.clover[i].r));
  ink.ground.saveValley();
  grass?.plant(field);
  ink.touch();
  return { water, homes, field, woods, smoke };
}
