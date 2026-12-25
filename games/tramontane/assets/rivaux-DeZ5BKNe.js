import {
  M as Q,
  C as $,
  P as X,
  l as G,
  a as L,
  b as W,
  E as Y,
  S as H,
  c as N,
  D as J,
  d as K,
  Q as tt,
  V as et,
} from './moteur-CbFMVrrj.js';
import { S as I, c as F, h as x, p as B, f as T, P as k, s as st } from './jeu-B6rSYFbL.js';
import { e as at } from './equipes-8FemkrXT.js';
import './carnet-Cfrc9XBI.js';
function it(m) {
  const t = new Map(),
    s = new Map(),
    a = m.clone();
  return (
    U(m, a, function (e, i) {
      (t.set(i, e), s.set(e, i));
    }),
    a.traverse(function (e) {
      if (!e.isSkinnedMesh) return;
      const i = e,
        r = t.get(e),
        n = r.skeleton.bones;
      ((i.skeleton = r.skeleton.clone()),
        i.bindMatrix.copy(r.bindMatrix),
        (i.skeleton.bones = n.map(function (c) {
          return s.get(c);
        })),
        i.bind(i.skeleton, i.bindMatrix));
    }),
    a
  );
}
function U(m, t, s) {
  s(m, t);
  for (let a = 0; a < m.children.length; a++) U(m.children[a], t.children[a], s);
}
const u = (m = 0, t = 0, s = 0) => new et(m, t, s),
  M = () => new tt(),
  ot = new Y(),
  D = u(1),
  nt = u(0, Math.sin((63.5 * Math.PI) / 180), Math.cos((63.5 * Math.PI) / 180)),
  E = u(),
  z = u(),
  Z = u(),
  R = u(),
  y = M(),
  w = M(),
  C = [0, 1, 0],
  rt = u(0, 0.345, 0),
  ct = [1, 2, 3, 4, 5, 6, 7, 9, 10],
  ht = [0.6, 0.86, 0.8, 0.86, 0.75, 0.7, 0.28, 0.32, 0.08, 0.3, 0.32, 0.92, 0.35, 0.95],
  lt = { 0: '#17181b', 8: '#120d0a', 11: '#101113', 12: '#85898f', 13: '#141416', 15: '#d9d4c6' },
  peaux = ['#c08560', '#8a5838', '#d9a580', '#5d3a27'], // une carnation par place
  PRES = 9,
  LOIN = 26; // au-delà, modèles allégés
