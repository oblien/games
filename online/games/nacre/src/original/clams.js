// Giant clams and pearls. From the original (moteur 35179 to 35361), names translated, code unchanged.
import { DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Quaternion, Sphere, SphereGeometry, Vector3 } from 'three';
import { damp } from '../sim/reef.js';
import { place, surface } from './surface.js';
import { detail } from './surface.js';

const p3 = (r = 0, t = 0, e = 0) => new Vector3(r, t, e);
function clamGeometry() {
  const r = [],
    t = [],
    e = (o, a, c, l) => {
      const h = r.length / 4;
      for (let u = 0; u <= o; u++) for (let f = 0; f <= a; f++) r.push(c, u / o, f / a, l);
      for (let u = 0; u < o; u++)
        for (let f = 0; f < a; f++) {
          const d = h + u * (a + 1) + f,
            p = d + a + 1;
          t.push(d, d + 1, p, d + 1, p + 1, p);
        }
    },
    n = detail(1, 0.6),
    i = (o) => Math.round(o * n);
  for (const o of [-1, 1]) (e(i(70), i(20), 0, o), e(i(60), i(12), 1, o));
  e(i(110), i(18), 2, 0);
  const s = new InstancedBufferGeometry();
  return (
    s.setAttribute('position', new Float32BufferAttribute(new Float32Array((r.length / 4) * 3), 3)),
    s.setAttribute('aB', new Float32BufferAttribute(r, 4)),
    s.setIndex(t),
    (s.boundingSphere = new Sphere(p3(), 1e4)),
    s
  );
}
const CLAM_DECL = `in vec4 aB,iPos,iRot,iEtat;out vec4 vB;out vec3 vL;out vec4 vE;
vec3 valve(float th,float v,float c,float k){float f=mix(.09,.91,th)*3.14159;float pli=cos((th-.5)*31.416);float r=pow(v,.85);
  float sf=sin(f);vec3 p=vec3(-cos(f)*.36*r*(1.+.045*pli*v*v),sf*.34*v*(1.+.10*pli*v*v),0.);
  p.z=c*.150*k*pow(max(sin(3.14159*pow(v,.80)),0.),.85)*(.50+.50*sf)+.030*pli*v*v*k+c*.004;return p;}
vec3 ouvrir(vec3 p,float c,float a){float s=sin(a*c),q=cos(a*c);return vec3(p.x,p.y*q-p.z*s,p.y*s+p.z*q);}
vec3 forme(float th,float v,float c,float part,float o){float a=.56*o;
  if(part<.5)return ouvrir(valve(th,v,c,1.),c,a);
  if(part<1.5)return ouvrir(valve(th,v*.985,c,.88)-vec3(0.,.0,c*.006),c,a);
  float w=v*2.-1.,b=.74+.10*cos((th-.5)*31.416);vec3 g=ouvrir(valve(th,b,-1.,.90),-1.,a),d=ouvrir(valve(th,b,1.,.90),1.,a);vec3 m=mix(g,d,v);float e=abs(w);
  m.y+=-.060*(1.-w*w)*sin(clamp(th*1.1-.05,0.,1.)*3.14159)+.030*e*e*e*sin(th*66.+w*2.+uTime*.8)*smoothstep(.2,.6,o)-.02*(1.-o);m.z+=.012*e*e*sin(th*48.+uTime*.6);return m;}
`;
let clamMade = null,
  pearlMade = null;
