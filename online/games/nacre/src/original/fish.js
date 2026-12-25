// One parametric fish: geometry, swimming vertex shader, skin, instances (Shoal). From the original (moteur 33175 to 33534), names translated, code unchanged.
import { DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Sphere, Vector2, Vector3, Vector4 } from 'three';
import { TAU, clamp, lerp } from '../sim/reef.js';
import { surface } from './surface.js';

const PART = {
    corps: 0,
    caudale: 1,
    dorsale: 2,
    anale: 3,
    pectorale: 4,
    pelvienne: 5,
    oeil: 6,
    paupiere: 7,
    levre: 8,
    bouche: 9,
  },
  MIDDLE = 0.4,
  along = (r) => r - MIDDLE;
function curve(r) {
  const t = r.length,
    e = r[0].length - 1,
    n = Array.from({ length: e }, (i, s) => {
      const o = [],
        a = new Array(t).fill(0);
      for (let c = 0; c < t - 1; c++) o.push((r[c + 1][s + 1] - r[c][s + 1]) / (r[c + 1][0] - r[c][0]));
      ((a[0] = o[0]), (a[t - 1] = o[t - 2]));
      for (let c = 1; c < t - 1; c++)
        a[c] = o[c - 1] * o[c] <= 0 ? 0 : (2 * o[c - 1] * o[c]) / (o[c - 1] + o[c]);
      return a;
    });
  return (i, s = 0) => {
    i = clamp(i, r[0][0], r[t - 1][0]);
    let o = 0;
    for (; o < t - 2 && i > r[o + 1][0];) o++;
    const a = r[o + 1][0] - r[o][0],
      c = (i - r[o][0]) / a,
      l = r[o][s + 1],
      h = r[o + 1][s + 1],
      u = c * c,
      f = u * c;
    return (
      l * (2 * f - 3 * u + 1) + h * (3 * u - 2 * f) + a * (n[s][o] * (f - 2 * u + c) + n[s][o + 1] * (f - u))
    );
  };
}
class FishBuilder {
  constructor() {
    ((this.p = []), (this.n = []), (this.a = []), (this.q = []), (this.i = []));
  }
  get nb() {
    return this.p.length / 3;
  }
  point(t, e, n, i) {
    return (this.p.push(...t), this.n.push(...e), this.a.push(...n), this.q.push(...i), this.nb - 1);
  }
  grille(t, e, n, { boucle: i = !1 } = {}) {
    const s = this.nb;
    for (let o = 0; o <= t; o++)
      for (let a = 0; a <= e; a++) {
        const c = n(o / t, a / e);
        this.point(c.p, c.n, c.a, c.q || [0, 0, 0, 0]);
      }
    for (let o = 0; o < t; o++)
      for (let a = 0; a < e; a++) {
        const c = s + o * (e + 1) + a,
          l = c + e + 1;
        this.i.push(c, l, c + 1, c + 1, l, l + 1);
      }
  }
  geometrie() {
    const t = new InstancedBufferGeometry();
    return (
      t.setAttribute('position', new Float32BufferAttribute(this.p, 3)),
      t.setAttribute('normal', new Float32BufferAttribute(this.n, 3)),
      t.setAttribute('aP', new Float32BufferAttribute(this.a, 4)),
      t.setAttribute('aQ', new Float32BufferAttribute(this.q, 4)),
      t.setIndex(this.i),
      t
    );
  }
}
const minus = (r, t) => [r[0] - t[0], r[1] - t[1], r[2] - t[2]],
  times = (r, t) => [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]],
  norm = (r) => {
    const t = Math.hypot(...r) || 1;
    return [r[0] / t, r[1] / t, r[2] / t];
  },
  power = (r, t) => Math.sign(r) * Math.abs(r) ** t;
