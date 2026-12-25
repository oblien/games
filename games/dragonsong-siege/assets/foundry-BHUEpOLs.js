import { b as M, ae as S, k as D, l as y, q as P, A as B, aH as F } from './three.module-DmVVhVvg.js';
import { c as k } from './field-PjvKIDgU.js';
import { r as A } from './toon-mYFpz2Z5.js';
import './changbaiLook-BCefswYW.js';
import './cinderAssets-BjOfoaHH.js';
const N = `
  vec3 bed = texture2D(tBasalt, (w + vec2(21., 6.)) / 14.7).rgb;
  float film = texture2D(tBasalt, vec2(w.x + w.y, w.y - w.x) / 53.).g;
  float frame = smoothstep(3.53, 3.75, e);
  col = mix(bed * vec3(.87,.97,1.02) * (.72 + 2.9*film), col, frame);
`,
  w = `
  uniform sampler2D hcPools;
  uniform float hcSpan, hcHeat, hcCore;
  uniform vec4 hcIncoming;
  uniform vec3 hcLantern[4];

  // The shifting light falls on each slab in world space while the
  // scratches on the stone turn with its own engraving.
  vec4 hcLightAt(vec2 p) {
    vec4 l = texture2D(hcPools, vec2(p.x,-p.y)/hcSpan+.5);
    return vec4(l.rgb * (.94 + .06*sin(fTime*5. + dot(p,vec2(.9,.64)))), l.a);
  }

  float hcGlint(vec3 n, vec3 eye) {
    vec3 h = normalize(normalize(eye)+mat3(viewMatrix)*normalize(vec3(-.65,1.,-.66)));
    return pow(max(0.,dot(h,n)),46.);
  }
`,
  _ = (e) => `
  vec2 p = fPos.xz;
  vec2 uvHC = ${e === 'fixed' ? 'p/10.8' : e === 'ring' ? 'vMapUv * 6.7' : 'vMapUv * 5.3'};
  vec3 plate = diffuseColor.rgb;
  float bronze = smoothstep(.022,.145,plate.r - plate.b) * smoothstep(.016,.12,plate.g);
  vec3 etching = texture2D(fBronze, uvHC).rgb;
  float pit = fLuma(etching);
  float dust = texture2D(fSlate, uvHC*.67+vec2(.32,.11)).g;
  vec4 lantern = hcLightAt(p);
  float d = length(p);
  // The great lamp above the keep projects a broken pool across the
  // compass. Overlapping pools at the outer posts remain coloured.
  float spill = (1.-smoothstep(3.2,14.,d)) * hcCore;
  float skylight = .66+.41*smoothstep(-.65,.63,
    sin(.198*p.x+.071*p.y)+.51*cos(.37*p.y-.11*p.x)+.22*sin(p.y*.99));
  vec3 baseHC = mix(vec3(fLuma(plate)),plate,.84);
  baseHC *= mix(vec3(1.05,1.03,.94),vec3(1.08,.98,.83),bronze);
  baseHC *= (.67 + 1.37*pit + .54*dust) * skylight;
  ${
    e === 'ring'
      ? `
    baseHC = mix(etching * .5, baseHC, .68 + .32*bronze);
  `
      : ''
  }
  diffuseColor.rgb = baseHC * (.36 + .64*lantern.a);
  float mask = ${e === 'fixed' ? '1.-hcS' : e === 'gallery' ? '1.' : '1.-step(.01,vSeam)'};
  vec3 sheen = vec3(0.);
  if (fDetail > .5) {
    float h = sqrt(max(.001, fLuma(baseHC)));
    normal = fRelief(normal,-vViewPosition,h,.062*mask);
    float spec = hcGlint(normal, vViewPosition);
    sheen = mix(vec3(.025,.048,.068),vec3(.279,.151,.047),bronze) * spec;
  }
  vec3 glowHC = sheen * (.39 + dust*3.) * lantern.a
    + (baseHC + .026) * (lantern.rgb * 2.7 + vec3(1.15,.41,.11)*spill)
    + vec3(.36,.146,.019)*bronze*(.16+.52*hcHeat)*(.38+pit);
  // A pulse runs inwards along the rails of each active lane. The light
  // ends at that gate even after a turn exchanges its neighbouring locks.
  vec2 axes = abs(p);
  int side = axes.x > axes.y ? (p.x > 0. ? 1 : 3) : (p.y < 0. ? 0 : 2);
  float across = min(axes.x,axes.y);
  float run = max(axes.x,axes.y);
  float path = (1.-smoothstep(3.85,4.55,across)) * smoothstep(4.,5.,run);
  float beam = max(0.,cos(run*.694+fTime*3.6));
  float rail = 1.-smoothstep(.02,.24,abs(across-(run>40.5 ? 3. : 3.88)));
  glowHC += hcLantern[side] * path * hcIncoming[side] * (.055 + beam*beam)
    * (.017 + .46*bronze + .31*rail);
  glowHC *= mask;
  ${
    e === 'ring' || e === 'tile'
      ? `
    // Ribs on the vertical faces of the sliders and a broken reflection
    // of the furnace. Keep the original warning's timing and intensity.
    vec2 ribs = vec2(uvHC.x*14.,uvHC.y);
    float flute = smoothstep(.06,.22,abs(fract(ribs.x)-.5));
    glowHC += (1.-mask)*vec3(.83,.141,.025)*(.14+hcHeat)*(.028+.47*pit)*flute;
  `
      : ''
  }
`,
  T = `
  vec3 cHC = diffuseColor.rgb;
  vec3 w = fPos;
  vec2 uvHC = vec2(w.x - w.z + .18*w.y, 1.32*w.y+.62*(w.x+w.z));
  float bronze = smoothstep(.04,.16,cHC.g-cHC.b) * smoothstep(.045,.23,cHC.r-cHC.b);
  vec3 etched = texture2D(fBronze,uvHC/4.74).rgb;
  vec3 schist = texture2D(fSlate,uvHC/3.67).rgb;
  float grain = fLuma(etched);
  float wear = fLuma(schist);
  vec3 baseHC = mix(vec3(fLuma(cHC)), cHC, .72);
  baseHC *= (.37 + 1.61*grain + 1.48*wear);
  baseHC += bronze * etched * vec3(.37,.41,.44) + schist * (.047 + .12*wear);
  // Sooted footings and verdigris in the recesses of worn castings.
  baseHC *= mix(.51,1.,smoothstep(.02,.75,w.y));
  baseHC = mix(baseHC, vec3(.059,.16,.14), bronze*.41*(1.-smoothstep(.01,.075,grain)));
  vec4 lampHC = hcLightAt(w.xz);
  vec3 glowHC = lampHC.rgb * (.068 + baseHC * 2.35) * (1.-smoothstep(2.,6.,w.y));
  float radius = length(w.xz);
  float well = hcCore * (1.-smoothstep(.84,4.91,radius)) * smoothstep(2.,3.8,w.y);
  glowHC += vec3(1.7,.46,.092)*well*(.093+.84*baseHC);
  if (fDetail > .5) {
    normal = fRelief(normal,-vViewPosition, grain+.44*wear,.031);
    glowHC += hcGlint(normal, vViewPosition) * mix(vec3(.029,.048,.057),vec3(.49,.31,.129),bronze);
  }
  glowHC += bronze * vec3(.27,.117,.028)*(.14+grain);
  diffuseColor.rgb = baseHC;
`,
  j = {
    gear: `
    vec2 p = vForge.xz;
    float r = length(p);
    float a = atan(p.y, p.x);
    float spoke = floor(a*3.81972+.5)*.261799;
    float rivet = length(p - .809 * vec2(cos(spoke),sin(spoke)));
    float bolt = 1.-smoothstep(.012,.022,rivet);
    vec3 patina = texture2D(fBronze,p*2.1).rgb;
    float band = min(abs(r-.75),min(abs(r-.28),abs(r-.879)));
    float rim = 1.-smoothstep(.003,.009,band);
    float hot = smoothstep(.87,1.,r) + smoothstep(.02,.5,-vForge.y);
    outgoingLight *= (1.+.85*patina.r) * (1.+2.4*rim + 5.*bolt);
    outgoingLight += patina * vec3(.19,.13,.12) + vec3(.18,.044,.009)*hot*(.38+hcHeat);
  `,
    pit: `
    vec2 p = vForge.xy;
    float ash = texture2D(fSlate,p/18.).g;
    float coal = texture2D(fBronze,p/23.+ash*.045).r;
    float wave = sin(length(p)*2.3 - fTime*2. + ash*7.);
    outgoingLight *= vec3(.92,.59,.36) * (.31+1.57*coal+1.19*ash);
    outgoingLight += vec3(1.7,.44,.075)*smoothstep(.36,.72,coal+wave*.12)*(.36+hcHeat);
  `,
    wall: `
    vec2 p = vec2(vForge.x-vForge.z,vForge.y);
    vec3 bronze = texture2D(fBronze,p/5.).rgb;
    outgoingLight *= vec3(.94,.74,.59) * (.47+1.82*bronze.g);
  `,
  };
