// WORLD. The land itself: ground, cliffs, brook, river, lake, threshing floor, chute, trails, bridge, stones, mountains.
// Everything here is built once per map. Seasons are uniforms (see light.js), nothing is rebuilt between them.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { add3, cross3, FINISH, lcg, MeshBuilder, mixColor, pick, sub3, TAU, tint, unit3 } from '../engine/kit.js';
import { addFern, addRock } from '../engine/nature.js';
import { fbm, lerp, noise, smooth } from './field.js';

const LIME = [0xc9bfa6, 0xb8ad94, 0xa89f8c, 0xd6ccb4, 0x9d978a, 0xbdb6a4], WOOD = [0x8a5f3a, 0x9a6c43, 0x7a5233, 0xa87a4d];
/** Builders by place, so the camera only draws what it sees */
export function chunks(size = 17) {
  const map = new Map();
  return {
    at(x, z) {
      const key = Math.floor(x / size) + ':' + Math.floor(z / size);
      let b = map.get(key);
      if (!b) map.set(key, (b = new MeshBuilder()));
      return b;
    },
    draw(layer, material) {
      const out = [];
      for (const b of map.values()) if (b.triangles) out.push(b.mesh(layer, material));
      return out;
    },
  };
}

/** One piece of ground from rows of points. at(x, z) -> [height, mix, brightness, bare, dust] */
function sheet(ink, xs, zs, at, skip) {
  const cols = xs.length, n = cols * zs.length, position = new Float32Array(n * 3), normal = new Float32Array(n * 3), pigment = new Uint8Array(n * 3), dust = new Float32Array(n), index = [];
  zs.forEach((z, r) => xs.forEach((x, c) => {
    const i = r * cols + c, [h, mix, bright, bare, stone] = at(x, z, c, r), sx = at.slope(x, z, 1), sz = at.slope(x, z, 0), l = Math.hypot(sx, 1, sz);
    position.set([x, h, z], i * 3);
    normal.set([sx / l, 1 / l, sz / l], i * 3);
    pigment.set([mix * 255, bright * 255, bare * 255], i * 3);
    dust[i] = stone;
    if (r && c && !skip?.(x, z, xs[c - 1], zs[r - 1])) index.push(i - cols - 1, i - 1, i, i - cols - 1, i, i - cols);
  }));
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(position, 3));
  g.setAttribute('normal', new BufferAttribute(normal, 3));
  g.setAttribute('pigment', new BufferAttribute(pigment, 3, true));
  g.setAttribute('finishId', new BufferAttribute(dust, 1));
  g.setIndex(index);
  g.computeBoundingSphere();
  const mesh = new Mesh(g, ink.mat.earth);
  ink.env.add(mesh);
  return mesh;
}
const X0 = -46, X1 = 46, Z0 = -38, Z1 = 34;
const steps = (a, b, by) => Array.from({ length: Math.round((b - a) / by) + 1 }, (_, i) => a + i * by);

