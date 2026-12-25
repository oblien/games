// Mesh helper for corals: tubes and sheets. From the original (moteur 31823 to 31909), names translated, code unchanged.
import { Float32BufferAttribute, InstancedBufferGeometry } from 'three';
import { TAU, clamp } from '../sim/reef.js';

const sub = (r, t) => [r[0] - t[0], r[1] - t[1], r[2] - t[2]],
  add = (r, t, e = 1) => [r[0] + t[0] * e, r[1] + t[1] * e, r[2] + t[2] * e],
  cross = (r, t) => [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]],
  unit = (r) => {
    const t = Math.hypot(...r) || 1;
    return [r[0] / t, r[1] / t, r[2] / t];
  };
class MeshBuilder {
  constructor() {
    ((this.p = []), (this.n = []), (this.c = []), (this.i = []));
  }
  v(t, e, n) {
    return (
      this.p.push(t[0], t[1], t[2]),
      this.n.push(e[0], e[1], e[2]),
      this.c.push(...n),
      this.p.length / 3 - 1
    );
  }
  tube(t, e, n, i, { bout: s = !0 } = {}) {
    const o = t.length;
    let a = unit(sub(t[1], t[0])),
      c = unit(cross(a, Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])),
      l = -1;
    for (let h = 0; h < o; h++) {
      ((a = unit(sub(t[Math.min(o - 1, h + 1)], t[Math.max(0, h - 1)]))),
        (c = unit(add(c, a, -(c[0] * a[0] + c[1] * a[1] + c[2] * a[2])))));
      const u = cross(a, c),
        f = this.p.length / 3,
        d = i(h / (o - 1)),
        p = Math.max(0, h - 1),
        v = Math.min(o - 1, h + 1),
        m = -(e[v] - e[p]) / (Math.hypot(...sub(t[v], t[p])) || 1);
      for (let g = 0; g <= n; g++) {
        const y = (g / n) * TAU,
          x = [0, 1, 2].map((_) => c[_] * Math.cos(y) + u[_] * Math.sin(y));
        this.v(add(t[h], x, e[h]), unit(add(x, a, m)), [...d, g / n]);
      }
      if (l >= 0)
        for (let g = 0; g < n; g++) this.i.push(l + g, l + g + 1, f + g, f + g, l + g + 1, f + g + 1);
      l = f;
    }
    if (s) {
      const h = i(1),
        u = this.v(add(t[o - 1], a, e[o - 1] * 0.8), a, [...h, 0]);
      for (let f = 0; f < n; f++) this.i.push(l + f, l + f + 1, u);
    }
  }
  nappe(t, e, n, i) {
    const s = this.p.length / 3,
      o = 0.001;
    for (let a = 0; a <= t; a++)
      for (let c = 0; c <= e; c++) {
        const l = a / t,
          h = c / e,
          u = clamp(l, o, 1 - o),
          f = clamp(h, o, 1 - o);
        this.v(n(l, h), unit(cross(sub(n(u, f + o), n(u, f - o)), sub(n(u + o, f), n(u - o, f)))), [...i(l, h), h]);
      }
    for (let a = 0; a < t; a++)
      for (let c = 0; c < e; c++) {
        const l = s + a * (e + 1) + c,
          h = l + e + 1;
        this.i.push(l, l + 1, h, l + 1, h + 1, h);
      }
  }
  geo() {
    const t = new InstancedBufferGeometry();
    return (
      t.setAttribute('position', new Float32BufferAttribute(this.p, 3)),
      t.setAttribute('normal', new Float32BufferAttribute(this.n, 3)),
      t.setAttribute('aC', new Float32BufferAttribute(this.c, 4)),
      t.setIndex(this.i),
      t
    );
  }
}
const bend = (r, t, e) => {
  const n = unit(cross(t, [r() - 0.5, r() - 0.5, r() - 0.5]));
  return unit(
    add(
      t.map((i) => i * Math.cos(e)),
      n,
      Math.sin(e),
    ),
  );
};

export { sub, add, cross, unit, MeshBuilder, bend };
