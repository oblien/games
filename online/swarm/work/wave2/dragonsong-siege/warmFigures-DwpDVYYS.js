import {
  i as Y,
  E as H,
  c as Z,
  T as L,
  k as A,
  l as B,
  m as J,
  V as I,
  at as Q,
  g as ee,
  aA as te,
  a as E,
  a5 as oe,
  a6 as _,
  h as U,
  _ as ae,
  j as O,
  G as X,
  a2 as R,
  v as se,
  a3 as ne,
  I as ie,
  aL as j,
  D as V,
  b0 as W,
  b6 as re,
  M as le,
} from './three.module-DmVVhVvg.js';
import {
  N as S
} from './fx-SsD-wn0D.js';
import {
  d as y
} from './map-BTntZ7Ml.js';
import {
  c as ce
} from './changbaiLook-BCefswYW.js';
const G = new WeakMap();

function Pe(a, e, n = !1) {
  G.has(a) || G.set(a, []);
  const s = G.get(a),
    t = n ? 2 : e ? 1 : 0;
  if (s[t]) return s[t];
  const i = [],
    c = [],
    f = [],
    P = [],
    b = [];

  function C(o, l, r, p = 0, v = 0) {
    const h = n && r !== 6 ? (r === 0 ? 0.78 : 0.64) : 1;
    (i.push(o[0] * h, o[1], o[2] * h), c.push(...l), f.push(r), P.push(p), b.push(v));
  }
  const d = a.attributes;
  for (let o = 0; o < d.position.count; o++) {
    const l = d.aPart.getX(o);
    if (l === 1) continue;
    const r = d.position.getX(o),
      p = d.position.getY(o),
      v = d.position.getZ(o),
      h = d.aAlong.getX(o);
    C(
      [r * (0.81 - 0.153 * h), p, v * 0.83],
      [d.normal.getX(o), d.normal.getY(o), d.normal.getZ(o)],
      l,
      d.aEdge.getX(o),
      h,
    );
  }

  function w(o, l, r = !1) {
    var F;
    const {
      position: p,
      normal: v
    } = o.attributes,
      h = r ? -1 : 1;
    for (let M = 0; M < (((F = o.index) == null ? void 0 : F.count) ?? p.count); M++) {
      const x = o.index ? o.index.getX(M) : M;
      C([p.getX(x) * h, p.getY(x), p.getZ(x)], [v.getX(x) * h, v.getY(x), v.getZ(x)], l);
    }
    o.dispose();
  }
  const m = new Y();
  (m.moveTo(0, -0.04),
    m.quadraticCurveTo(0.074, -0.014, 0.106, -0.091),
    m.bezierCurveTo(0.141, -0.067, 0.105, -0.035, 0.082, -0.027),
    m.quadraticCurveTo(0.13, -0.001, 0.167, -0.051),
    m.bezierCurveTo(0.158, 0.032, 0.084, 0.022, 0.065, 0.05),
    m.lineTo(0.032, 0.094),
    m.lineTo(0, 0.057),
    m.closePath());
  for (const o of [!0, !1]) {
    const l = new H(m, {
      depth: 0.048,
      curveSegments: e ? 7 : 2,
      bevelEnabled: e,
      bevelSegments: 1,
      bevelThickness: 0.007,
      bevelSize: 0.005,
    });
    (l.translate(0, 0, -0.024), e && w(l.clone().scale(0.94, 0.84, 1.07), 3, o), w(l, 1, o));
  }
  const q = e ? 32 : 8;
  if (
    (w(new Z(0.049, 0.049, 0.075, q).rotateX(Math.PI / 2), 4),
      w(new L(0.032, 0.009, e ? 6 : 3, q).translate(0, -0.202, 0), 1),
      n)
  ) {
    const o = (l, r) => C([l, r, 0], [0, 0, 1], 6);
    (o(-0.25, -0.65), o(0.25, -0.65), o(0.25, 0.88), o(-0.25, -0.65), o(0.25, 0.88), o(-0.25, 0.88));
  }
  if (e) {
    for (const o of [-0.05, -0.155]) w(new L(0.022, 0.004, 6, 18).rotateX(Math.PI / 2).translate(0, o, 0), 1);
    for (const o of [-1, 1]) {
      w(new L(0.048, 0.006, 7, q).translate(0, 0, o * 0.039), 1);
      for (const l of [-1, 1]) {
        const r = new J(
          [
            [0.022, 0.031],
            [0.082, 0.007],
            [0.12, -0.004],
            [0.082, -0.016],
            [0.066, -0.002],
            [0.078, -0.004],
          ].map(([p, v]) => new I(p * l, v, o * 0.034)),
        );
        w(new Q(r, 23, 0.0033, 5, !1), 1);
      }
    }
    for (const o of [-1, 1]) {
      let l = function(r, p) {
        const v = r / 28;
        C(
          [o * (0.014 + p * 0.012 * (1 - 0.72 * v)), -0.229 - v * (o < 0 ? 0.25 : 0.32), 0],
          [0, 0, 1],
          5,
          p,
          v,
        );
      };
      for (let r = 0; r < 28; r++)(l(r, -1), l(r, 1), l(r + 1, -1), l(r + 1, -1), l(r, 1), l(r + 1, 1));
    }
  }
  const T = new A();
  for (const [o, l, r] of [
      ['position', i, 3],
      ['normal', c, 3],
      ['aPart', f, 1],
      ['aEdge', P, 1],
      ['aAlong', b, 1],
    ])
    T.setAttribute(o, new B(l, r));
  return (T.computeBoundingSphere(), (s[t] = T), T);
}
const fe = `
  uniform float uTime,uNoiseF;
  uniform vec3 uSun;
  varying vec3 vWN,vWP,vLP,vIC;
  varying float vEdge,vAlong,vPart,vSeed;
  ${S}
  void main(){
    float u=vAlong,e=abs(vEdge),t=uTime;
    float spirit=clamp(vIC.g,0.,1.),ink=vIC.b;
    #ifdef SWORD_INTENT
      // A trace of moonlight through each of the six apparitions.
      vec3 pearl=mix(vec3(.62,1.19,1.54),vec3(.66,.61,1.2),ink);
      vec3 amber=vec3(1.86,1.11,.434);
      if(vPart>5.5){
        vec2 q=vLP.xy;
        float phase=uTime*2.3+vSeed;
        float d=abs(q.x);
        float h=clamp((-q.y-.184)/.406,0.,1.);
        float lane=smoothstep(-.04,.22,q.y)*(1.-smoothstep(.56,.86,q.y));
        float haze=exp(-d*22.)*lane;
        float spark=exp(-length(q*vec2(.74,1.24))*27.);
        // Two fine moving filaments pull in toward the shoulders.
        float hand=vSeed<3.*3.71?-1.:1.;
        float curl=q.x-hand*h*(.106+.064*sin(6.*h-phase));
        float wisp=exp(-abs(curl)*122.)+.55*exp(-abs(curl+.053*h*cos(4.*h+phase))*174.);
        wisp*=smoothstep(.0,.14,h)*(1.-smoothstep(.18,.98,h));
        vec3 light=pearl*(.35*haze+.47*wisp)+amber*(spark*.32+wisp*.19);
        gl_FragColor=vec4(light*(.52+.89*spirit)*(1.-vIC.r),0.);
        return;
      }
    #endif
    vec2 p=vec2(vLP.y,vLP.x*2.7+vLP.z);
    float n=fbm(p*uNoiseF+vSeed);
    float level=vIC.r*1.24-.122;
    if(n<level)discard;
    float melt=(1.-smoothstep(0.,.075,n-level))*step(.01,vIC.r);
    vec3 V=normalize(cameraPosition-vWP);
    vec3 N=faceforward(normalize(vWN),-V,normalize(vWN));
    float f=1.-clamp(dot(V,N),0.,1.);
    float hot=pow(max(dot(N,normalize(uSun+V)),0.),51.);
    vec3 R=reflect(-V,N);
    float gleam=pow(max(0.,1.-abs(R.y-.18)*3.),4.);
    float sky=.2+.8*smoothstep(-.3,.83,R.y);
    vec3 cold=vec3(.46,.63,.78),sun=vec3(1.135,.668,.292);
    vec3 col;
    if(vPart<.5){
      float sheen=u-fract(t*.81+vSeed*.093)*1.52+.28;
      float glint=exp(-sheen*sheen*98.);
      float line=1.-smoothstep(.082,.18,e);
      float edge=smoothstep(.68,.99,e);
      float engraved=abs(fract(u*11.)-.5)+e*.7;
      float inlay=(1.-smoothstep(.05,.105,abs(engraved-.33)))*step(e,.41)*step(u,.53);
      float steel=(.41+.53*n)*mix(.05,.55,sky)*(1.-line*.94);
      col=mix(vec3(.81,.9,.97)*steel,vec3(.019,.011,.036),ink);
      col+=cold*(.1+.55*gleam+.46*glint)*(.43+spirit*.56);
      col+=sun*(line*.62+inlay*.45)*(.22+.64*spirit);
      col+=mix(vec3(1.,.86,.55),vec3(.56,.74,1.),ink)*edge*(.52+spirit*.54);
      col+=vec3(.89,.96,1.02)*(.81*hot+.42*f*f+glint*.54);
    }else if(vPart<1.5){
      float textureGrain=vnoise(vLP.xy*212.);
      col=sun*(.052+.13*textureGrain+.116*sky+gleam*.45+.47*f*f);
      col+=vec3(1.4,1.1,.81)*hot;
    }else if(vPart<2.5){
      float braid=sin(vLP.y*377.+vLP.x*101.)*sin(vLP.y*377.-vLP.x*101.);
      col=vec3(.092,.023,.015)*(.57+.4*braid)+sun*f*f*.23;
    }else if(vPart<3.5){
      col=vec3(.059,.016,.008)*(.6+n)+sun*.235*gleam;
    }else if(vPart<4.5){
      vec2 q=vLP.xy/.043;
      float d=length(q-vec2(0.,sign(q.y)*.5));
      float w=q.x>0.?step(.5,length(q+vec2(0.,.5))):1.-step(.5,length(q-vec2(0.,.5)));
      w=mix(1.-w,w,smoothstep(.11,.15,d));
      col=mix(vec3(.004,.011,.021),sun*(.39+.38*n),w);
    }else{
      col=vec3(.62,.038,.011)*(.44+n+f*.4)+sun*.42*smoothstep(.6,.92,e);
    }
    #ifdef SWORD_INTENT
      float alpha=.77;
      if(vPart<.5){
        float wave=.5+.5*cos(11.*u-4.1*t+vSeed);
        float silver=.12+.31*wave+.58*smoothstep(.74,1.,e);
        float trace=(1.-smoothstep(.02,.105,e))*smoothstep(.13,.64,u);
        col=col*.67+pearl*silver*(.61+spirit*.57)+amber*trace;
        alpha=.48+.25*e;
      }else if(vPart<1.5){
        col=col*.88+amber*(.054+.29*f*f);
      }else if(vPart<2.5){
        col=pearl*(.11+.18*gleam)+col*.46;
        alpha=.52;
      }
      gl_FragColor=vec4(col*alpha+sun*melt,alpha);
    #else
      gl_FragColor=vec4(col+sun*melt,1.);
    #endif
  }
`,
  pe = `
  uniform float uHead,uTail,uAlpha,uTime;
  varying vec2 vUv;
  varying float vLayer,vHeight;
  ${S}
  void main(){
    float x=vUv.x,y=vUv.y,s=1.-(uHead-vLayer*.1-x)/uTail;
    if(s<=0.||s>=1.)discard;
    float ends=smoothstep(0.,.078,x)*(1.-smoothstep(.92,1.,x));
    float load=pow(max(0.,sin(3.141593*s)*ends),.57);
    float f=vnoise(vec2(x*6.-uTime*2.,vLayer*14.));
    float inner=.89-.48*load+.035*f;
    float q=(y-inner)/(.484*load+.015);
    float ink=fbm(vec2(x*6.-uTime*1.8,22.*q+f));
    float hair=vnoise(vec2(x*21.-uTime*4.,q*91.));
    float dry=smoothstep(.27,.7,ink+.28*(hair-.5));
    float body=smoothstep(.0,.63,q+.46*dry)*(1.-smoothstep(.78,1.,q));
    float rim=1.-smoothstep(.012,.099,abs(q-.85+.056*ink));
    float thread=1.-smoothstep(.0,.037,abs(q-.57-.23*f));
    float gain=(.45+.55*s)*load*uAlpha*smoothstep(.01,.64,vHeight+.29*(ink-.65));
    gain*=smoothstep(.025,.28,s)*(1.-smoothstep(.91,1.,s))*smoothstep(.03,.19,x);
    vec3 col=vec3(.039,.081,.124)*body+vec3(.58,.82,1.)*dry*body;
    col+=vec3(1.37,1.24,.89)*rim*(.86+.55*hair)+vec3(.88,.448,.146)*thread;
    float a=.66*body+.25*rim;
    if(vLayer>.5){col*=vec3(.86,.57,.32)*.72;a*=.5;}
    gl_FragColor=vec4(col,a)*gain*(.44+.41*ink);
  }
`,
  ve = `
  varying vec4 vCol;
  varying vec2 vUv;
  ${S}
  void main(){
    float u=vUv.x,x=vUv.y*2.-1.;
    float taper=max(0.,1.-u);
    float f=fbm(vec2(u*3.5,x*14.+sin(u*8.)));
    float d=abs(x+.32*sin(7.*u)*u)/(.29+.71*taper);
    float body=1.-smoothstep(.06,.65+.56*f,d);
    float spine=1.-smoothstep(.013,.113,abs(d-.17*u));
    float ink=1.-step(.5,vCol.r);
    float fibres=smoothstep(.32,.71,f);
    float gain=vCol.a*taper;
    vec3 col=mix(vec3(.34,.59,.72),vec3(.013,.009,.018),ink)*body*(.25+fibres);
    col+=vec3(1.16,.828,.413)*spine*(1.-.79*ink)*(.49+.7*f);
    gl_FragColor=vec4(col,body*(.43+.29*ink))*gain*.776;
  }
`,
  ue = `
  uniform float uAlpha,uTime,uSpin;
  varying vec2 vUv;
  ${S}
  void main(){
    float y=vUv.y,a=vUv.x*6.2831853+uTime*1.61*uSpin+y*.87;
    float white=smoothstep(-.12,.12,sin(a));
    float ridge=.14+.72*pow(abs(sin(a-.53)),3.);
    float f=fbm(vec2(cos(a)*5.+sin(a)*3.6+y*3.,y*4.6-uTime*.89));
    float q=y/(ridge+.33*f);
    float strand=vnoise(vec2(5.*sin(a),q*29.));
    float density=(1.-smoothstep(.09,1.,q))*smoothstep(.0,.09,y);
    float wave=1.-smoothstep(.02,.091,abs(q-.39-f*.43));
    vec3 col=mix(vec3(.005,.01,.022),vec3(.38,.57,.68),white);
    col=col*density*(f+.52*strand)+vec3(.99,.668,.296)*wave*strand*.67;
    gl_FragColor=vec4(col,density*.68+wave*.13)*uAlpha*.72;
  }
`,
  de = `
  uniform float uTime,uRot,uAlpha,uFlash;
  uniform vec4 uRip[4];
  varying vec3 vON,vWN,vWP;
  ${S}
  void main(){
    vec3 n=normalize(vON);
    float edge=1.-clamp(abs(dot(normalize(vWN),normalize(cameraPosition-vWP))),0.,1.);
    float rim=pow(edge,3.65);
    float a=atan(n.z,n.x)+uRot;
    float f=fbm(n.xz*7.+n.y*3.+uTime*.38);
    float curl=n.y-.11-.211*sin(2.*a+n.y+.23*f);
    float s=.5+.5*cos(a*7.-curl*4.);
    float silk=exp(-74.*curl*curl)*s;
    float thread=exp(-1190.*curl*curl)*(.15+.85*s);
    float rip=0.;
    for(int i=0;i<4;i++){
      float age=uTime-uRip[i].w;
      if(age>=0.&&age<.55){
        float d=acos(clamp(dot(n,uRip[i].xyz),-1.,1.))-age*5.;
        d+=.109*(f-.45);
        float stroke=.11+.79*smoothstep(.24,.79,f);
        float d2=d+.127+.042*f;
        rip+=(exp(-d*d*480.)+.39*exp(-d2*d2*850.))*stroke*(1.-age/.55);
      }
    }
    vec3 col=vec3(.41,.658,.84)*(rim*(.099+.54*f)+.62*silk*f);
    col+=vec3(1.16,.756,.34)*(thread*.56+uFlash*rim+1.04*rip);
    float alpha=.006+.255*rim+.14*silk+.31*rip;
    gl_FragColor=vec4(col,alpha)*uAlpha;
  }
`,
  Se = Object.freeze(
    Object.defineProperty({
        __proto__: null,
        crescent: pe,
        shield: de,
        sword: fe,
        trail: ve,
        wall: ue
      },
      Symbol.toStringTag, {
        value: 'Module'
      },
    ),
  ),
  Ce = {
    light: 13172656,
    silk: [1.4, 2, 0.8],
    green: [0.9, 2.4, 1],
    yellow: [2.5, 2, 0.8],
    pink: [2.3, 1.1, 1.6],
  },
  Te = `
  const vec3 lotusBase = vec3(1.0, 0.9, 0.86), lotusTip = vec3(1.0, 0.32, 0.58), lotusRim = vec3(1.7, 0.85, 1.2);
  const vec3 leafBase = vec3(0.04, 0.17, 0.05), leafTip = vec3(0.13, 0.36, 0.09), leafRim = vec3(0.35, 0.8, 0.3);
  const vec3 dewGold = vec3(2.2, 1.7, 0.55), dewGreen = vec3(0.45, 1.5, 0.55);
  const vec3 dewPink = vec3(1.9, 0.75, 1.2), dewPulse = vec3(1.2, 2.2, 1.1);
`,
  Me = `
  float dewPetals(float d, float angle, float time) {
    float sec = fract(angle / 6.28318 * 24.0 + time * 0.04) - 0.5;
    float pr = clamp((d - 0.875) / 0.075, 0.0, 1.0);
    float w = 0.36 * sin(pr * 3.14159);
    float band = step(0.875, d) * step(d, 0.95);
    return (1.0 - smoothstep(0.0, 0.09, abs(abs(sec) - w)) + step(abs(sec), w) * 0.25) * band;
  }
`,
  Ae = {
    light: 16765573,
    silk: [2.18, 1.32, 0.46],
    ivory: [2.78, 2.19, 1.28],
    gold: [2.63, 1.78, 0.62],
    amber: [1.36, 0.57, 0.18],
  },
  z = new ee(),
  me = new te(),
  he = () => {};