export function buildGround(ink, field) {
  const { ground, map } = field, brook = {}, ramp = {};
  function pigment(x, z) {
    const floor = Math.hypot(x - map.floor.x, z - map.floor.z), river = Math.abs(x - field.riverX(z)), c = field.cliff(x, z);
    let bare = 0, dust = 0;
    if (floor < map.floor.r + 1.4) bare = Math.max(bare, 0.7 * smooth((map.floor.r + 1.2 - floor) / 1.1));
    field.rampEdge(x, z, ramp);
    if (ramp.kind === 'trail') bare = Math.max(bare, 0.72 * smooth((0.35 - ramp.d) / 1.2) * (0.6 + 0.6 * noise(x * 0.8, z * 0.8)));
    if (ramp.kind === 'gully') bare = Math.max(bare, 0.95 * smooth((0.9 - ramp.d) / 0.9));
    if (map.brook) bare = Math.max(bare, 0.8 * smooth((1.9 - ground.brookAt(x, z, brook).d) / 0.9));
    if (map.lake) bare = Math.max(bare, 0.85 * smooth((1.22 - ground.lakeAt(x, z)) / 0.16));
    if (river < 7) {
      const b = 0.85 * smooth((map.river.half + 2.6 - river) / 1.6);
      bare = Math.max(bare, b);
      dust = b;
    }
    // rock dust and shade under the cliffs
    const p = ground.lift(x, z), foot = p > 0 && p < 0.25 ? smooth(p / 0.06) * 0.5 : 0;
    if (c > 0 || foot) {
      bare = Math.max(bare, foot, c);
      dust = 0.8;
    }
    if (floor < map.floor.r + 1) dust = 0.55;
    const deep = c > 0 ? 1.15 * smooth(c * 1.5) : 0, wet = map.brook ? 0.13 * smooth((2.1 - brook.d) / 0.5) * (z > 3 && z < 17 ? 1 : 0) : 0;
    return [ground.height(x, z) - deep - wet, field.mix(x, z), 0.49 + 0.09 * (fbm(x * 0.21 + 5, z * 0.21) - 0.5) * 2 - 0.06 * foot, bare, dust];
  }
  const slope = {};
  pigment.slope = (x, z, alongX) => (ground.slope(x, z, slope), alongX ? slope.x : slope.z);
  // Seams to the coarse land outside: the rim follows its straight edges.
  const inner = (x, z) => {
    const row = pigment(x, z);
    const rim = (a, b, t) => (row[0] = lerp(a, b, t));
    if (x === X0 || x === X1) {
      const a = Math.floor((z - Z0) / 4) * 4 + Z0, b = Math.min(Z1, a + 4);
      rim(ground.height(x, a), ground.height(x, b), b > a ? (z - a) / (b - a) : 0);
    } else if (z === Z0 || z === Z1) {
      const a = Math.floor((x - X0) / 4) * 4 + X0, b = Math.min(X1, a + 4);
      rim(ground.height(a, z), ground.height(b, z), b > a ? (x - a) / (b - a) : 0);
    }
    return row;
  };
  inner.slope = pigment.slope;
  const fine = map.brook ? [7, 13] : [-13, -4], xs = steps(X0, X1, 1), zs = [];
  for (let z = Z0; z <= Z1; z += z >= fine[0] && z < fine[1] ? 0.5 : 1) zs.push(z);
  const cut = (list, parts) => Array.from({ length: parts }, (_, i) => list.slice(Math.round((i * (list.length - 1)) / parts), Math.round(((i + 1) * (list.length - 1)) / parts) + 1));
  for (const a of cut(xs, 3)) for (const b of cut(zs, 3)) sheet(ink, a, b, inner);
  const outer = (x, z) => {
    const river = Math.abs(x - field.riverX(z)), bed = river < 8 ? 0.85 * smooth((6 - river) / 3) : 0;
    return [ground.height(x, z), 0.35 + 0.6 * fbm(x * 0.06, z * 0.06), 0.47 + 0.08 * (noise(x * 0.09, z * 0.09) - 0.5), bed, bed];
  };
  outer.slope = pigment.slope;
  const within = (x, z, px, pz) => px >= X0 && x <= X1 && pz >= Z0 && z <= Z1;
  const ox = steps(-102, 110, 4), oz = steps(-106, 62, 4);
  for (const b of cut(oz, 2)) for (const a of cut(ox, 2)) sheet(ink, a, b, outer, within);
}

/** Layers of the rock, from the foot up */
const STRATA = [0xa39a8a, 0xbab09b, 0xc9bfa7, 0xaea491, 0xd3c9b2, 0xc0b59d, 0x9f9788, 0xc5bba4];
/** The slope of the plateau broken into ledges, drawn as painted rock over the ground */
export function buildCliffs(ink, field) {
  const store = chunks(23), rand = lcg(417), DX = 0.58, DZ = 0.5, jx = (i, j) => (noise(i * 7.13, j * 3.7) - 0.5) * 0.34, jz = (i, j) => (noise(i * 2.9 + 40, j * 5.31) - 0.5) * 0.3;
  const point = (i, j) => {
    const x = i * DX + jx(i, j), z = -37 + j * DZ + jz(i, j), c = field.cliff(x, z);
    return { p: [x, field.height(x, z) - (c > 0 ? 0 : 0.12), z], c };
  };
  const cols = Math.ceil(24 / DX), rows = Math.round(25.6 / DZ), grid = [];
  for (let j = 0; j <= rows; j++) grid.push(Array.from({ length: cols * 2 + 1 }, (_, i) => point(i - cols, j)));
  // Bands of stone that dip a little, a dark foot, bright edges, cracks. Painted per corner, so nothing flickers from face to face.
  const paint = ([x, y, z], up) => {
    const level = y * 1.75 + x * 0.05 + (noise(x * 0.33 + 9, z * 0.33) - 0.5) * 1.5 + 40, i = Math.floor(level), n = STRATA.length, f = level - i;
    const crack = noise(x * 1.9 + 20, z * 1.9) > 0.72 ? 0.2 : 0;
    return tint(mixColor(STRATA[i % n], STRATA[(i + 1) % n], smooth((f - 0.55) / 0.45)), 0.13 * up - 0.02 - 0.3 * smooth((1.3 - y) / 1.7) - crack * (1 - up));
  };
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols * 2; i++) {
    const at = (a, b) => grid[Math.max(0, Math.min(rows, a))][Math.max(0, Math.min(cols * 2, b))].p;
    grid[j][i].n = unit3(cross3(sub3(at(j + 1, i), at(j - 1, i)), sub3(at(j, i + 1), at(j, i - 1))));
  }
  for (let j = 1; j <= rows; j++)
    for (let i = 1; i <= cols * 2; i++) {
      const p = grid[j - 1][i - 1], q = grid[j - 1][i], r = grid[j][i], s = grid[j][i - 1];
      if (Math.max(p.c, q.c, r.c, s.c) < 0.03) continue;
      const b = store.at(r.p[0], r.p[2]);
      for (const face of (i + j) % 2 ? [[p, s, r], [p, r, q]] : [[p, s, q], [q, s, r]]) {
        const plane = unit3(cross3(sub3(face[1].p, face[0].p), sub3(face[2].p, face[0].p))), up = Math.abs(plane[1]), [x, , z] = face[0].p, grassy = up > 0.8 && noise(x * 0.6 + 3, z * 0.6) > 0.3;
        const jitter = (rand() - 0.5) * 0.06, turf = 0x506a20 + (Math.floor(rand() * 40) << 16);
        b.finish = grassy ? FINISH.turf : FINISH.karst;
        b.faces.push(...face.map((c) => b.vertex(c.p, grassy ? turf : tint(paint(c.p, up), jitter), unit3(add3(plane, c.n, 0.9)))));
      }
    }
  store.draw(ink.props, ink.mat.stone);
}

