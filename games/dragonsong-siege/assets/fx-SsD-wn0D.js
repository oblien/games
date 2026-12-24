import {
  V as T,
  b as M,
  P as j,
  e as H,
  c as E,
  a9 as K,
  a as w,
  I,
  D as k,
  b5 as q,
  f as B,
  k as W,
  ao as F,
  h as $,
  q as b,
  A as S,
  ap as X,
  aH as Z,
  aC as Y,
  b0 as J,
  aI as Q,
  as as tt,
  n as et,
  E as U,
  aa as st,
  i as it,
  j as P,
} from './three.module-DmVVhVvg.js';
const C = `
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.,0.)), f.x), mix(hash21(i + vec2(0.,1.)), hash21(i + vec2(1.,1.)), f.x), f.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }
`;
new T();
new M();
class L {
  constructor(t, e, i) {
    ((this.max = e),
      (this.n = 0),
      (this.vertices = new q(new Float32Array(e * 8), 8).setUsage(B)),
      (this.vel = new Float32Array(e * 3)),
      (this.life = new Float32Array(e)),
      (this.maxLife = new Float32Array(e)),
      (this.s0 = new Float32Array(e)),
      (this.s1 = new Float32Array(e)),
      (this.c0 = new Float32Array(e * 3)),
      (this.c1 = new Float32Array(e * 3)),
      (this.a0 = new Float32Array(e)),
      (this.drag = new Float32Array(e)),
      (this.grav = new Float32Array(e)),
      (this.floor = new Float32Array(e)));
    const a = new W();
    (a.setAttribute('position', new F(this.vertices, 3, 0)),
      a.setAttribute('psize', new F(this.vertices, 1, 3)),
      a.setAttribute('pcolor', new F(this.vertices, 4, 4)),
      a.setDrawRange(0, 0),
      (a.boundingSphere = new $(new T(), 1e6)),
      (this.uniforms = { uScale: { value: 600 }, uMax: { value: 4096 } }),
      (this.keep = 1),
      (this.lastN = 0));
    const s = new b({
      uniforms: this.uniforms,
      transparent: !0,
      depthWrite: !1,
      blending: i ? S : X,
      vertexShader: `
        attribute vec4 pcolor; attribute float psize; uniform float uScale; uniform float uMax; varying vec4 vColor;
        void main(){
          vColor = pcolor;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(psize * uScale / -mv.z, 1.0, uMax);
        }`,
      fragmentShader: i
        ? 'varying vec4 vColor; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 1.6); a += 0.6 * pow(max(0.0, 1.0 - d * 2.5), 2.0); gl_FragColor = vec4(vColor.rgb * a * vColor.a, 1.0); }'
        : 'varying vec4 vColor; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.15, d); gl_FragColor = vec4(vColor.rgb, vColor.a * a); }',
    });
    ((this.points = new Z(a, s)),
      (this.points.frustumCulled = !1),
      (this.points.renderOrder = i ? 20 : 10),
      t.add(this.points),
      (this.geo = a));
  }
  emit(t, e, i, a, s, r, o, n, h, l, u, c = 1, m = 0, v = 0, p = 0) {
    if (this.n >= this.max || (this.keep < 1 && Math.random() > this.keep)) return;
    const d = this.n++,
      g = d * 3;
    (this.geo.attributes.position.setXYZ(d, t, e, i),
      (this.vel[g] = a),
      (this.vel[g + 1] = s),
      (this.vel[g + 2] = r),
      (this.life[d] = o),
      (this.maxLife[d] = o),
      (this.s0[d] = n),
      (this.s1[d] = h),
      (this.c0[g] = l[0]),
      (this.c0[g + 1] = l[1]),
      (this.c0[g + 2] = l[2]),
      (this.c1[g] = u[0]),
      (this.c1[g + 1] = u[1]),
      (this.c1[g + 2] = u[2]),
      (this.a0[d] = c),
      (this.drag[d] = m),
      (this.grav[d] = v),
      (this.floor[d] = p));
  }
  _move(t, e) {
    const i = t * 3,
      a = e * 3,
      s = this.vertices.array;
    ((s[e * 8] = s[t * 8]), (s[e * 8 + 1] = s[t * 8 + 1]), (s[e * 8 + 2] = s[t * 8 + 2]));
    for (let r = 0; r < 3; r++)
      ((this.vel[a + r] = this.vel[i + r]),
        (this.c0[a + r] = this.c0[i + r]),
        (this.c1[a + r] = this.c1[i + r]));
    ((this.life[e] = this.life[t]),
      (this.maxLife[e] = this.maxLife[t]),
      (this.s0[e] = this.s0[t]),
      (this.s1[e] = this.s1[t]),
      (this.a0[e] = this.a0[t]),
      (this.drag[e] = this.drag[t]),
      (this.grav[e] = this.grav[t]),
      (this.floor[e] = this.floor[t]));
  }
  update(t) {
    const { vel: e, life: i, maxLife: a, vertices: s } = this,
      r = s.array;
    for (let n = 0; n < this.n; n++) {
      if (((i[n] -= t), i[n] <= 0)) {
        (this.n--, n < this.n && (this._move(this.n, n), n--));
        continue;
      }
      const h = n * 3,
        l = n * 8,
        u = Math.exp(-this.drag[n] * t);
      ((e[h] *= u),
        (e[h + 1] *= u),
        (e[h + 2] *= u),
        (e[h + 1] -= this.grav[n] * t),
        (r[l] += e[h] * t),
        (r[l + 1] += e[h + 1] * t),
        (r[l + 2] += e[h + 2] * t),
        this.floor[n] > 0 &&
          r[l + 1] < 0.05 &&
          e[h + 1] < 0 &&
          ((r[l + 1] = 0.05), (e[h + 1] *= -0.45), (e[h] *= 0.6), (e[h + 2] *= 0.6)));
      const c = 1 - i[n] / a[n];
      ((r[l + 3] = this.s0[n] + (this.s1[n] - this.s0[n]) * c),
        (r[l + 4] = this.c0[h] + (this.c1[h] - this.c0[h]) * c),
        (r[l + 5] = this.c0[h + 1] + (this.c1[h + 1] - this.c0[h + 1]) * c),
        (r[l + 6] = this.c0[h + 2] + (this.c1[h + 2] - this.c0[h + 2]) * c));
      const m = Math.min(1, c * 12) * (1 - c * c);
      r[l + 7] = this.a0[n] * m;
    }
    const o = this.n;
    ((this.points.visible = o > 0),
      !(o === 0 && this.lastN === 0) &&
        ((this.lastN = o),
        this.geo.setDrawRange(0, o),
        o && (s.clearUpdateRanges(), s.addUpdateRange(0, o * 8), (s.needsUpdate = !0))));
  }
}
class at {
  constructor(t, e) {
    this.max = e;
    const i = new Y(0.5, 0),
      a = new J({ color: 7366492, roughness: 0.95, metalness: 0, flatShading: !0 });
    ((this.mesh = new I(i, a, e)),
      (this.mesh.castShadow = !0),
      (this.mesh.frustumCulled = !1),
      (this.mesh.visible = !1),
      (this.matFull = a),
      (this.matLite = new Q({ color: 7366492, flatShading: !0 })),
      this.mesh.instanceMatrix.setUsage(B),
      (this.p = new Float32Array(e * 3)),
      (this.v = new Float32Array(e * 3)),
      (this.rot = new Float32Array(e * 3)),
      (this.spin = new Float32Array(e * 3)),
      (this.scale = new Float32Array(e)),
      (this.life = new Float32Array(e)),
      (this.cursor = 0),
      (this.d = new tt()),
      this.d.scale.setScalar(0),
      this.d.updateMatrix());
    for (let s = 0; s < e; s++) this.mesh.setMatrixAt(s, this.d.matrix);
    ((this.active = 0), t.add(this.mesh));
  }
  spawn(t, e, i, a, s, r, o, n) {
    const h = this.cursor;
    this.cursor = (this.cursor + 1) % this.max;
    const l = h * 3;
    ((this.p[l] = t),
      (this.p[l + 1] = e),
      (this.p[l + 2] = i),
      (this.v[l] = a),
      (this.v[l + 1] = s),
      (this.v[l + 2] = r),
      (this.rot[l] = Math.random() * 6),
      (this.rot[l + 1] = Math.random() * 6),
      (this.rot[l + 2] = Math.random() * 6),
      (this.spin[l] = (Math.random() - 0.5) * 14),
      (this.spin[l + 1] = (Math.random() - 0.5) * 14),
      (this.spin[l + 2] = (Math.random() - 0.5) * 14),
      (this.scale[h] = o),
      (this.life[h] = n));
  }
  update(t) {
    let e = 0;
    const i = this.d;
    for (let a = 0; a < this.max; a++) {
      if (this.life[a] <= 0) continue;
      const s = a * 3;
      if (((this.life[a] -= t), this.life[a] <= 0)) continue;
      ((this.v[s + 1] -= 32 * t),
        (this.p[s] += this.v[s] * t),
        (this.p[s + 1] += this.v[s + 1] * t),
        (this.p[s + 2] += this.v[s + 2] * t));
      const r = this.scale[a] * 0.4;
      (this.p[s + 1] < r &&
        this.v[s + 1] < 0 &&
        ((this.p[s + 1] = r),
        (this.v[s + 1] *= -0.38),
        (this.v[s] *= 0.62),
        (this.v[s + 2] *= 0.62),
        (this.spin[s] *= 0.6),
        (this.spin[s + 1] *= 0.6),
        (this.spin[s + 2] *= 0.6),
        Math.abs(this.v[s + 1]) < 1.2 && (this.v[s + 1] = 0)),
        (this.rot[s] += this.spin[s] * t),
        (this.rot[s + 1] += this.spin[s + 1] * t),
        (this.rot[s + 2] += this.spin[s + 2] * t));
      const o = this.scale[a] * Math.min(1, this.life[a] / 0.4);
      (i.position.set(this.p[s], this.p[s + 1], this.p[s + 2]),
        i.rotation.set(this.rot[s], this.rot[s + 1], this.rot[s + 2]),
        i.scale.setScalar(o),
        i.updateMatrix(),
        this.mesh.setMatrixAt(e++, i.matrix));
    }
    if (((this.mesh.count = e), e)) {
      const a = this.mesh.instanceMatrix;
      (a.clearUpdateRanges(), a.addUpdateRange(0, e * 16), (a.needsUpdate = !0));
    }
    ((this.active = e ? 1 : 0), (this.mesh.visible = e > 0));
  }
}
const x = new j(1, 1).rotateX(-Math.PI / 2),
  R = new H(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2),
  N = new E(1, 1, 1, 32, 8, !0).translate(0, 0.5, 0);
