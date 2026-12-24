import { V as g, au as v, Q as k, k as O, a as z, P as S, q as I } from './three.module-DmVVhVvg.js';
import { w as L } from './tianwangLight-6u5IUMdW.js';
function P(e, t, i, a, o, n, l = !1) {
  const { y: s, w: r, h: c } = e,
    h = c + (t ? 0.72 * Math.max(0, s - 90) : 0),
    m = Math.min(h / 0.48, r / 0.405),
    d = Math.min(h / 0.965, r / 0.86),
    p = (y, w, _) => y + (w - y) * i + (_ - y) * o,
    x = p(a / n.distance, m, d),
    u = p(n.distance, Math.min(9, Math.max(5.2, a / m)), Math.min(9, Math.max(7.6, a / d))),
    f = s + c - h * 0.5;
  return {
    height: p(n.height, l ? 1.6 : 1.585, 1.405),
    distance: u,
    elevation: p(n.elevation, Math.asin(0.035 / u), Math.atan(0.044)),
    crop: (u * x) / a,
    offsetX: l ? p(0, -0.023 * m, -0.022 * d) : p(0, -0.045 * m, -0.043 * d),
    y: p(n.y, f, f),
  };
}
const C = new g(0, -1, 0);
function q(e, t, [i, a, o, n = 0], l) {
  const [s, r, c] = t < 0 ? [e.hipR, e.kneeR, e.anchors.ankleR] : [e.hipL, e.kneeL, e.anchors.ankleL],
    h = e.rig.quaternion.clone().invert(),
    m = new g(i, a, o).sub(e.rig.position).applyQuaternion(h).sub(s.position),
    d = Math.acos(Math.min(1, m.length() / (-2 * r.position.y)));
  (s.quaternion.setFromUnitVectors(C, m.normalize()),
    s.rotateX(-d),
    r.rotation.set(2 * d, 0, 0),
    c.quaternion.copy(r.quaternion).invert().multiply(s.quaternion.clone().invert()).multiply(h),
    c.rotateY(t * l),
    c.rotateX(n));
}
const U = [
    [-0.185, 0.095, 0.308, (6 * Math.PI) / 180],
    [0.177, 0.095, -0.224, (43 * Math.PI) / 180],
  ],
  E = [
    [-0.171, 0.094149, 0.115, 0.105],
    [0.161, 0.093137, -0.072, 0.438],
  ];
function j(e, t = 1, i = 1) {
  const a = {
    rig: e.Pelvis,
    hipL: e.HipL,
    hipR: e.HipR,
    kneeL: e.KneeL,
    kneeR: e.KneeR,
    anchors: { ankleR: e.FootR, ankleL: e.FootL },
  };
  for (const o of [0, 1]) {
    const n = o ? i : t,
      [l, s, r, c] = U[o].map((_, A) => v.lerp(_, E[o][A], n)),
      h = 0.035 * Math.sin(Math.PI * n) ** 2;
    if ((q(a, o ? 1 : -1, [l, s + h, r], c), n >= 1)) continue;
    const m = o ? e.HipL : e.HipR,
      d = o ? e.KneeL : e.KneeR,
      p = o ? e.FootL : e.FootR,
      u = m.position
        .clone()
        .applyQuaternion(e.Pelvis.quaternion)
        .add(e.Pelvis.position)
        .sub(new g(l, s + h, r))
        .normalize()
        .cross(new g(Math.sin(c), 0, Math.cos(c)))
        .normalize(),
      f = e.Pelvis.quaternion.clone().multiply(m.quaternion),
      y = new g(1, 0, 0).applyQuaternion(f),
      w = new k().setFromUnitVectors(y, u);
    (f.premultiply(new k().slerp(w, 1 - n)),
      m.quaternion.copy(e.Pelvis.quaternion).invert().multiply(f),
      p.quaternion.copy(f).multiply(d.quaternion).invert(),
      p.rotateY(c));
  }
}
const V = { hold: 0.16, fade: 0.66 },
  b = (e) => e === 'attack' || e === 'attack2' || e === 'cast';
