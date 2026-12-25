// The sea turtle. From the original (moteur 34432 to 34589), names translated, code unchanged.
import { BufferGeometry, Float32BufferAttribute, Quaternion, Sphere, Vector2, Vector3, Vector4 } from 'three';
import { TAU, clamp } from '../sim/reef.js';
import { place, surface } from './surface.js';

function createTurtle() {
  const r = [],
    t = [],
    e = [],
    n = [],
    i = (u, f, d, p) => {
      const v = r.length / 3,
        m = 0.001,
        g = (y, x) => y.map((_, w) => _ - x[w]);
      for (let y = 0; y <= u; y++)
        for (let x = 0; x <= f; x++) {
          const _ = y / u,
            w = x / f,
            b = clamp(_, 0.01, 0.99),
            T = w,
            C = g(d(b + m, T), d(b - m, T)),
            M = g(d(b, T + m), d(b, T - m)),
            S = [M[1] * C[2] - M[2] * C[1], M[2] * C[0] - M[0] * C[2], M[0] * C[1] - M[1] * C[0]],
            I = Math.hypot(...S) || 1;
          (r.push(...d(_, w)), t.push(...S.map((U) => U / I)), e.push(...p(_, w)));
        }
      for (let y = 0; y < u; y++)
        for (let x = 0; x < f; x++) {
          const _ = v + y * (f + 1) + x,
            w = _ + f + 1;
          n.push(_, _ + 1, w, _ + 1, w + 1, w);
        }
    },
    s = (u) => {
      const f = Math.cos(u);
      return [Math.sin(u) * 0.37 * (1 - 0.1 * f * f - 0.1 * -f), -f * 0.46];
    };
  (i(
    18,
    48,
    (u, f) => {
      const [d, p] = s(f * TAU),
        v = Math.sqrt(Math.max(0, 1 - u ** 2.4));
      return [d * u, 0.035 + 0.19 * v * (1 - 0.12 * p), p * u];
    },
    (u, f) => [0, u, f, 0],
  ),
    i(
      8,
      40,
      (u, f) => {
        const [d, p] = s(-f * TAU),
          v = 1 - u ** 3;
        return [d * u, 0.035 - 0.085 * v, p * u];
      },
      (u, f) => [1, u, f, 0],
    ));
  const o = [
      [0, 0.075, 0.055],
      [0.3, 0.066, 0.056],
      [0.5, 0.074, 0.068],
      [0.72, 0.078, 0.075],
      [0.9, 0.05, 0.052],
      [1, 0.004, 0.006],
    ],
    a = (u, f) => {
      let d = 0;
      for (; d < o.length - 2 && u > o[d + 1][0];) d++;
      const p = clamp((u - o[d][0]) / (o[d + 1][0] - o[d][0])),
        v = p * p * (3 - 2 * p);
      return o[d][f] + (o[d + 1][f] - o[d][f]) * v;
    };
  i(
    18,
    20,
    (u, f) => {
      const d = f * TAU;
      return [Math.cos(d) * a(u, 1), 0.035 + 0.045 * u + Math.sin(d) * a(u, 2), -0.38 - 0.33 * u];
    },
    (u, f) => [2, u, f, 0],
  );
  for (const u of [-1, 1]) {
    const f = (d, p, v, m, g, y, x) =>
      i(
        x,
        14,
        (_, w) => {
          const b = (u > 0 ? w : 1 - w) * TAU,
            T =
              g *
              (0.62 + 0.55 * Math.sin(Math.min(1, _ * 1.15 + 0.08) * Math.PI) ** 0.8) *
              (_ > 0.985 ? 0.25 : 1) *
              (1 - 0.45 * _),
            C = 0.02 * (1 - 0.75 * _);
          return [
            u * (p + m * _ * 0.94),
            0.03 + Math.sin(b) * C - 0.02 * _,
            v + y * _ * _ * m + Math.cos(b) * T,
          ];
        },
        (_) => [d + (u > 0 ? 1 : 0), _, 0, _ * m],
      );
    (f(3, 0.25, -0.27, 0.56, 0.082, 0.62, 18),
      f(5, 0.17, 0.33, 0.24, 0.07, 0.75, 10),
      i(
        8,
        12,
        (d, p) => {
          const v = d * 1.7,
            m = p * TAU * u;
          return [
            u * (0.063 + Math.cos(v) * 0.017),
            0.088 + Math.sin(v) * Math.cos(m) * 0.021,
            -0.615 + Math.sin(v) * Math.sin(m) * 0.021,
          ];
        },
        (d) => [7, d, 0, 0],
      ));
  }
  const c = new BufferGeometry();
  (c.setAttribute('position', new Float32BufferAttribute(r, 3)),
    c.setAttribute('normal', new Float32BufferAttribute(t, 3)),
    c.setAttribute('aT', new Float32BufferAttribute(e, 4)),
    c.setIndex(n),
    (c.boundingSphere = new Sphere(new Vector3(), 1e4)));
  const l = {
      uPos: { value: new Vector4(0, -50, 0, 1) },
      uRot: { value: new Quaternion() },
      uPos0: { value: new Vector4(0, -50, 0, 1) },
      uRot0: { value: new Quaternion() },
      uBat: { value: new Vector2() },
    },
    h = surface(
      `
    vec3 n=normal,n0=normal;vec3 a=battre(position,n,uBat.x),b=battre(position,n0,uBat.y);
    P=uPos.xyz+qrot(uRot,a*uPos.w);Pp=uPos0.xyz+qrot(uRot0,b*uPos0.w);N=qrot(uRot,n);vT=aT;vL=position;`,
      `
    #ifndef OMBRE
    vec3 n=normalize(vN);int p=int(vT.x+.5);vec3 c;float ro=.5,ao=1.,h=0.,em=0.;int id=2;
    if(p==0){ // écailles de la carapace : grandes plaques rayonnantes
      vec2 q=vec2(atan(vL.x,-vL.z)*2.1,vL.z*5.2);vec2 g=vec2(vL.x*5.6,vL.z*4.6+.35);float rg=floor(g.x+.5);g.y+=.5*mod(rg,2.);vec2 f=vec2(fract(g.x+.5),fract(g.y))-.5;vec2 k=floor(vec2(g.x+.5,g.y));
      float d=max(abs(f.x)*1.15,abs(f.y)+abs(f.x)*.35);float j=smoothstep(.52,.475,d);float r=.5+.5*sin(atan(f.y+.25,f.x)*15.+h21(k)*9.+3.*vn(vL.xz*30.));
      c=mix(vec3(.115,.060,.020),vec3(.42,.27,.085),r*.7*smoothstep(.02,.4,length(f+vec2(0.,.25)))+.3*vn(vL.xz*40.));c=mix(vec3(.42,.38,.22),c,j);c*=.8+.4*fbm(vL.xz*14.,3);
      c=mix(c,vec3(.13,.17,.06),smoothstep(.55,.75,fbm(vL.xz*8.+3.,3))*.5);h=j*.010;ro=.40;id=3;float b=smoothstep(.90,.97,vT.y);c=mix(c,vec3(.46,.40,.20),b*.6);
    }else if(p==1){c=vec3(.80,.72,.46)*(.8+.3*vn(vL.xz*20.));}
    else if(p==7){c=vec3(.006);ro=.1;id=6;em=smoothstep(.45,.2,length(vec2(vT.y*1.7-.7,0.)))*0.;}
    else{ // peau : plaques sombres cernées de clair
      vec4 v=pvor(p==2?vec2(vT.y*9.,vT.z*13.):vL.xz*21.,vec2(400.),.9);float j=smoothstep(.02,.13,v.y);c=mix(vec3(.62,.56,.34),mix(vec3(.10,.095,.045),vec3(.20,.17,.07),v.z),j);h=j*.004;if(p==2){c=mix(c,vec3(.62,.56,.36),smoothstep(-.1,-.7,n.y)*.7);}else c=mix(c,vec3(.70,.64,.42),smoothstep(-.1,-.6,n.y)*.75);}
    n=bosse(n,h,1.);put(c,n,ro,ao,0.,id,em);
    #endif`,
      {
        decl: `in vec4 aT;uniform vec4 uPos,uRot,uPos0,uRot0;uniform vec2 uBat;out vec4 vT;out vec3 vL;
    vec3 battre(vec3 p,inout vec3 n,float t){int k=int(aT.x+.5);
      if(k==3||k==4){float c=k==4?1.:-1.;float u=aT.y;float a=c*(.10+.62*sin(t-u*.95)*(.35+.65*u));float tw=.45*cos(t-u*.8);vec3 o=vec3(c*.25,.03,-.27);vec3 q=p-o;q=autour(q,vec3(1.,0.,0.),tw*u*c);q=autour(q,vec3(0.,0.,1.),a);n=autour(n,vec3(0.,0.,1.),a);p=o+q;}
      if(k==5||k==6){float c=k==6?1.:-1.;vec3 o=vec3(c*.17,.03,.33);float a=c*(.05+.16*sin(t*.5+1.));p=o+autour(p-o,vec3(0.,0.,1.),a);n=autour(n,vec3(0.,0.,1.),a);}
      if(k==2||k==7){float u=k==7?.7:aT.y;p.x+=.030*sin(t*.23)*u*u;p.y+=.018*sin(t*.5+.5)*u;}
      return p;}`,
        fdecl: 'in vec4 vT;in vec3 vL;',
        uniforms: l,
      },
    );
  return { o: place(c, h, { cull: !1 }), u: l };
}

export { createTurtle };
