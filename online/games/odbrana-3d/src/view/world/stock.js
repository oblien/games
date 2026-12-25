// Static scenery of one land: hundreds of small models become a few large tiles, two draw calls each (solid, foliage).
// Triangles that can never face the camera are left out of the picture, triangles that never face the sun out of the shadow map.
import { BufferAttribute, BufferGeometry } from 'three';
import { THIN } from './herd.js';

/** Typed array that grows */
class Grow {
  constructor(type, size = 4096) {
    this.a = new type(size);
    this.n = 0;
  }
  more(k) {
    if (this.n + k > this.a.length) {
      const b = new this.a.constructor(Math.max(this.a.length * 2, this.n + k));
      b.set(this.a);
      this.a = b;
    }
  }
  done() {
    return this.a.slice(0, this.n);
  }
}
const PITCH = [0.55, 0.73].map((p) => [Math.sin(p), Math.cos(p)]);

export class Stock {
  /** @param {{ tile?: number, suns?: number[][] }} o suns: directions of the light during the day */
  constructor({ tile = 560, suns = [[0.77, 1, -0.83]] } = {}) {
    this.tile = tile;
    this.suns = suns;
    this.tiles = new Map();
    this.triangles = { all: 0, seen: 0, shade: 0 };
  }
  bin(x, z) {
    const key = Math.floor(x / this.tile) + ',' + Math.floor(z / this.tile);
    let t = this.tiles.get(key);
    if (!t) this.tiles.set(key, (t = { position: new Grow(Float32Array), normal: new Grow(Int16Array), paint: new Grow(Uint8Array), solid: new Grow(Uint32Array), leaf: new Grow(Uint32Array), shade: new Grow(Uint32Array), n: 0 }));
    return t;
  }
  /** @param {object} b a filled geometry builder (Rd) */
  add(b) {
    const v = b.vertices, m = b.normals, c = b.colors, maps = new Map(), count = v.length / 3, { suns } = this;
    let last = null, map = null;
    const vertex = (t, i) => {
      if (map[i] >= 0) return map[i];
      const { position: p, normal: n, paint: q } = t;
      p.more(3);
      n.more(4);
      q.more(4);
      for (let k = 0; k < 3; k++) {
        p.a[p.n + k] = v[i * 3 + k];
        n.a[n.n + k] = Math.round(b.normals[i * 3 + k] * 32767);
      }
      for (let k = 0; k < 4; k++) q.a[q.n + k] = c[i * 4 + k];
      p.n += 3;
      n.n += 4;
      q.n += 4;
      return (map[i] = t.n++);
    };
    const run = (order, leaf) => {
      for (let i = 0; i < order.length; i += 3) {
        const p = order[i], q = order[i + 1], r = order[i + 2], P = p * 3, Q = q * 3, R = r * 3;
        const ax = v[Q] - v[P], ay = v[Q + 1] - v[P + 1], az = v[Q + 2] - v[P + 2], bx = v[R] - v[P], by = v[R + 1] - v[P + 1], bz = v[R + 2] - v[P + 2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (l < 1e-6) continue;
        const thin = leaf || THIN.has(c[p * 4 + 3]);
        let seen = thin, shade = thin;
        if (!thin) {
          // the winding is not always right in the original models, their normals are: a triangle counts if one of the four says yes
          for (const [s, k] of PITCH) seen ||= ny * s + nz * k > -0.02 * l || m[P + 1] * s + m[P + 2] * k > 0 || m[Q + 1] * s + m[Q + 2] * k > 0 || m[R + 1] * s + m[R + 2] * k > 0;
          for (const s of suns) shade ||= nx * s[0] + ny * s[1] + nz * s[2] > 0 || m[P] * s[0] + m[P + 1] * s[1] + m[P + 2] * s[2] > 0;
        }
        this.triangles.all++;
        if (!seen && !shade) continue;
        const t = this.bin((v[P] + v[Q] + v[R]) / 3, (v[P + 2] + v[Q + 2] + v[R + 2]) / 3);
        if (t !== last) {
          map = maps.get(t);
          if (!map) maps.set(t, (map = new Int32Array(count).fill(-1)));
          last = t;
        }
        const x = vertex(t, p), y = vertex(t, q), z = vertex(t, r);
        for (const list of [seen ? (leaf ? t.leaf : t.solid) : null, shade ? t.shade : null]) {
          if (!list) continue;
          list.more(3);
          list.a[list.n++] = x;
          list.a[list.n++] = y;
          list.a[list.n++] = z;
        }
        if (seen) this.triangles.seen++;
        if (shade) this.triangles.shade++;
      }
    };
    run(b.order, false);
    if (b.cutouts.length) run(b.cutouts, true);
  }
  /** One step per tile. @returns {Generator<void, {picture: BufferGeometry, shade: BufferGeometry}[]>} */
  *finish() {
    const out = [];
    for (const t of this.tiles.values()) {
      const attributes = { position: new BufferAttribute(t.position.done(), 3), normal: new BufferAttribute(t.normal.done(), 4, true), paint: new BufferAttribute(t.paint.done(), 4, true) };
      const make = (index) => {
        const g = new BufferGeometry();
        for (const [k, a] of Object.entries(attributes)) g.setAttribute(k, a);
        g.setIndex(new BufferAttribute(t.n < 65536 ? new Uint16Array(index) : index, 1));
        return g;
      };
      const both = new Uint32Array(t.solid.n + t.leaf.n);
      both.set(t.solid.done());
      both.set(t.leaf.done(), t.solid.n);
      const picture = make(both), shade = make(t.shade.done());
      picture.addGroup(0, t.solid.n, 0);
      if (t.leaf.n) picture.addGroup(t.solid.n, t.leaf.n, 1);
      picture.computeBoundingSphere();
      shade.boundingSphere = picture.boundingSphere;
      out.push({ picture, shade });
      yield;
    }
    this.tiles.clear();
    return out;
  }
}
