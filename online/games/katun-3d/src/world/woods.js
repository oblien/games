// WORLD. Trees and rocks. The ones people can chop or mine stand alone and can vanish (shared.nodes), the others fill the hills.
import { InstancedMesh, Matrix4, Mesh, Object3D, Quaternion, Vector3 } from 'three';
import { FINISH, lcg, MeshBuilder, mixColor, pick, TAU, tint } from '../engine/kit.js';
import { addFir, addRock } from '../engine/nature.js';
import { smooth } from './field.js';

const UP = new Vector3(0, 1, 0);

/** A fir of folded skirts: `rings` cones with `folds` pleats, bright tips, dark valleys. Height 1. 16 to 24 triangles per ring */
function foldedFir(seed, rings, folds) {
  const b = new MeshBuilder(), rand = lcg(seed), c = pick([0x16644b, 0x1f6a58, 0x2b8052, 0x1b5f4d], rand);
  b.finish = FINISH.post;
  b.rod([0, -0.08, 0], [0, 0.4, 0], 0.034, 0.02, 0x5a4030, 4);
  b.finish = FINISH.needles;
  for (let r = 0; r < rings; r++) {
    const p = r / rings, wide = 0.21 * (1 - p * 0.74), y = 0.13 + p * 0.74, tall = r === rings - 1 ? 1 - y : 0.4 - p * 0.1, turn = rand() * TAU, body = tint(c, p * 0.16 - 0.04), dark = mixColor(0x0c2f35, body, 0.42), tip = tint(body, 0.26 + p * 0.1);
    const out = [], mid = [];
    for (let k = 0; k < folds * 2; k++) {
      const a = (k / (folds * 2)) * TAU + turn, o = k % 2 === 0, w = wide * (o ? 1.04 + rand() * 0.16 : 0.72), droop = o ? -0.035 - rand() * 0.03 : 0.012;
      out.push([Math.cos(a) * w, y + droop, Math.sin(a) * w]);
      if (o) mid.push([Math.cos(a) * wide * 0.44, y + tall * 0.4, Math.sin(a) * wide * 0.44]);
    }
    const apex = [0, y + tall, 0];
    for (let k = 0; k < folds; k++) {
      const m = mid[k], n = mid[(k + 1) % folds], o = out[k * 2], v = out[k * 2 + 1], w = out[(k * 2 + 2) % (folds * 2)];
      b.tri(m, n, apex, body, dark, tip);
      b.tri(o, v, m, tip, dark, body);
      b.tri(v, n, m, dark, body, body);
      b.tri(v, w, n, dark, tip, body);
    }
  }
  return b;
}
/** Birch, beech and wild apple in one: leaf clouds that take the colour of the season */
function broadleaf(seed) {
  const b = new MeshBuilder(), rand = lcg(seed);
  b.finish = FINISH.post;
  b.rod([0, -0.08, 0], [0.02, 0.52, 0], 0.045, 0.026, 0x8a7a68, 5);
  for (const [x, z] of [[0.2, 0.05], [-0.17, 0.12], [0.02, -0.2]]) b.rod([0, 0.36, 0], [x, 0.62, z], 0.022, 0.012, 0x7a6a58, 3);
  b.finish = FINISH.leaves;
  for (const [x, y, z, r] of [[0, 0.8, 0, 0.24], [0.22, 0.64, 0.08, 0.2], [-0.2, 0.62, 0.13, 0.21], [0.02, 0.6, -0.23, 0.2], [0.08, 0.55, 0.24, 0.17]]) b.oval(x, y, z, r, r * 0.86, r, (Math.floor(rand() * 200) << 16) | ((92 + Math.floor(y * 60)) << 8), 7, 4, 0.34, rand);
  return b;
}
function stump() {
  const b = new MeshBuilder();
  b.finish = FINISH.post;
  b.rod([0, -0.1, 0], [0, 0.3, 0], 0.2, 0.17, 0x6b4a33, 7, 0xe2bd85);
  return b;
}

/**
 * @param {import('../engine/ink.js').Ink} ink @param {import('./field.js').Field} field
 */