function ge(a, e, n) {
  const s = new oe(new Array(n).fill(me), new Array(n).fill(z));
  for (let i = 0; i < n; i++) z.toArray(s.boneMatrices, i * 16);
  (s.computeBoneTexture(), (s.update = he));
  const t = new _(a, e);
  return ((t.boundingSphere = new U(new I(), 1)), (t.bindMode = ae), t.bind(s, z), t);
}

function we(a, e) {
  (e.position.set(0, -300, 0),
    e.scale.setScalar(0.01),
    (e.frustumCulled = !1),
    (e.name = 'skin.keeper'),
    a.scene.add(e),
    a.fx.addKeeper(
      (n) => {
        e.visible = n;
      },
      () => [e],
    ));
}

function qe(a, e) {
  if (e != null && e.setGhost && !e.ghost) {
    const n = new Map();
    e.group.traverse((t) => {
      t.isMesh && !t.userData.isOutline && !t.userData.isXray && n.set(t, t.material);
    });
    const s = [];
    try {
      e.setGhost(!0);
      for (const [t, i] of n) {
        const c = t.material;
        if (!Array.isArray(c)) {
          if (c !== i) s.push([t, c]);
          else if (t.isSkinnedMesh && c.transparent && e.fixedCostume) {
            const f = c.clone();
            ((f.onBeforeCompile = c.onBeforeCompile),
              (f.customProgramCacheKey = c.customProgramCacheKey),
              s.push([t, f]));
          }
        }
      }
    } finally {
      e.setGhost(!1);
    }
    for (const [t, i] of s) {
      const c =
        t.isSkinnedMesh && t.skeleton ? ge(t.geometry, i, t.skeleton.bones.length) : new E(t.geometry, i);
      ((c.receiveShadow = t.receiveShadow), we(a, c));
    }
  }
}