function pt(m, t, s) {
  const a = document.createElement('canvas');
  ((a.width = 384), (a.height = 448));
  const e = a.getContext('2d');
  ((e.fillStyle = s.pal[1]), (e.textAlign = 'center'), (e.textBaseline = 'middle'));
  const i = (m || s.nom).toUpperCase(),
    r = (d) => (e.font = `700 ${d}px "Josefin Sans", "Futura", sans-serif`);
  let n = 96;
  (r(n),
    (n = Math.min(n, (n * 352) / e.measureText(i).width)),
    r(n),
    e.fillText(i, 192, 70),
    r(330),
    e.fillText(String(t), 192, 292));
  const c = new $(a);
  return ((c.colorSpace = H), (c.anisotropy = 4), c);
}
function ut(m, habit) {
  const t = new N({ roughness: 0.7, metalness: 0, side: J });
  return (
    (t.envMapIntensity = 0.95),
    (t.onBeforeCompile = (s) => {
      (Object.assign(s.uniforms, m, habit ? { tRelief: { value: habit[0] }, tTeinte: { value: habit[1] } } : {}),
        (s.uniforms.uDecalage = K),
        (s.vertexShader = s.vertexShader
          .replace(
            '#include <project_vertex>',
            `#include <project_vertex>
gl_Position.xy += uDecalage * gl_Position.w;`,
          )
          .replace(
            '#include <common>',
            `#include <common>
uniform vec2 uDecalage; attribute vec4 color; flat varying int vZ; varying float vAo; varying vec3 vB, vBn; ${habit ? 'varying vec2 vH;' : ''}`,
          )
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
vZ = int(color.g * 16.0); vAo = color.r; vB = position; vBn = normal; ${habit ? 'vH = uv;' : ''}`,
          )),
        (s.fragmentShader = s.fragmentShader
          .replace(
            '#include <common>',
            `#include <common>
flat varying int vZ; varying float vAo; varying vec3 vB, vBn; uniform vec3 uPal[16]; uniform float uRug[16]; uniform sampler2D tDos; uniform float uSale; ${habit ? 'varying vec2 vH; uniform sampler2D tRelief, tTeinte; const int SECONDE[16] = int[16](2, 2, 2, 2, 2, 2, 7, 6, 8, 2, 2, 2, 2, 2, 14, 15), TIERCE[16] = int[16](15, 3, 6, 1, 1, 15, 2, 2, 8, 2, 2, 2, 2, 2, 14, 15);' : ''} float gMat = 0.0;
float rh(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float rn(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(rh(i), rh(i + vec3(1, 0, 0)), f.x), mix(rh(i + vec3(0, 1, 0)), rh(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(rh(i + vec3(0, 0, 1)), rh(i + vec3(1, 0, 1)), f.x), mix(rh(i + vec3(0, 1, 1)), rh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`,
          )
          .replace(
            '#include <map_fragment>',
            `
      { float pres = length(vViewPosition); if (pres < 0.70 && smoothstep(0.30, 0.70, pres) < fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))))) discard; // tout contre la caméra, il s'efface
        vec3 c = uPal[vZ]; float ao = vAo;
        ${
          habit
            ? `vec4 q = texture2D(tTeinte, vH); ao = texture2D(tRelief, vH).b; float peau = vZ == 14 ? 1.0 : min(q.r, min(q.g, q.b));
        c = mix(c, uPal[SECONDE[vZ]], q.r); c = mix(c, uPal[TIERCE[vZ]], q.b); c = mix(c, uPal[0], q.g * 0.92); c = mix(c, uPal[14], peau); gMat = q.g * (1.0 - peau);
        if (vZ == 1) { vec3 d = vB - vec3(0.0, 1.045, 0.445); float a = dot(d, vec3(0.0, 0.614, -0.789)) / 0.658, haut = dot(vBn, vec3(0.0, 0.789, 0.614)); // nom et numéro dans le dos
          if (haut > 0.2 && abs(vB.x) < 0.15) { vec4 t = texture2D(tDos, vec2(vB.x / 0.27 + 0.5, (a - 0.31) / 0.48)); c = mix(c, t.rgb, t.a * smoothstep(0.2, 0.4, haut) * step(0.31, a) * step(a, 0.79) * step(abs(vB.x), 0.134)); } }`
            : `if (vZ == 11) { float t = atan(vB.y, vB.z) * 11.4592, r = length(vB.yz), e = fwidth(t); if (e < 0.6) { float x = abs(vB.x) / 0.030, l = fract(t + 0.5 * step(0.42, x) * step(x, 0.80)), pave = smoothstep(0.10, 0.10 + e, l) * smoothstep(0.74 + e, 0.74, l) * smoothstep(0.02, 0.06, abs(x - 0.42)) * step(0.342, r); c *= mix(1.0, 0.45 + 0.95 * pave, smoothstep(0.6, 0.2, e)); } }`
        }
        float g = rn(vB * 26.0) * 0.6 + rn(vB * 80.0) * 0.4, sale = ${habit ? 'smoothstep(0.60, 1.05, g + 0.42 * smoothstep(0.95, 0.35, vB.y)) * uSale' : 'smoothstep(0.62, 0.92, g + 0.34 * smoothstep(0.75, 0.15, vB.y)) * uSale * (vZ == 11 ? 0.55 : 1.0)'}; c = mix(c, vec3(0.16, 0.10, 0.065), sale * 0.8); diffuseColor.rgb = c * mix(0.26, 1.0, ao) * (0.92 + 0.14 * g); gMat = max(gMat, sale); }`,
          )
          .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(uRug[vZ], 0.88, gMat);')
          .replace(
            '#include <metalnessmap_fragment>',
            'float metalnessFactor = vZ == 12 ? 0.85 : vZ == 10 ? 0.55 : 0.0;',
          )
          .replace(
            '#include <normal_fragment_maps>',
            habit
              ? '{ vec2 r = texture2D(tRelief, vH).rg * 2.0 - 1.0; vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), a = cross(py, normal), b = cross(normal, px); vec2 s0 = dFdx(vH), s1 = dFdy(vH); vec3 T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y; float d = max(dot(T, T), dot(B, B)); normal = d > 0.0 ? normalize((T * r.x + B * r.y) * inversesqrt(d) + normal * sqrt(max(0.02, 1.0 - dot(r, r)))) : normal; }'
              : '',
          )
          .replace(
            '#include <dithering_fragment>',
            `#include <dithering_fragment>
gl_FragColor.a = 0.0;`,
          )));
    }),
    (t.customProgramCacheKey = () => (habit ? 'rival-habit' : 'rival')),
    t
  );
}
class O {
  constructor(t, s, a, e, i, habit, lods) {
    const r = (this.equipe = at(e)[s]);
    ((this.place = s), (this.nom = a || r.nom), (this.racine = it(t)), (this.racine.rotation.order = 'YXZ'));
    const n = Array.from({ length: 16 }, () => new L('#17181b'));
    for (const [o, p] of Object.entries(lt)) n[o].set(p);
    (n[14].set(peaux[s % 4]),
      ct.forEach((o, p) => n[o].set(r.pal[p])),
      (this.u = {
        uPal: { value: n },
        uRug: { value: [...ht, 0.6, 0.6] },
        tDos: { value: pt(this.nom, s + 1, r) },
        uSale: { value: 0.55 },
      }),
      (this.mat = ut(this.u)),
      (this.matHabit = ut(this.u, habit)),
      (this.lods = []),
      (this.niveau = 0),
      (this.n = {}),
      this.racine.traverse((o) => {
        ((this.n[o.name] = o),
          o.isMesh &&
            ((o.material = o.isSkinnedMesh ? this.matHabit : this.mat),
            (o.frustumCulled = !1),
            (o.receiveShadow = !0),
            lods.has(o.name) && this.lods.push([o, lods.get(o.name)])));
      }),
      this.racine.updateMatrixWorld(!0));
    const c = this.n,
      d = (o) => o.getWorldPosition(u());
    this.repos = {};
    for (const o of [
      'bassin',
      'buste',
      'tete',
      ...['g', 'd'].flatMap((p) =>
        ['bras', 'avant', 'main', 'cuisse', 'mollet', 'pied'].map((f) => `${f}_${p}`),
      ),
    ])
      this.repos[o] = { p: d(c[o]), q: c[o].getWorldQuaternion(M()) };
    const h = this.repos,
      l = (o, p, f) => {
        const g = h[o].p,
          b = h[p].p,
          S = h[f].p,
          A = S.clone().sub(g).normalize(),
          v = b.clone().sub(g);
        return (
          v.addScaledVector(A, -v.dot(A)).normalize(),
          {
            a: o,
            b: p,
            c: f,
            l1: g.distanceTo(b),
            l2: b.distanceTo(S),
            d1: b.clone().sub(g).normalize(),
            d2: S.clone().sub(b).normalize(),
            pole: v,
          }
        );
      };
    ((this.membres = ['g', 'd'].map((o) => ({
      c: o,
      bras: l(`bras_${o}`, `avant_${o}`, `main_${o}`),
      jambe: l(`cuisse_${o}`, `mollet_${o}`, `pied_${o}`),
    }))),
      (this.pivot = c.direction.position.clone()),
      (this.axeAv = c.roue_av.position.clone()),
      (this.dosRepos = h.tete.p.clone().sub(h.bassin.p).normalize()),
      (this.ombre = new W(i.geometry, i.material)),
      (this.ombre.frustumCulled = !1),
      (this.ombre.renderOrder = 1),
      Object.assign(this, {
        vu: null,
        s: 0,
        lat: 0,
        h: 0,
        cap: 0,
        tangage: 0,
        penche: 0,
        guidon: 0,
        balance: 0,
        tas: 0,
        pas: 0,
        roue: 0,
        chuteT: 0,
        amorti: 0,
        vAmorti: 0,
        visible: !1,
        sp: 0,
        ped: 0,
      }),
      (this.racine.visible = this.ombre.visible = !1));
  }
  #t(t, s, a) {
    const e = this.n[t];
    (e.position.copy(s), e.quaternion.copy(a).multiply(this.repos[t].q));
  }
  #e(t, s, a, e) {
    const i = Z.copy(a).sub(s),
      r = Math.min(i.length(), (t.l1 + t.l2) * 0.995);
    i.normalize();
    const n = (t.l1 * t.l1 + r * r - t.l2 * t.l2) / (2 * r),
      c = Math.sqrt(Math.max(0, t.l1 * t.l1 - n * n)),
      d = R.copy(t.pole).addScaledVector(i, -t.pole.dot(i)).normalize(),
      h = u().copy(s).addScaledVector(i, n).addScaledVector(d, c),
      l = u().copy(s).addScaledVector(i, r);
    (this.#t(t.a, s, w.setFromUnitVectors(t.d1, R.copy(h).sub(s).normalize())),
      this.#t(t.b, h, w.setFromUnitVectors(t.d2, R.copy(l).sub(h).normalize())),
      this.#t(t.c, l, e));
  }
  recevoir(t) {
    if (this.vu && t.t <= this.vu.t) return;
    const s = !this.vu || Math.abs(t.s - this.s) > 14 || (this.vu.drapeaux & F && !(t.drapeaux & F));
    ((this.vu = t),
      s &&
        Object.assign(this, {
          s: t.s,
          lat: t.lat,
          cap: t.cap,
          penche: t.penche,
          tangage: t.tangage,
          h: t.h,
          chuteT: 0,
        }));
  }
  avancer(t, s, a) {
    const e = this.vu;
    if (!e) return;
    const i = x((t - e.t) / 1e3, 0, 0.7),
      r = !!(e.drapeaux & F),
      n = !!(e.drapeaux & I),
      c = r ? (1 - Math.exp(-2.6 * i)) / 2.6 : i,
      d = e.s + e.v * c,
      h = x(e.lat + (e.vl * (1 - Math.exp(-2.5 * i))) / 2.5, -14, 14),
      l = 1 - Math.exp(-9 * s);
    ((this.s += e.v * (r ? Math.exp(-2.6 * i) : 1) * s),
      (this.s += (d - this.s) * l),
      (this.lat += (h - this.lat) * l));
    const o = a.point(x(this.s, 0, a.longueurTotale - 1), this.lat, mt);
    let p = o.y + e.h;
    if (!n && !r) {
      const f = a.point(e.s, e.lat, vt).y + e.h;
      p = Math.max(o.y, f + e.vy * i - 4.9 * i * i);
    }
    ((this.sol = o.y), (this.h += (p - o.y - this.h) * (1 - Math.exp(-16 * s))));
    for (const [f, g] of [
      ['cap', 12],
      ['tangage', 12],
      ['penche', 12],
      ['guidon', 14],
      ['balance', 16],
      ['tas', 14],
    ])
      this[f] = B(this[f], e[f], g, s);
    ((this.sp = B(this.sp, e.drapeaux & T ? 1 : 0, 7, s)),
      (this.ped = B(this.ped, e.drapeaux & (T | k) ? 1 : 0, 6, s)),
      e.drapeaux & (T | k) && (this.pas += s * (this.sp > 0.5 ? 2.5 + e.v * 0.055 : 1.5)),
      (this.roue += (e.v * s) / 0.37),
      (this.v = e.v),
      (this.muet = i >= 0.7),
      (this.chuteT = r ? this.chuteT + s : 0),
      (this.x = o.x),
      (this.z = o.z),
      (this.y = o.y + this.h),
      (this.capMonde = o.h + this.cap),
      this.#s(s, a));
  }
  detail(d) {
    const n = this.niveau,
      m = d < PRES * (n > 0 ? 0.88 : 1) ? 0 : d < LOIN * (n > 1 ? 0.92 : 1) ? 1 : 2;
    if (m !== n) for (const [o, g] of ((this.niveau = m), this.lods)) o.geometry = g[m];
  }
  #s(t, s) {
    const { n: a, repos: e, racine: i } = this,
      r = this.balance * this.sp,
      n = st(this.chuteT, 0, 0.45),
      c = (this.y - (this.yAvant ?? this.y)) / Math.max(t, 0.001);
    ((this.yAvant = this.y),
      i.position.set(this.x, this.y - 0.01, this.z),
      i.rotation.set(
        this.tangage,
        this.capMonde + 0.03 * r,
        this.penche + 0.15 * r + n * 1.35 * (this.place % 2 ? 1 : -1),
        'YXZ',
      ),
      (this.vAmorti +=
        (-this.amorti * 190 -
          this.vAmorti * 19 -
          x((c - (this.vyAvant ?? c)) / Math.max(t, 0.001), -60, 60) * 0.55) *
        t),
      (this.vyAvant = B(this.vyAvant ?? c, c, 20, t)),
      (this.amorti = x(this.amorti + this.vAmorti * t, -0.15, 0.1)),
      y.setFromAxisAngle(nt, this.guidon),
      a.direction.quaternion.copy(y),
      a.roue_av.position.copy(this.axeAv).sub(this.pivot).applyQuaternion(y).add(this.pivot),
      a.roue_av.quaternion.copy(y).multiply(w.setFromAxisAngle(D, -this.roue)),
      a.roue_ar.quaternion.setFromAxisAngle(D, -this.roue));
    const d = Math.PI * this.pas * this.ped,
      h = w.setFromAxisAngle(D, -d);
    a.pedalier.quaternion.copy(h);
    const l = x(this.tas, 0, 1.2),
      o = this.amorti,
      p = u(-0.045 * r, -0.17 * l + o + 0.07 * this.sp, 0.05 * l - 0.13 * this.sp).add(e.bassin.p),
      f = u(-0.075 * r, -0.13 * l + o * 0.8 + 0.06 * this.sp, -0.05 * this.sp).add(e.tete.p),
      g = M().setFromUnitVectors(this.dosRepos, E.copy(f).sub(p).normalize()),
      b = (v) => u().copy(e[v].p).sub(e.bassin.p).applyQuaternion(g).add(p);
    (this.#t('bassin', p, g),
      this.#t('buste', b('buste'), g),
      this.#t(
        'tete',
        b('tete'),
        M().setFromEuler(
          ot.set(-this.tangage * 0.55 - 0.1 * l, this.guidon * 0.8, -this.penche * 0.55 - 0.12 * r, 'YXZ'),
        ),
      ));
    const S = M();
    for (const v of this.membres) {
      const P = v.c === 'g' ? -1 : 1,
        q = u().copy(e[v.bras.c].p).sub(this.pivot).applyQuaternion(y).add(this.pivot),
        V = b(v.bras.a);
      (n > 0 && q.lerp(z.copy(V).add(Z.set(P * 0.42, 0.05, -0.25)), n), this.#e(v.bras, V, q, y));
      const _ = d + (P > 0 ? 0 : Math.PI),
        j = u(0, -Math.sin(_) * 0.165, -Math.cos(_) * 0.165).add(e[v.jambe.c].p);
      (a[P > 0 ? 'pedale_d' : 'pedale_g'].position.set(0, rt.y - Math.sin(_) * 0.165, -Math.cos(_) * 0.165),
        n > 0 && j.add(z.set(P * 0.16 * n, 0.1 * n, 0.1 * n)),
        this.#e(v.jambe, b(v.jambe.a), j, S));
    }
    (a.os.position.set(0, 0.35 * n, -0.45 * n),
      a.os.rotation.set(-0.9 * n, 0, 0),
      s.normale(this.x, this.z, C, 0.5),
      this.ombre.position.set(this.x, this.sol + 0.035, this.z),
      E.set(C[0], C[1], C[2]),
      this.ombre.quaternion
        .setFromUnitVectors(z.set(0, 1, 0), E)
        .multiply(w.setFromAxisAngle(z, this.capMonde)));
    const A = x(this.h, 0, 3);
    this.ombre.scale.setScalar(1 + A * 0.25);
  }
  jeter() {
    (this.racine.removeFromParent(),
      this.ombre.removeFromParent(),
      this.racine.traverse((t) => t.isSkinnedMesh && t.skeleton.dispose()),
      this.mat.dispose(),
      this.matHabit.dispose(),
      this.u.tDos.value.dispose());
  }
}
const mt = {},
  vt = {};
class xt {
  constructor(t) {
    ((this.scene = t), (this.l = new Map()));
    const s = document.createElement('canvas');
    s.width = s.height = 64;
    const a = s.getContext('2d'),
      e = a.createRadialGradient(32, 32, 2, 32, 32, 31);
    (e.addColorStop(0, 'rgba(0,0,0,.62)'),
      e.addColorStop(0.55, 'rgba(0,0,0,.34)'),
      e.addColorStop(1, 'rgba(0,0,0,0)'),
      (a.fillStyle = e),
      a.fillRect(0, 0, 64, 64),
      (this.ombre = {
        geometry: new X(0.95, 2.3).rotateX(-Math.PI / 2),
        material: new Q({
          map: new $(s),
          transparent: !0,
          depthWrite: !1,
          polygonOffset: !0,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -4,
        }),
      }));
  }
  async charger(t) {
    if (this.modele) return;
    const n = async (e) => {
        const f = `textures/petit/${e}.webp`,
          { image: i } = await t.image(f),
          r = new $(i);
        return ((r.flipY = !1), (r.anisotropy = 4), t.oublier?.(f), r);
      },
      [s, a, e] = await Promise.all([G('pilote', t), n('pilote_relief'), n('pilote_teintes')]),
      i = s.scene;
    ((this.habit = [a, e]), (this.lods = new Map()));
    for (const r of [...i.children]) {
      const c = /^(.+)_l([12])$/.exec(r.name);
      c && (this.lods.get(c[1]) ?? this.lods.set(c[1], [i.getObjectByName(c[1]).geometry]).get(c[1]))[c[2]] === void 0 &&
        ((this.lods.get(c[1])[c[2]] = r.geometry), r.removeFromParent());
    }
    this.modele = i;
  }
  temoin() {
    return (
      this.t || (this.t = new O(this.modele, 1, '', 'morzine', this.ombre, this.habit, this.lods)),
      (this.t.racine.visible = this.t.ombre.visible = !0),
      this.scene.add(this.t.racine, this.t.ombre),
      this.t
    );
  }
  ranger() {
    (this.t?.racine.removeFromParent(), this.t?.ombre.removeFromParent());
  }
  placer(t, s) {
    this.vider();
    for (const { place: a, nom: e } of t) {
      const i = new O(this.modele, a, e, s, this.ombre, this.habit, this.lods);
      (this.l.set(a, i), this.scene.add(i.racine, i.ombre));
    }
  }
  poser(t, s, a) {
    this.l
      .get(t)
      ?.recevoir({
        t: -1e6,
        drapeaux: I,
        s,
        lat: a,
        h: 0,
        v: 0,
        vl: 0,
        vy: 0,
        cap: 0,
        tangage: 0,
        penche: 0,
        guidon: 0,
        balance: 0,
        tas: 0,
        pas: 0,
      });
  }
  recevoir(t) {
    this.l.get(t.place)?.recevoir(t);
  }
  suivre(t, s, a, cam) {
    for (const e of this.l.values()) {
      (e.avancer(t, s, a), (e.racine.visible = e.ombre.visible = !!e.vu));
      cam && e.vu && e.detail(Math.hypot(e.x - cam.x, e.y + 0.8 - cam.y, e.z - cam.z) * (cam.zoom ?? 1));
    }
  }
  frotter(t, s, a) {
    let e = !1;
    if (t.chute) return e;
    for (const i of this.l.values()) {
      if (!i.vu || i.chuteT || Math.abs(i.y - t.y) > 1.1) continue;
      const r = Math.abs(i.s - t.s),
        n = t.lat - i.lat;
      if (r > 1.6 || Math.abs(n) > 0.8) continue;
      const c = (1 - Math.abs(n) / 0.8) * (1 - r / 1.6),
        d = Math.abs(n) > 0.02 ? Math.sign(n) : t.place > i.place ? 1 : -1,
        h = s.a(s.h, t.s),
        l = 15 * c * d * a;
      ((t.vx += Math.cos(h) * l), (t.vz -= Math.sin(h) * l), c > 0.35 && (e = !0));
    }
    return e;
  }
  vider() {
    for (const t of this.l.values()) t.jeter();
    this.l.clear();
  }
}
export { xt as Rivaux };