function H(e) {
  let t = null,
    i = 1,
    a = 1;
  return {
    timing: (o) => (b(o) ? V : null),
    begin(o, n, l, s) {
      if (((t = null), !l)) {
        i = a = 1;
        return;
      }
      n === 'idle' && b(o)
        ? ((t = { returning: !0, duration: l }), (i = a = 0))
        : o === 'idle' && b(n)
          ? (t = { returning: !1, duration: Math.min(0.242, 0.96 * s), front: i, back: a })
          : b(o) && b(n)
            ? (t = { returning: !1, duration: l, front: 0, back: 0 })
            : (i = a = 1);
    },
    apply(o) {
      if (!t) return;
      const n = o / t.duration;
      if (n >= 1) {
        ((i = a = t.returning ? 1 : 0), (t = null));
        return;
      }
      if (t.returning) {
        ((i = v.smoothstep(n, 0.02, 0.48)), (a = v.smoothstep(n, 0.49, 0.96)));
        const l = Math.sin(Math.PI * i),
          s = Math.sin(Math.PI * a);
        ((e.Pelvis.position.x += 0.023 * l - 0.022 * s), (e.Pelvis.position.z += -0.019 * l + 0.012 * s));
      } else ((i = t.front * (1 - v.smoothstep(n, 0, 0.43))), (a = t.back * (1 - v.smoothstep(n, 0.47, 1))));
      j(e, i, a);
    },
  };
}
function M(e) {
  var t;
  return (t = e.view) != null && t.enabled
    ? (e.userData.lobbyLight ?? 1 - v.smoothstep(e.position.y, 1.8, 4))
    : 0;
}
const Y = `
  uniform float lobbyLight;
  varying vec4 vAccess;
  varying vec3 vPoint, vSmooth, vViewer, vBind;
  vec3 studioLamp(vec3 center,vec3 power,float width,float access,
                  vec3 n,vec3 eye,vec3 base,float rough,float metal){
    vec3 ray=center-vPoint;
    float d2=max(.1,dot(ray,ray));
    vec3 l=ray*inversesqrt(d2);
    float size=width*inversesqrt(d2);
    float facing=dot(n,l);
    float diffuse=max(facing,0.)+max(0.,size-abs(facing))*.18;
    float highlight=max(0.,dot(n,normalize(eye+l)));
    float spread=rough*rough+size*.28;
    float gloss=pow(highlight,2./(spread*spread))*.15/(spread*spread);
    vec3 spec=mix(vec3(.008+.022*smoothstep(.022,.22,base.r)),base,metal);
    return (base*(1.-.65*metal)+spec*gloss)*diffuse*power*access/(d2+width*width*.5);
  }

  vec3 studioFinish(vec3 dye,float rough,float metal){
    vec3 n=normalize(vSmooth)*(gl_FrontFacing?1.:-1.);
    vec3 eye=normalize(vViewer);
    vec4 vis=mix(vec4(.045),vec4(1.),vAccess);
    #if defined(PALM_FIT) && defined(STUDIO_BROCADE)
      // The idle shadow at the armpit should stay beside the ribs. Fade
      // it when the arm swings forward and exposes the inner sleeve.
      float exposed=smoothstep(.042,.157,vPoint.z)*smoothstep(.126,.211,abs(vPoint.x));
      vis.rg=mix(vis.rg,vec2(1.),max(exposed,smoothstep(.122,.265,vPoint.z)));
    #endif
    float open=dot(vis,vec4(.38,.32,.15,.15));
    vec3 base=max(vec3(.0002),dye);
    #ifdef STUDIO_BROCADE
      base*=vec3(.84,.794,.85);
    #endif
    #ifdef STUDIO_IVORY
      // The game sleeves carry stronger painted creases than the lit silk.
      base=mix(base,vec3(.62,.56,.50),.66);
    #endif
    #if defined(STUDIO_FACE) || defined(STUDIO_BODY)
      // The portrait ends just under the chin. Treat both sides of that
      // UV seam alike so a turn of the head never exposes a hard line.
      float chin=smoothstep(.058,.09,vBind.z)*(1.-smoothstep(.043,.068,abs(vBind.x-.005)))
        *smoothstep(.43,.468,vBind.y)*(1.-smoothstep(.481,.51,vBind.y));
      float head=smoothstep(.42,.48,vBind.y)*smoothstep(.04,.09,vBind.z)
        *(1.-smoothstep(.052,.081,abs(vBind.x-.005)));
      float silk=smoothstep(1.28,1.56,vPoint.y)*(1.-smoothstep(.019,.085,base.r));
      base*=mix(vec3(1.),vec3(1.065,.985,1.02),head);
      // High contrast on the painted lashes and lip colour.
      base*=1.-head*.18*(1.-smoothstep(.015,.34,base.r));
    #endif
    vec3 c=base*(.066+.12*open);
    c+=studioLamp(vec3(-1.92,2.87,2.07),11.25*vec3(1.,.85,.74),.705,vis.r,n,eye,base,rough,metal);
    c+=studioLamp(vec3(1.60,1.96,1.52),2.61*vec3(.77,.84,1.),.86,vis.g,n,eye,base,rough,metal);
    c+=studioLamp(vec3(1.03,2.26,-1.22),9.40*vec3(.65,.78,1.),.57,vis.b,n,eye,base,rough,metal);
    c+=studioLamp(vec3(-1.50,2.41,-.83),4.81*vec3(1.,.76,.61),.70,vis.a,n,eye,base,rough,metal);
    c+=studioLamp(vec3(-.93,.46,1.47),1.41*vec3(1.,.907,.826),.605,.35+.65*open,n,eye,base,rough,metal);
    c+=studioLamp(vec3(1.28,.19,.75),.85*vec3(.937,.933,1.),.55,.35+.65*open,n,eye,base,rough,metal);
    float edge=pow(1.-clamp(dot(n,eye),0.,1.),2.);
    float cool=pow(max(0.,dot(n,normalize(vec3(.84,.41,.06)))),3.);
    float warm=pow(max(0.,dot(n,normalize(vec3(-.77,.57,.05)))),3.);
    vec3 rim=vec3(.62,.78,1.)*cool*vis.b+vec3(1.,.74,.56)*warm*vis.a;
    #if defined(STUDIO_FACE) || defined(STUDIO_BODY)
      c+=silk*.006*vec3(1.,.92,.78)*vis.r*max(0.,dot(n,normalize(vec3(-.82,.35,.74))));
      rim*=mix(1.,mix(.135,.56,smoothstep(-.4,.68,n.x)),silk);
      // The rim also catches the upward-facing ridges across the crown.
      c+=silk*vis.b*vec3(.021,.028,.036)*pow(max(0.,dot(n,normalize(vec3(.42,.83,.06)))),3.);
      c+=base*(.18*chin+.028*head);
    #endif
    #ifdef STUDIO_BROCADE
      // Broad reflection from the cool rear lamp along the cap sleeve.
      float shoulder=pow(max(0.,dot(n,normalize(vec3(.82,.69,.04)))),4.);
      c+=vis.b*vec3(.12,.16,.24)*shoulder;
    #endif
    c+=rim*(.043+.26*edge);
    #ifdef STUDIO_JADE
      // The cut edges and the tiny pieces of jewellery share a draw call.
      // Keep the edge at the armhole as matte as the adjoining robe.
      c*=1.+.67*smoothstep(1.405,1.48,vPoint.y);
    #endif

    // Compress highlights on silk before the courtyard's contrast curve.
    c=pow(max(c,vec3(.00001)),vec3(1.22));
    c=c/(c+vec3(.555));
    float low=min(.04,min(c.r,min(c.g,c.b)));
    vec3 toned=vec3(.861,.835,.86)*c+(sqrt(low*.16)-low);
    // The snow pass and the blue shadow grade both lift the black point.
    toned-=vec3(.001,.002,.0055)*(1.-smoothstep(.04,.29,c.g));
    #if defined(STUDIO_FACE) || defined(STUDIO_BODY)
      toned*=1.-head*vec3(.012,.008,.069)*(1.-smoothstep(.12,.36,toned.g));
      float dark=smoothstep(.90,1.14,vPoint.y)*(1.-smoothstep(.018,.060,base.r));
      toned+=dark*vec3(.0026,.0034,-.0006)*(1.-smoothstep(1.38,1.66,vPoint.y));
      toned+=vec3(.05,.038,.03)*chin*(1.-smoothstep(.09,.32,toned.r));
      float lip=head*(1.-smoothstep(.006,.015,abs(vBind.y-.506)))
        *(1.-smoothstep(.015,.034,abs(vBind.x-.005)));
      toned+=vec3(.038,-.002,-.011)*lip*smoothstep(.055,.32,toned.r);
    #endif
    return max(vec3(0.),toned);
  }
`;
function B(e, t) {
  if (!t || t.count !== e.geometry.attributes.position.count) return;
  e.geometry.setAttribute('lampAccess', t);
  const i = e.material,
    a =
      {
        Costume_0: 'BODY',
        Brocade: 'BROCADE',
        Harness_portrait: 'FACE',
        Portrait: 'FACE',
        Silk_sleeves: 'IVORY',
        Silk_and_jade: 'JADE',
      }[e.name] || 'DETAIL';
  i.defines['STUDIO_' + a] = 1;
  const o = i.onBeforeCompile,
    n = e.onBeforeRender,
    l = { value: 0 };
  ((e.onBeforeRender = function (s, r, c, ...h) {
    (n.call(this, s, r, c, ...h), (l.value = M(c)));
  }),
    (i.customProgramCacheKey = () => o.toString() + '/softbox'),
    (i.onBeforeCompile = (s, r) => {
      (o.call(i, s, r),
        (s.uniforms.lobbyLight = l),
        (s.vertexShader =
          `attribute vec4 lampAccess; varying vec4 vAccess; varying vec3 vPoint,vSmooth,vViewer,vBind;
` +
          s.vertexShader.replace(
            '#include <project_vertex>',
            `
        #include <project_vertex>
        vPoint=transformed;
        vBind=position;
        #ifdef PALM_FIT
          vBind.y-=.066;
        #endif
        vSmooth=normalize(objectNormal);
        vViewer=-mvPosition.xyz*mat3(modelViewMatrix);
        vAccess=lampAccess;
      `,
          )),
        (s.fragmentShader =
          Y +
          s.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
      if(lobbyLight>0.){
        #ifdef STUDIO_BROCADE
          // This double shell has a separate lining with inward normals.
          // The back of that lining intersects the outer hem at rest.
          if(!gl_FrontFacing&&lobbyLight>.99)discard;
        #endif
        vec3 studio=studioFinish(diffuseColor.rgb,roughnessFactor,metalnessFactor);
        outgoingLight=mix(outgoingLight,studio,lobbyLight);
      }
      #include <opaque_fragment>
    `,
          )));
    }));
}
function R(e) {
  (L(e),
    (e.vertexShader =
      `attribute float _portrait; varying float vPortrait;
` +
      e.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 vPortrait=_portrait;`,
      )),
    (e.fragmentShader =
      `varying float vPortrait;
` +
      e.fragmentShader
        .replace(
          'normal = normalize(normal-clamp(chisel',
          'normal = normalize(normal-clamp((1.-.91*vPortrait)*chisel',
        )
        .replace(
          '#include <opaque_fragment>',
          `
      // A broad key, a warm camera fill and a cool edge. All terms depend on
      // the skinned surface normal. Keep the eye and lip pigment in the shadows.
      float wrap=smoothstep(-.62,1.,dot(normal,normalize(vec3(-.57,.38,.88))));
      float edge=pow(max(dot(normal,normalize(vec3(.87,.25,.1))),0.),4.);
      vec3 fill=vec3(.55,.49,.51)+vec3(.69,.67,.64)*wrap;
      vec3 skin=dye*fill+sqrt(dye)*(.023+.019*wrap)
        +vec3(.17,.22,.39)*edge*.16+vec3(.023,.016,.013)*pow(glint,24.);
      float closeView=1.-smoothstep(.0026,.007,length(fwidth(vViewPosition)));
      outgoingLight=mix(outgoingLight,skin,clamp(vPortrait*1.35,0.,1.)*(.48+.34*closeView));
      #include <opaque_fragment>
    `,
        )));
}
function D(e) {
  (L(e),
    (e.fragmentShader = e.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 velvet=dye*(vec3(.37,.335,.37)+vec3(.77,.745,.765)*key)
      +sqrt(dye)*(.026+.042*gloss)+vec3(.67,.78,1.)*hairline*.052;
    outgoingLight=mix(outgoingLight,velvet,.33);
    #include <opaque_fragment>
  `,
    )));
}
function T(e, t) {
  ((e.vertexShader =
    `varying vec3 vRest;
` +
    e.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 vRest=position;`,
    )),
    (e.fragmentShader =
      `varying vec3 vRest;
` +
      e.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float sitting=1.-smoothstep(1.68,4.,cameraPosition.y);
      if(sitting>0.){
        ${t}
        // The lower chin spans both atlases. Use the same bounce on each
        // side of that seam, fading out before the neck and the braids.
        float jaw=smoothstep(.064,.092,vRest.z)*(1.-smoothstep(.042,.062,abs(vRest.x-.005)))
          *smoothstep(.45,.47,vRest.y)*(1.-smoothstep(.48,.505,vRest.y));
        outgoingLight+=sitting*jaw*vec3(.046,.037,.032)*(1.-smoothstep(.11,.38,outgoingLight.r));
      }
      #include <opaque_fragment>
    `,
      )));
}
function F(e) {
  (R(e),
    (e.fragmentShader = e.fragmentShader.replace(
      '#include <map_fragment>',
      `
      // Sample slightly finer mips for the painted lashes at full length.
      float bias=(1.-smoothstep(1.68,4.,cameraPosition.y))*vPortrait;
      diffuseColor*=texture2D(map,vMapUv,-.45*bias);
    `,
    )),
    T(
      e,
      `
      // The map grade warms the key and deepens the shadows twice on this
      // atlas. Roll off the cheek highlights and bounce light into the jaw.
      float lit=smoothstep(.185,.83,outgoingLight.r);
      float bounce=smoothstep(.028,.135,textureY)*(1.-smoothstep(.12,.34,outgoingLight.r));
      vec3 soft=outgoingLight*(1.-vec3(.264,.15,.044)*lit)+vec3(.047,.04,.04)*bounce;
      float lip=1.-smoothstep(.007,.018,abs(vRest.y-.506));
      soft+=vec3(.059,.033,.023)*lip*smoothstep(.10,.38,outgoingLight.r)
        *(1.-smoothstep(.015,.038,abs(vRest.x-.005)));
      outgoingLight=mix(outgoingLight,soft,sitting*smoothstep(0.,.38,vPortrait));
  `,
    ));
}
function K(e) {
  (F(e),
    (e.vertexShader =
      `varying float vBlink;
` +
      e.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    vBlink=0.;
    #ifdef USE_MORPHTARGETS
      vBlink=morphTargetInfluences[0];
    #endif
  `,
      )),
    (e.fragmentShader =
      `varying float vBlink;
` +
      e.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    if(vBlink>.01 && vRest.z>.08){
      vec2 p=1000.*vRest.xy;
      float x=(abs(p.x-5.7)-38.5)/19.;
      float axis=638.+3.5*x;
      float arch=max(0.,1.-x*x);
      float top=axis+9.4*arch;
      float t=smoothstep(.04,.94,vBlink);
      float lash=mix(top+2.,axis-5.3*arch,t);
      float mask=smoothstep(lash-1.6,lash,p.y)*(1.-smoothstep(top+2.,top+6.,p.y))
        *(1.-smoothstep(.85,1.19,abs(x)))*smoothstep(0.,.22,t);
      vec3 lid=vec3(.46,.228,.158)*(.78+.22*smoothstep(lash,lash+9.,p.y));
      vec3 pigment=mix(vec3(.022,.007,.006),lid,smoothstep(.55,2.15,abs(p.y-lash)));
      diffuseColor.rgb=mix(diffuseColor.rgb,pigment,mask);
    }
  `,
      )));
}
function Q(e) {
  (D(e),
    T(
      e,
      `
      float dark=smoothstep(.415,.47,vRest.y)*(1.-smoothstep(.022,.08,textureY));
      float strand=dot(outgoingLight,vec3(.3,.57,.13));
      float sheen=pow(max(0.,dot(normal,normalize(vec3(.89,.32,-.07)))),5.);
      vec3 locks=vec3(1.095,1.02,.971)*(strand+.012*key)
        +vec3(.038,.051,.066)*sheen+vec3(.013,.011,.01)*hairline;
      outgoingLight=mix(outgoingLight,locks,dark*sitting);
  `,
    ));
}
function G(e, t) {
  const i = { value: 0 },
    a = e.geometry.hasAttribute('_lampaccess'),
    o = new z(
      t ? new S(2.65, 2.88) : new S(1.75, 1.75),
      new I({
        defines: t ? { STUDIO: 1 } : {},
        uniforms: { weight: i },
        transparent: !0,
        depthWrite: !1,
        vertexShader: `
      varying vec2 radius;
      void main(){
        radius=2.*uv-1.;
        #ifdef STUDIO
          // Keep the falloff behind the torso as the actor turns.
          vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
          center.xyz+=vec3(.045,0.,-.76);
          gl_Position=projectionMatrix*(center+vec4(position,0.));
        #else
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        #endif
      }`,
        fragmentShader: `
      varying vec2 radius;
      uniform float weight;
      void main(){
        #ifdef STUDIO
          float d=dot(radius,radius);
          float coverage=1.-smoothstep(.195,.83,d);
          vec3 blue=mix(vec3(.025,.027,.024),vec3(.004,.005,.003),smoothstep(.0,.32,d));
          gl_FragColor=vec4(blue,coverage*weight);
        #else
          float coverage=1.-smoothstep(.04,.90,dot(radius,radius));
          gl_FragColor=vec4(.017,.019,.023,coverage*weight);
        #endif
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
      }),
    );
  return (
    (o.name = 'Emei / lobby backdrop shade'),
    t ? o.position.set(0, 1.405, 0) : o.position.set(0.045, 1.61, -0.76),
    (o.visible = !1),
    e.add(o),
    (e.onBeforeRender = (n, l, s) => {
      var m;
      const r =
          (m = s.view) != null && m.enabled ? v.smoothstep(s.view.fullWidth / s.view.width, 1.02, 1.23) : 0,
        c = s.userData.lobbyFocus || 0,
        h = a ? v.smoothstep(c, 0, 1) : t ? 0.91 + 0.09 * c : 0.48 + 0.42 * r;
      ((i.value = h * M(s)), (o.visible = i.value > 0.001));
    }),
    () => {
      (o.geometry.dispose(), o.material.dispose());
    }
  );
}
function N(e, t) {
  var o;
  let i;
  if (e.name === 'Costume_0') {
    const n = e.geometry,
      l = n.index,
      s = t.scenes.find((h) => h.name === 'EmeiDistance').getObjectByName('Distance_costume').geometry.index,
      r = new O(),
      c = new g();
    for (const [h, m] of Object.entries(n.attributes)) r.setAttribute(h, m);
    ((r.boundingBox = n.boundingBox),
      (r.boundingSphere = n.boundingSphere),
      (e.geometry = r.setIndex(l)),
      (i = () => r.dispose()),
      (e.onBeforeRender = (h, m, d) => {
        const p = d.position.distanceTo(c.setFromMatrixPosition(e.matrixWorld)),
          x = (1.8 * d.projectionMatrix.elements[5]) / (2 * Math.max(p, 0.1));
        r.setIndex(x > (r.index === l ? 0.29 : 0.32) ? l : s);
      }));
  }
  (e.geometry.hasAttribute('_portrait')
    ? ((e.material.map.anisotropy = 8),
      (e.material.onBeforeCompile = t.palm ? K : t.lobbyFrame ? F : R),
      t.lobbyFrame && (i = G(e, !!(t.softbox || e.geometry.hasAttribute('_lampaccess')))))
    : ['Costume_0', 'Brocade', 'Silk_sleeves', 'Silk_and_jade', 'Bracers'].includes(e.name) &&
      (e.material.onBeforeCompile = t.lobbyFrame && e.name === 'Costume_0' ? Q : D),
    t.palm && (e.material.defines.PALM_FIT = 1));
  const a = e.geometry.getAttribute('_lampaccess');
  if (a) B(e, a);
  else if (t.softbox) {
    const n =
      t.palm &&
      e.name === 'Hands' &&
      ((o = t.softbox.get('Manicure')) == null ? void 0 : o.count) === e.geometry.attributes.position.count;
    B(e, t.softbox.get(n ? 'Manicure' : e.name));
  }
  return i;
}
function W(e, t, i, a, o, n) {
  return P(e, t, i, a, o, n, !0);
}
function $(e, t) {
  var o;
  const i = e.scene.getObjectByName('Emei'),
    a = t === 'chuong';
  if (
    (i == null ? void 0 : i.userData.likeness) !== 'harness' ||
    i.userData.build !== (a ? 'chuong' : 'kiem') ||
    !e.scenes.some((n) => n.name === 'EmeiDistance') ||
    !((o = i.getObjectByName('Brocade')) != null && o.geometry.hasAttribute('_lampaccess'))
  )
    throw Error('Missing fitted Emei surfaces for ' + t);
  return {
    ...e,
    palm: a,
    standingHeight: a ? 1.81354 : 1.79134,
    styleMesh: N,
    lobbyFrame: a ? W : P,
    idleRecovery: a ? void 0 : H,
  };
}
export { $ as emeiCharacter };