function C(e, g, m) {
  ((e.customProgramCacheKey = () => 'hall-forge-' + g),
    (e.onBeforeCompile = (l) => {
      (Object.assign(l.uniforms, m),
        (l.vertexShader =
          `varying vec3 vForge;
` +
          l.vertexShader.replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
 vForge = position;`,
          )),
        (l.fragmentShader =
          `
      varying vec3 vForge;
      uniform float fTime, hcHeat;
      uniform sampler2D fBronze, fSlate;
    ` +
          l.fragmentShader.replace(
            '#include <opaque_fragment>',
            j[g] +
              `
#include <opaque_fragment>`,
          )));
    }));
}
function $(e, g, { lightTex: m, span: l, colors: v, spawnFx: b, floor: s, lamps: f, torches: p }) {
  const n = k(e, g),
    o = {
      hcPools: { value: m },
      hcSpan: { value: l },
      hcHeat: { value: 0 },
      hcCore: { value: 1 },
      hcIncoming: { value: new S() },
      hcLantern: { value: v.slice(0, 4).map((t) => new M(t)) },
    },
    a = I(e, o, n.uniforms.fTime, p),
    r = { ...n.uniforms, ...o };
  (C(e.getObjectByName('floor-wheels-0').material, 'gear', r),
    C(e.getObjectByName('floor-pit').material, 'pit', r),
    C(e.getObjectByName('floor-pit-walls').material, 'wall', r));
  const c = e.getObjectByName('heart-rings');
  c.material = n.apply(n.clone(c.material), 'hall-hoops', {
    common: w,
    uniforms: o,
    light: `
      if (vFlag < 1.5) {
        vec3 toCore = mat3(viewMatrix)*normalize(vec3(0.,4.75,0.)-fPos);
        float facing = max(0.,dot(normal,toCore));
        outgoingLight += vec3(.86,.31,.056)*hcCore*facing + vec3(1.,.8,.54)*hcGlint(normal,vViewPosition);
      }
    `,
  });
  const h = {
    ground: 'fixed',
    'floor-slabs': 'tile',
    'floor-corners': 'tile',
    'floor-ring': 'ring',
    'gallery-slabs': 'gallery',
  };
  function u(t) {
    const i = t.material;
    if (!(i != null && i.isMeshToonMaterial) || i.transparent || t.userData.isOutline) return;
    const x = h[t.name];
    if (x) {
      n.apply(i, 'hall-' + x, { common: w, uniforms: o, surface: _(x), light: 'outgoingLight += glowHC;' });
      return;
    }
    if (t.name === 'lantern-rows') return;
    const d = t.name === 'keep-gates',
      H = t.geometry.hasAttribute('flag'),
      z = T + (d ? 'if(vFlag > 2.5) diffuseColor.rgb = cHC;' : ''),
      L = (H ? 'if(vFlag < 1.5) ' : '') + 'outgoingLight += glowHC;';
    n.apply(i, d ? 'hall-gates' : H ? 'hall-hull' : 'hall-cast', {
      common: w,
      uniforms: o,
      surface: z,
      light: L,
    });
  }
  return {
    basalt: n.textures.slate,
    setDetail(t) {
      (n.setDetail(t), e.traverse(u), a.geometry.setDrawRange(0, { low: 72, mid: 320, high: 640 }[t]));
    },
    update(t) {
      (n.update(t),
        (o.hcCore.value = f.value[4] / 1.7),
        (o.hcHeat.value = Math.max(0, s.glowLevel() - 0.21)));
      for (let i = 0; i < 4; ++i) o.hcIncoming.value.setComponent(i, b[i].a);
    },
  };
}
function I(e, g, m, l) {
  const v = [],
    b = [],
    s = A(4414);
  function f(a, r, c, h, u, t = 0) {
    (v.push(a, r, c), b.push(h, s(), u, t));
  }
  f(0, 4.75, 0, 3.16, 2);
  for (let a = 0; a < 8; a++) {
    const r = (a + 0.5) * Math.PI * 0.25;
    f(Math.cos(r) * 4.57, 3.21, Math.sin(r) * 4.57, 1.56, 1);
  }
  for (const [a, r, c, h] of l) f(a, r + 0.26, c, 2.42, 1, h);
  for (; v.length < 640 * 3;) {
    const a = s() * Math.PI * 2,
      r = s() < 0.6 ? 13.32 : 22.61;
    if (s() < 0.38) {
      const [c, h, u, t] = l[Math.floor(s() * l.length)];
      f(c, h + 0.31, u, 0.035 + s() * 0.048, 3, t);
    } else f(Math.cos(a) * r, -0.11, Math.sin(a) * r, 0.028 + s() * 0.047, 0);
  }
  const p = new D();
  (p.setAttribute('position', new y(v, 3)), p.setAttribute('mote', new y(b, 4)));
  const n = new P({
      blending: B,
      transparent: !0,
      depthWrite: !1,
      uniforms: { ...g, hcClock: m, hcHeight: { value: 720 } },
      vertexShader: `
      attribute vec4 mote;
      uniform float hcHeat, hcClock, hcHeight, hcCore;
      uniform vec4 hcIncoming;
      varying vec2 flame;
      void main() {
        vec3 p = position;
        float a = mote.y;
        bool glow = mote.z == 1. || mote.z == 2.;
        float strength = mote.z == 2. ? hcCore : 1.;
        if (!glow) {
          float u = fract(hcClock * (.25 + .59*a) + a * 46.);
          p.y += u * (1.36+2.12*a);
          p.xz += u * vec2(.42*sin(5.*u+a*23.),.41*cos(4.*u-a*15.));
          float heat = mote.z > 2. ? .53+hcIncoming[int(mote.w)] : .12 + hcHeat;
          strength = heat * smoothstep(0.,.19,u)*(1.-smoothstep(.29,1.,u));
        }
        vec4 mv = modelViewMatrix * vec4(p,1.);
        float pixel = .5*hcHeight*projectionMatrix[1][1]/max(1.,-mv.z);
        flame = vec2(strength * (1.-smoothstep(48.,80.,-mv.z)),glow ? 1. : 0.);
        mv.z += glow ? mote.x*.18 : 0.;
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1., mote.x*pixel);
      }`,
      fragmentShader: `
      varying vec2 flame;
      void main() {
        float r = length(gl_PointCoord-.5)*2.;
        float falloff = flame.y>.5 ? .32*pow(max(0.,1.-r),3.) : 1.-smoothstep(.13,1.,r);
        gl_FragColor = vec4(vec3(2.4,.74,.125),falloff*flame.x);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    o = new F(p, n);
  return (
    (o.name = 'clockwork-embers'),
    (o.renderOrder = 3),
    (o.onBeforeRender = (a) => {
      n.uniforms.hcHeight.value = a.domElement.height;
    }),
    e.add(o),
    o
  );
}
export { $ as foundry, N as galleryStone };