/** Water. pigment.r 0 middle 1 bank, normal.xz * pigment.g * 4 m: how far it moves out at full flood, finish 0 still 1 brook 2 river */
export function buildWater(ink, field) {
  const { map, ground } = field, b = new MeshBuilder(), cross = [-1, -0.88, -0.6, 0, 0.6, 0.88, 1];
  const put = (x, y, z, u, nx, nz, move) => b.vertex([x, y, z], (Math.round(Math.abs(u) * 255) << 16) | (Math.round(move * 255) << 8), [nx * u, 0, nz * u]);
  function strip(pts, half, move, y) {
    const from = b.pos.length / 3;
    pts.forEach(([x, z], i) => {
      const p = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, nz = (q[0] - p[0]) / l;
      for (const u of cross) put(x + nx * u * half, y(x, z, u), z + nz * u * half, u, nx, nz, move);
      if (i) for (let k = 1; k < cross.length; k++) {
        const o = from + i * cross.length + k, u = o - cross.length;
        b.faces.push(u - 1, o - 1, o, u - 1, o, u);
      }
    });
  }
  if (map.brook) {
    b.finish = 1;
    const pts = [], src = map.brook.pts;
    for (let i = 1; i < src.length; i++) for (let k = 0, n = Math.ceil(Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]) / 1.1); k < n; k++) pts.push([lerp(src[i - 1][0], src[i][0], k / n), lerp(src[i - 1][1], src[i][1], k / n)]);
    pts.push(src.at(-1));
    // soften the corners
    const soft = pts.map((p, i) => (i > 1 && i < pts.length - 2 ? [p[0], (pts[i - 2][1] + pts[i - 1][1] + p[1] * 2 + pts[i + 1][1] + pts[i + 2][1]) / 6] : p));
    strip(soft, 1.02, (map.brook.flood + 0.12 - 1.02) / 4, () => 0);
  }
  if (map.lake) {
    b.finish = 0;
    const { x, z, rx, rz, grow } = map.lake, rings = [0, 0.35, 0.6, 0.8, 0.92, 1.04], N = 44, from = b.pos.length / 3;
    rings.forEach((q, r) => {
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU, wob = 1 + 0.02 * Math.sin(a * 5 + 1) * q;
        b.vertex([x + Math.cos(a) * rx * q * wob, 0, z + Math.sin(a) * rz * q * wob], (Math.round(Math.min(1, q / 1.04) * 255) << 16) | (Math.round((grow / 4) * 255) << 8), [Math.cos(a) * q * 0.96, 0, Math.sin(a) * q * 0.96]);
        if (r) {
          const o = from + r * N + i, p = from + r * N + ((i + 1) % N);
          b.faces.push(o - N, o, p, o - N, p, p - N);
        }
      }
    });
  }
  b.finish = 2;
  const river = [];
  for (let z = -106; z <= 62; z += z < -36 || z > 32 ? 3 : 1.6) river.push([field.riverX(z), z]);
  let bed = Infinity;
  const level = river.map(([x, z]) => (bed = Math.min(bed, ground.height(x, z) + 0.95)));
  strip(river, map.river.half + 1.45, 0, (x, z, u) => level[river.findIndex((p) => p[1] === z)] - (Math.abs(u) === 1 ? 0.35 : 0));
  const mesh = b.mesh(ink.env, ink.mat.stream);
  mesh.name = 'water';
  mesh.frustumCulled = false;
  return mesh;
}

