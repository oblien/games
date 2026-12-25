import { k as K, j as b, f as R, aZ as O, a as T, h as _, V as q } from './three.module-DmVVhVvg.js';
import { g as H } from './toon-mYFpz2Z5.js';
function N(Y, s, V, p, v, $, E) {
  const a = new K(),
    l = s.reduce((e, n) => e + n.count + 1, 0),
    r = new b(new Float32Array(l * 12), 3).setUsage(R),
    i = new b(new Float32Array(l * 8), 2).setUsage(R),
    A = new b(new Float32Array(l * 12), 3),
    X = [];
  for (let e = 0; e < l * 4; e += 4) {
    for (let n = 0; n < 4; n++) A.setY(e + n, 1);
    X.push(e, e + 1, e + 2, e, e + 2, e + 3);
  }
  (a.setAttribute('position', r), a.setAttribute('normal', A), a.setAttribute('uv', i), a.setIndex(X));
  const m = new O({ map: V, gradientMap: H });
  ((m.onBeforeCompile = (e) => {
    e.fragmentShader = e.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      vec2 tile = fract(vMapUv * vec2(${p.toFixed(1)}, ${v.toFixed(1)}));
      vec2 seam = min(tile, 1.0 - tile);
      totalEmissiveRadiance *= 0.035 + 1.0 - smoothstep(0.012, 0.043, min(seam.x, seam.y));
    `,
    );
  }),
    (m.customProgramCacheKey = () => Y));
  const d = new T(a, m);
  ((d.name = Y),
    (d.receiveShadow = !0),
    (d.renderOrder = 0.6),
    (a.boundingSphere = new _(
      new q(),
      Math.max(
        ...s.map(
          (e) =>
            Math.max(Math.hypot(e.x, e.z), Math.hypot(e.x + e.dx * e.length, e.z + e.dz * e.length)) + e.half,
        ),
      ),
    )));
  const y = new Int16Array(s.length);
  function M(e, n) {
    let o = 0;
    for (let c = 0; c < s.length; c++) {
      const t = s[c],
        S = y[c] + (e ? t.steps(e) * n : 0),
        U = -Math.floor(S) - 1,
        u = -t.dz * t.half,
        f = t.dx * t.half;
      for (let h = U; h <= U + t.count; h++) {
        const g = (h + S) * t.size + 0.06,
          z = t.size - 0.12,
          x = Math.max(0, g),
          w = Math.min(t.length, g + z);
        if (w <= x) continue;
        const F = t.x + t.dx * x,
          Z = t.z + t.dz * x,
          B = t.x + t.dx * w,
          D = t.z + t.dz * w;
        (r.setXYZ(o, F - u, 0.035, Z - f),
          r.setXYZ(o + 1, F + u, 0.035, Z + f),
          r.setXYZ(o + 2, B + u, 0.035, D + f),
          r.setXYZ(o + 3, B - u, 0.035, D - f));
        const G = ((h % t.count) + t.count) % t.count,
          j = (c + 3 * G) % $,
          k = (j + 0.006) / p,
          C = (j + 0.994) / p,
          I = 1 - (0.994 - (0.988 * (x - g)) / z) / v,
          P = 1 - (0.994 - (0.988 * (w - g)) / z) / v;
        (i.setXY(o, k, I), i.setXY(o + 1, C, I), i.setXY(o + 2, C, P), i.setXY(o + 3, k, P), (o += 4));
      }
    }
    (a.setDrawRange(0, (o / 4) * 6), (r.needsUpdate = i.needsUpdate = !0));
  }
  return (
    M(null, 0),
    {
      mesh: d,
      pose: M,
      settle(e) {
        for (let n = 0; n < s.length; n++) y[n] = (y[n] + s[n].steps(e)) % s[n].count;
        M(null, 0);
      },
      light(e) {
        m.emissive.copy(E).multiplyScalar(0.72 * e);
      },
    }
  );
}
export { N as b };