function K(a) {
  if (!a.attributes) return Object.fromEntries(Object.entries(a).map(([n, s]) => [n, K(s)]));
  const e = new A();
  ((e.name = a.name), a.index && e.setIndex(new O(a.index, 1)));
  for (const [n, {
      array: s,
      itemSize: t,
      normalized: i
    }] of Object.entries(a.attributes))
    e.setAttribute(n, new O(s, t, i));
  return ((e.boundingSphere = new U(new I().fromArray(a.center), a.radius)), e);
}
const k = new Map();
let u;

function N() {
  (u && ((u.onmessage = u.onmessageerror = u.onerror = null), u.terminate()), (u = null), k.clear());
}

function Le(a, e, n, s, t) {
  if (!(typeof Worker > 'u'))
    try {
      for (const i of n) {
        const c = t + i;
        s.has(c) ||
          k.has(c) ||
          (u ||
            ((u = new Worker(new URL('/assets/skillGeometry.worker-C-okaC5m.js', import.meta.url), {
                type: 'module',
              })),
              (u.onerror = u.onmessageerror =
                (f) => {
                  (f.preventDefault(), N());
                }),
              (u.onmessage = ({
                data: {
                  key: f,
                  result: P
                }
              }) => {
                const b = k.get(f);
                (k.delete(f), k.size || N(), P && b && !b.has(f) && b.set(f, K(P)));
              })),
            k.set(c, s),
            u.postMessage({
              key: c,
              kit: a,
              part: i,
              tier: e
            }));
      }
    } catch {
      N();
    }
}
let g;