/** Smooth banks over the coarse ground, stones, reeds */
function banks(ink, field, stones, leaf, rand) {
  const { map, ground } = field, slope = {};
  const pebble = (x, z, r, sink = 0.3) => {
    const b = stones.at(x, z), c = tint(pick(LIME, rand), (rand() - 0.6) * 0.3);
    b.finish = FINISH.limestone;
    b.oval(x, field.height(x, z) + r * (0.35 - sink), z, r, r * 0.62, r * (0.7 + rand() * 0.5), c, r > 0.2 ? 6 : 5, r > 0.2 ? 3 : 2, 0.3, rand);
  };
  const reed = (x, z, h) => {
    const b = leaf.at(x, z), y = field.height(x, z) - 0.05;
    b.finish = FINISH.turf;
    for (let i = 0; i < 5; i++) {
      const a = rand() * TAU, l = h * (0.6 + rand() * 0.6), dx = Math.cos(a) * l * 0.3, dz = Math.sin(a) * l * 0.3, w = 0.035 + l * 0.03;
      b.tri([x + dx * 0.2 - w, y, z + dz * 0.2], [x + dx * 0.2 + w, y, z + dz * 0.2], [x + dx, y + l, z + dz], 0x803000, 0x803400, 0x607040 + Math.floor(rand() * 48));
    }
  };
  if (map.brook) {
    const src = map.brook.pts, u = [-2.5, -1.85, -1.4, -1.05, -0.5, 0.5, 1.05, 1.4, 1.85, 2.5], bare = [0.1, 0.35, 0.8, 1, 1, 1, 1, 0.8, 0.35, 0.1];
    const b = new MeshBuilder(), row = u.length;
    let n = 0;
    for (let x = -45; x <= 38; x += 1) {
      ground.brookAt(x, src[0][1], slope);
      // middle of the brook at this x
      let i = 1;
      while (i < src.length - 1 && src[i][0] < x) i++;
      const mid = (t) => {
        let k = 1;
        while (k < src.length - 1 && src[k][0] < t) k++;
        return lerp(src[k - 1][1], src[k][1], (t - src[k - 1][0]) / (src[k][0] - src[k - 1][0]));
      };
      const z = (mid(x - 1.5) + mid(x) * 2 + mid(x + 1.5)) / 4;
      u.forEach((o, k) => {
        const wob = Math.abs(o) > 1.2 ? (noise(x * 0.7, o * 3 + 20) - 0.5) * 0.35 : 0, pz = z + o + wob, edge = Math.abs(o) === 2.5;
        ground.slope(x, pz, slope);
        const l = Math.hypot(slope.x, 1, slope.z);
        b.finish = 0;
        b.vertex([x, ground.height(x, pz) + (edge ? -0.15 : 0.012), pz], (Math.round(field.mix(x, pz) * 255) << 16) | (Math.round((0.44 - 0.06 * bare[k]) * 255) << 8) | Math.round(bare[k] * 235), [slope.x / l, 1 / l, slope.z / l]);
        if (n && k) b.faces.push(n + k - row - 1, n + k - 1, n + k, n + k - row - 1, n + k, n + k - row);
      });
      n += row;
      for (const side of [-1, 1]) {
        if (Math.abs(x) < 2.2) continue;
        if (rand() < 0.62) pebble(x + rand(), z + side * (0.95 + rand() * 0.55), 0.1 + rand() ** 2 * 0.36);
        if (rand() < 0.4) pebble(x + rand(), z + side * (0.8 + rand() * 0.3), 0.08 + rand() * 0.12);
        if (rand() < 0.42) reed(x + rand(), z + side * (1.15 + rand() * 0.5), 0.45 + rand() * 0.5);
      }
    }
    const g = b.geometry(), dust = new Float32Array(g.attributes.position.count).fill(0.35);
    g.setAttribute('finishId', new BufferAttribute(dust, 1));
    ink.env.add(new Mesh(g, ink.mat.earth));
  }
  if (map.lake) for (let i = 0; i < 150; i++) {
    const a = rand() * TAU, q = 1.04 + rand() * 0.18, x = map.lake.x + Math.cos(a) * map.lake.rx * q, z = map.lake.z + Math.sin(a) * map.lake.rz * q;
    if (ground.onPlank(x, z) || Math.abs(x) < 1.8) continue;
    if (i % 5 < 3) pebble(x, z, 0.1 + rand() ** 2 * 0.42);
    else reed(x, z, 0.5 + rand() * 0.6);
  }
  // the big river
  for (let z = -60; z < 44; z += 0.9) for (const side of [-1, 1]) {
    const x = field.riverX(z) + side * (map.river.half + 1.1 + rand() * 1.4), k = rand();
    if (Math.abs(z + 8.4) < 2.2 || (map.brook && side < 0 && Math.abs(z - 11.6) < 2.4)) continue;
    if (k < 0.3) addRock(stones.at(x, z), x, ground.height(x, z) - 0.1, z, 0.35 + rand() * 0.75, 0.3 + rand() * 0.5, 0.35 + rand() * 0.6, { rand, winter: false });
    else if (k < 0.65) reed(x, z, 0.6 + rand() * 0.7);
    else pebble(x, z, 0.15 + rand() * 0.25);
  }
}

