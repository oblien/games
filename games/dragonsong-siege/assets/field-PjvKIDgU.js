import { g as y, aL as w, S, bf as C } from './three.module-DmVVhVvg.js';
import { c as P } from './changbaiLook-BCefswYW.js';
import { c as F } from './cinderAssets-BjOfoaHH.js';
const p = new Map(),
  m = new WeakSet();
async function L(i, u) {
  if (!P(i) || typeof Image > 'u') return null;
  async function s(t) {
    const r = t.endsWith('.png'),
      f = i + '/cinder/' + t + (r ? '' : '.jpg'),
      o = F(f);
    if (!p.has(o)) {
      const e = new Image();
      (r && m.add(e),
        (e.src = o),
        p.set(
          o,
          e.decode().then(
            () => e,
            (n) => {
              throw (p.delete(o), n);
            },
          ),
        ));
    }
    return [
      t
        .split('/')
        .pop()
        .replace(/\.png$/, ''),
      await p.get(o),
    ];
  }
  try {
    return Object.fromEntries(await Promise.all(u.map(s)));
  } catch (t) {
    return (console.warn('Optional scenery unavailable for ' + i + '. Using the original terrain.', t), null);
  }
}
const _ = `
uniform float fTime, fDetail;
varying vec3 fPos;
float fLuma(vec3 c) { return dot(c, vec3(.22,.68,.1)); }
vec3 fRelief(vec3 n, vec3 p, float height, float scale) {
  vec3 dx = dFdx(p), dy = dFdy(p);
  vec3 x = cross(dy,n), y = cross(n,dx);
  float area = dot(dx,x);
  vec3 tilt = sign(area) * (dFdx(height)*x + dFdy(height)*y) / max(.000001,abs(area));
  return normalize(n - clamp(tilt * scale, vec3(-.44), vec3(.44)));
}
`;
function M(i, u) {
  const s = new WeakMap(),
    t = new WeakSet(),
    r = { fTime: { value: 0 }, fDetail: { value: 1 }, fLocal: { value: new y() } },
    f = {};
  let o = _;
  for (const [e, n] of Object.entries(u)) {
    const a = new w(n);
    ((a.colorSpace = S),
      (a.anisotropy = 4),
      m.has(n) || (a.wrapS = a.wrapT = C),
      (a.needsUpdate = !0),
      (f[e] = a));
    const c = 'f' + e[0].toUpperCase() + e.slice(1);
    ((r[c] = { value: a }),
      (o +=
        'uniform sampler2D ' +
        c +
        `;
`));
  }
  return (
    (i.userData.fieldTextures = Object.values(f)),
    {
      textures: f,
      uniforms: r,
      setDetail(e) {
        r.fDetail.value = e === 'low' ? 0 : 1;
      },
      update(e) {
        ((r.fTime.value = e), r.fLocal.value.copy(i.matrixWorld).invert());
      },
      clone(e, n = '') {
        if (t.has(e)) return e;
        s.has(e) || s.set(e, new Map());
        const a = s.get(e);
        if (!a.has(n)) {
          const c = e.clone();
          ((c.onBeforeCompile = e.onBeforeCompile),
            (c.customProgramCacheKey = e.customProgramCacheKey),
            a.set(n, c));
        }
        return a.get(n);
      },
      apply(e, n, { common: a = '', surface: c = '', light: d = '', uniforms: g = {} }) {
        if (t.has(e)) return e;
        t.add(e);
        const v = e.onBeforeCompile,
          h = e.customProgramCacheKey() + '|field-' + n;
        return (
          (e.customProgramCacheKey = () => h),
          (e.onBeforeCompile = function (l, x) {
            (v.call(this, l, x),
              Object.assign(l.uniforms, r, g),
              (l.vertexShader =
                `uniform mat4 fLocal; varying vec3 fPos;
` +
                l.vertexShader.replace(
                  '#include <project_vertex>',
                  `#include <project_vertex>
            fPos = (fLocal * vec4(cameraPosition + mvPosition.xyz * mat3(viewMatrix), 1.)).xyz;`,
                )),
              (l.fragmentShader =
                o +
                a +
                `
` +
                l.fragmentShader
                  .replace(
                    '#include <normal_fragment_maps>',
                    `
            #include <normal_fragment_maps>
            ${c}
          `,
                  )
                  .replace(
                    '#include <opaque_fragment>',
                    d +
                      `
#include <opaque_fragment>`,
                  )));
          }),
          (e.needsUpdate = !0),
          e
        );
      },
    }
  );
}
export { M as c, L as l };