function Ge(a, e) {
  if (g || !ce(y)) return;
  g = new X();
  const n = {
      map: new j(),
      side: V,
      vertexColors: !0
    },
    s = new A(),
    t = new A();
  ((t.morphAttributes.position = [new B([], 3)]), (t.morphAttributes.normal = [new B([], 3)]));

  function i(c, f) {
    ((f.onBeforeCompile = e), a(f, !1), g.add(new _(c, f)));
  }
  (i(s, new W(n)),
    i(t, new W(n)),
    i(s, new re({
      ...n,
      clearcoat: 1
    })),
    (y === 'huyenco' || y === 'truongbach') && g.add(new _(s, new le({
      vertexColors: !0
    }))));
}
const D = new WeakSet();

function* ze(a, e, n, s) {
  var t;
  (g && (yield g),
    a.budget === 1 && (yield(t = e.rites) == null ? void 0 : t.prepareDepth()),
    a.shadows && !D.has(n) && s && (y === 'lamdu' || y === 'truongbach') && (yield $(s)));
}

function Ne(a, e, n, s) {
  var t;
  (g && ((t = a.prepareLobbyActor) == null || t.call(a, g)),
    !(!n.castShadow || D.has(a)) &&
    (D.add(a),
      s &&
      (y === 'lamdu' || y === 'truongbach') &&
      queueMicrotask(() => {
        const i = $(s);
        i && a.prepareLobbyActor(i);
      }),
      e.keepMesh(a.arrowGeo, a.arrowMat),
      (e.keepMesh(e.debris.mesh.geometry, e.debris.matFull, !0).castShadow = !0)));
}

function $(a) {
  const e = a.keepers.find((c) => c.depth);
  if (!e) return;
  const n = new X(),
    s = ne,
    t = new R({
      depthPacking: s,
      side: se
    });
  ((t.onBeforeCompile = e.depth.onBeforeCompile),
    (t.customProgramCacheKey = e.depth.customProgramCacheKey),
    n.add(new ie(e.geometry, t, 0)));
  const i = new R({
    depthPacking: s,
    side: V,
    map: new j(),
    alphaTest: 0.5
  });
  return (n.add(new E(e.geometry, i)), n);
}
export {
  Te as a,
  Ce as b,
  we as c,
  Me as d,
  ge as e,
  Le as f,
  Ae as g,
  Ne as h,
  ze as i,
  Se as j,
  Ge as k,
  Pe as p,
  fe as s,
  ve as t,
  qe as w,
};