/** The round stone floor of the valley: contests, lobby, Feast */
function threshingFloor(ink, field, rand) {
  const { x, z, r } = field.map.floor, b = new MeshBuilder(), y = (px, pz) => field.ground.height(px, pz);
  b.finish = FINISH.limestone;
  const slab = (cx, cz, a, w, d, lift) => {
    const ca = Math.cos(a), sa = Math.sin(a), h = y(cx, cz) + lift, c = tint(pick(LIME, rand), (rand() - 0.55) * 0.2), at = (u, v, e) => [cx + u * ca + v * sa, h - e, cz - u * sa + v * ca], q = 0.06;
    const top = [at(-w / 2 + q, d / 2 - q, 0), at(w / 2 - q, d / 2 - q, 0), at(w / 2 - q, -d / 2 + q, 0), at(-w / 2 + q, -d / 2 + q, 0)], low = [at(-w / 2, d / 2, 0.1), at(w / 2, d / 2, 0.1), at(w / 2, -d / 2, 0.1), at(-w / 2, -d / 2, 0.1)];
    b.quad(top[0], top[1], top[2], top[3], c, tint(c, 0.06), c, tint(c, -0.06));
    for (let i = 0; i < 4; i++) b.quad(low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i], tint(c, -0.42), tint(c, -0.42), tint(c, -0.1), tint(c, -0.1));
  };
  slab(x, z, 0.3, 1.1, 1.1, 0.05);
  for (let q = 1.02; q < r - 0.2; q += 0.68) {
    const n = Math.round((TAU * q) / 1.02), off = rand();
    for (let i = 0; i < n; i++) {
      const a = ((i + off) / n) * TAU;
      if (rand() < 0.04) continue;
      slab(x + Math.sin(a) * q, z + Math.cos(a) * q, a, (TAU * q) / n - 0.05, 0.62, 0.035 + rand() * 0.03);
    }
  }
  for (let i = 0; i < 40; i++) {
    const a = ((i + 0.5) / 40) * TAU, px = x + Math.sin(a) * (r + 0.12), pz = z + Math.cos(a) * (r + 0.12), c = tint(pick(LIME, rand), -0.08);
    if (Math.abs(Math.sin(a)) < 0.2 || Math.abs(Math.cos(a)) < 0.16) continue; // four ways in
    b.box(px, y(px, pz) + 0.07, pz, 0.72 + rand() * 0.06, 0.24 + rand() * 0.08, 0.32, c, a, tint(c, 0.25), tint(c, -0.35));
  }
  b.mesh(ink.props, ink.mat.stone);
}

/** Cheese goes down here: a trough of worn clay between logs, a wheel on a beam at the top, straw at the foot */
function chute(ink, field, rand) {
  const { ground } = field, g = field.map.gully, b = new MeshBuilder(), cross = [-1.75, -1.4, -1.12, -0.7, 0, 0.7, 1.12, 1.4, 1.75], up = [-0.15, 0.2, 0.26, 0.05, 0.02, 0.05, 0.26, 0.2, -0.15], hues = [0x7c6a4a, 0x8f7750, 0xa98a5c, 0xc9a673, 0xdcbd88, 0xc9a673, 0xa98a5c, 0x8f7750, 0x7c6a4a];
  let n = 0;
  b.finish = FINISH.plain;
  for (let z = g.az + 1.1; z >= g.bz - 0.9; z -= 0.55) {
    const w = 1 + 0.35 * smooth((z - g.az + 0.4) / 1.4), fade = smooth((g.az + 1.3 - z) / 1) * smooth((z - g.bz + 1.1) / 0.8);
    cross.forEach((u, k) => {
      const x = g.ax + u * w + (noise(z * 0.9, k * 7) - 0.5) * 0.14, groove = 0.5 + 0.5 * Math.sin(z * 7.3 + k * 2.1 + noise(z, k) * 4);
      b.vertex([x, ground.height(x, z) + up[k] * fade + 0.02, z], tint(hues[k], groove * 0.16 - 0.1));
      if (n && k) b.faces.push(n + k - 10, n + k, n + k - 1, n + k - 10, n + k - 9, n + k);
    });
    n += 9;
  }
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const z0 = g.az - 0.5 - i * 1.65, z1 = z0 - 1.5, x = g.ax + side * 1.42 + (rand() - 0.5) * 0.12;
    b.finish = FINISH.crossbeam;
    b.rod([x, ground.height(x, z0) + 0.33, z0], [x + (rand() - 0.5) * 0.1, ground.height(x, z1) + 0.33, z1], 0.13, 0.12, pick(WOOD, rand), 6, 0xd9b27c);
  }
  // the gate at the top with its sign: a yellow wheel
  const y = ground.height(0, g.bz - 0.3), z = g.bz - 0.3;
  for (const side of [-1, 1]) {
    b.finish = FINISH.post;
    b.rod([side * 1.95, y - 0.3, z], [side * 1.75, y + 2.75, z], 0.12, 0.1, 0x7a5233, 6, 0xd9b27c);
    b.finish = FINISH.plank;
    b.rod([side * 1.78, y + 1.9, z], [side * 1.1, y + 2.62, z], 0.06, 0.06, 0x8a5f3a, 4);
  }
  b.finish = FINISH.plank;
  b.rod([-2.25, y + 2.68, z], [2.25, y + 2.68, z], 0.12, 0.12, 0x8a5f3a, 6, 0xd9b27c);
  b.finish = FINISH.plain;
  b.rod([0, y + 2.2, z + 0.03], [0, y + 2.2, z + 0.28], 0.47, 0.47, 0xe9b949, 14, 0xf8df8e);
  b.quad([0, y + 2.2, z + 0.29], [0.2, y + 2.62, z + 0.29], [0.38, y + 2.45, z + 0.29], [0.42, y + 2.25, z + 0.29], 0xb77f2a);
  for (const [px, py, r] of [[-0.2, 0.12, 0.07], [0.02, -0.2, 0.09], [-0.16, -0.14, 0.05]]) b.rod([px, y + 2.2 + py, z + 0.28], [px, y + 2.2 + py, z + 0.295], r, r, 0xc98f33, 6);
  for (const s of [-0.22, 0.22]) b.rod([s, y + 2.55, z + 0.15], [s, y + 2.7, z + 0.1], 0.025, 0.025, 0x3b3a38, 3);
  // straw at the foot stops the lazy ones
  b.finish = FINISH.fleece;
  for (let i = 0; i < 46; i++) {
    const a = rand() * TAU, q = Math.sqrt(rand()), x = Math.cos(a) * 1.9 * q, pz = g.az + 1.3 + Math.sin(a) * 1.1 * q, h = ground.height(x, pz) + 0.03, l = 0.2 + rand() * 0.28, t = rand() * TAU, dx = Math.cos(t) * l, dz = Math.sin(t) * l;
    b.tri([x - dx, h, pz - dz], [x + dx, h + 0.05 + rand() * 0.1, pz + dz], [x + dz * 0.16, h + 0.02, pz - dx * 0.16], pick([0xe9c86f, 0xd8b053, 0xf4dd95], rand));
  }
  b.mesh(ink.props, ink.mat.stone);
}

