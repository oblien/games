import { ae as p, a2 as d, a3 as f } from './three.module-DmVVhVvg.js';
function v() {
  const a = { value: new p() };
  let r = 0,
    s = 0;
  return {
    flow: a,
    strength: 0,
    x: 0,
    z: 0,
    phase: 0,
    gust(e = 12) {
      r = Math.max(r, Math.min(1.3, Math.max(0, e / 12)));
    },
    update(e) {
      s += e;
      const o = Math.sin(s * 0.76) * 0.5 + Math.sin(s * 0.35 + 0.37) * 0.36 + Math.sin(s * 1.87) * 0.14,
        t = 0.21 + 0.74 * Math.max(0, o) + r;
      ((this.strength += (Math.min(1.55, t) - this.strength) * (1 - Math.exp(-e * 4))),
        (r *= Math.exp(-e * 0.8)),
        (this.x = 0.24 + 2.37 * this.strength),
        (this.z = (0.08 + 0.25 * Math.sin(s * 0.45 - 0.5)) * this.x),
        (this.phase += (1.69 + this.strength * 2.15) * e));
      const n = a.value;
      n.set(this.x, this.z, n.z + e * this.x, n.w + e * this.z);
    },
  };
}
function h(a, r, s, e) {
  const o = a.onBeforeCompile,
    t = a.customProgramCacheKey();
  return (
    (a.customProgramCacheKey = () => t + '|pass-' + s),
    (a.onBeforeCompile = (n, c) => {
      (o.call(a, n, c),
        (n.uniforms.passFlow = r.flow),
        (n.vertexShader =
          `uniform vec4 passFlow;
` +
          n.vertexShader.replace(
            '#include <begin_vertex>',
            `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 baseXZ = instanceMatrix[3].xz;
        vec2 vel = passFlow.xy;
        float ripple = dot(baseXZ, vec2(.46, .33)) - passFlow.z * 1.38;
        ${e}
      #endif
    `,
          )));
    }),
    a
  );
}
function u(a, r, s = null) {
  const e = `
    float h = max(0., position.y - .34);
    vec2 d = (.00285 * h * h) * (.82 + .25 * sin(ripple + h * .31)) * vel;
    transformed.xz += vec2(dot(d, instanceMatrix[0].xz), dot(d, instanceMatrix[2].xz));
  `,
    o = h(new d({ depthPacking: f }), r, 'tree', e),
    t = h(a, r, 'tree', e);
  if (s) {
    const n = t.onBeforeCompile,
      c = t.customProgramCacheKey();
    ((t.customProgramCacheKey = () => c + '|canopy'),
      (t.onBeforeCompile = (i, l) => {
        (n.call(t, i, l),
          (i.uniforms.canopyFocus = { value: s }),
          (i.vertexShader =
            `uniform vec3 canopyFocus;
varying vec3 sight;
` +
            i.vertexShader.replace(
              '#include <project_vertex>',
              `
          #include <project_vertex>
          vec3 aim = (viewMatrix * vec4(canopyFocus,1.)).xyz;
          sight = vec3(mvPosition.xy - aim.xy * (mvPosition.z/min(aim.z,-1.)), mvPosition.z - aim.z);
        `,
            )),
          (i.fragmentShader =
            `varying vec3 sight;
` +
            i.fragmentShader.replace(
              '#include <clipping_planes_fragment>',
              `
        #include <clipping_planes_fragment>
        float d = dot(sight.xy,sight.xy);
        if (sight.z > 0. && d < 5.76) {
          float coverage = (1.-smoothstep(1.45,5.76,d)) * smoothstep(0.,.65,sight.z);
          float threshold = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
          if (threshold < coverage) discard;
        }
      `,
            )));
      }));
  }
  return (n) => {
    const c = n(t);
    return (
      c.traverse((i) => {
        i.isInstancedMesh && i.castShadow && (i.customDepthMaterial = o);
      }),
      c
    );
  };
}
function m(a, r) {
  return h(
    a,
    r,
    'fire',
    `
    float h = position.y;
    float l = h * h * .37;
    vec2 crossWind = vel * .22 + vec2(.23, .12) * sin(ripple * 1.9 - 4.4*h);
    vec2 lean = vec2(dot(crossWind, instanceMatrix[0].xz), dot(crossWind, instanceMatrix[2].xz));
    transformed.xz *= vec2(.89, .74) * (1. - .16 * h);
    transformed.xz += lean * l / max(.001, length(instanceMatrix[0].xz));
    transformed.y *= 1.14 + .12 * sin(2. * ripple + h);
  `,
  );
}
function g(a, r, s) {
  return (e, o) => {
    for (const t of a) {
      const n = e - t.x,
        c = o - t.z;
      if (Math.abs(n * t.dx + c * t.dz) < 4.3 && Math.abs(n * t.dz - c * t.dx) < 3.24) return 'wood';
    }
    return r(e, o, 0) ? 'ice' : s(e, o) < 2.15 ? 'road' : 'snow';
  };
}
export { u as a, g as b, m as f, v as p };
