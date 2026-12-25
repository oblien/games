import {
  a as K,
  G as F,
  v as I,
  P as j,
  q as E,
  b as G,
  D as q,
  aa as C,
  a2 as L,
  a3 as O,
  I as T,
} from './three.module-DmVVhVvg.js';
const v = new j(2, 2).rotateX(-Math.PI / 2),
  k = 1.19,
  _ = {
    wolfKing: 8772863,
    boss: 16750918,
    kingPipa: 8646065,
    kingSword: 16760681,
    kingSerpent: 6213302,
    bearKing: 12504030,
    tigerVanguard: 16764016,
    bullKing: 16480579,
  };
function M() {
  return new E({
    transparent: !0,
    depthWrite: !1,
    polygonOffset: !0,
    polygonOffsetFactor: -2,
    uniforms: { ink: { value: new G() }, age: { value: 0 }, teeth: { value: 6 } },
    vertexShader: `
      varying vec2 v;
      void main(){
        v=position.xz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 v;
      uniform float age,teeth;
      uniform vec3 ink;
      void main(){
        float r=length(v),a=atan(v.y,v.x);
        float cell=abs(fract(a*teeth/6.283185+.5)-.5);
        float wear=sin(61.*a+19.*r)+.66*sin(37.*a-71.*r)+.53*sin(91.*r+11.*a);
        float x=r+.011*wear;
        float split=smoothstep(.035,.091,cell);
        float rings=min(abs(x-.725)-.014,abs(x-.783)-.007);
        float crest=abs(.821-r)+cell*.94-.128;
        float tooth=abs(.579-r)+cell*.61-.129;
        float aa=clamp(fwidth(r),.004,.061);
        float line=min(min(abs(crest)-.017,abs(tooth)-.014),rings+.06*(1.-split));
        float cut=1.-smoothstep(-aa,aa,line);
        float body=1.-smoothstep(.53,.86,x);
        float heat=1.-smoothstep(.17,.75,age);
        float lit=clamp(cut*(1.+.18*wear)+.27*heat*exp(-29.*abs(line)),0.,1.);
        float fade=smoothstep(0.,.117,age)*(1.-smoothstep(.36,1.,age));
        vec3 dye=mix(vec3(.019,.014,.025),ink*(.68+.94*heat),lit);
        gl_FragColor=vec4(dye,fade*(.34*body+.81*lit)*(1.-smoothstep(.93,1.,r)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
function z(a, r) {
  const d = M(),
    e = new K(v, d),
    t = Math.min(3.45, r.height * 0.674);
  return (
    d.uniforms.ink.value.setHex(_[r.type] || 15451768),
    (d.uniforms.teeth.value = r.type === 'wolfKing' ? 9 : r.type === 'boss' ? 5 : 7),
    e.position.set(r.pos.x, 0.048, r.pos.z),
    (e.rotation.y = r.rotY || 0),
    (e.renderOrder = 2),
    a.scene.add(e),
    {
      draw(f) {
        (e.scale.setScalar(t * (1 - 0.23 * Math.max(0, 1 - f * 5) ** 2)), (d.uniforms.age.value = f));
      },
      dispose() {
        (e.removeFromParent(), d.dispose());
      },
    }
  );
}
function B(a, r) {
  const d = a.material,
    e = a.onAfterShadow;
  function t() {
    (a.onAfterShadow === f && (a.onAfterShadow = e),
      d.removeEventListener('dispose', t),
      a.removeEventListener('removed', t),
      r.dispose());
  }
  function f(u, n, s, l, p, o, g) {
    const h = u.properties;
    (h.get(r).currentProgram === h.get(o).currentProgram && t(), e.call(this, u, n, s, l, p, o, g));
  }
  return (d.addEventListener('dispose', t), a.addEventListener('removed', t), (a.onAfterShadow = f), t);
}
function V(a, r, d) {
  var m, x, y;
  const { scene: e, camera: t, quality: f } = a,
    u = e.fog,
    n = new Set(),
    s = new F(),
    l = [],
    p = (m = a.fx.debris) == null ? void 0 : m.mesh,
    o = f.tier === 'high' && r.keepers.find((i) => i.depth),
    g = (x = o == null ? void 0 : o.depth) == null ? void 0 : x.side;
  function h(i, c) {
    const b = i.isInstancedMesh ? new T(i.geometry, c, 1) : new K(i.geometry, c);
    (i.instanceColor && (b.instanceColor = i.instanceColor), s.add(b));
  }
  function w(i) {
    const c = i.material;
    if (!i.castShadow || !i.isMesh || !c || Array.isArray(c) || i.customDepthMaterial) return;
    const b = c.map && c.alphaTest > 0,
      S = i.isInstancedMesh;
    if (!b && i !== p && !(f.tier === 'mid' && (!c.map || S))) return;
    const P = c.shadowSide ?? (c.side === q ? q : c.side === C ? I : C),
      A = [P, !!c.map, !!b, !!S, !!i.instanceColor].join('/');
    if (n.has(A)) return;
    n.add(A);
    const D = new L({ depthPacking: O, side: P, map: c.map || null, alphaTest: c.alphaTest || 0 });
    (l.push(B(i, D)), h(i, D));
  }
  try {
    ((y = e.getObjectByName('world')) == null || y.traverse(w),
      f.tier === 'high' && p && w(p),
      o && ((o.depth.side = I), h(o.mesh, o.depth)),
      (e.fog = null),
      d.compile(s, t, e));
  } catch (i) {
    for (const c of l) c();
    throw i;
  } finally {
    ((e.fog = u), o && (o.depth.side = g));
    for (const i of s.children) i.isInstancedMesh && i.dispose();
  }
}
function H(a, r, d, e) {
  (e.castShadow && V(a, r, d),
    a.quality.tier !== 'low'
      ? a.fx.keepMesh(v, M())
      : a.fx.addKeeper((t) => {
          t &&
            a.quality.tier !== 'low' &&
            !a.fx.keepers.some((f) => f.geometry === v) &&
            a.fx.keepMesh(v, M());
        }));
}
function N(a, r, d = (e, t) => !t.wild && e.near(t.pos, 13)) {
  let e,
    t = -1,
    f = !1,
    u = !1;
  return (
    a.animate((n) => {
      var p;
      if (
        (n.dead && !u && ((p = e == null ? void 0 : e.act) == null || p.call(e, 'collapse')),
        (u = n.dead),
        (f = !!n.act && n.act !== 'entrance' && n.act !== 'roar'),
        t < 0 || t >= k || n.dead || f || (e != null && e.act))
      )
        return;
      const s = Math.sin(Math.PI * Math.min(1, t / 0.88)) ** 2,
        l = r === 'wolfKing';
      ((a.p.spine.rotation.x -= (l ? 0.155 : 0.103) * s),
        (a.p.skull.rotation.x -= (l ? 0.571 : 0.218) * s),
        (a.p.spine.rotation.y += l ? 0 : 0.19 * s));
    }),
    (n) => {
      ((e = n),
        (n.onField = (s, l) => {
          const { fx: p } = s;
          let o,
            g = !1,
            h = null;
          const w = () => n.group.visible && s.project(l.pos.x, 1.4, l.pos.z).visible;
          p.add({
            update(m) {
              var x, y;
              if (l.dead || l.gone || !n.group.parent) return !1;
              if (h === null) {
                if (!d(s, l)) return;
                h = 0;
              } else h += m;
              if (s.sceneT > 0) return !1;
              if ((o && s.quality.tier === 'low' && (o.dispose(), (o = null)), t < 0)) {
                if (h >= 1) return !1;
                if (!w()) return;
                ((t = 0),
                  f || (x = n.act) == null || x.call(n, 'entrance'),
                  s.quality.tier !== 'low' && (o = z(s, l)));
              }
              return (
                (t += m),
                !g &&
                  t >= 0.231 &&
                  ((g = !0),
                  f || (y = n.act) == null || y.call(n, 'roar'),
                  s.near(l.pos, 13) && w() && p.addShake(0.128)),
                o == null || o.draw(t / k),
                t < k
              );
            },
            dispose() {
              (o == null || o.dispose(), (t = -1));
            },
          });
        }));
    }
  );
}
export { N as arrival, H as warmArrivals };