/** Two ways up for the flocks: log steps, edge stones, a rope on posts at the drop */
function trails(field, stones, rand) {
  const { ground } = field;
  for (const r of ground.ramps) {
    if (r.kind !== 'trail') continue;
    const dx = r.bx - r.ax, dz = r.bz - r.az, n = Math.hypot(dx, dz), ux = dx / n, uz = dz / n;
    for (let t = 0.7; t < n; t += 1.15) {
      const x = r.ax + ux * t, z = r.az + uz * t, b = stones.at(x, z), w = 1.5 + rand() * 0.35, tilt = (rand() - 0.5) * 0.18, at = (s) => {
        const px = x + (uz + ux * tilt * Math.sign(s)) * s, pz = z - (ux - uz * tilt * Math.sign(s)) * s;
        return [px, ground.height(px, pz) + 0.02, pz];
      };
      b.finish = FINISH.plank;
      b.rod(at(-w), at(w), 0.1, 0.09, pick(WOOD, rand), 5, 0xd9b27c);
    }
    for (const side of [-1, 1]) for (let t = -0.4; t < n + 0.5; t += 0.75 + rand() * 0.5) {
      const s = side * (r.half + 0.05 + rand() * 0.45), x = r.ax + ux * t + uz * s, z = r.az + uz * t - ux * s, k = 0.22 + rand() * 0.36;
      addRock(stones.at(x, z), x, ground.height(x, z) - 0.08, z, k, k * (0.7 + rand() * 0.6), k, { rand, winter: false });
    }
  }
}

function bridge(field, stones, rand) {
  const { map, ground } = field;
  for (const p of map.planks) {
    const b = stones.at(p.x, p.z), jetty = !!map.lake, n = Math.round((p.hz * 2) / 0.34);
    b.finish = FINISH.plank;
    for (const s of [-1, 1]) b.rod([p.x + s * p.hx * 0.72, 0.0, p.z - p.hz], [p.x + s * p.hx * 0.72, 0.0, p.z + p.hz], 0.11, 0.11, 0x6b4a2f, 5, 0xc79a63);
    for (let i = 0; i < n; i++) {
      const c = tint(pick(WOOD, rand), 0.06 + rand() * 0.22), z = p.z - p.hz + ((i + 0.5) / n) * p.hz * 2;
      b.box(p.x + (rand() - 0.5) * 0.08, 0.1, z, p.hx * 2 + rand() * 0.12, 0.09, (p.hz * 2) / n - 0.035, c, (rand() - 0.5) * 0.02, tint(c, 0.12), tint(c, -0.35));
    }
    for (const s of [-1, 1]) for (const e of [-1, 1]) {
      const x = p.x + s * (p.hx + 0.1), z = p.z + e * (p.hz - 0.25);
      b.finish = FINISH.post;
      b.rod([x, -0.9, z], [x, 0.72, z], 0.1, 0.085, 0x6b4a2f, 6, 0xd9b27c);
      if (e > 0) {
        b.finish = FINISH.plain;
        const pts = [0, 1, 2, 3, 4].map((i) => [x, 0.62 - Math.sin((i / 4) * Math.PI) * 0.22, z - (i / 4) * (p.hz * 2 - 0.5)]);
        b.line(pts, 0.028, 0xc9b486, 3);
      }
    }
    if (jetty) {
      // a boat that knows better than to cross
      const x = 2.7, z = -7.4, y = -0.22, ring = (h, w, l) => b.ring(y + h, w, l, x, z, 0, 10);
      b.finish = FINISH.crossbeam;
      b.surface([ring(-0.12, 0.2, 0.75), ring(0.1, 0.44, 1.2), ring(0.34, 0.52, 1.42)], (r, k) => tint(0x8a5a35, (k % 3) * 0.08 - 0.05 + r * 0.05));
      b.surface([ring(0.34, 0.52, 1.42), ring(0.34, 0.43, 1.28), ring(0.02, 0.3, 0.95)], (r, k) => tint(0x5d4029, (k % 2) * 0.06));
      b.finish = FINISH.plank;
      for (const o of [-0.45, 0.4]) b.box(x, y + 0.24, z + o, 0.86, 0.06, 0.24, 0xb98a55);
      b.rod([x + 0.3, y + 0.3, z + 0.9], [x + 0.55, y + 0.52, z - 1.3], 0.035, 0.03, 0xa87a4d, 4);
    }
  }
}