const clamMaterial = () =>
    (clamMade ||= surface(
      `
  float o=iEtat.x;vec3 q=forme(aB.y,aB.z,aB.w,aB.x,o),q0=forme(aB.y,aB.z,aB.w,aB.x,iEtat.y);float e=.004;
  vec3 du=forme(aB.y+e,aB.z,aB.w,aB.x,o)-forme(aB.y-e,aB.z,aB.w,aB.x,o),dv=forme(aB.y,min(aB.z+e,1.),aB.w,aB.x,o)-forme(aB.y,max(aB.z-e,.001),aB.w,aB.x,o);
  vec3 n=normalize(cross(du,dv)+1e-7);float s=aB.x<.5?(aB.w>0.?-1.:1.):aB.x<1.5?(aB.w>0.?1.:-1.):1.;if(aB.x>1.5)s=n.y<0.?-1.:1.;else{float d=sign(n.z*aB.w);n*=aB.x<.5?d:-d;s=1.;}
  n*=s;P=iPos.xyz+qrot(iRot,q*iPos.w);Pp=iPos.xyz+qrot(iRot,q0*iPos.w);N=qrot(iRot,n);vB=aB;vL=q;vE=iEtat;`,
      `
  #ifndef OMBRE
  vec3 n=normalize(vN);if(dot(n,uCam-vP)<0.)n=-n;vec3 c;float ro=.6,ao=1.,h=0.,em=0.,tr=0.;int id=0;float th=vB.y,v=vB.z;
  if(vB.x<.5){float r=sin(v*62.+3.*vn(vec2(th*14.,v*5.)));c=mix(vec3(.60,.54,.44),vec3(.86,.82,.72),.5+.5*r);h=(r*.5+vn(vec2(th*90.,v*40.))*.6)*.0035;float al=fbm(vL.xy*13.+vE.z*9.,3);c=mix(c,vec3(.17,.19,.075),smoothstep(.46,.66,al)*.75);c=mix(c,vec3(.52,.20,.30),smoothstep(.60,.72,vn3(vL*16.+vE.z*20.))*.7);c*=mix(.55,1.,smoothstep(0.,.35,v));}
  else if(vB.x<1.5){c=vec3(.93,.90,.86);id=5;ro=.3;ao=mix(.35,1.,smoothstep(.35,1.,v));}
  else{float w=v*2.-1.,e=abs(w);vec2 p=vec2(th*34.,w*5.);float t=vn(p*vec2(1.,1.5)+vE.z*7.);vec3 a=vE.z<.34?vec3(.02,.20,.62):vE.z<.67?vec3(.03,.46,.40):vec3(.34,.10,.56);vec3 b=vE.z<.34?vec3(.05,.72,.86):vE.z<.67?vec3(.62,.86,.24):vec3(.90,.52,.86);
    c=mix(a*.35,a,smoothstep(.1,.7,e));vec4 k=pvor(p*1.25,vec2(300.),.9);float ta=smoothstep(.34,.18,k.x);c=mix(c,b,ta*(.45+.55*e));c=mix(c,b*1.1,smoothstep(.86,.98,e)*.8);c=mix(c,vec3(.80,.74,.62),smoothstep(.30,.10,e)*.65);c*=.75+.5*t;
    id=3;ro=.34;tr=.2;em=uNuit*(ta*.9+.12)+ta*.05;ao=mix(.55,1.,smoothstep(0.,.5,e));}
  n=bosse(n,h,1.);put(c,n,ro,ao,tr,id,em);
  #endif`,
      { decl: CLAM_DECL, fdecl: 'in vec4 vB;in vec3 vL;in vec4 vE;' },
    )),
  pearlMaterial = () =>
    (pearlMade ||= surface(
      `if(iPos.w<=0.)KILL
P=iPos.xyz+position*iPos.w;Pp=iPos0.xyz+position*iPos0.w;N=normal;vK=iCol;vL=position;`,
      `
  #ifndef OMBRE
  vec3 n=normalize(vN);float o=fbm(vL.xy*2.+vL.z*1.4,3);put(vK.rgb*(.92+.16*o),n,.16,1.,0.,5,vK.w);
  #endif`,
      { decl: 'in vec4 iPos,iPos0,iCol;out vec4 vK;out vec3 vL;', fdecl: 'in vec4 vK;in vec3 vL;' },
    )),
  PEARL_COLORS = { blanche: [0.96, 0.92, 0.88], rose: [0.97, 0.76, 0.76], noire: [0.13, 0.125, 0.17] };
