import { k as P, l as M, n as O, V as W, q as I, A as j, aH as B } from './three.module-DmVVhVvg.js';
import { r as C } from './toon-mYFpz2Z5.js';
function L(v) {
  const r = C(1907),
    p = v === 'high',
    m = [],
    i = [],
    g = [],
    u = [],
    f = (n, h, e, o, a, s) => {
      (m.push(n, h, e), i.push(o, a), g.push(0.94 * s, s, 0.95 * s));
    },
    c = p ? [10, 10, 9, 8, 8, 7, 7, 6, 5, 4, 4] : [9, 9, 8, 7, 6, 6, 5, 4],
    t = 7;
  for (const [n, h] of [
    [-0.12, 0.28],
    [0.51, 0.19],
    [2.1, 0.14],
    [3.9, 0.086],
    [5.68, 0.012],
  ])
    for (let e = 0; e < t; e++) {
      const o = m.length / 3,
        a = (e * 2 * Math.PI) / t;
      f(Math.sin(a) * h, n, Math.cos(a) * h, 0.494, 0.23, 0.19 + r() * 0.18);
      const s = o + (e === t - 1 ? 1 - t : 1);
      n > 0 && u.push(o - t, s - t, o, s - t, s, o);
    }
  const d = p ? 4 : 2;
  for (let n = 0; n < c.length; n++) {
    const h = n / (c.length - 1);
    for (let e = 0; e < c[n]; e++) {
      const o = (e * 2 * Math.PI) / c[n] + n * 2.4 + r() * 0.21,
        a = Math.cos(o),
        s = Math.sin(o),
        x = (2.21 - 1.75 * h) * (0.83 + 0.24 * r()),
        b = x * (0.42 + r() * 0.12),
        y = 1.56 + 3.89 * h + r() * 0.3,
        A = r() * 0.5 - 0.25,
        _ = -0.58 + 0.98 * h + r() * 0.45;
      for (let z = 0; z <= d; z++) {
        const w = z / d;
        for (let S = -1; S <= 1; S++) {
          const k = m.length / 3,
            T = b * S,
            R = y + w * _ + 0.26 * x * Math.sin(w * Math.PI) - Math.abs(T) * 0.48 + A * T;
          (f(
            a * w * x - s * T,
            R,
            s * w * x + a * T,
            0.5 + S * 0.5,
            w,
            (0.46 + 1.02 * w + 0.82 * h) * (0.8 + r() * 0.37),
          ),
            z && S > -1 && u.push(k - 4, k - 3, k - 1, k - 3, k, k - 1));
        }
      }
    }
  }
  const l = new P();
  return (
    l.setAttribute('position', new M(m, 3)),
    l.setAttribute('uv', new M(i, 2)),
    l.setAttribute('color', new M(g, 3)),
    l.setIndex(u),
    l.computeVertexNormals(),
    l
  );
}
function N({ span: v, roads: r, lamps: p, shadowBlobs: m, yard: i }, g, u, f) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const t = c.getContext('2d'),
    d = c.width / v;
  ((t.fillStyle = 'black'),
    t.fillRect(0, 0, c.width, c.height),
    t.setTransform(d, 0, 0, d, 512, 512),
    (t.lineCap = t.lineJoin = 'round'),
    (t.globalCompositeOperation = 'lighten'));
  const l = new Path2D();
  for (const e of r) {
    l.moveTo(...e[0]);
    for (let o = 1; o < e.length; ++o) l.lineTo(...e[o]);
  }
  function n(e, o, a, s, x) {
    const b = t.createRadialGradient(e, o, 0, e, o, a);
    (b.addColorStop(0, 'rgba(' + s + ',' + x + ')'),
      b.addColorStop(0.45, 'rgba(' + s + ',' + x * 0.54 + ')'),
      b.addColorStop(1, 'rgba(' + s + ',0)'),
      (t.fillStyle = b),
      t.fillRect(e - a, o - a, a * 2, a * 2));
  }
  for (const [e, o] of [
    [7.9, 30],
    [6.8, 65],
    [5.9, 120],
    [5.3, 170],
    [4.6, 222],
    [3.7, 255],
  ])
    ((t.strokeStyle = 'rgb(' + o + ',0,0)'), (t.lineWidth = i ? e * 0.65 : e), t.stroke(l));
  for (const e of g.GATES)
    (t.save(),
      t.translate(e.x, e.z),
      t.rotate(-Math.atan2(e.nx, e.nz)),
      (t.fillStyle = '#ff0000'),
      t.fillRect(-e.halfWidth - 2.7, -0.4, e.halfWidth * 2 + 5.4, 5.8),
      t.restore());
  (i && ((t.fillStyle = '#ff0000'), t.fillRect(i.minX, i.minZ, i.maxX - i.minX, i.maxZ - i.minZ)),
    u && n(...u, 15, '255,0,0', 1),
    n(g.HERO_SPAWN.x, g.HERO_SPAWN.z, 8, '255,0,0', 0.65));
  for (const { x: e, z: o } of g.KING_SPOTS) n(e, o, 8, '255,0,0', 0.88);
  t.globalCompositeOperation = 'lighter';
  for (const [e, o, a, s] of m)
    (n(e, o, Math.max(0.62, a * 1.65), '0,0,255', 0.76),
      s > 1.8 && n(e + s * 0.43, o + s * 0.1, a + s * 0.65, '0,0,255', 0.33));
  for (const { x: e, z: o, radius: a, power: s } of p) n(e, o, a * 1.23, '0,255,0', Math.min(0.94, s * 0.53));
  if (f) {
    t.globalCompositeOperation = 'destination-out';
    const e = new Path2D();
    e.moveTo(...f.stream[0]);
    for (const o of f.stream.slice(1)) e.lineTo(...o);
    for (const [o, a] of [
      [1.1, 0.34],
      [0.48, 0.52],
      [-0.37, 0.76],
    ])
      ((t.lineWidth = 2 * (f.width + o)),
        (t.strokeStyle = t.fillStyle = 'rgba(0,0,0,' + a + ')'),
        t.stroke(e),
        t.beginPath(),
        t.arc(f.pond.x, f.pond.z, f.pond.r + o, 0, Math.PI * 2),
        t.fill());
  }
  const h = new O(c);
  return ((h.flipY = !1), h);
}
function D(v, r) {
  for (const [p, m] of Object.values(v).entries())
    ((m.customProgramCacheKey = () => 'cinder-flame-' + p),
      (m.onBeforeCompile = (i) => {
        ((i.uniforms.cbTime = r),
          (i.vertexShader =
            `uniform float cbTime;
` +
            i.vertexShader.replace(
              '#include <begin_vertex>',
              `
        #include <begin_vertex>
        float h = position.y;
        float phase = cbTime * 7. + dot(instanceMatrix[3].xz,vec2(1.12,.56)) + ${p}.0;
        float lobe = sin(phase + position.x*5. - h*4.) + .53 * cos(phase*1.73 + position.z*5.);
        transformed.xz *= .89 + .098 * lobe;
        transformed.y *= 1.11 + .19 * lobe;
        transformed.xz += vec2(sin(phase-h*4.),cos(phase*.7-h*5.)) * h*h*.095;
        transformed += vec3(.02,0.,.13) * mat3(instanceMatrix) * h*h;
      `,
            )));
      }));
}
function V(v, r, p, m) {
  r.flames && D(r.flames, p.cbTime);
  const i = C(8053),
    g = [],
    u = [],
    f = [...m, ...r.fires];
  for (let n = 0; n < 62; n++)
    for (const { x: h, y: e, z: o, size: a, lane: s } of f) (g.push(h, e, o), u.push(i(), i(), a, s ?? -1));
  const c = new W(),
    t = new P();
  (t.setAttribute('position', new M(g, 3)), t.setAttribute('spark', new M(u, 4)));
  const d = new I({
      uniforms: { cbTime: p.cbTime, cbLane: p.cbLane, focus: { value: c }, height: { value: 800 } },
      transparent: !0,
      depthWrite: !1,
      blending: j,
      vertexShader: `
      uniform float cbTime, height;
      uniform vec3 focus, cbLane;
      attribute vec4 spark;
      varying float glow;
      void main(){
        float lane = spark.w < 0. ? 0. : cbLane[int(max(0.,spark.w))];
        float t = fract(cbTime*(.35+spark.x*.38) + spark.y);
        float a = 92.*spark.x + t*4.2;
        vec3 p = position;
        p.y += (t*(1.96+spark.x*2.1+lane) - t*t*.52) * spark.z;
        p.xz += (.12+t*.6)*vec2(cos(a),sin(a)) + vec2(-.43,1.36) * t*t;
        vec4 v = modelViewMatrix * vec4(p,1.);
        gl_Position = projectionMatrix*v;
        gl_PointSize = clamp(height*(.097 + .146*spark.y)/max(-v.z,1.),1.,13.);
        glow = (1.-smoothstep(.54,1.,t)) * smoothstep(.04,.19,t) * (.54 + .46*cos(a*2.9));
        glow *= (.85+lane) * (1.-smoothstep(22.,48.,length(position.xz-focus.xz)));
      }`,
      fragmentShader: `
      varying float glow;
      void main(){
        float r = length((gl_PointCoord-.5)*vec2(2.1,1.61));
        gl_FragColor = vec4(vec3(3.9,1.36,.19),glow*(1.-smoothstep(.08,.93,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    l = new B(t, d);
  return (
    (l.name = 'cinder-sparks'),
    (l.userData.sources = f),
    (l.renderOrder = 3),
    (l.onBeforeRender = (n) => {
      d.uniforms.height.value = n.domElement.height;
    }),
    v.add(l),
    {
      focus: c,
      setDetail(n) {
        t.setDrawRange(0, f.length * { low: 12, mid: 31, high: 62 }[n]);
      },
    }
  );
}
export { V as a, N as e, L as f };