function nt() {
  const t = document.createElement('canvas');
  t.width = t.height = 512;
  const e = t.getContext('2d');
  (e.clearRect(0, 0, 512, 512), (e.lineCap = 'round'), (e.strokeStyle = '#fff'));
  const i = (r, o, n, h, l, u) => {
      let c = Math.max(3, Math.floor(h / 14));
      for (let m = 0; m < c; m++) {
        const v = r + Math.cos(n) * 14,
          p = o + Math.sin(n) * 14;
        ((e.lineWidth = Math.max(0.6, l * (1 - m / c))),
          e.beginPath(),
          e.moveTo(r, o),
          e.lineTo(v, p),
          e.stroke(),
          (r = v),
          (o = p),
          (n += (Math.random() - 0.5) * 0.7),
          u > 0 &&
            Math.random() < 0.22 &&
            i(
              r,
              o,
              n + (Math.random() < 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.6),
              h * 0.45 * (1 - m / c) + 20,
              l * 0.6,
              u - 1,
            ));
      }
    },
    a = 15;
  for (let r = 0; r < a; r++) {
    const o = (r / a) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
    i(
      512 / 2 + Math.cos(o) * 6,
      512 / 2 + Math.sin(o) * 6,
      o,
      150 + Math.random() * 90,
      7 + Math.random() * 3,
      2,
    );
  }
  for (let r = 40; r < 200; r += 38 + Math.random() * 20)
    for (let o = 0; o < 7; o++) {
      const n = Math.random() * Math.PI * 2;
      ((e.lineWidth = 1.2 + Math.random() * 1.8),
        e.beginPath(),
        e.arc(512 / 2, 512 / 2, r + (Math.random() - 0.5) * 10, n, n + 0.25 + Math.random() * 0.45),
        e.stroke());
    }
  const s = new et(t);
  return ((s.anisotropy = 4), s);
}
function rt() {
  const f = [],
    t = (n, h, l, u, c) => {
      const m = new it();
      return (
        m.moveTo(n + c, h),
        m.lineTo(n + l - c, h),
        m.quadraticCurveTo(n + l, h, n + l, h + c),
        m.lineTo(n + l, h + u - c),
        m.quadraticCurveTo(n + l, h + u, n + l - c, h + u),
        m.lineTo(n + c, h + u),
        m.quadraticCurveTo(n, h + u, n, h + u - c),
        m.lineTo(n, h + c),
        m.quadraticCurveTo(n, h, n + c, h),
        m
      );
    };
  f.push(t(-0.3, -0.5, 0.6, 0.56, 0.16));
  const e = 0.125,
    i = 0.03,
    a = [0.4, 0.5, 0.46, 0.34];
  for (let n = 0; n < 4; n++) f.push(t(-0.3 + n * (e + i) + 0.012, -0.02, e, a[n] + 0.06, 0.06));
  const s = new U(f, {
      depth: 0.12,
      bevelEnabled: !0,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 6,
    }),
    r = new U([t(-0.07, 0, 0.14, 0.36, 0.065)], {
      depth: 0.12,
      bevelEnabled: !0,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 6,
    });
  (r.rotateZ(-0.95), r.translate(0.27, -0.36, 0));
  const o = ot([s, r]);
  return (o.translate(0, 0.05, -0.06), o.computeVertexNormals(), o);
}
function ot(f) {
  let t = 0;
  const e = f.map((n) => {
      const h = n.index ? n.toNonIndexed() : n;
      return ((t += h.attributes.position.count), h);
    }),
    i = new Float32Array(t * 3),
    a = new Float32Array(t * 3),
    s = new Float32Array(t * 2);
  let r = 0;
  for (const n of e)
    (i.set(n.attributes.position.array, r * 3),
      n.attributes.normal && a.set(n.attributes.normal.array, r * 3),
      n.attributes.uv && s.set(n.attributes.uv.array, r * 2),
      (r += n.attributes.position.count));
  const o = new W();
  return (
    o.setAttribute('position', new P(i, 3)),
    o.setAttribute('normal', new P(a, 3)),
    o.setAttribute('uv', new P(s, 2)),
    o
  );
}
function D() {
  return new b({
    uniforms: {
      uColor: { value: new M(3, 2, 0.6) },
      uR: { value: 0.1 },
      uW: { value: 0.12 },
      uAlpha: { value: 1 },
      uSeed: { value: 0 },
    },
    transparent: !0,
    depthWrite: !1,
    blending: S,
    side: k,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 uColor; uniform float uR, uW, uAlpha, uSeed; varying vec2 vUv;
      ${C}
      void main(){
        vec2 p = vUv - 0.5; float d = length(p) * 2.0; float ang = atan(p.y, p.x);
        float n = fbm(vec2(ang * 5.0 + uSeed, d * 6.0 - uSeed));
        float edge = uR + (n - 0.5) * uW * 0.8;
        float a = smoothstep(edge - uW, edge, d) * smoothstep(edge + uW * 0.35, edge, d);
        float inner = smoothstep(edge - uW * 3.5, edge, d) * step(d, edge) * 0.25 * n;
        float m = (a + inner) * uAlpha;
        gl_FragColor = vec4(uColor * m, 1.0);
      }`,
  });
}
function V() {
  return new b({
    uniforms: { uColor: { value: new M(3, 2, 0.6) }, uAlpha: { value: 1 }, uTime: { value: 0 } },
    transparent: !0,
    depthWrite: !1,
    blending: S,
    side: k,
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uAlpha, uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      ${C}
      void main(){
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float n = fbm(vec2(atan(vP.z, vP.x) * 4.0, vP.y * 5.0 - uTime * 3.0));
        float base = smoothstep(0.0, 0.25, vP.y);
        gl_FragColor = vec4(uColor * (f * (0.55 + n * 0.9)) * uAlpha * (0.35 + 0.65 * base), 1.0);
      }`,
  });
}
function _(f) {
  return new b({
    uniforms: {
      map: { value: f },
      uHot: { value: new M(4, 1.6, 0.25) },
      uHeat: { value: 1 },
      uAlpha: { value: 1 },
      uReveal: { value: 1 },
    },
    transparent: !0,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -3,
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform sampler2D map; uniform vec3 uHot; uniform float uHeat, uAlpha, uReveal; varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float m = texture2D(map, vUv).a * step(d, uReveal);
        float scorch = smoothstep(0.95, 0.1, d) * 0.62 * step(d, uReveal + 0.1);
        float heat = uHeat * (1.0 - d * 0.55);
        vec3 crackCol = mix(vec3(0.015, 0.012, 0.01), uHot, clamp(heat, 0.0, 1.0));
        vec3 col = mix(vec3(0.03, 0.025, 0.02), crackCol, m);
        float a = max(m, scorch) * uAlpha;
        gl_FragColor = vec4(col, a);
      }`,
  });
}
function G() {
  return new b({
    uniforms: { uColor: { value: new M(3, 2.2, 0.8) }, uAlpha: { value: 1 }, uTime: { value: 0 } },
    transparent: !0,
    depthWrite: !1,
    blending: S,
    side: k,
    vertexShader: `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uAlpha, uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      ${C}
      void main(){
        float facing = pow(abs(dot(normalize(vN), normalize(vV))), 1.4);
        float streak = 0.45 + 0.9 * fbm(vec2(vUv.x * 28.0, vUv.y * 3.0 - uTime * 4.0));
        float vert = pow(1.0 - vUv.y, 1.3) * smoothstep(0.0, 0.03, vUv.y);
        gl_FragColor = vec4(uColor * facing * streak * vert * uAlpha, 1.0);
      }`,
  });
}
function z() {
  return new b({
    uniforms: {
      uColor: { value: new M(3, 0.4, 0.2) },
      uFill: { value: 0 },
      uAlpha: { value: 1 },
      uTime: { value: 0 },
    },
    transparent: !0,
    depthWrite: !1,
    blending: S,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexShader:
      'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 uColor; uniform float uFill, uAlpha, uTime; varying vec2 vUv;
      void main(){
        vec2 p = vUv - 0.5; float d = length(p) * 2.0; float ang = atan(p.y, p.x);
        float rim = smoothstep(0.9, 0.97, d) * smoothstep(1.0, 0.975, d);
        float fill = step(d, uFill) * 0.16 + smoothstep(uFill - 0.08, uFill, d) * step(d, uFill) * 0.5;
        float dash = step(0.5, fract(ang * 3.8197 + uTime * 0.6)) * smoothstep(0.78, 0.8, d) * smoothstep(0.86, 0.84, d) * 0.6;
        float inner = smoothstep(0.42, 0.45, d) * smoothstep(0.48, 0.45, d) * 0.35;
        float m = (rim + fill + dash + inner) * uAlpha * step(d, 1.0) * 0.55;
        gl_FragColor = vec4(uColor * m, 1.0);
      }`,
  });
}
function O(f = {}) {
  return new b({
    uniforms: {
      uColA: { value: new M(...(f.colA || [0.8, 0.3, 0.03])) },
      uColB: { value: new M(...(f.colB || [1.2, 0.7, 0.2])) },
      uRim: { value: new M(...(f.rim || [2, 1.2, 0.3])) },
      uDissolve: f.dissolve || { value: 0 },
      uTime: f.time || { value: 0 },
      uLightDir: { value: new T(-0.4, 0.8, 0.3).normalize() },
    },
    side: f.side ?? st,
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vL; uniform vec3 uLightDir;
      void main(){
        vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        vL = normalize((viewMatrix * vec4(uLightDir, 0.0)).xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColA, uColB, uRim; uniform float uDissolve, uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP; varying vec3 vL;
      ${C}
      void main(){
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
        vec3 V = normalize(vV);
        float n = fbm(vP.xy * 5.0 + vP.z * 3.0);
        float th = uDissolve * 1.25 - 0.12;
        if (n < th) discard;
        float burn = smoothstep(th + 0.14, th, n);
        float diff = max(dot(N, vL), 0.0) * 0.6 + 0.4;
        float spec = pow(max(dot(N, normalize(vL + V)), 0.0), 36.0);
        float fres = pow(1.0 - max(dot(N, V), 0.0), 2.0);
        float flow = fbm(vP.xy * 3.0 - vec2(0.0, uTime * 2.0));
        vec3 col = mix(uColA, uColB, flow) * diff + vec3(1.2, 1.1, 0.9) * spec + uRim * pow(fres, 1.5) * 0.9 + uRim * burn * 2.5;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}
const ht = Object.freeze({ active: !1, cancel() {}, fade() {} });
class ut {
  constructor(t, e, i) {
    ((this.scene = t),
      (this.camera = e),
      (this.renderer = i),
      (this.effects = []),
      (this.time = 0),
      (this.shake = 0),
      (this.hitstop = 0),
      (this.sparks = new L(t, 6e3, !0)),
      (this.smoke = new L(t, 1800, !1)),
      (this.debris = new at(t, 200)),
      (this.crackTex = nt()),
      (this.palmGeo = rt()),
      (this.allLights = []));
    for (let a = 0; a < 3; a++) {
      const s = new K(16760944, 0, 34, 1.6);
      ((s.userData = { t: 0, dur: 1, peak: 0 }), this.allLights.push(s));
    }
    ((this.lights = []),
      (this.budget = 1),
      this.setBudget(1),
      (this.keepers = []),
      (this.keeperFns = []),
      (this.keeperRoots = []),
      (this.warmFrames = 0));
  }
  flashCount(t) {
    return t < 0.5 ? 0 : t < 1 ? 1 : 3;
  }
  setBudget(t) {
    var a, s;
    ((this.budget = t), (this.sparks.keep = t), (this.smoke.keep = t));
    const e = t < 0.5 ? 120 : t < 1 ? 260 : 4096;
    ((this.sparks.uniforms.uMax.value = e),
      (this.smoke.uniforms.uMax.value = e),
      (this.debris.mesh.material = t < 0.5 ? this.debris.matLite : this.debris.matFull));
    const i = this.flashCount(t);
    for (let r = 0; r < this.allLights.length; r++) {
      const o = this.allLights[r];
      r < i ? o.parent || this.scene.add(o) : o.parent && ((o.intensity = 0), this.scene.remove(o));
    }
    ((this.lights = this.allLights.slice(0, i)),
      this.makeLighting &&
        (i && (this.lightPool ??= this.makeLighting()),
        (this.lighting = i ? this.lightPool : null),
        (a = this.lightPool) == null || a.resize(this.lights, this.time),
        this.warmLighting(),
        i && ((s = this.rites) == null || s.warm())));
  }
  setViewport(t, e) {
    const i = (t * 0.5) / Math.tan((e * Math.PI) / 360);
    ((this.sparks.uniforms.uScale.value = i), (this.smoke.uniforms.uScale.value = i));
  }
  add(t) {
    return (this.effects.push(t), t);
  }
  clearEffects() {
    var e, i, a;
    for ((e = this.lightPool) == null || e.clear(); this.effects.length;)
      (a = (i = this.effects.pop()).dispose) == null || a.call(i);
    for (const s of [this.sparks, this.smoke])
      ((s.n = s.lastN = 0), s.geo.setDrawRange(0, 0), (s.points.visible = !1));
    const t = this.debris;
    (t.life.fill(0), t.mesh.instanceMatrix.array.fill(0), (t.cursor = t.active = 0), (t.mesh.visible = !1));
    for (const s of this.allLights) ((s.intensity = s.userData.peak = 0), (s.userData.t = s.userData.dur));
    this.shake = this.hitstop = 0;
  }
  update(t) {
    if (((this.time += t), this.warmFrames > 0 && --this.warmFrames === 0)) {
      for (const e of this.keepers) e.visible = !1;
      for (const e of this.keeperFns) e(!1);
    }
    for (let e = this.effects.length - 1; e >= 0; e--) {
      const i = this.effects[e];
      i.update(t) === !1 && (i.dispose && i.dispose(), this.effects.splice(e, 1));
    }
    if ((this.sparks.update(t), this.smoke.update(t), this.debris.update(t), this.lighting))
      this.lighting.tick(t, this.lights);
    else
      for (const e of this.lights) {
        const i = e.userData;
        if (i.t < i.dur) {
          i.t += t;
          const a = Math.max(0, 1 - i.t / i.dur);
          e.intensity = i.peak * a * a;
        } else e.intensity = 0;
      }
    this.shake = Math.max(0, this.shake - t * 2.6 * (0.4 + this.shake));
  }
  addShake(t) {
    this.shake = Math.min(1.6, Math.max(this.shake, t));
  }
  addHitstop(t) {
    this.hitstop = Math.max(this.hitstop, t);
  }
  light(t, e) {
    var i;
    return ((i = this.lighting) == null ? void 0 : i.light(t, e)) ?? ht;
  }
  flash(t, e, i = 60, a = 0.4, s = 1.5) {
    if (this.lighting) {
      i > 0 &&
        this.lighting.emit(t, {
          color: e,
          peak: Math.min(46, 8 + i * 1.1),
          height: s,
          radius: 7 + Math.min(3, i * 0.09),
          attack: 0.065,
          hold: 0.055,
          release: Math.max(0.36, a * 1.2),
        });
      return;
    }
    let r = this.lights[0];
    if (r) {
      for (const o of this.lights) o.intensity < r.intensity && (r = o);
      (r.position.set(t.x, (t.y || 0) + s, t.z),
        r.color.set(e),
        (r.userData.t = 0),
        (r.userData.dur = a),
        (r.userData.peak = i),
        (r.intensity = i));
    }
  }
  ring(
    t,
    {
      r0: e = 0.5,
      r1: i = 6,
      dur: a = 0.5,
      color: s = [3, 2, 0.6],
      width: r = 0.12,
      y: o = 0.06,
      ease: n = 2.5,
      lit: h = !0,
    } = {},
  ) {
    var v;
    h &&
      i >= 1.6 &&
      ((v = this.lighting) == null || v.emit(t, { color: s, peak: 13, radius: 4 + i, release: a + 0.16 }));
    const l = D();
    (l.uniforms.uColor.value.setRGB(s[0], s[1], s[2]),
      (l.uniforms.uW.value = r),
      (l.uniforms.uSeed.value = Math.random() * 50));
    const u = new w(x, l),
      c = (i * 2) / 0.86;
    (u.scale.set(c, 1, c), u.position.set(t.x, o, t.z), (u.renderOrder = 6), this.scene.add(u));
    let m = 0;
    return this.add({
      update: (p) => {
        m += p;
        const d = Math.min(1, m / a),
          g = 1 - Math.pow(1 - d, n);
        return (
          (l.uniforms.uR.value = (e + (i - e) * g) / (c * 0.5)),
          (l.uniforms.uAlpha.value = (1 - d) * (1 - d)),
          d < 1
        );
      },
      dispose: () => {
        (this.scene.remove(u), l.dispose());
      },
    });
  }
  dome(t, { r0: e = 0.5, r1: i = 5, dur: a = 0.45, color: s = [3, 2, 0.6], squash: r = 0.8 } = {}) {
    var l;
    (l = this.lighting) == null ||
      l.emit(t, { color: s, peak: 23, radius: 5 + i, attack: 0.12, release: a + 0.3 });
    const o = V();
    o.uniforms.uColor.value.setRGB(s[0], s[1], s[2]);
    const n = new w(R, o);
    (n.position.set(t.x, 0, t.z), (n.renderOrder = 8), this.scene.add(n));
    let h = 0;
    return this.add({
      update: (u) => {
        h += u;
        const c = Math.min(1, h / a),
          m = 1 - Math.pow(1 - c, 3),
          v = e + (i - e) * m;
        return (
          n.scale.set(v, v * r, v),
          (o.uniforms.uAlpha.value = Math.pow(1 - c, 1.5)),
          (o.uniforms.uTime.value = this.time),
          c < 1
        );
      },
      dispose: () => {
        (this.scene.remove(n), o.dispose());
      },
    });
  }
  crack(t, { r: e = 5, dur: i = 6, hot: a = [4, 1.6, 0.25] } = {}) {
    var n;
    (n = this.lighting) == null ||
      n.emit(t, { color: a, peak: 14, radius: 4 + e, hold: i * 0.38, release: i * 0.62, flicker: 0.1 });
    const s = _(this.crackTex);
    s.uniforms.uHot.value.setRGB(a[0], a[1], a[2]);
    const r = new w(x, s);
    (r.scale.set(e * 2, 1, e * 2),
      r.position.set(t.x, 0.035, t.z),
      (r.rotation.y = Math.random() * Math.PI * 2),
      (r.renderOrder = 2),
      this.scene.add(r));
    let o = 0;
    return this.add({
      update: (h) => (
        (o += h),
        (s.uniforms.uReveal.value = Math.min(1, o / 0.12)),
        (s.uniforms.uHeat.value = Math.max(0, 1 - o / (i * 0.45))),
        (s.uniforms.uAlpha.value = Math.min(1, (i - o) / (i * 0.3))),
        o < i
      ),
      dispose: () => {
        (this.scene.remove(r), s.dispose());
      },
    });
  }
  pillar(
    t,
    { r: e = 1.5, h: i = 30, dur: a = 0.8, color: s = [3, 2.2, 0.8], grow: r = 0.12, hold: o = 0 } = {},
  ) {
    var u;
    (u = this.lighting) == null ||
      u.emit(t, { color: s, peak: 27, radius: 6 + e, attack: r, hold: o, release: a });
    const n = G();
    n.uniforms.uColor.value.setRGB(s[0], s[1], s[2]);
    const h = new w(N, n);
    (h.position.set(t.x, 0, t.z), (h.renderOrder = 9), this.scene.add(h));
    let l = 0;
    return this.add({
      update: (c) => {
        l += c;
        const m = Math.min(1, l / a),
          v = Math.min(1, l / r),
          p = l < o ? 1 : 1 - Math.min(1, (l - o) / Math.max(0.001, a - o));
        return (
          h.scale.set(e * (0.3 + 0.7 * v) * (0.5 + 0.5 * p), i, e * (0.3 + 0.7 * v) * (0.5 + 0.5 * p)),
          (n.uniforms.uAlpha.value = p * v),
          (n.uniforms.uTime.value = this.time),
          m < 1
        );
      },
      dispose: () => {
        (this.scene.remove(h), n.dispose());
      },
    });
  }
  telegraph(t, { r: e = 4, dur: i = 1, color: a = [3, 0.4, 0.2], follow: s = null, lit: r = !0 } = {}) {
    var m;
    const o = z();
    o.uniforms.uColor.value.setRGB(a[0], a[1], a[2]);
    const n = new w(x, o);
    (n.scale.set(e * 2, 1, e * 2), n.position.set(t.x, 0.05, t.z), (n.renderOrder = 5), this.scene.add(n));
    let h = 0,
      l = !1;
    const u = r
        ? (m = this.rites ?? this.lighting) == null
          ? void 0
          : m.warning(n.position, e, i, a)
        : null,
      c = this.add({
        update: (v) => {
          ((h += v), s && n.position.set(s.x, 0.05, s.z));
          const p = Math.min(1, h / i);
          return (
            (o.uniforms.uFill.value = p),
            (o.uniforms.uTime.value = this.time),
            (o.uniforms.uAlpha.value =
              Math.min(1, h / 0.12) * (l ? 0 : 1) * (0.75 + 0.25 * Math.sin(this.time * 18))),
            p < 1 && !l
          );
        },
        dispose: () => {
          (u == null || u(), this.scene.remove(n), o.dispose());
        },
      });
    return (
      (c.cancel = () => {
        l = !0;
      }),
      c
    );
  }
  aura(t, { r: e = 3, dur: i = 5, color: a = [2.2, 1.4, 0.4] } = {}) {
    var n;
    (n = this.lighting) == null ||
      n.emit(t, {
        color: a,
        follow: !0,
        peak: 16,
        radius: 4 + e,
        attack: 0.25,
        hold: i - 0.65,
        release: 0.45,
      });
    const s = z();
    (s.uniforms.uColor.value.setRGB(a[0], a[1], a[2]), (s.uniforms.uFill.value = 1));
    const r = new w(x, s);
    (r.scale.set(e * 2, 1, e * 2), (r.renderOrder = 5), this.scene.add(r));
    let o = 0;
    return this.add({
      update: (h) => (
        (o += h),
        r.position.set(t.x, 0.05, t.z),
        (r.rotation.y = -this.time * 1.2),
        (s.uniforms.uTime.value = this.time * 3),
        (s.uniforms.uAlpha.value = Math.min(1, o / 0.25) * Math.min(1, (i - o) / 0.4) * 0.5),
        o < i
      ),
      dispose: () => {
        (this.scene.remove(r), s.dispose());
      },
    });
  }
  palm(t, e, { dist: i = 3, dur: a = 0.28, size: s = 1.1, grow: r = 1.9, colors: o = null } = {}) {
    var d;
    const n = { value: 0 },
      h = { value: 0 },
      l = O({ dissolve: n, time: h, side: k, ...(o || {}) }),
      u = new w(this.palmGeo, l);
    (u.position.copy(t),
      (d = this.lighting) == null ||
        d.moving(u.position, (o == null ? void 0 : o.rim) || [2, 1.2, 0.3], a, u, 14),
      (u.rotation.y = Math.atan2(e.x, e.z)),
      this.scene.add(u));
    let c = 0;
    const m = t.x,
      v = t.y,
      p = t.z;
    return this.add({
      update: (g) => {
        c += g;
        const y = Math.min(1, c / a),
          A = 1 - Math.pow(1 - y, 2);
        return (
          u.position.set(m + e.x * i * A, v, p + e.z * i * A),
          u.scale.setScalar(s * (0.5 + (r - 0.5) * A)),
          (n.value = Math.max(0, (y - 0.55) / 0.45)),
          (h.value = this.time),
          Math.random() < 0.9 &&
            this.sparks.emit(
              u.position.x + (Math.random() - 0.5) * 0.6,
              v + (Math.random() - 0.5) * 0.8,
              u.position.z + (Math.random() - 0.5) * 0.6,
              -e.x * 2,
              Math.random() * 1.5,
              -e.z * 2,
              0.3,
              0.35,
              0.02,
              [3, 2, 0.6],
              [2, 0.5, 0.05],
              1,
              2,
              0,
            ),
          y < 1
        );
      },
      dispose: () => {
        (this.scene.remove(u), l.dispose());
      },
    });
  }
  burst(
    t,
    {
      n: e = 40,
      speed: i = 10,
      up: a = 4,
      life: s = 0.6,
      size: r = 0.3,
      c0: o = [2.6, 1.6, 0.42],
      c1: n = [1.6, 0.3, 0.03],
      y: h = 1,
      grav: l = 14,
      drag: u = 1.5,
      spread: c = 1,
      floor: m = 1,
    } = {},
  ) {
    var v;
    e >= 16 &&
      ((v = this.lighting) == null ||
        v.emit(t, { color: o, peak: Math.min(18, e * 0.48), radius: 7, release: s }));
    for (let p = 0; p < e; p++) {
      const d = Math.random() * Math.PI * 2,
        g = (Math.random() * 0.9 + 0.1) * c,
        y = i * (0.35 + Math.random() * 0.65);
      this.sparks.emit(
        t.x,
        (t.y || 0) + h,
        t.z,
        Math.cos(d) * y * Math.cos(g * 0.9),
        Math.sin(g) * y * 0.5 + a * Math.random(),
        Math.sin(d) * y * Math.cos(g * 0.9),
        s * (0.5 + Math.random() * 0.7),
        r * (0.6 + Math.random() * 0.8),
        0.02,
        o,
        n,
        1,
        u,
        l,
        m,
      );
    }
  }
  glow(
    t,
    {
      n: e = 6,
      size: i = 3,
      life: a = 0.35,
      c0: s = [2, 1.3, 0.4],
      c1: r = [1.2, 0.25, 0],
      y: o = 1,
      jitter: n = 0.5,
      a: h = 0.3,
    } = {},
  ) {
    var l;
    e >= 2 &&
      i >= 1.6 &&
      ((l = this.lighting) == null ||
        l.emit(t, { color: s, peak: Math.min(14, i * h * 11), radius: 4 + i, release: a }));
    for (let u = 0; u < e; u++)
      this.sparks.emit(
        t.x + (Math.random() - 0.5) * n,
        (t.y || 0) + o + (Math.random() - 0.5) * n,
        t.z + (Math.random() - 0.5) * n,
        0,
        0.5,
        0,
        a * (0.6 + Math.random() * 0.6),
        i * (0.6 + Math.random() * 0.6),
        i * 1.6,
        s,
        r,
        h,
        0,
        0,
      );
  }
  dust(
    t,
    {
      n: e = 26,
      r: i = 1,
      speed: a = 7,
      size: s = 2.2,
      life: r = 1.1,
      color: o = [0.62, 0.56, 0.48],
      rise: n = 1.2,
      a: h = 0.55,
    } = {},
  ) {
    const l = [o[0] * 0.8, o[1] * 0.8, o[2] * 0.8];
    for (let u = 0; u < e; u++) {
      const c = (u / e) * Math.PI * 2 + Math.random() * 0.3,
        m = a * (0.5 + Math.random() * 0.6);
      this.smoke.emit(
        t.x + Math.cos(c) * i,
        0.3 + Math.random() * 0.4,
        t.z + Math.sin(c) * i,
        Math.cos(c) * m,
        n * (0.4 + Math.random()),
        Math.sin(c) * m,
        r * (0.6 + Math.random() * 0.7),
        s * 0.5,
        s * (1.2 + Math.random()),
        o,
        l,
        h * (0.6 + Math.random() * 0.4),
        2.6,
        -0.4,
      );
    }
  }
  ember(t, e, i, a = 1) {
    this.sparks.emit(
      t + (Math.random() - 0.5) * 0.6 * a,
      e,
      i + (Math.random() - 0.5) * 0.6 * a,
      (Math.random() - 0.5) * 0.8,
      1.6 + Math.random() * 1.8,
      (Math.random() - 0.5) * 0.8,
      1.2 + Math.random() * 1.2,
      0.1 + Math.random() * 0.08,
      0.01,
      [3.2, 1.5, 0.3],
      [1.6, 0.25, 0.02],
      1,
      0.4,
      -0.6,
    );
  }
  rocks(t, { n: e = 20, speed: i = 9, up: a = 12, scale: s = 0.5, r = 1 } = {}) {
    e = Math.ceil(e * this.budget);
    for (let o = 0; o < e; o++) {
      const n = Math.random() * Math.PI * 2,
        h = i * (0.3 + Math.random() * 0.7),
        l = r * Math.random();
      this.debris.spawn(
        t.x + Math.cos(n) * l,
        0.3,
        t.z + Math.sin(n) * l,
        Math.cos(n) * h,
        a * (0.4 + Math.random() * 0.6),
        Math.sin(n) * h,
        s * (0.35 + Math.random() * 0.9),
        1.6 + Math.random() * 1.4,
      );
    }
  }
  hitSpark(t, e = [2.6, 1.8, 0.6], i = 0.9) {
    var a;
    ((a = this.lighting) == null || a.emit(t, { color: e, peak: 13, radius: 6, attack: 0.06, release: 0.32 }),
      this.burst(t, {
        n: 12,
        speed: 7,
        up: 2,
        life: 0.3,
        size: 0.22,
        c0: e,
        c1: [e[0] * 0.5, e[1] * 0.2, e[2] * 0.1],
        y: i,
        grav: 10,
      }),
      this.glow(t, { n: 2, size: 1.3, life: 0.16, c0: e, c1: [1, 0.3, 0], y: i, jitter: 0.2, a: 0.35 }));
  }
  warmup() {
    const t = (e, i) => {
      const a = new w(e, i);
      return (
        a.position.set(0, -300, 0),
        a.scale.setScalar(0.01),
        (a.frustumCulled = !1),
        this.scene.add(a),
        a
      );
    };
    (this.keepers.push(
      t(x, D()),
      t(R, V()),
      t(x, _(this.crackTex)),
      t(N, G()),
      t(x, z()),
      t(this.palmGeo, O({ dissolve: { value: 0 }, time: { value: 0 }, side: k })),
    ),
      (this.warmed = !0),
      this.rewarm());
  }
  keepMesh(t, e, i = !1) {
    const a = i ? new I(t, e, 1) : new w(t, e);
    return (
      i &&
        /instanceColor|vInstColor|USE_INSTANCING_COLOR/.test(e.vertexShader || '') &&
        a.setColorAt(0, new M(1, 1, 1)),
      this.keepPrepared(a)
    );
  }
  keepPrepared(t) {
    const { material: e } = t;
    return (
      t.position.set(0, -300, 0),
      t.scale.setScalar(0.01),
      (t.frustumCulled = !1),
      this.makeLighting &&
        !this.warmTintedShadow &&
        t.instanceColor &&
        e.side === k &&
        (this.warmTintedShadow = t.castShadow = !0),
      (t.visible = this.warmFrames > 0),
      this.scene.add(t),
      this.keepers.push(t),
      this.warmed && this.warmFrames <= 0 && this.rewarm(),
      t
    );
  }
  addKeeper(t, e = null) {
    (this.keeperFns.push(t), e && this.keeperRoots.push(e), t(this.warmFrames > 0));
  }
  warmLobbyKit(t) {
    if (!this.warmed || this.warmFrames || !this.prepareKit) return t();
    const e = this.scene.children.length;
    this.buildingKit = !0;
    try {
      t();
    } finally {
      this.buildingKit = !1;
    }
    const i = this.scene.children.slice(e);
    i.length && this.prepareKit(i);
  }
  rewarm(t = !1) {
    var i;
    if (!this.warmed || (this.buildingKit && !t)) return;
    this.warmFrames = 5;
    for (const a of this.keepers) a.visible = !0;
    for (const a of this.keeperFns) a(!0);
    if (!t) return;
    const e = (a) => {
      const s = a.material;
      if (Array.isArray(s)) for (const r of s) r.needsUpdate = !0;
      else s && (s.needsUpdate = !0);
    };
    for (const a of this.keepers) e(a);
    for (const a of this.keeperRoots)
      for (const s of a() || []) (i = s == null ? void 0 : s.traverse) == null || i.call(s, e);
  }
}
export { ut as F, C as N };
