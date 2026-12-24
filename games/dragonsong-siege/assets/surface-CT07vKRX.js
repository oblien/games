import { aL as A, S as P } from './three.module-DmVVhVvg.js';
import { c as C } from './cinderAssets-BjOfoaHH.js';
import { d, V as k, L as M, K as F } from './map-BTntZ7Ml.js';
import { c as L } from './changbaiLook-BCefswYW.js';
import { w as K } from './tianwangLight-6u5IUMdW.js';
import { K as f } from './chibi-yW9gdNv3.js';
import { b as O } from './crowd-CNJqra3Q.js';
import { P as c } from './toon-mYFpz2Z5.js';
function R() {
  const e = 'vec2 point=(cameraPosition-vViewPosition*mat3(viewMatrix)).xz;';
  if (d === 'daimac')
    return `
    ${e}
    vec2 disc=point-vec2(${k.x.toFixed(2)},${k.z.toFixed(2)});
    brass=1.-smoothstep(12.,50.,dot(disc,disc));
    #if NUM_DIR_LIGHTS > 0
      vec3 sun=directionalLights[0].color;
      sand=smoothstep(0.,1.,sun.r-sun.b)*(1.-smoothstep(155.,390.,dot(point,point)));
    #endif
  `;
  if (d === 'lamdu') {
    const [n, o] = M[0].pts.at(-1);
    return `
      ${e}
      point-=vec2(${n.toFixed(2)},${o.toFixed(2)});
      brass=1.-smoothstep(29.,108.,dot(point,point));
    `;
  }
  if (d !== 'daohoa') return '';
  const { x: t, z: a } = F[0];
  return `
    ${e}
    const vec2 axis=vec2(${t.toFixed(5)},${a.toFixed(5)});
    vec2 p=abs(vec2(dot(point,axis),dot(point,vec2(-axis.y,axis.x))));
    float nearest=max(max(p.x,p.y),.707107*(p.x+p.y));
    pearl=1.-smoothstep(5.,43.,dot(point,point)+dot(axis,axis)-2.*nearest);
  `;
}
const E = `
  {
    // The lobby camera is well below 10. A common height keeps every
    // actor at the same strength as the battle camera pans.
    float fieldFade = saturate((cameraPosition.y - 10.) * .055);
    vec3 n=nonPerturbedNormal;
    #if NUM_POINT_LIGHTS > 0
      vec3 view=normalize(vViewPosition);
      float cosine=dot(n,view);
      // Screen-space slope of the *geometric* normal. A narrow highlight
      // on a curved hat needs enough coverage to survive the pixel grid.
      float grazing=1.-smoothstep(.065,.44+.25*min(.68,fwidth(cosine)),abs(cosine));
      float crown=smoothstep(.06,.82,n.y+.21*n.x);
      // Approximate the height of a pixel in world units at the mesh.
      // On a small display the same arc only covers half as many pixels.
      float pixel=abs(dFdy(vViewPosition.y/vViewPosition.z)*vViewPosition.z);
      float coarse=smoothstep(.045,.073,pixel);
      float brass=0.,sand=0.,pearl=0.;
      ${R()}
      vec3 skyKey=vec3(.62,.81,1.12);
      #if NUM_DIR_LIGHTS > 0
        // The desert sun's colour moves continuously into moonlight.
        skyKey=mix(skyKey,directionalLights[0].color,.54);
      #endif
      vec3 colour=max(vec3(0.),outgoingLight);
      float value=dot(colour,vec3(.299,.587,.114));
      vec3 tint=mix(skyKey,colour/(.04+value),.57);
      float rim=grazing*crown;
      float shade=.018;
      float ceiling=.78;
      float lip=smoothstep(.72,.98,n.y+.05*n.x)*(1.-smoothstep(.07,.62,abs(cosine)));
      #ifdef FIELD_HERO
        // Keep dark armour dark on polished ground. Let the already
        // reflective facets carry the highlight. Shade the lee side of
        // bronze more than cloth. Only the rim uses the player's gain.
        float metal=smoothstep(.05,.50,metalnessFactor);
        shade+=.065*(1.-smoothstep(.04,.11,value));
        shade+=mix(.038,.143,metal)*(1.-crown)*(1.-.98*sand);
        rim*=mix(1.,1.14*smoothstep(.11,.22,value),brass);
        rim*=1.-(.974-.14*coarse)*sand;
        float sheen=smoothstep(.08,.23,dot(diffuseColor.rgb,vec3(.25,.65,.10)))*(1.-metal);
        rim+=1.8*lip*sheen*(1.-.70*max(sand,pearl));
        ceiling+=.34*sheen;
        // Warm cloth is close in value to the pale guardian platforms.
        float warm=pearl*smoothstep(0.,.13,colour.r-colour.b);
        shade+=.082*warm;
        rim*=1.-.91*warm;
      #elif defined(WINTER_CLOTH) && !defined(CAMPAIGN_HOST)
        // The camp hats have flat panels with a sharp turn at the brim.
        rim=(1.-smoothstep(.17,.81,abs(cosine)))*smoothstep(-.03,.70,n.y+.21*n.x);
        rim*=1.-max(max(pearl,.84*brass),sand);
        shade+=.023*brass;
        tint=mix(tint,colour/(.025+value),.23);
      #else
        rim*=1.-.86*pearl;
        shade+=.044*(1.-smoothstep(.04,.15,value))+.042*(1.-crown);
        #ifdef CAMPAIGN_HOST
          // White feathers have their own specular return.
          float white=smoothstep(.22,.48,min(min(colour.r,colour.g),colour.b));
          shade*=1.-white;
          rim*=(.88-.40*brass)*(1.-white);
          ceiling+=.16;
        #elif !defined(STANDARD)
          // Short fur on snow picks up the sky much faster than silk.
          rim*=.44;
          shade+=.065*(1.-smoothstep(.05,.18,value));
          rim+=.17*lip*smoothstep(.05,.20,value);
        #endif
        rim*=1.-sand*(.976-.35*smoothstep(.16,.28,value));
        #ifdef CAMPAIGN_HOST
          rim+=lip*(.52-.4*pearl)*smoothstep(.025,.14,value);
        #endif
      #endif
      outgoingLight*=1.-shade*fieldFade;
      outgoingLight+=tint*min((.47+.36*coarse)*rim*fieldKey*fieldFade,max(0.,ceiling-value));
    #else
      // Direct path. No texture reads, no extra crowd shader.
      float rim=max(0.,n.y-2.7*abs(n.z));
      outgoingLight+=vec3(.12,.15,.19)*(fieldKey*fieldFade*rim);
    #endif
  }
`;
function S(e, t) {
  L(d) &&
    ((e.uniforms.fieldKey = { value: t }),
    (e.fragmentShader =
      `uniform float fieldKey;
` +
      e.fragmentShader.replace(
        '#include <opaque_fragment>',
        E +
          `
#include <opaque_fragment>`,
      )));
}
function U(e, t) {
  const a = e.onBeforeCompile,
    n = e.customProgramCacheKey();
  (a !== K && (e.customProgramCacheKey = () => n + '|field'),
    (e.onBeforeCompile = (o, r) => {
      (a.call(e, o, r),
        (o.fragmentShader =
          `#define FIELD_HERO
` + o.fragmentShader),
        S(o, t ? 1.48 : 1.04));
    }));
}
function J(e) {
  return (t, a, n) => {
    const o = e(t, a, n);
    if (!o || !L(d)) return o;
    const r = new Set();
    return (
      o.group.traverse((l) => {
        const s = l.material;
        !l.isSkinnedMesh || !s.isMeshStandardMaterial || r.has(s) || (r.add(s), U(s, a));
      }),
      o
    );
  };
}
const v = { skin: 'leather', lacquer: 'lamellar', monk: 'border' },
  m = {},
  D = `
    #ifdef WINTER_FACES
      if(vPatLK.y==0. && vPatUv.x>0.) {
        if(layer==${c.indexOf(v.skin)}.) {
          vec2 cell=abs(fract(3.*vPatUv)-.5);
          // The painted features give way to the vertex colours along
          // the temples and scalp. Never sample a neighbouring face.
          float fade=max(smoothstep(.205,.335,cell.x),smoothstep(.297,.443,cell.y));
          vec3 skin=textureGrad(cbMasters,vPatUv,uvX,uvY).rgb;
          diffuseColor.rgb=mix(skin,diffuseColor.rgb,fade);
        }
        #ifdef WINTER_OPERA
        else if(layer==${c.indexOf(v.lacquer)}.) {
          diffuseColor.rgb=textureGrad(cbOpera,vPatUv,uvX,uvY).rgb;
        }
        #endif
      }
    #endif
    #ifdef WINTER_MONK
      if(layer==${c.indexOf(v.monk)}. && vPatLK.y==0.) {
        vec3 dye=textureGrad(cbMonk,vPatUv,uvX,uvY).rgb;
        if(vPatUv.x<.5 && vPatUv.y>.5){
          float fade=max(smoothstep(.079,.127,abs(vPatUv.x-.25)),smoothstep(.926,.985,vPatUv.y));
          diffuseColor.rgb=mix(dye,diffuseColor.rgb,fade);
        }else{
          diffuseColor.rgb=mix(diffuseColor.rgb,dye,.72);
        }
      }
    #endif
`,
  Q = {
    fur: ['longfur', 0.5],
    iron: ['engrave', 0.96],
    scale: ['lamellar', 0.72],
    hide: ['leather', 0.28],
    bone: ['wood', 0.38],
    skin: ['leather', 0.24],
    hemp: ['weave', 0.17],
    damask: ['twill', 0.19],
    cloud: ['brocade', 0.21],
    plum: ['silk', 0.2],
  },
  H = `
    float layer=vPatLK.x;
    float crane=1.-step(.1,abs(layer-${c.indexOf('brocade')}.));
    float blossom=1.-step(.1,abs(layer-${c.indexOf('silk')}.));
    float lotus=1.-step(.1,abs(layer-${c.indexOf('twill')}.));
    float linen=1.-step(.1,abs(layer-${c.indexOf('weave')}.));
    if(vPatLK.y>0. && crane+blossom+lotus+linen>.5){
      vec2 silkUV=vec2(blossom+lotus,crane+blossom);
      vec2 thread=vec2(vPatUv.x,1.-vPatUv.y);
      grain=textureGrad(cbCloth,(silkUV+.025+fract(thread)*.95)*.5,threadX,threadY).r;
      float stitch=smoothstep(.515,.83,grain);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.83,.688,.43),stitch*(.32-.23*linen));
      diffuseColor.rgb*=max(.56,1.+(grain-.43)*1.55);
    }
`,
  $ = `
  #if defined(FIN_PAT) && defined(FIN_CHAR)
    float g = vFin.y;
    float metal = smoothstep(.82,.95,g);
    float scaled = smoothstep(.62,.7,g)*(1.-metal);
    float hair = smoothstep(.41,.49,g)*(1.-scaled-metal);
    vec2 tile = vec2(1.-scaled-hair, metal+hair);
    vec2 texUV = (tile + .018 + .964*fract(vPatUv))*.5;
    vec2 uvX=dFdx(vPatUv),uvY=dFdy(vPatUv);
    vec2 threadX=uvX*.482,threadY=uvY*.482;
    float grain = textureGrad(cbPelt, texUV, threadX,threadY).r;
    #ifdef WINTER_CLOTH
      if(vPatLK.y==0.) grain=.46;
      else if(abs(g-.24)<.005) grain=mix(.46,grain,.204);
      ${H}
      ${D}
    #endif
    float light = max(.17,1.+(grain-.46)*(1.36+metal*1.28+hair*.96+scaled*.94));
    diffuseColor.rgb *= light;
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 u = cross(dy,normal), v = cross(normal,dx);
    float area = dot(dx,u);
    vec3 delta = sign(area)*(dFdx(grain)*u+dFdy(grain)*v)/max(.0000001,abs(area));
    normal = normalize(normal-clamp(delta*(.012+metal*.011),vec3(-.34),vec3(.34)));
  #endif
`,
  z = `
  #if defined(FIN_PAT) && defined(FIN_CHAR)
    vec3 V = normalize(vViewPosition);
    vec3 H = normalize(V+mat3(viewMatrix)*normalize(vec3(-.4,1.,.36)));
    float edge = pow(1.-clamp(dot(V,normal),0.,1.), 3.);
    float shine = pow(max(0.,dot(normal,H)), 34.);
    #ifdef WINTER_CLOTH
      // A soft key from above the camera, with warm reflected light on
      // faces. This keeps dyed cloth legible in the shadow of the gates.
      float keyLight=smoothstep(-.76,.97,dot(normal,normalize(vec3(-.47,.51,.76))));
      vec3 pigment=diffuseColor.rgb;
      float skin=1.-smoothstep(.005,.019,abs(g-.24));
      vec3 keyTint=mix(vec3(.95,.988,1.08),vec3(1.06,.947,.84),skin);
      outgoingLight*=.74+.1*light;
      outgoingLight+=keyTint*pigment*(.146+.36*keyLight+.071*skin);
      outgoingLight+=sqrt(max(pigment,vec3(0.)))*(.021+.038*keyLight);
      // Roll off highlights on sunlit embroidery.
      float lum=dot(outgoingLight,vec3(.2126,.7152,.0722));
      outgoingLight*=lum>.56?(.56+.32*(1.-exp(-3.125*(lum-.56))))/lum:1.;
    #else
      outgoingLight *= (.41+.36*sqrt(clamp(diffuseColor.rgb,0.,1.))) * (.91+.12*light);
    #endif
    outgoingLight += vec3(.55,.74,.92)*(.041+.062*hair+.16*metal)*edge;
    outgoingLight += (.018 + .47*metal + .16*scaled)*shine*mix(vec3(1.),diffuseColor.rgb,.54);
    #ifdef CAMPAIGN_HOST
      // Keep the original enamel colours at the lit edge, darken the
      // undersides of overlapping scales and pull back saturated dyes.
      float plane = smoothstep(-.66,.86,dot(normal,normalize(vec3(-.46,.79,.28))));
      float value = dot(outgoingLight,vec3(.2126,.7152,.0722));
      outgoingLight=mix(outgoingLight,vec3(value),.17-.12*metal)
        * mix(vec3(.43,.48,.59),vec3(1.1,1.04,.99),plane);
      outgoingLight+=vec3(.96,.69,.4)*metal*shine*.21;
    #endif
  #endif
`;
let I = f.KIND_MAT,
  b;