function fishBody(r) {
  const t = curve(r.profil.map(([u, f, d, p]) => [Math.sqrt(u), f, d, p])),
    e = 2 / (r.carre || 2.1),
    n = Math.sqrt(r.profil.at(-1)[0]),
    i = (u, f) => {
      const d = t(u, 0),
        p = t(u, 1),
        v = t(u, 2),
        m = (d + p) / 2;
      return [v * power(Math.cos(f), e), m + ((d - p) / 2) * power(Math.sin(f), e), along(u * u)];
    },
    s = (u, f) => {
      const p = Math.max(u, 0.02),
        v = minus(i(Math.min(n, p + 0.001), f), i(p - 0.001, f)),
        m = minus(i(p, f + 0.001), i(p, f - 0.001));
      return norm(times(m, v));
    },
    o = (u) => t(Math.sqrt(u), 0),
    a = (u) => t(Math.sqrt(u), 1),
    c = (u) => t(Math.sqrt(u), 2),
    l = (u, f) => {
      const d = o(u),
        p = a(u),
        v = (d + p) / 2,
        m = clamp(Math.abs((f - v) / ((d - p) / 2)), 0, 1);
      return c(u) * (1 - m ** (2 / e)) ** (e / 2);
    };
  return {
    P: i,
    N: s,
    T: n,
    haut: o,
    bas: a,
    large: c,
    flanc: l,
    museau: (u, f) => {
      for (let d = 5e-4; d < 0.4; d += 8e-4) if (f < o(d) && f > a(d) && l(d, f) >= Math.abs(u)) return along(d);
      return along(0.4);
    },
  };
}
function fishGeometry(r, t = 1) {
  const e = new FishBuilder(),
    n = fishBody(r),
    i = (l) => Math.max(3, Math.round(l * t)),
    s = i(r.anneaux || 76),
    o = Math.max(10, i(r.tours || 48));
  e.grille(s, o, (l, h) => {
    const u = l * n.T,
      f = h * TAU;
    return { p: n.P(u, f), n: n.N(u, f), a: [PART.corps, u * u, Math.sin(f), h] };
  });
  for (const l of r.nageoires(n)) {
    const h = (d, p) => {
        const v = l.base(d),
          m = norm(l.dir(d)),
          g = l.long(d) * p,
          y = (l.courbe || 0) * p * p * l.long(d);
        return [v[0] + m[0] * g, v[1] + m[1] * g + (l.chute || 0) * p * p * l.long(d), v[2] + m[2] * g + y];
      },
      f = l.pivot || [0, 0, 0];
    e.grille(Math.max(3, i(l.nu || 26)), Math.max(2, i(l.nt || 9)), (d, p) => {
      const v = clamp(d, 0.01, 0.99),
        m = clamp(p, 0.05, 1 - 0.01);
      return {
        p: h(d, p),
        n: norm(times(minus(h(v + 0.01, m), h(v - 0.01, m)), minus(h(v, m + 0.01), h(v, m - 0.04)))),
        a: [l.part, d, l.rang || 0, p],
        q: [...f, l.cote || 0],
      };
    });
  }
  const a = r.oeil;
  if (a)
    for (const l of [-1, 1]) {
      const h = n.flanc(a.s, a.y) - a.enfonce * a.r,
        u = along(a.s),
        f = norm([l, a.haut ?? 0.12, -(a.face ?? 0.35)]),
        d = norm(times(f, [0, 1, 0])),
        p = times(d, f);
      (e.grille(i(14), i(24), (v, m) => {
        const g = v * Math.PI * 0.62,
          y = m * TAU,
          x = [Math.sin(g) * Math.cos(y), Math.sin(g) * Math.sin(y), Math.cos(g)],
          _ = [0, 1, 2].map((w) => d[w] * x[0] + p[w] * x[1] + f[w] * x[2]);
        return {
          p: [l * h + _[0] * a.r * (a.bombe || 0.86), a.y + _[1] * a.r, u + _[2] * a.r],
          n: _,
          a: [PART.oeil, g, x[0] * l, x[1]],
          q: [l * h, a.y, u, l],
        };
      }),
        a.paupiere &&
          e.grille(i(9), i(26), (v, m) => ({
            p: [l * h, a.y, u],
            n: [0, 1, 0],
            a: [PART.paupiere, v, m * TAU, a.r],
            q: [l * h, a.y, u, l],
          })));
    }
  const c = r.bouche;
  if (c) {
    const l = (u) => {
      const f = Math.cos(u) * c.l,
        d = c.y + Math.sin(u) * c.h + c.sourire * Math.cos(u) ** 2;
      return [f, d, n.museau(f, d) - 0.001];
    };
    (e.grille(i(40), i(9), (u, f) => {
      const d = u * TAU,
        p = l(d),
        v = norm(minus(l(d + 0.02), l(d - 0.02))),
        m = norm([p[0] * 1.2, p[1] - c.y, -0.09]),
        g = norm(times(v, m)),
        y = f * TAU,
        x = [0, 1, 2].map((w) => m[w] * Math.cos(y) + g[w] * Math.sin(y)),
        _ = c.r * (0.72 + 0.28 * Math.abs(Math.sin(d)));
      return { p: p.map((w, b) => w + x[b] * _), n: x, a: [PART.levre, 0, Math.sin(d), Math.cos(d)] };
    }),
      e.grille(i(20), 4, (u, f) => {
        const d = u * TAU,
          p = l(d),
          v = f;
        return {
          p: [p[0] * v, c.y + (p[1] - c.y) * v, lerp(n.museau(0, c.y), p[2], v * v) - 0.0014],
          n: [0, 0, -1],
          a: [PART.bouche, v, Math.sin(d) * v, 1 - v * v],
        };
      }));
  }
  return e.geometrie();
}
const FISH_DECL = `
in vec4 aP,aQ,iPos,iRot,iPos0,iRot0,iNage,iNage0,iPlus;
out vec4 vA;out vec3 vR;out vec4 vI;out vec3 vL;
uniform vec4 uOnde;   // nombre d'ondes, amplitude, début du mouvement, roulis des nageoires
uniform float uPal;   // amplitude des pectorales
uniform vec4 uBouche; // demi-largeur, hauteur, demi-épaisseur au repos, ouverture
// Position d'un point du poisson au repos -> en pleine nage. nag : phase, ampleur, virage, battement des pectorales.
vec3 nager(vec3 p,inout vec3 n,vec4 nag,vec4 plus){
  int part=int(aP.x+.5);float c=aQ.w;
  if(part==4||part==5){
    vec3 k=part==4?normalize(vec3(.30*c,1.,.10)):normalize(vec3(0.,.2,1.));float w=aP.w;
    float a=part==4?-c*(.22+uPal*(.55*sin(nag.w-w*1.15)+.10))+nag.z*.55*w:c*(.10*sin(nag.w*.5-w)+.05);
    vec3 q=p-aQ.xyz;q=autour(q,k,a);n=autour(n,k,a);p=aQ.xyz+q;}
  if(part==7){ // paupière : une calotte qui glisse sur l'œil
    float l=max(plus.x,.02);vec3 ax=normalize(vec3(c*.62,1.,-.18)),b=normalize(cross(ax,vec3(0.,0.,1.))),d=cross(ax,b);float th=aP.y*l;
    vec3 u=ax*cos(th)+(b*cos(aP.z)+d*sin(aP.z))*sin(th);n=u;p=aQ.xyz+u*vec3(.90,1.,1.)*aP.w*(1.085-.02*aP.y);}
  if(part==8||part==9){p.y+=plus.y*uBouche.w*aP.z;p.z+=plus.y*.008*abs(aP.z);if(part==9)p.z+=.0022+aP.w*.045*plus.y;}
  float s=p.z+${MIDDLE.toFixed(2)};float m=smoothstep(uOnde.z,1.05,s);
  float A=nag.y*uOnde.y*(.10+m*m*.90),ph=nag.x-s*uOnde.x;float q=max(s-.22,0.);
  float X=A*sin(ph)+nag.z*q*q*.75;
  float dA=nag.y*uOnde.y*1.8*m*step(uOnde.z,s)*1.2;float sl=dA*sin(ph)-A*uOnde.x*cos(ph)+nag.z*q*1.5;
  if(part>=1&&part<=3){float w=aP.w;X+=w*.030*nag.y*sin(ph-1.1-w*1.6+aP.y*2.)*(part==1?1.5:1.);}
  float cs=inversesqrt(1.+sl*sl);vec3 r=vec3(X+p.x*cs,p.y,p.z-p.x*sl*cs);
  n=normalize(vec3(n.x*cs+n.z*sl*cs,n.y,n.z*cs-n.x*sl*cs));
  return r;}
`,
  FISH_VERTEX = `
  vec3 n=normal,n0=normal;
  vec3 a=nager(position,n,iNage,iPlus);vec3 b=nager(position,n0,iNage0,iPlus);
  if(iPos.w<=0.)KILL
  P=iPos.xyz+qrot(iRot,a*iPos.w);Pp=iPos0.xyz+qrot(iRot0,b*iPos0.w);N=qrot(iRot,n);
  vA=aP;vR=position;vI=iPlus;vL=vec3(aQ.w,iPos.w,0.);`,
  FISH_FDECL = `in vec4 vA;in vec3 vR;in vec4 vI;in vec3 vL;uniform vec2 uRegard;uniform vec4 uBouche;uniform vec3 uIris;uniform float uPupille;
float bande(float x,float c,float l,float f){return smoothstep(l+f,l-f,abs(x-c));}
`,
  FISH_FRAGMENT = `
  int part=int(vA.x+.5);float s=vR.z+${MIDDLE.toFixed(2)};
  vec3 c=vec3(.5);float ro=.4,tr=0.,ao=1.,em=0.;int id=3;vec3 n=normalize(vN);
  #ifndef OMBRE
  vec3 V=normalize(uCam-vP);float px=length(uCam-vP)/max(vL.y,1e-3);
  if(part>0&&part<6&&dot(n,V)<0.)n=-n;
  #endif
  if(part==0){
    // Le corps s'ouvre là où passe la bouche.
    if(uBouche.x>0.&&s<.12){float x=vR.x/uBouche.x,yb=(vR.y-uBouche.y-uBouche.z*1.8*x*x)/(uBouche.z+vI.y*uBouche.w);if(x*x+yb*yb<.96)discard;}
    float v=vA.z,h=0.;robe(vR,s,v,vA.w,vI.z,c,ro,id,h);
    #ifndef OMBRE
    // Écailles en tuiles, à peine dessinées, estompées quand elles deviennent plus petites qu'un pixel.
    vec2 q0=vec2(s*ECAILLE.x,vA.w*ECAILLE.y),q=q0;float rg=floor(q.x);q.y+=.5*mod(rg,2.);vec2 f=vec2(fract(q.x),fract(q.y)-.5);
    float vis=smoothstep(.75,.22,length(fwidth(q0)))*smoothstep(.13,.27,s)*ECAILLE.z*(id==5?.35:1.);
    float d=f.x-.95+1.5*f.y*f.y;float creux=smoothstep(.13,.0,abs(d)),clair=smoothstep(-.45,-.10,d)*smoothstep(.0,-.10,d);
    c*=1.+vis*(clair*.13-creux*.20);ro=clamp(ro-clair*vis*.10,.08,1.);
    n=bosse(n,h*vL.y,1.);
    #endif
  }else if(part<6){
    float al=1.;tr=.55;ro=.5;id=1;voile(part,vA.y,vA.w,vA.z,vI.z,c,tr,al);
    if(perce(al))discard;
    #ifndef OMBRE
    float w=vA.w;float ra=sin(vA.y*RAYONS*6.28318+.5*sin(vA.y*31.));float rv=smoothstep(.55,.2,fwidth(vA.y*RAYONS));float br=sin(vA.y*RAYONS*12.56637)*smoothstep(.45,.9,w);c*=1.+(ra*.085+br*.05)*rv*smoothstep(0.,.25,w);n=bosse(n,ra*.0006*rv*vL.y*(1.-w*.6),1.);ao=mix(.72,1.,smoothstep(0.,.22,w));
    #endif
  }else if(part==6){
    // Œil : pupille profonde, iris fibreux, anneau sombre, et l'éclat qui le rend vivant.
    vec2 p=vec2(vA.z,vA.w)*sin(vA.y)/max(length(vec2(vA.z,vA.w)),1e-4)-uRegard*vec2(vL.x,1.)*.16;float r=length(p),an=atan(p.y,p.x);
    float fib=.75+.5*vn(vec2(an*9.,r*7.))+.25*sin(an*34.+vn(vec2(an*5.,1.))*6.);c=uIris*fib*mix(1.25,.55,smoothstep(uPupille,.80,r));
    c=mix(c,uIris*vec3(1.9,1.8,1.5),smoothstep(.07,0.,abs(r-uPupille-.05))*.55);c=mix(vec3(.004,.004,.006),c,smoothstep(uPupille-.03,uPupille+.02,r));c*=smoothstep(.93,.80,r)*.9+.1;
    c=mix(c,vec3(.02,.012,.01),smoothstep(.80,.90,r));ro=.12;id=6;
    #ifndef OMBRE
    vec2 e1=p-vec2(-.20*vL.x,.27),e2=p-vec2(.21*vL.x,-.23);em=smoothstep(.15,.10,length(e1))*(9.-7.*uNuit)+smoothstep(.075,.04,length(e2))*(2.4-1.8*uNuit);c=mix(c,vec3(.92,.97,1.),max(smoothstep(.15,.10,length(e1)),smoothstep(.075,.04,length(e2))));
    #endif
  }else if(part==7){float h=0.;robe(vR,s,.7,0.,vI.z,c,ro,id,h);id=3;c*=.86;ro=.42;ao=mix(1.,.72,smoothstep(.75,1.,vA.y));if(vA.y*vI.x<.02)discard;}
  else if(part==8){levres(vA.z,c);id=2;ro=.36;}
  else{c=mix(vec3(.050,.010,.008),vec3(.20,.045,.03),smoothstep(.6,1.,vA.y));id=0;ro=.8;ao=.5;}
  #ifndef OMBRE
  put(c,n,ro,ao,tr,id,em+vI.w*(part==0?1.:.5));
  #endif
`,
  fishMaterials = new Map();
