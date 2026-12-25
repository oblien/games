import {
  F,
  j as U,
  k as Z,
  I as _,
  V as b
} from './three.module-DmVVhVvg.js';

function P(e) {
  let s = 0,
    n = -1 / 0,
    i = -1 / 0,
    t = 1 / 0,
    c = -1 / 0;
  for (let l = 0; l < e.count; l++) {
    const r = e.getX(l),
      f = e.getY(l),
      o = e.getZ(l),
      u = Math.sqrt(r * r + o * o);
    ((s = Math.max(s, u)),
      (n = Math.max(n, u + 0.5 * f)),
      (i = Math.max(i, u - f)),
      (t = Math.min(t, f)),
      (c = Math.max(c, f)));
  }
  const d = new Float64Array(6);
  let h;
  return {
    prepare(l) {
      h = l.planes;
      for (let r = 0; r < 6; r++) {
        const {
          x: f,
          y: o,
          z: u
        } = h[r].normal,
          a = Math.sqrt(f * f + u * u);
        d[r] =
          o >= a * 0.5 ?
          n * a + c * (o - 0.5 * a) :
          o >= 0 ?
          s * (a - 2 * o) + n * (2 * o) :
          o >= -a ?
          s * (a + o) - i * o :
          i * a + t * (o + a);
      }
    },
    intersects(l) {
      const r = l.elements,
        f = r[12],
        o = r[13],
        u = r[14],
        a = r[5];
      for (let m = 0; m < 6; m++) {
        const x = h[m],
          p = x.normal;
        if (p.x * f + p.y * o + p.z * u + x.constant + a * d[m] < -0.002) return !1;
      }
      return !0;
    },
  };
}

function W(e, s, n = new F()) {
  const i = s.planes[5].normal;
  if (i.y >= -0.01) return null;
  for (let t = 0; t < 6; t++) {
    const c = n.planes[t].copy(e.planes[t]),
      d = Math.max(0, c.normal.dot(i) / -i.y);
    ((c.normal.y += d), (c.constant += 3 * d + 1.5));
  }
  return n;
}
const w = 6,
  M = (2 * Math.PI) / w,
  I = Math.cos(M / 2),
  C = Math.sin(M / 2),
  S = 0.32,
  v = 0.8,
  R = 2.5,
  B = 12,
  O = 80;

function T(e) {
  const {
    index: s,
    attributes: {
      position: n
    },
    userData: {
      bodyCount: i
    },
  } = e,
  t = new b(),
    c = new b(),
    d = new b(),
    h = Array.from({
      length: w * 2
    }, (r, f) => ({
      x: Math.cos((f % w) * M),
      z: Math.sin((f % w) * M),
      indices: [],
    })),
    l = [];
  for (let r = 0; r < s.count; r += 3) {
    const f = s.getX(r),
      o = s.getX(r + 1),
      u = s.getX(r + 2);
    (t.fromBufferAttribute(n, f), c.fromBufferAttribute(n, o), d.fromBufferAttribute(n, u));
    const a = c.sub(t).cross(d.sub(t)).normalize();
    r < i && a.y < 0.58 && l.push(f, o, u);
    const m = Math.sqrt(a.x * a.x + a.z * a.z),
      x = a.dot(t),
      p = a.y - x / (x > 0 ? O : B),
      k = p * (p > 0 ? v : S),
      D = p * (p > 0 ? R : v);
    for (let g = 0; g < w; g++) {
      const y = h[g],
        z = a.x * y.x + a.z * y.z,
        A = z >= m * I ? m : z * I + Math.abs(a.x * y.z - a.z * y.x) * C;
      (A + k >= -0.002 && y.indices.push(f, o, u), A + D >= -0.002 && h[g + w].indices.push(f, o, u));
    }
  }
  return {
    views: h,
    shadow: l
  };
}

