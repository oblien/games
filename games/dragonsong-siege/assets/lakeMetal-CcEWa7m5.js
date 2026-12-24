import { G as h, a6 as u, k, b0 as g } from './three.module-DmVVhVvg.js';
import { p as v } from './crowd-CNJqra3Q.js';
import { P as x } from './toon-mYFpz2Z5.js';
import { warmArrivals as y } from './arrival-iqX4wCR_.js';
import { f as b, a as w } from './surface-CT07vKRX.js';
import { w as F } from './tianwangLight-6u5IUMdW.js';
import './cinderAssets-BjOfoaHH.js';
import './map-BTntZ7Ml.js';
import './changbaiLook-BCefswYW.js';
import './chibi-yW9gdNv3.js';
import './BufferGeometryUtils-Da9MWot5.js';
const n = (t) => x.indexOf(t) + '.0',
  L = `
  float family=floor(lakePatch.x), finish=lakePatch.y;
  float gilded=smoothstep(.86,.95,finish);
  float lamella=smoothstep(.62,.71,finish)*(1.-gilded);
  float pelt=smoothstep(.41,.49,finish)*(1.-lamella-gilded);
  vec2 tile=vec2(1.-pelt-lamella,pelt+gilded);
  vec2 dxLake=dFdx(lakeUV)*.475,dyLake=dFdy(lakeUV)*.475;
  float grain=textureGrad(lakeHide,tile*.5+.013+.475*fract(lakeUV),dxLake,dyLake).r;
  vec3 tint=diffuseColor.rgb;
  float base=dot(tint,vec3(.26,.64,.1));
  roughnessFactor=.82-.21*lamella-.386*gilded;
  metalnessFactor=.45*lamella+.71*gilded;
  if(finish<.23){
    // Silk and twill occupy the right column. The weave starts at
    // the opposite end of the V axis to the hide.
    vec2 cell=vec2(family==${n('silk')}||family==${n('twill')}?1.:0.,
                   family==${n('silk')}||family==${n('brocade')}?1.:0.);
    vec2 flip=vec2(1.,-1.);
    float thread=textureGrad(lakeCloth,cell*.5+.013+.475*fract(lakeUV*flip),dxLake*flip,dyLake*flip).r;
    float stitch=smoothstep(.51,.81,thread);
    tint*=max(.52,1.+1.64*(thread-.445));
    tint=mix(tint,vec3(.74,.495,.221),.36*stitch);
    metalnessFactor=.32*stitch;
    roughnessFactor-=.21*stitch;
  }else{
    // The recesses in gilt and the grain of leather stay dark.
    float etch=grain-.465;
    tint*=max(.38,1.+etch*(.66+2.25*pelt+1.85*gilded+1.21*lamella));
    roughnessFactor=clamp(roughnessFactor-etch*(.6*gilded+.31*lamella),.31,.9);
  }
  diffuseColor.rgb=max(vec3(.001),mix(tint,vec3(base),.11));
`;
function C([t, l]) {
  if (!l) return null;
  const i = new g({ vertexColors: !0 });
  return (
    (i.customProgramCacheKey = () => 'lake/winter-metal'),
    (i.onBeforeCompile = (e) => {
      (v(e), Object.assign(e.uniforms, { lakeHide: t, lakeCloth: l }));
      const a = `varying vec2 lakePatch,lakeUV;
`;
      ((e.vertexShader =
        a +
        `attribute vec2 patUv,pat; attribute float gloss;
` +
        e.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 lakePatch=vec2(pat.x,gloss);lakeUV=patUv;`,
        )),
        (e.fragmentShader =
          a +
          `uniform sampler2D lakeHide,lakeCloth;
` +
          e.fragmentShader.replace(
            '#include <metalnessmap_fragment>',
            `#include <metalnessmap_fragment>
` + L,
          )),
        F(e),
        w(e, 1));
    }),
    i
  );
}
const s =
  typeof Image > 'u'
    ? null
    : await b()
        .then(C)
        .catch(() => null);
function K(t, l, i) {
  let e;
  (t.group.traverse((a) => {
    a.userData.chibiKind === 'toonF' && (e = a);
  }),
    (t.setLakeTier = (a) => {
      const o = l.toonF;
      ((l.toonF = a === 'low' ? i : s), e.material === o && (e.material = l.toonF));
    }));
}
function q(t, l, i, e) {
  if ((y(t, l, i, e), !s)) return;
  const a = new h();
  a.add(new u(new k(), s));
  let o;
  function c() {
    var m, d;
    const { tier: r } = t.quality,
      f = r + '/' + e.castShadow;
    if (f !== o) {
      o = f;
      for (const p of t.enemies) (d = (m = p.model).setLakeTier) == null || d.call(m, r);
      r !== 'low' && queueMicrotask(() => t.prepareLobbyActor(a));
    }
  }
  (c(),
    t.fx.addKeeper((r) => {
      r && c();
    }));
}
export { s as metal, K as trackCoat, q as warmLake };
