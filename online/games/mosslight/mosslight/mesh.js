import * as T from 'three';

// The landscape and props use the same hand-painted sRGB palette. Bake
// face lighting into vertex colors so the whole hillside can be drawn in batches.
const colors = new Map();
export function rgb(hex) {
  if (typeof hex !== 'number') return hex;
  if (!colors.has(hex)) colors.set(hex, [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255]);
  return colors.get(hex);
}
export function tint(hex, light) {
  const c = rgb(hex);
  return [c[0] * light, c[1] * light, c[2] * light];
}
export function blend(a, b, t) {
  const ca = rgb(a),
    cb = rgb(b);
  return ca.map((x, i) => x + (cb[i] - x) * t);
}
export class Batch {
  constructor() {
    this.vertices = [];
    this.colors = [];
    this.sizes = [];
  }
  vert(p, c) {
    this.vertices.push(...p);
    this.colors.push(...rgb(c));
  }
  tri(a, b, c, one, two = one, three = one) {
    this.vert(a, one);
    this.vert(b, two);
    this.vert(c, three);
  }
  quad(a, b, c, d, one, two = one, three = one, four = one) {
    this.tri(a, b, c, one, two, three);
    this.tri(a, c, d, one, three, four);
  }
  dot(p, c, size) {
    this.vert(p, c);
    this.sizes.push(size);
  }
  box(x, y, z, w, h, d, c, yaw = 0) {
    const co = Math.cos(yaw),
      si = Math.sin(yaw);
    const corners = (dy) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([u, v]) => [x + (co * u * w + si * v * d) / 2, y + dy, z + (co * v * d - si * u * w) / 2]);
    const low = corners(-h / 2),
      high = corners(h / 2);
    this.quad(...high, c);
    this.quad(...low, tint(c, 0.52));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.quad(low[i], low[j], high[j], high[i], tint(c, [0.98, 0.68, 0.78, 0.9][i]));
    }
  }
  // Tapered pole or branch with a cap, between arbitrary points.
  pole(a, b, r, tip, c, n = 6) {
    const axis = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize();
    const side = axis
      .clone()
      .cross(Math.abs(axis.y) > 0.96 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0))
      .normalize();
    const up = side.clone().cross(axis);
    const point = (p, i, radius) => {
      const angle = (Math.PI * 2 * i) / n,
        x = radius * Math.cos(angle),
        y = radius * Math.sin(angle);
      return p.map((v, k) => v + x * side.getComponent(k) + y * up.getComponent(k));
    };
    for (let i = 0; i < n; i++) {
      const d = point(b, i, tip),
        e = point(b, i + 1, tip);
      this.quad(point(a, i, r), point(a, i + 1, r), e, d, tint(c, 0.82 + Math.sin((i * 6.28) / n) * 0.18));
      this.tri(d, e, b, c);
    }
  }
  // Irregular faceted ellipsoid, with warm crowns and cool shaded lower faces.
  clump(x, y, z, rx, ry, rz, c, rand, n = 7) {
    const phase = rand() * 6.28;
    const ring = (sy, r) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i * 6.283) / n + phase + sy * 0.5;
        const size = r * (0.84 + 0.27 * rand());
        return [x + rx * size * Math.cos(a), y + ry * (sy + rand() * 0.16), z + rz * size * Math.sin(a)];
      });
    const base = ring(-0.32, 1),
      top = ring(0.47, 0.86);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const lit = 0.8 + 0.1 * rand() - 0.11 * Math.sin((i * 6.283) / n + phase);
      this.tri([x, y - ry, z], base[i], base[j], tint(c, 0.6));
      this.quad(base[i], base[j], top[j], top[i], tint(c, lit));
      this.tri(top[i], top[j], [x, y + ry, z], tint(c, 0.96 + 0.11 * rand()));
    }
  }
  mount(parent, material) {
    const geometry = new T.BufferGeometry();
    if (this.tracked) this.positions = geometry;
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3));
    geometry.setAttribute('ink', new T.Float32BufferAttribute(this.colors, 3));
    if (this.sizes.length) geometry.setAttribute('diameter', new T.Float32BufferAttribute(this.sizes, 1));
    const obj = this.sizes.length ? new T.Points(geometry, material) : new T.Mesh(geometry, material);
    parent.add(obj);
    this.vertices = [];
    this.colors = [];
    this.sizes = [];
    return obj;
  }
}

// Preserve batching. Only store vertex ranges per interactive tree, and
// back up the positions for the few that are actually burned down.
export function trackProp(paint, t, build, ...batches) {
  const starts = batches.map((batch) => batch.vertices.length);
  build();
  const spans = [];
  batches.forEach((batch, i) => {
    const start = starts[i],
      end = batch.vertices.length;
    if (start === end) return;
    batch.tracked = true;
    spans.push({ batch, start, end });
  });
  (paint.groves ??= new Map()).set(t.id, spans);
}