async function y(e) {
  const t = new Image();
  ((t.src = C('truongbach/cinder/' + e + '.jpg')), await t.decode());
  const a = new A(t);
  return ((a.needsUpdate = !0), { value: a });
}
let _;
function N() {
  return (_ ??= Promise.all([y('hide'), y('cloth').catch(() => null)]).catch((e) => {
    throw ((_ = null), e);
  }));
}
async function x(e, t) {
  const a = (await y(e)).value;
  a.colorSpace = P;
  const n = document.createElement('canvas'),
    o = (n.width = 384),
    r = (n.height = 128 * t),
    l = n.getContext('2d');
  l.drawImage(a.image, 0, 0, o, r);
  const s = l.getImageData(0, 0, o, r).data;
  return {
    value: a,
    sample: (h, i, g) => {
      const p = 4 * (Math.floor(h * o) + Math.floor((1 - i) * r) * o);
      return g.setRGB(s[p] / 255, s[p + 1] / 255, s[p + 2] / 255, P);
    },
  };
}
function w(e, t, { army: a = !1, residentsOnly: n = !1 } = {}) {
  const o = f.MAT.toonF,
    r = o.clone(),
    l = !a && t && (n || m.lacquer) && m.skin,
    s = l && !n && m.lacquer,
    u = !a && !n && t && m.monk,
    h = s ? '|cinder-robe-painted' : l ? '|cinder-robe-faces' : t ? '|cinder-robe' : '|cinder-hide';
  return (
    (r.customProgramCacheKey = () =>
      o.customProgramCacheKey() + h + (u ? '|shaolin' : '') + (a ? '|host' : '')),
    (r.onBeforeCompile = (i, g) => {
      (o.onBeforeCompile(i, g),
        a &&
          (i.fragmentShader =
            `#define CAMPAIGN_HOST
` + i.fragmentShader),
        t &&
          ((i.uniforms.cbCloth = t),
          (i.fragmentShader =
            `#define WINTER_CLOTH
uniform sampler2D cbCloth;
` + i.fragmentShader),
          l &&
            ((i.uniforms.cbMasters = l),
            (i.fragmentShader =
              `#define WINTER_FACES
uniform sampler2D cbMasters;
` + i.fragmentShader)),
          s &&
            ((i.uniforms.cbOpera = s),
            (i.fragmentShader =
              `#define WINTER_OPERA
uniform sampler2D cbOpera;
` + i.fragmentShader)),
          u &&
            ((i.uniforms.cbMonk = u),
            (i.fragmentShader =
              `#define WINTER_MONK
uniform sampler2D cbMonk;
` + i.fragmentShader))),
        (i.uniforms.cbPelt = e),
        (i.fragmentShader =
          `uniform sampler2D cbPelt;
` +
          i.fragmentShader
            .replace(
              '#include <normal_fragment_maps>',
              `#include <normal_fragment_maps>
` + $,
            )
            .replace(
              '#include <opaque_fragment>',
              z +
                `
#include <opaque_fragment>`,
            )),
        S(i, a ? 0.8 : t ? 1.25 : 0.34));
    }),
    O(r),
    { ...f.KIND_MAT, toonF: r }
  );
}
async function Z({ residentsOnly: e = !1 } = {}) {
  const [[t, a], n, o, r] = await Promise.all([
    N(),
    x('masters', 3).catch(() => null),
    e ? null : x('opera', 1).catch(() => null),
    e ? null : x('shaolin', 3).catch(() => null),
  ]);
  (Object.assign(m, { skin: n, lacquer: o, monk: r }),
    (I = w(t)),
    (b = a ? w(t, a, { residentsOnly: e }) : f.KIND_MAT));
}
const ee = (e) => (e && b ? b : f.KIND_MAT);
let T;
function te() {
  return (T ??= N()
    .then(([e, t]) => w(e, t, { army: !0 }))
    .catch((e) => {
      throw ((T = null), e);
    }));
}
function ae(e, t) {
  const a = e ? I : f.KIND_MAT;
  return t ? { ...a, unlit: a.unlit.clone() } : a;
}
export { S as a, m as b, ee as c, v as d, J as e, N as f, U as g, te as h, Q as i, Z as p, ae as s };
