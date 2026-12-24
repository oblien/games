import { c as H, B as J } from './three.module-DmVVhVvg.js';
import { r as K } from './toon-mYFpz2Z5.js';
import { c as N } from './battleView-DuvLsIHW.js';
import { s as Q, i as $ } from './stormLevel-BVg3CaNg.js';
const M = Math.PI * 2,
  T = '#172e42';
function I(t, v) {
  const c = (e, s) => {
    ((t.strokeStyle = s), (t.lineWidth = e), t.stroke());
  };
  ((t.lineJoin = 'round'), (t.lineCap = 'round'));
  for (let e = 0; e < 2; ++e)
    (t.beginPath(),
      t.moveTo(0.18, -1.37 + 0.09 * e),
      t.quadraticCurveTo(1.02, -1.41 + 0.12 * e, 1.92 - e * 0.08, -0.54 + 0.16 * e),
      c(0.067, T),
      c(0.03, v));
  (t.beginPath(),
    t.moveTo(0.48, -1.26),
    t.bezierCurveTo(-0.44, -1.76, -0.84, -0.75, -1.51, -0.58),
    t.bezierCurveTo(-2, -0.51, -2.04, -0.94, -1.74, -1.13),
    c(0.23, T),
    c(0.157, '#f7e7c7'),
    t.beginPath(),
    t.moveTo(-1.86, -1.09),
    t.lineTo(-1.67, -1.2),
    t.lineTo(-1.14, -1.35),
    t.lineTo(-1.61, -1.09),
    t.closePath(),
    (t.fillStyle = v),
    t.fill(),
    c(0.024, T));
  for (const [e, s, r, d] of [
    [-1.73, -1.12, 0.145, T],
    [-1.76, -1.2, 0.094, '#dd5031'],
    [-1.675, -1.11, 0.032, '#ffe8ac'],
  ])
    (t.beginPath(), t.arc(e, s, r, 0, M), (t.fillStyle = d), t.fill());
  for (const e of [-1, 1])
    for (let s = 8; s >= 0; --s) {
      const r = s / 8,
        d = 0.01 + 1.44 * r,
        f = -1.3 + e * (1.04 - 0.38 * r * r),
        h = 0.22 + 0.42 * r,
        p = e * (0.06 + 0.19 * r);
      (t.beginPath(),
        t.moveTo(-0.49, -1.22),
        t.bezierCurveTo(-0.52 + 0.64 * r, -1.28 + p, d - h - 0.19, f + 0.045 * e, d, f),
        t.quadraticCurveTo(d - 0.11, f - p - 0.15 * e, 0.26 + 0.25 * r, -1.21),
        t.closePath(),
        (t.fillStyle = s > 5 ? '#284660' : ['#b8d4d6', '#f7efdb', '#d4e3df'][s % 3]),
        t.fill(),
        c(0.029, T),
        c(0.012, v));
    }
  (t.beginPath(),
    t.ellipse(0.085, -1.24, 0.6, 0.164, 0.12, 0, M),
    (t.fillStyle = '#fff1d3'),
    t.fill(),
    c(0.028, v));
}
function le(t, v, c) {
  const e = t.getContext('2d'),
    s = K(7082),
    r = (a, l) => {
      ((e.strokeStyle = l), (e.lineWidth = a), e.stroke());
    },
    d = (a, l, b) => {
      (e.beginPath(), e.arc(0, 0, a, 0, M), r(l, b));
    },
    f = (a, l) => {
      (e.beginPath(), e.arc(0, 0, a, 0, M), (e.fillStyle = l), e.fill());
    };
  (e.save(), e.translate(t.width / 2, t.height / 2), e.scale(t.width / v, t.height / v));
  const h = e.createLinearGradient(-5, -4, 5, 5);
  for (const [a, l] of [
    [0, '#8b6752'],
    [0.29, '#f7daa0'],
    [0.43, '#bb884f'],
    [0.62, '#ffdf95'],
    [1, '#9b7252'],
  ])
    h.addColorStop(a, l);
  f(7.66, '#556172');
  for (const [a, l, b, y] of [
    [2.91, 3.71, 16, 0.5],
    [3.74, 4.67, 20, 0],
    [4.7, 5.62, 24, 0.5],
    [5.65, 6.63, 28, 0],
    [6.91, 7.57, 36, 0.5],
  ]) {
    const x = M / b,
      g = a > 6;
    for (let i = 0; i < b; i++) {
      const P = (i + y) * x,
        n = P + 0.004,
        m = P + x - 0.004;
      (e.beginPath(),
        e.arc(0, 0, l, n, m),
        e.arc(0, 0, a, m, n, !0),
        e.closePath(),
        (e.fillStyle = (g ? ['#b4c8ce', '#abbacd', '#9faec0'] : ['#94aab6', '#a4b6c1', '#8fa5b8', '#9fafbe'])[
          Math.floor(s() * (g ? 3 : 4))
        ]),
        e.fill(),
        c &&
          (e.save(),
          e.clip(),
          e.rotate(P + x * 0.5),
          (e.globalAlpha = 0.48),
          (e.globalCompositeOperation = 'soft-light'),
          e.drawImage(
            c.stone,
            Math.floor(s() * 3) * 170 + 18,
            Math.floor(s() * 6) * 85 + 12,
            120,
            54,
            a - 0.33,
            -1,
            l - a + 0.53,
            2,
          ),
          e.restore()),
        r(0.046, '#4c596d'),
        e.beginPath(),
        e.arc(0, 0, l - 0.052, n + 0.005, m - 0.005),
        r(0.043, '#e6ede7'),
        e.beginPath(),
        e.arc(0, 0, a + 0.054, n + 0.005, m - 0.005),
        r(0.042, '#64778c'),
        s() < 0.27 &&
          (e.save(),
          e.rotate(P + x * s()),
          e.beginPath(),
          e.moveTo(l, 0),
          e.lineTo(l - 0.15, -0.06),
          e.lineTo(l - 0.19, -0.015),
          e.lineTo(l - 0.32, -0.084),
          r(0.019, '#617384'),
          e.restore()));
    }
  }
  d(6.77, 0.26, '#204959');
  for (const a of [6.66, 6.89, 7.56, 2.99]) d(a, 0.055, h);
  for (let a = 0; a < 96; a++) {
    if ((e.rotate(M / 96), a % 8)) {
      ((e.fillStyle = a % 2 ? '#8faeaf' : h), e.fillRect(6.705, -0.017, 0.127, 0.034));
      continue;
    }
    (e.save(),
      e.translate(6.76, 0),
      e.rotate(Math.PI / 4),
      (e.fillStyle = T),
      e.fillRect(-0.23, -0.23, 0.46, 0.46),
      e.beginPath(),
      e.rect(-0.204, -0.204, 0.408, 0.408),
      r(0.042, h),
      f(0.109, '#65c5bc'),
      e.restore());
  }
  const p = e.createRadialGradient(0, 0, 0.38, 0, 0, 3);
  (p.addColorStop(0, '#245564'),
    p.addColorStop(0.61, '#287373'),
    p.addColorStop(1, '#122737'),
    f(2.93, p),
    d(2.9, 0.106, h),
    d(2.54, 0.05, h),
    d(2.49, 0.018, '#bcdfcc'));
  for (let a = 0; a < 48; a++)
    (e.rotate(M / 48),
      e.beginPath(),
      e.moveTo(2.59, -0.155),
      e.lineTo(2.77, -0.155),
      e.lineTo(2.77, 0.079),
      e.lineTo(2.659, 0.079),
      e.lineTo(2.659, -0.03),
      r(0.032, h));
  (e.rotate(Math.PI / 4), I(e, h), e.rotate(Math.PI), I(e, h), f(0.34, T), f(0.296, h), f(0.226, '#fcefce'));
  for (let a = 0; a < 1350; a++) {
    const l = s() * M,
      b = 7.51 * Math.sqrt(s()),
      y = 0.01 + 0.036 * s() ** 4;
    ((e.fillStyle = a % 3 ? 'rgba(38,59,80,.25)' : 'rgba(250,252,220,.48)'),
      e.fillRect(b * Math.cos(l), b * Math.sin(l), y * 2.4, y));
  }
  e.restore();
}
function se(t) {
  const { color: v } = t.attributes;
  for (let c = 0; c < v.count; ++c) {
    const e = v.getX(c),
      s = v.getY(c),
      r = v.getZ(c);
    e > s * 1.65 && e > 0.18
      ? v.setXYZ(c, e * 0.71 + 0.24, s * 0.84 + 0.19, r * 0.88 + 0.31)
      : s > e * 1.15
        ? v.setXYZ(c, e * 0.83, s * 0.97, r * 1.2 + 0.024)
        : e > 0.36 && v.setXYZ(c, e * 1.07, s * 1.1, r * 1.11);
  }
  return t;
}
function ie({ B: t, M: v, mat4: c, lamp: e, gates: s, glowWarm: r }) {
  const d = new H(0.12, 0.52, 0.19, 8),
    f = 12093780,
    h = 2375761,
    p = new J(),
    a = new H(0.35, 0.35, 0.065, 8);
  for (const l of s)
    for (const b of [-1, 1]) {
      let n = function (m, z, A, L, S = v.vc, C = 0, F = 0) {
        t.add(m, S, { parent: P, pos: [C, z, F], scale: L, color: A, cast: !1, outline: !1 });
      };
      const y = l.halfWidth + 0.58,
        x = 0.45,
        g = l.x + l.nx * x - l.nz * y * b,
        i = l.z + l.nz * x + l.nx * y * b,
        P = c([g, 0, i], [0, Math.atan2(l.nx, l.nz), 0]);
      (n(p, 0.14, h, [0.84, 0.28, 0.84]),
        n(p, 0.33, f, [0.66, 0.1, 0.66]),
        n(p, 0.86, h, [0.48, 1.03, 0.48]),
        n(a, 1.36, f),
        n(p, 1.69, 16777215, [0.45, 0.57, 0.45], r));
      for (const m of [-0.22, 0.22])
        for (const z of [-0.22, 0.22]) n(p, 1.69, h, [0.044, 0.62, 0.044], v.vc, m, z);
      (n(a, 1.98, f),
        n(d, 2.1, h),
        n(d, 2.18, 15988220, [0.95, 0.92, 0.95]),
        n(a, 2.35, f, [0.31, 2, 0.31]),
        e(g, 1.73, i, 3.52, 1.35));
    }
}
const D = {
    low: { size: 1.45, alpha: 1.32, soft: 312, full: 864, close: 56, closeFull: 104 },
    mid: { size: 1.18, alpha: 1.16, soft: 672, full: 1872, close: 96, closeFull: 168 },
    high: { size: 1, alpha: 1, soft: 1248, full: 3456, close: 144, closeFull: 264 },
  },
  R = `
  uniform float uTime, uTravel, uGust, uSize, uAlpha, uLobbyFocus;
  uniform bool uClose, uHeavy;
  uniform vec3 uFocus, uEmit[12];
  uniform vec2 uWind, uDrift, uPixels;
  attribute vec3 aSeed;
  varying float vAlpha;
  varying vec2 vAcross;

  void main() {
    float r = aSeed.x, r2 = aSeed.y;
    float alpha, width, stretch;
    vec2 direction;
    vec4 clip;
    if (uClose || (uHeavy && aSeed.z < 0.0)) {
      // The lobby sees a few metres of the courtyard. Fill only its
      // frustum. Each flake still has real depth for occlusion by the hero.
      float depth = 2.0 + 8.5 * position.z;
      float fall = (uHeavy ? 1.5 : 0.55) + 0.58 * r;
      vec2 travel = vec2(-uTravel * (uHeavy ? 0.42 : 0.19), -uTime * fall - 0.09 * uTravel);
      travel.x += 0.27 * sin(1.2 * uTime + 35.0 * r2);
      vec2 uv = fract(position.xy + travel / depth * vec2(uPixels.y, 1.0));
      clip = projectionMatrix * vec4(0.0, 0.0, -depth, 1.0);
      clip.xy = (uv * 2.0 - 1.0) * 1.09 * depth;
      // Fade at the wrap and over the face, including offset lobby layouts.
      vec2 p = clip.xy / depth;
      vec2 face = (p + projectionMatrix[2].xy) * vec2(1.55, 1.0);
      alpha = (0.36 + 0.39 * r2) * (1.0 - smoothstep(0.97, 1.08, max(abs(p.x), abs(p.y))));
      alpha *= mix(0.10, 1.0, smoothstep(0.025, 0.30, dot(face, face)));
      // In a fitted close-up, leave the falling snow at the sides of the stage.
      alpha *= mix(1.0, smoothstep(.57, 1.15, abs(face.x)), uLobbyFocus);
      width = (19.0 + r * 26.0) * uSize / depth;
      direction = uHeavy ? vec2(-1.0, -0.45) : vec2(-0.57, -fall);
      stretch = uHeavy ? 2.5 + 1.55 * uGust : 1.12 + 0.22 * r;
    } else {
      vec3 w;
      float fall = uHeavy ? 1.4 + 1.6 * r : 0.55 + 0.6 * r;
      float size;
      if (aSeed.z > 0.0) {
        // A short feather of powder lifted from a ledge or bank.
        vec3 source = uEmit[int(aSeed.z) - 1];
        float life = fract(uTime * (uHeavy ? 0.33 + 0.18 * r : 0.09 + 0.05 * r) + r2);
        w = source + (position - 0.5) * vec3(3.6, 0.8, 3.6) * life;
        w.xz += uWind * life * (uHeavy ? 13.0 : 7.0);
        w.y = max(0.08, w.y + life * (1.4 - 2.1 * life));
        size = uHeavy ? 0.15 : (0.45 + 0.4 * r) * (0.6 + life);
        alpha = (uHeavy ? 0.50 : 0.18) * (0.6 + 0.4 * uGust)
          * smoothstep(0.0, 0.23, life) * (1.0 - smoothstep(0.48, 1.0, life));
      } else {
        // A world-space field follows the focus. Wrap only after adding
        // the wind so crossing a tile never jumps the whole cloud.
        vec2 sway = vec2(sin(0.64 * uTime + 40.0 * r), cos(0.48 * uTime + 31.0 * r2));
        vec2 rel = mod(position.xz * 56.0 + uDrift + sway * (0.4 + 0.5 * r2) - uFocus.xz, 56.0) - 28.0;
        float height = mod(position.y * 22.0 - uTime * fall, 22.0);
        w = vec3(uFocus.x + rel.x, height, uFocus.z + rel.y);
        alpha = (0.6 + 0.4 * r2) * smoothstep(0.0, 1.2, height)
          * (1.0 - smoothstep(18.0, 22.0, height)) * (1.0 - smoothstep(484.0, 784.0, dot(rel, rel)));
        size = uHeavy ? 0.075 + 0.085 * r : 0.17 + 0.20 * r;
      }
      vec4 mv = modelViewMatrix * vec4(w, 1.0);
      float depth = -mv.z;
      clip = projectionMatrix * mv;
      alpha *= smoothstep(3.0, 8.0, depth) * (1.0 - smoothstep(55.0, 95.0, depth));
      width = size * uSize * projectionMatrix[1].y * 360.0 / max(depth, 1.0);
      if (uHeavy) {
        vec2 speed = uWind * (8.0 + 9.0 * uGust);
        direction = (mat3(modelViewMatrix) * vec3(speed.x, -fall, speed.y)).xy;
        stretch = 2.15 + 1.6 * uGust;
        alpha *= 0.75;
      } else {
        // Keep the play area around the hero clear.
        vec2 ellipse = clip.xy / max(depth, 1.0) / vec2(0.8, 0.85);
        alpha *= smoothstep(0.45, 1.1, length(ellipse));
        direction = vec2(0.0, -1.0);
        stretch = 1.0;
      }
    }
    // One projected vertex per particle. Bound the footprint in close-ups.
    float pixels = width * uPixels.x;
    vAlpha = min(1.0, alpha * uAlpha * min(1.0, pixels / 1.4));
    gl_Position = vAlpha < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : clip;
    gl_PointSize = clamp(pixels * stretch, 1.4, (uHeavy ? 24.0 : 16.0) * uPixels.x);
    // gl_PointCoord has its origin at the top left.
    vAcross = direction.yx * sqrt((stretch * stretch - 1.0) / max(dot(direction,direction), 0.001));
  }`,
  E = `
  uniform vec3 uColor;
  varying float vAlpha;
  varying vec2 vAcross;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float side = dot(p, vAcross);
    float edge = max(0.0, 1.0 - dot(p, p) - side * side);
    gl_FragColor = vec4(uColor, vAlpha * edge * edge * edge);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function re({ THREE: t, root: v, onDetail: c, rng: e, emitters: s = [], level: r, flakeScale: d = 1 }) {
  const f = e(7717),
    h = e(7723),
    p = new t.Vector2(-0.26, 0.966).normalize(),
    a = Array.from({ length: 12 }, (o, u) => new t.Vector3(...(s[u] || [0, 0, 0]))),
    l = D.high.full,
    b = Math.min(a.length, s.length),
    y = new Float32Array(l * 3),
    x = new Float32Array(l * 3);
  for (let o = 0; o < l; o++)
    ((y[o * 3] = f()),
      (y[o * 3 + 1] = f()),
      (y[o * 3 + 2] = f()),
      (x[o * 3] = f()),
      (x[o * 3 + 1] = f()),
      (x[o * 3 + 2] = b && o % 16 === 0 ? 1 + ((o / 16) % b) : o % 32 === 1 ? -1 : 0));
  const g = new t.BufferGeometry();
  (g.setAttribute('position', new t.BufferAttribute(y, 3)),
    g.setAttribute('aSeed', new t.BufferAttribute(x, 3)));
  const i = {
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uGust: { value: 0 },
      uFocus: { value: new t.Vector3() },
      uWind: { value: p },
      uDrift: { value: new t.Vector2() },
      uEmit: { value: a },
      uSize: { value: 1 },
      uAlpha: { value: 1 },
      uColor: { value: new t.Vector3() },
      uHeavy: { value: !1 },
      uClose: { value: !1 },
      uLobbyFocus: { value: 0 },
      uPixels: { value: new t.Vector2(1, 9 / 16) },
    },
    P = new t.ShaderMaterial({
      uniforms: i,
      vertexShader: R,
      fragmentShader: E,
      transparent: !0,
      depthWrite: !1,
    }),
    n = new t.Points(g, P);
  ((n.name = 'blizzard'),
    (n.renderOrder = 10),
    (n.frustumCulled = !1),
    (n.onBeforeRender = (o, u, w) => {
      var j;
      const { width: G, height: k } = o.domElement;
      ((i.uLobbyFocus.value =
        ((j = w == null ? void 0 : w.view) != null && j.enabled && w.userData.lobbyFocus) || 0),
        i.uPixels.value.set(Math.max(0.65, Math.min(2, k / 720)), k / Math.max(1, G)));
    }),
    v.add(n));
  let m = Q('truongbach', r),
    z = D.high;
  function A() {
    const o = m === 'full',
      u = i.uClose.value,
      w = u ? (o ? z.closeFull : z.close) : z[m];
    ((n.visible = m !== 'off'),
      g.setDrawRange(0, n.visible ? w : 0),
      (i.uHeavy.value = o),
      (i.uSize.value = z.size * (u ? Math.sqrt(d) : d)),
      (i.uAlpha.value = z.alpha * d),
      o ? i.uColor.value.set(1.4, 1.45, 1.55) : i.uColor.value.set(0.88, 0.92, 0.98));
  }
  c.push((o) => {
    ((z = D[o] || D.high), A());
  });
  function L(o) {
    !$(o) || o === m || ((m = o), (i.uGust.value = 0), A());
  }
  A();
  let S = null,
    C = null,
    F = 10 + h() * 8;
  const W = (o) => o * o * (3 - 2 * o);
  function X(o) {
    if ((o >= F && ((C = o), (F = o + 25 + h() * 15)), C === null)) return 0;
    const u = (o - C) / 14;
    return u >= 1 ? ((C = null), 0) : W(Math.min(1, u / 0.3, (1 - u) / 0.35));
  }
  function Y(o) {
    const u = 0.55 * Math.sin(o * 0.47) + 0.3 * Math.sin(o * 1.13 + 1.9) + 0.25 * Math.sin(o * 0.19 + 4.2);
    return W(Math.min(1, Math.max(0, (u - 0.05) / 0.6)));
  }
  function Z(o, u, w, G = 'battle') {
    const k = G === 'lobby' || G === 'preview';
    (k !== i.uClose.value && ((i.uClose.value = k), A()),
      S !== null && u < S && ((C = null), (F = u + 10 + h() * 8)));
    const j = S === null ? 0 : u - S;
    if (((S = u), !n.visible)) return;
    const _ = i.uHeavy.value,
      V = _ ? Y(u) : X(u),
      U = _ ? 8 + 9 * V : 3 + 1.3 * V + 0.4 * Math.sin(u * 0.11),
      q = j > 0 && j <= 1 ? j * U : 0;
    ((i.uTime.value = u),
      (i.uGust.value = V),
      (i.uTravel.value += q),
      i.uDrift.value.addScaledVector(p, q),
      (i.uDrift.value.x %= 56),
      (i.uDrift.value.y %= 56),
      w && i.uFocus.value.copy(w));
  }
  function O(o, u, w, G) {
    return (
      N(o, u, w, G),
      m === 'soft' && ((u.near -= 4 + i.uGust.value), (u.far -= 22 + 8 * i.uGust.value)),
      u
    );
  }
  const B = {
    update: Z,
    stormFog: O,
    setLevel: L,
    level: () => m,
    mat: P,
    wind: p,
    squall() {
      ((F = S ?? 0), (C = null));
    },
  };
  return ((n.userData.storm = B), B);
}
export { re as b, se as f, le as p, ie as s };