/** The old well where cheese wheels bounce and gossip starts */
function well(field, stones, rand) {
  const w = field.map.well;
  if (!w) return;
  const b = stones.at(w.x, w.z), y = field.ground.height(w.x, w.z);
  b.finish = FINISH.plain;
  b.rod([w.x, y - 0.1, w.z], [w.x, y + 0.5, w.z], w.r * 0.8, w.r * 0.8, 0x39444a, 10, 0x17323f);
  b.finish = FINISH.limestone;
  for (let row = 0; row < 3; row++) for (let i = 0; i < 11; i++) {
    const a = ((i + row * 0.5) / 11) * TAU, c = tint(pick(LIME, rand), (rand() - 0.6) * 0.2);
    b.box(w.x + Math.sin(a) * w.r * 0.86, y + 0.12 + row * 0.27, w.z + Math.cos(a) * w.r * 0.86, w.r * 0.53, 0.25, 0.28 + (row === 2 ? 0.08 : 0), c, a, tint(c, 0.25), tint(c, -0.3));
  }
  for (const s of [-1, 1]) {
    b.finish = FINISH.post;
    b.rod([w.x + s * w.r * 0.92, y + 0.4, w.z], [w.x + s * w.r * 0.92, y + 2.05, w.z], 0.09, 0.08, 0x6b4a2f, 6);
  }
  b.finish = FINISH.plank;
  b.rod([w.x - w.r * 1.05, y + 1.6, w.z], [w.x + w.r * 1.2, y + 1.6, w.z], 0.08, 0.08, 0x9a6c43, 6, 0xd9b27c);
  b.finish = FINISH.tile;
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) {
    const x0 = w.x - 1.25 + i * 0.5, c = tint(0xac5a3c, (rand() - 0.5) * 0.3), h = (t) => y + 2.55 - t * 0.75, d = (t) => w.z + s * t * 0.95, a = k * 0.5, e = a + 0.56;
    b.quad([x0, h(a) + 0.03, d(a)], [x0 + 0.48, h(a) + 0.03, d(a)], [x0 + 0.48, h(e) + 0.07, d(e)], [x0, h(e) + 0.07, d(e)], tint(c, -0.2), tint(c, -0.1), c, tint(c, 0.12));
  }
  b.finish = FINISH.tile;
  b.rod([w.x - 1.3, y + 2.58, w.z], [w.x + 1.3, y + 2.58, w.z], 0.09, 0.09, 0x9c4c33, 5);
  b.finish = FINISH.plank;
  b.lathe([[y + 0.86, 0.13, 0.13, w.x, w.z], [y + 1.12, 0.17, 0.17, w.x, w.z]], 0x8a5f3a, 7);
  b.finish = FINISH.plain;
  b.rod([w.x, y + 1.1, w.z], [w.x, y + 1.6, w.z], 0.02, 0.02, 0xd8c49a, 3);
}

/** Three rings of peaks, only where a camera can look. Snow comes down with the season (MOUNTAIN in shaders.js). */
function peaks(ink, region, near) {
  const b = new MeshBuilder(), rand = lcg(3651 + region * 171), rise = region ? 1.2 : 1;
  for (let a = 0; a < 3; a++) {
    const r = near ? 70 : 96, dist = 94 + a * 53, tall = [17, 47, 70][a], cols = [], rows = [];
    for (let l = 0; l <= r; l++) {
      const h = -1.45 + (2.9 * l) / r, m = 0.54 + 0.34 * Math.sin(h * 7 + 0.5 + a * 1.73) + 0.21 * Math.cos(h * 13 + 1.9) + 0.18 * Math.sin(h * 31 + a + 0.65) + 0.044 * rand() + 0.067 * Math.sin(h * 49 + 7.32) + 0.081 * Math.cos(h * 21);
      const top = a ? tall * (0.5 + m * 0.6) * rise : 7 + Math.abs(m) * 11, low = a === 0 ? 0x244f3c : a === 1 ? 0x2f5c5e : 0x51758a, high = a ? pick([0x6d8593, 0x7f8f97, 0x8d938f, 0x77878c], rand) : 0x47744a, shift = rand(), line = [], hue = [];
      for (let s = 0; s <= 6; s++) {
        const t = s / 6, p = h + (rand() - 0.47) * 0.009 + Math.sin(h * 11) * 0.015 * t, y = lerp(-5, top, t) + Math.sin(Math.PI * t) * (rand() - 0.5) * 7;
        const q = dist + (t - 0.92) * 32 + shift * 3.7 + Math.sin(p * 9) * 9 + Math.sin(h * 24 + 3 * t) * 3.4 + (rand() - 0.5) * 2.1;
        line.push([Math.sin(p) * q, y, -Math.cos(p) * q]);
        hue.push(a && y > tall * (0.8 + (rand() - 0.5) * 0.2) * rise ? pick([0xffeedd, 0xfefafa, 0xd7e1ec], rand) : mixColor(low, high, smooth((t - 0.31) * 1.51)));
      }
      cols.push(line);
      rows.push(hue);
    }
    for (let l = 0; l < r; l++) for (let s = 0; s < 6; s++) {
      const h = cols[l], f = cols[l + 1], m = rows[l], g = rows[l + 1];
      b.tri(h[s], f[s], f[s + 1], m[s], g[s], g[s + 1]);
      b.tri(h[s], h[s + 1], f[s + 1], m[s], m[s + 1], g[s + 1]);
    }
  }
  b.mesh(ink.env, ink.mat.mountain);
}