class Clams {
  constructor(t) {
    const e = t.length,
      n = clamGeometry(),
      i = (a, c, l) => {
        const h = new InstancedBufferAttribute(new Float32Array(l * 4), 4);
        return (h.setUsage(DynamicDrawUsage), a.setAttribute(c, h), h);
      };
    ((this.aPos = i(n, 'iPos', e)),
      (this.aRot = i(n, 'iRot', e)),
      (this.aEtat = i(n, 'iEtat', e)),
      (n.instanceCount = e),
      (this.o = place(n, clamMaterial(), { cull: !1 })));
    const s = new InstancedBufferGeometry(),
      o = new SphereGeometry(1, 28, 20);
    ((s.index = o.index),
      s.setAttribute('position', o.attributes.position),
      s.setAttribute('normal', o.attributes.normal),
      (s.boundingSphere = new Sphere(p3(), 1e4)),
      (this.M = e + 34),
      (s.instanceCount = this.M),
      (this.pPos = i(s, 'iPos', this.M)),
      (this.pPos0 = i(s, 'iPos0', this.M)),
      (this.pCol = i(s, 'iCol', this.M)),
      (this.op = place(s, pearlMaterial(), { cull: !1 })),
      (this.L = t.map((a, c) => {
        const l = a.n
            .clone()
            .lerp(p3(0, 1, 0), 0.55)
            .normalize(),
          h = a.noire ? 0.8 : 0.62 + 0.14 * (((c * 37) % 10) / 10),
          u = new Quaternion()
            .setFromUnitVectors(p3(0, 1, 0), l)
            .multiply(new Quaternion().setFromAxisAngle(p3(0, 1, 0), c * 2.4)),
          f = a.p.clone().addScaledVector(l, -0.035 * h),
          d = f.clone().addScaledVector(l, 0.215 * h);
        return {
          i: c,
          base: f,
          haut: l,
          q: u,
          taille: h,
          perle: d,
          noire: a.noire,
          teinte: a.noire ? 'noire' : c % 4 === 2 ? 'rose' : 'blanche',
          plein: !0,
          o: 1,
          o0: 1,
          ferme: 0,
          graine: (c * 0.618) % 1,
        };
      })),
      this.L.forEach((a, c) => {
        const l = c * 4;
        (this.aPos.array.set([a.base.x, a.base.y, a.base.z, a.taille], l),
          this.aRot.array.set([a.q.x, a.q.y, a.q.z, a.q.w], l));
      }),
      (this.tmp = p3()));
  }
  remplir() {
    for (const t of this.L) ((t.plein = !0), (t.o = t.o0 = 1), (t.ferme = 0));
  }
  proche(t) {
    let e = null,
      n = 1e9;
    for (const i of this.L)
      if (i.plein) {
        const s = i.perle.distanceTo(t);
        s < n && ((n = s), (e = i));
      }
    return e && { b: e, d: n };
  }
  avancer(t, e, n, i) {
    for (const s of this.L) {
      const o = this.tmp.copy(s.perle).distanceTo(n.pos);
      ((s.ferme -= t),
        s.plein && o < Cr.alarme && n.vite > Cr.seuil && s.ferme <= 0
          ? ((s.ferme = Cr.ferme), i('ferme', s))
          : s.plein && s.ferme > 0 && s.ferme < 1.2 && o < Cr.alarme && n.vite > Cr.seuil && (s.ferme = 1.2));
      const a =
        s.ferme > 0
          ? 0
          : s.plein
            ? 0.9 + 0.1 * Math.sin(e * 0.7 + s.i)
            : 0.42 + 0.06 * Math.sin(e * 0.5 + s.i);
      ((s.o0 = s.o),
        (s.o = damp(s.o, a, a < s.o ? 13 : 1.9, t)),
        s.ferme > 0 && o < 0.17 && n.vel.addScaledVector(s.haut, t * 16),
        this.aEtat.array.set([s.o, s.o0, s.graine, 0], s.i * 4));
    }
    this.aPos.needsUpdate = this.aRot.needsUpdate = this.aEtat.needsUpdate = !0;
  }
  montrerPerles(t) {
    this.pPos0.array.set(this.pPos.array);
    for (let e = 0; e < this.M; e++) {
      const n = t[e],
        i = e * 4,
        s = !this.pPos.array[i + 3];
      if (!n) {
        this.pPos.array[i + 3] = 0;
        continue;
      }
      const o = PEARL_COLORS[n.teinte];
      (this.pPos.array.set([n.p.x, n.p.y, n.p.z, n.r], i),
        this.pCol.array.set([o[0], o[1], o[2], n.lueur || 0], i),
        s && this.pPos0.array.set([n.p.x, n.p.y, n.p.z, n.r], i));
    }
    this.pPos.needsUpdate = this.pPos0.needsUpdate = this.pCol.needsUpdate = !0;
  }
  retirer() {
    for (const t of [this.o, this.op]) (t.retirer(), t.g.geometry.dispose());
  }
}

export { p3, clamGeometry, CLAM_DECL, clamMade, pearlMade, clamMaterial, pearlMaterial, PEARL_COLORS, Clams };