export function createWoods(ink, field) {
  const { ground, map } = field, kit = { winter: false, rand: lcg(4) }, m = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3();
  const matrix = (x, y, z, yaw, sx, sy = sx, sz = sx) => m.compose(p.set(x, y, z), q.setFromAxisAngle(UP, yaw), s.set(sx, sy, sz));
  const place = (layer, builder, material, list) => {
    const mesh = new InstancedMesh(builder.geometry(), material, Math.max(1, list.length));
    list.forEach((t, i) => mesh.setMatrixAt(i, matrix(...t)));
    mesh.count = list.length;
    mesh.computeBoundingSphere();
    layer.add(mesh);
    return mesh;
  };
  // ---- the forest and the rocks that people use
  const fir = [0, 1].map((k) => {
    const b = new MeshBuilder();
    if (ink.phone) b.stamp(foldedFir(5 + k, 5, 8), 0, 0, 0);
    else addFir(b, 0, 0, 0, 1, { ...kit, rand: lcg(31 + k * 7) }, 1, true);
    return b;
  });
  const high = (t) => 5.2 * t.s, treeAt = (t) => [t.x, field.height(t.x, t.z) - 0.05, t.z, t.yaw, high(t)];
  const trees = fir.map((b, k) => place(ink.props, b, ink.mat.woodland, ground.trees.filter((t) => t.id % 2 === k).map(treeAt)));
  const stumps = place(ink.props, stump(), ink.mat.stone, ground.trees.map((t) => [t.x, field.height(t.x, t.z), t.z, t.yaw, 0]));
  const rock = new MeshBuilder();
  addRock(rock, 0, 0, 0, 0.95, 1.25, 0.9, { rand: lcg(9), winter: false }, 1);
  addRock(rock, 0.55, -0.1, 0.42, 0.42, 0.55, 0.4, { rand: lcg(10), winter: false });
  const rockAt = (r, k = 1) => [r.x, field.height(r.x, r.z) - 0.12, r.z, r.yaw, 0.92 * r.s * k, (0.85 + 0.3 * ((r.id * 7) % 5) * 0.25) * r.s * k, 0.92 * r.s * k];
  const rocks = place(ink.props, rock, ink.mat.stone, ground.rocks.map((r) => rockAt(r)));
  for (const t of ground.trees) ink.ground.pool(t.x, t.z, 1.8, 1.8, 0.8);
  for (const r of ground.rocks) ink.ground.pool(r.x, r.z, 1.5, 1.4, 0.8);

  // ---- hills full of trees, in groups the camera can skip
  const rand = lcg(3131), groups = new Map(), put = (kind, x, z, high) => {
    const side = z < -36 ? 'n' + (x < -14 ? 0 : x < 16 ? 1 : 2) : z > 31 ? 's' : x < 0 ? 'w' + (z < 0 ? 0 : 1) : 'e', key = kind + ':' + side;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push([x, ground.height(x, z) - 0.12, z, rand() * TAU, high * (0.92 + rand() * 0.16), high]);
  };
  const free = (x, z, r) => Math.abs(x - field.riverX(z)) > 5.6 + r && field.road(x, z) > 2.2 + r && !(z > 7 && z < 15 && map.brook && ground.brookAt(x, z, {}).d < 2.6);
  const stood = [];
  for (let i = 0; i < 2600; i++) {
    const near = i < 1500, x = near ? -60 + rand() * 120 : -96 + rand() * 200, z = near ? -58 + rand() * 104 : -104 + rand() * 152;
    const out = Math.max(Math.abs(x) - 34, z - 30, -32.6 - z);
    if (out < 1.4 || (near ? out > 18 : out < 15) || !free(x, z, 0)) continue;
    if (z < -32 && z > -40 && Math.abs(x) < 17) continue; // the huts keep their view
    if (z < -40 && z > -54 && Math.abs(Math.abs(x + 2) - 11) < 5) continue; // the upper village
    const gap = near ? 2.1 + rand() * 0.9 : 3 + rand() * 1.5;
    if (stood.some((t) => Math.abs(t[0] - x) < gap && Math.abs(t[1] - z) < gap && Math.hypot(t[0] - x, t[1] - z) < gap)) continue;
    // woods come in patches with meadows in between
    const patch = Math.sin(x * 0.11 + 1.7) * Math.cos(z * 0.13 - 0.4) + 0.4 * Math.sin(x * 0.27 + z * 0.19);
    if (patch < (near ? -0.55 : -0.25) && rand() < 0.85) continue;
    stood.push([x, z]);
    if (near) put(rand() < (map.lake ? 0.16 : 0.3) ? 'leaf' : 'fir', x, z, rand() < 0.2 ? 6.5 + rand() * 2 : 4 + rand() * 2.2);
    else put('far', x, z, 5 + rand() * 4.5);
  }
  const kinds = { fir: foldedFir(3, 4, 6), leaf: broadleaf(8), far: foldedFir(4, 3, 4) };
  for (const [key, list] of groups) {
    const kind = key.split(':')[0], near = kind !== 'far';
    place(near ? ink.props : ink.env, kinds[kind], ink.mat.woodland, list.map((t) => [t[0], t[1], t[2], t[3], t[4] * (kind === 'leaf' ? 0.92 : 1), t[5] * (kind === 'leaf' ? 0.86 : 1)]));
    if (near) for (const t of list) ink.ground.pool(t[0], t[2], 1.9, 1.9, 0.75);
  }

  // ---- falling
  const falling = fir.map((_, k) => {
    const mesh = new Mesh(trees[k].geometry, ink.mat.woodland);
    mesh.visible = false;
    mesh.rotation.order = 'YXZ';
    ink.cast.add(mesh);
    return mesh;
  });
  /** @type {{t:any, mesh:any, yaw:number, age:number}[]} */
  const fall = [];
  let gone = '';
  const hidden = new Object3D();
  hidden.scale.setScalar(0);
  function reconcile(nodes) {
    const cut = new Set(nodes?.cut), broken = new Set(nodes?.broken);
    for (const t of ground.trees) {
      const mesh = trees[t.id % 2], i = t.id >> 1, down = cut.has(t.id) || fall.some((f) => f.t === t);
      mesh.setMatrixAt(i, matrix(...(down ? [t.x, -20, t.z, 0, 0] : treeAt(t))));
      stumps.setMatrixAt(t.id, matrix(t.x, field.height(t.x, t.z), t.z, t.yaw, down ? t.s : 0));
    }
    for (const r of ground.rocks) rocks.setMatrixAt(r.id, matrix(...rockAt(r, broken.has(r.id) ? 0.34 : 1)));
    for (const mesh of [...trees, stumps, rocks]) mesh.instanceMatrix.needsUpdate = true;
    ink.touch();
  }
  let last = null;
  return {
    trees, rocks,
    /** Event chop with left 0 */
    fell(id, yaw) {
      const t = ground.trees[id];
      if (!t || fall.some((f) => f.t === t)) return;
      const mesh = falling.find((x) => !x.visible);
      if (!mesh) return;
      const own = Object.assign(mesh, { geometry: trees[id % 2].geometry, visible: true });
      own.position.set(t.x, field.height(t.x, t.z) - 0.05, t.z);
      own.scale.setScalar(high(t));
      fall.push({ t, mesh: own, yaw, age: 0 });
      reconcile(last);
    },
    /** Takes trees and rocks away and brings them back. @param {{cut:number[],broken:number[]}|null} nodes */
    update(nodes, dt) {
      const key = nodes ? nodes.cut.join() + '|' + nodes.broken.join() : '';
      last = nodes;
      if (key !== gone) {
        gone = key;
        reconcile(nodes);
      }
      for (const f of [...fall]) {
        f.age += dt;
        const k = Math.min(1, f.age / 0.85), tilt = k < 1 ? 1.5 * k * k * k : 1.5 - 0.07 * Math.abs(Math.sin((f.age - 0.85) * 9)) * Math.exp(-(f.age - 0.85) * 5), sink = smooth((f.age - 1.7) / 0.7);
        f.mesh.rotation.set(tilt, f.yaw, 0);
        f.mesh.position.y = field.height(f.t.x, f.t.z) + 0.1 - sink * 1.4;
        if (f.age > 2.5) {
          f.mesh.visible = false;
          fall.splice(fall.indexOf(f), 1);
          reconcile(last);
        }
      }
    },
    clear() {
      for (const mesh of falling) ink.cast.remove(mesh);
    },
  };
}