/** Boulders, ferns and shrubs where the land wants them */
function details(field, stones, leaf, rand) {
  const { ground, map } = field;
  const shrub = (x, z, s) => {
    const b = leaf.at(x, z), y = field.height(x, z);
    b.finish = FINISH.leaves;
    for (let i = 0; i < 3; i++) {
      const a = i * 2.2 + rand(), q = i ? s * 0.55 : 0, c = (Math.floor(rand() * 255) << 16) | ((78 + Math.floor(rand() * 60)) << 8);
      b.oval(x + Math.cos(a) * q, y + s * (i ? 0.3 : 0.45), z + Math.sin(a) * q, s * (0.7 - i * 0.1), s * (0.6 - i * 0.08), s * (0.66 - i * 0.1), c, 6, 3, 0.4, rand);
    }
  };
  const fern = (x, z, s) => {
    const b = leaf.at(x, z);
    b.finish = FINISH.turf;
    addFern(b, x, field.height(x, z) - 0.02, z, s, (Math.floor(140 + rand() * 110) << 16) | (Math.floor(80 + rand() * 40) << 8) | 40, 6);
  };
  // foot and lip of the cliff
  for (let i = 0; i < 150; i++) {
    const side = i % 3, along = rand(), foot = rand() < 0.6;
    const x = side ? (side === 1 ? -1 : 1) * (foot ? 22.9 + rand() * 0.9 : 18.6 - rand() * 0.8) : -22 + along * 44, z = side ? -34 + along * 20 : foot ? -12.4 + rand() * 1 : -18.7 - rand() * 0.8;
    if (field.rampEdge(x, z) < 0.9) continue;
    const k = rand();
    if (k < 0.42) {
      const r = 0.3 + rand() ** 2 * 0.85;
      addRock(stones.at(x, z), x, field.height(x, z) - r * 0.25, z, r, r * (0.7 + rand() * 0.5), r * 0.85, { rand, winter: false });
    } else if (k < 0.8) fern(x, z, 0.4 + rand() * 0.35);
    else shrub(x, z, 0.4 + rand() * 0.35);
  }
  // around forests, rock fields and houses
  for (const f of [...map.forests, ...map.rocks]) for (let i = 0; i < 26; i++) {
    const a = rand() * TAU, q = 0.3 + rand() * 0.9, x = f.x + Math.cos(a) * f.rx * q, z = f.z + Math.sin(a) * f.rz * q;
    if (field.grass(x, z) < 0.1) continue;
    if (i % 3) fern(x, z, 0.35 + rand() * 0.4);
    else {
      const r = 0.16 + rand() * 0.22;
      addRock(stones.at(x, z), x, field.height(x, z) - 0.05, z, r, r * 0.8, r, { rand, winter: false });
    }
  }
  // along the road, and here and there
  for (let i = 0; i < 520; i++) {
    const x = -45 + rand() * 82, z = -33 + rand() * 66, near = field.road(x, z), river = Math.abs(x - field.riverX(z));
    if (river < 6) continue;
    if (near > 1 && near < 1.9) {
      const b = stones.at(x, z), r = 0.07 + rand() ** 2 * 0.17;
      b.finish = FINISH.limestone;
      b.oval(x, field.height(x, z) + r * 0.2, z, r, r * 0.6, r * 0.85, tint(pick(LIME, rand), (rand() - 0.6) * 0.3), 5, 2);
    } else if (i % 4 === 0 && field.grass(x, z) > 0.55 && ground.cellAt(x, z) < 0) {
      if (Math.abs(x) > 35 || z > 31 || i % 24 === 0) shrub(x, z, 0.35 + rand() * 0.5);
      else fern(x, z, 0.26 + rand() * 0.24);
    }
  }
}

/** Everything of the land that never moves */
export function buildLand(ink, field) {
  const rand = lcg(90210), stones = chunks(19), leaf = chunks(19), region = field.map.lake ? 1 : 0;
  buildGround(ink, field);
  buildCliffs(ink, field);
  const water = buildWater(ink, field);
  banks(ink, field, stones, leaf, rand);
  threshingFloor(ink, field, rand);
  chute(ink, field, rand);
  trails(field, stones, rand);
  bridge(field, stones, rand);
  well(field, stones, rand);
  details(field, stones, leaf, rand);
  peaks(ink, region, ink.phone);
  return { water, stones, leaf };
}
