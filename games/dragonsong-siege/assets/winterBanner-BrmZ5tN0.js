import { ae as p, a2 as S, a3 as _, j as C } from './three.module-DmVVhVvg.js';
function H(e) {
  const m = { value: new p() },
    v = { value: new p() },
    d = { value: new p(1 / e.W, 1 / e.H, e.sign, 0) },
    y = `
    uniform vec4 wave, grid, cloth;
    float lift(vec2 p) {
      float d = abs(p.x) * cloth.x;
      vec2 angle = vec2(-4., -7.) * d + p.y * vec2(.45, .9);
      float z = dot(wave.xy, cos(angle)) + dot(wave.zw, sin(angle));
      return (z + cloth.w) * d * (.6 - .4 * p.y * cloth.y);
    }
  `,
    t = `
    vec2 low = max(position.xy - grid.xy, vec2(min(grid.z, 0.), -grid.w));
    vec2 high = min(position.xy + grid.xy, vec2(max(grid.z, 0.), 0.));
    float sx = (lift(vec2(high.x, position.y)) - lift(vec2(low.x, position.y))) / (high.x - low.x);
    float sy = (lift(vec2(position.x, high.y)) - lift(vec2(position.x, low.y))) / (high.y - low.y);
    objectNormal = normalize(vec3(-sx, -sy, 1.));
  `;
  function i(o, a) {
    const l = o.onBeforeCompile,
      s = o.customProgramCacheKey();
    ((o.customProgramCacheKey = () => s + '|winter-banner'),
      (o.onBeforeCompile = function (n, c) {
        (l.call(this, n, c),
          Object.assign(n.uniforms, { wave: m, grid: v, cloth: d }),
          (n.vertexShader =
            y +
            n.vertexShader.replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
 transformed.z = lift(position.xy);`,
            )),
          a ||
            (n.vertexShader = n.vertexShader.replace(
              '#include <beginnormal_vertex>',
              `#include <beginnormal_vertex>
` + t,
            )));
      }));
  }
  return (
    i(e.mesh.material, !1),
    (e.mesh.customDepthMaterial = new S({ depthPacking: _ })),
    i(e.mesh.customDepthMaterial, !0),
    (o, a) => {
      const l = o * 2.4 + e.seed,
        s = o * 3.9 + e.seed * 2,
        n = 0.34 * (1 + 0.88 * a),
        c = 0.1 * (1 + 0.88 * a);
      (m.value.set(n * Math.sin(l), c * Math.sin(s), n * Math.cos(l), c * Math.cos(s)),
        (d.value.w = 0.08 * a),
        v.value.set(e.W / e.nx, e.H / e.ny, e.sign * e.W, e.H));
    }
  );
}
function K(e, m) {
  const v = { value: new p() },
    d = (e.customDepthMaterial = new S({
      depthPacking: _,
      side: e.material.side,
      map: e.material.map,
      alphaTest: e.material.alphaTest,
    }));
  for (const t of [e.material, d]) {
    const i = t.onBeforeCompile,
      o = t.customProgramCacheKey();
    ((t.customProgramCacheKey = () => o + '|desert-cloth'),
      (t.onBeforeCompile = function (a, l) {
        (i.call(this, a, l),
          (a.uniforms.wave = v),
          (a.vertexShader =
            `uniform vec4 wave; attribute vec4 lift, slope;
` +
            a.vertexShader
              .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
 transformed += normal * dot(lift, wave);`,
              )
              .replace(
                '#include <beginnormal_vertex>',
                `#include <beginnormal_vertex>
 objectNormal = normalize(normal - vec3(normal.z,0.,-normal.x) * dot(slope, wave));`,
              )));
      }));
  }
  function y(t) {
    const [i, o] = t.userData.res,
      { position: a, normal: l } = t.attributes,
      s = new C(new Float32Array(a.count * 4), 4),
      n = new C(new Float32Array(a.count * 4), 4),
      c = new p(),
      f = new p();
    let h = 0;
    for (const r of m) {
      const [k, P, D] = r.at,
        [M, z] = r.dir;
      for (let w = 0; w <= o; w++) {
        const b = w / o,
          g = -b * r.H;
        for (let x = 0; x <= i; x++, h++) {
          const u = x / i,
            W = u * (0.6 + 0.4 * b) * r.amp,
            A = r.seed - 4 * u + g * 0.45,
            B = 2 * r.seed - 7 * u + g * 0.9;
          (f
            .set(0.34 * Math.cos(A), 0.34 * Math.sin(A), 0.1 * Math.cos(B), 0.1 * Math.sin(B))
            .multiplyScalar(W),
            f.toArray(s.array, 4 * h),
            x &&
              c
                .subVectors(f, c)
                .multiplyScalar(i / r.W)
                .toArray(n.array, 4 * h),
            c.copy(f),
            a.setXYZ(h, k + M * u * r.W, P + g - u * r.droop, D + z * u * r.W),
            l.setXYZ(h, -z, 0, M));
        }
      }
    }
    (t.setAttribute('lift', s), t.setAttribute('slope', n));
  }
  return (t) => {
    (e.geometry.attributes.lift || y(e.geometry),
      v.value.set(Math.sin(t * 2.4), Math.cos(t * 2.4), Math.sin(t * 3.9), Math.cos(t * 3.9)));
  };
}
export { K as d, H as w };