function X(e, s) {
  const n = s.elements,
    i = e[12] - n[12],
    t = e[14] - n[14],
    c = e[13] - n[13],
    d = Math.sqrt(i * i + t * t);
  if (c < B * n[5] || c > O * n[5] || c < S * d || c > R * d) return w * 2;
  const h = Math.atan2(n[8] * i + n[10] * t, n[0] * i + n[2] * t);
  return ((Math.round(h / M) + w) % w) + (c < v * d ? 0 : w);
}

function E(e) {
  const s = e.geometry,
    {
      views: n,
      shadow: i
    } = T(s),
    t = s.index.count,
    c = new s.index.array.constructor(t + i.length);
  (c.set(s.index.array), c.set(i, t), s.setIndex(new U(c, 1)), s.setDrawRange(0, t));
  const d = e.onBeforeShadow,
    h = e.onAfterShadow;
  ((e.onBeforeShadow = function(...l) {
      var r;
      (d.apply(this, l),
        ((r = l[3]) == null ? void 0 : r.matrixWorld.elements[9]) > 0.82 && s.setDrawRange(t, i.length));
    }),
    (e.onAfterShadow = function(...l) {
      (h.apply(this, l), s.setDrawRange(0, t));
    }),
    n.push({
      indices: null
    }));
  for (const l of n) {
    const r = new Z();
    for (const [o, u] of Object.entries(s.attributes)) r.setAttribute(o, u);
    (l.indices ? r.setIndex(l.indices) : (r.setIndex(s.index), r.setDrawRange(0, t)), (l.indices = null));
    const f = (l.mesh = new _(r, e.material, e.count));
    ((f.receiveShadow = e.receiveShadow),
      (f.renderOrder = e.renderOrder),
      (f.layers.mask = e.layers.mask),
      (f.matrixAutoUpdate = f.frustumCulled = f.visible = !1),
      (f.count = 0),
      (l.slots = []),
      e.parent.add(f));
  }
  return (l, r) => {
    for (const o of n)((o.mesh.visible = !1), (o.mesh.count = 0), (o.dirty = !1));
    if (!(l != null && l.isPerspectiveCamera) || !r.length) return;
    const f = l.matrixWorld.elements;
    for (const o of r) {
      const u = n[X(f, o.matrix)],
        a = u.mesh,
        m = a.count++;
      u.slots[m] !== o &&
        ((u.slots[m] = o), a.setMatrixAt(m, o.matrix), o.color && a.setColorAt(m, o.color), (u.dirty = !0));
    }
    for (const o of n) {
      const u = o.mesh;
      if (((u.visible = u.count > 0), o.dirty))
        for (const a of [u.instanceMatrix, u.instanceColor])
          a && (a.clearUpdateRanges(), a.addUpdateRange(0, u.count * a.itemSize), (a.needsUpdate = !0));
    }
    e.count = 0;
  };
}
const q = 1.5,
  V = {
    hoason: 1.25
  },
  L = (e) => V[e] ?? q;

function Q(e, s) {
  return Math.min(2, Math.max(0.5, e + Math.sign(s) * 0.08));
}

function G(e, s, n, i) {
  const t = n.matrixWorldInverse.elements,
    c = -(t[2] * i.x + t[6] * i.y + t[10] * i.z + t[14]),
    d = Math.max(0, c - 42);
  return (s.color.copy(e.color), (s.near = e.near + d), (s.far = e.far + d), s);
}

function Y(e) {
  const s = e === 'lamdu',
    n = s ? 0 : Math.SQRT1_2,
    i = s ? 1 : Math.SQRT1_2;
  return {
    downX: n,
    downZ: i,
    yaw: Math.atan2(n, i),
    right: (t, c) => i * t - n * c,
    down: (t, c) => n * t + i * c,
    move(t, c, d) {
      const h = Math.hypot(c, d) || 1;
      ((t.x = (i * c - n * d) / h), (t.z = (-n * c - i * d) / h));
    },
  };
}
export {
  L as a, Y as b, G as c, E as d, P as p, W as s, Q as w
};