function fishMaterial(r) {
  if (fishMaterials.has(r.nom)) return fishMaterials.get(r.nom);
  const t = surface(FISH_VERTEX, FISH_FRAGMENT, {
    decl: FISH_DECL,
    fdecl: `${FISH_FDECL}const vec3 ECAILLE=vec3(${r.ecailles.map((e) => e.toFixed(1)).join(',')});const float RAYONS=${(r.rayons || 16).toFixed(1)};
${r.robe}`,
    uniforms: {
      uOnde: { value: new Vector4(...r.onde) },
      uPal: { value: r.palme ?? 1 },
      uRegard: { value: new Vector2() },
      uIris: { value: new Vector3(...(r.iris || [0.4, 0.3, 0.1])) },
      uPupille: { value: r.pupille ?? 0.42 },
      uBouche: {
        value: r.bouche ? new Vector4(r.bouche.l, r.bouche.y, r.bouche.h, r.bouche.ouvre ?? 0.02) : new Vector4(),
      },
      ...(r.uniforms || {}),
    },
  });
  return (fishMaterials.set(r.nom, t), t);
}
const FISH_ATTRIBUTES = ['iPos', 'iRot', 'iPos0', 'iRot0', 'iNage', 'iNage0', 'iPlus'];
class Shoal {
  constructor(t, e) {
    ((this.n = e), (this.geo = t.clone()), (this.geo.instanceCount = e));
    for (const n of FISH_ATTRIBUTES) {
      const i = new InstancedBufferAttribute(new Float32Array(e * 4), 4);
      (i.setUsage(DynamicDrawUsage), (this[n] = i.array), this.geo.setAttribute(n, i));
    }
    ((this.geo.boundingSphere = new Sphere(new Vector3(), 1e4)), (this.neuf = new Uint8Array(e).fill(1)));
  }
  avancer() {
    (this.iPos0.set(this.iPos), this.iRot0.set(this.iRot), this.iNage0.set(this.iNage));
  }
  poser(t, e, n, i, s, o, a, c) {
    const l = t * 4;
    if (
      ((this.iPos[l] = e.x),
      (this.iPos[l + 1] = e.y),
      (this.iPos[l + 2] = e.z),
      (this.iPos[l + 3] = i),
      (this.iRot[l] = n.x),
      (this.iRot[l + 1] = n.y),
      (this.iRot[l + 2] = n.z),
      (this.iRot[l + 3] = n.w),
      (this.iNage[l] = s),
      (this.iNage[l + 1] = o),
      (this.iNage[l + 2] = a),
      (this.iNage[l + 3] = c),
      this.neuf[t])
    ) {
      this.neuf[t] = 0;
      for (let h = 0; h < 4; h++)
        ((this.iPos0[l + h] = this.iPos[l + h]),
          (this.iRot0[l + h] = this.iRot[l + h]),
          (this.iNage0[l + h] = this.iNage[l + h]));
    }
  }
  plus(t, e, n, i, s = 0) {
    const o = t * 4;
    ((this.iPlus[o] = e), (this.iPlus[o + 1] = n), (this.iPlus[o + 2] = i), (this.iPlus[o + 3] = s));
  }
  cacher(t) {
    ((this.iPos[t * 4 + 3] = 0), (this.neuf[t] = 1));
  }
  envoyer() {
    for (const t of FISH_ATTRIBUTES) this.geo.attributes[t].needsUpdate = !0;
  }
}

export { PART, MIDDLE, along, curve, FishBuilder, minus, times, norm, power, fishBody, fishGeometry, FISH_DECL, FISH_VERTEX, FISH_FDECL, FISH_FRAGMENT, fishMaterials, fishMaterial, FISH_ATTRIBUTES, Shoal };
