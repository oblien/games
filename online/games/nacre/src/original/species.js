// The clownfish with its coats, four reef fish, barracuda, shark, moray. From the original (moteur 33535 to 34229), names translated, code unchanged.
import { Vector3 } from 'three';
import { PART, curve } from './fish.js';

const fromNose = (r) => r - 0.4,
  mix = (r, t, e) => r + (t - r) * e,
  fin = (r, t, e, n, i, s, o = {}) => {
    const a = curve(i),
      c = t === PART.anale;
    return {
      part: t,
      base: (l) => {
        const h = mix(e, n, l);
        return [0, c ? r.bas(h) + 0.012 : r.haut(h) - 0.012, fromNose(h)];
      },
      dir: (l) => [0, c ? -1 : 1, mix(s[0], s[1], l)],
      long: (l) => a(l),
      ...o,
    };
  },
  tailFin = (r, t, e, n, i = {}) => {
    const s = curve(n),
      o = r.haut(t) - 0.004,
      a = r.bas(t) + 0.004;
    return {
      part: PART.caudale,
      base: (c) => [0, mix(a, o, c), fromNose(t) - 0.012],
      dir: (c) => {
        const l = mix(-e, e, c);
        return [0, Math.sin(l), Math.cos(l)];
      },
      long: (c) => s(c),
      nu: 32,
      nt: 11,
      ...i,
    };
  },
  pairedFins = (r, t, { s: e, y: n, base: i, incline: s, dir: o, ecart: a, long: c, ...l }) =>
    [-1, 1].map((h) => {
      const u = curve(c),
        f = r.flanc(e, n) - 0.008,
        d = [h * f, n, fromNose(e)];
      return {
        part: t,
        cote: h,
        pivot: d,
        base: (p) => [h * f, n + (p - 0.5) * i, fromNose(e) + (p - 0.5) * i * s],
        dir: (p) => {
          const v = (p - 0.5) * 2 * a;
          return [h * o[0], o[1] + Math.sin(v), o[2] * Math.cos(v)];
        },
        long: (p) => u(p),
        nu: 20,
        nt: 9,
        ...l,
      };
    }),
  COATS = [
    {
      nom: 'Tomate',
      dos: [0.8, 0.05, 0.006],
      flanc: [0.93, 0.105, 0.008],
      ventre: [0.98, 0.3, 0.035],
      voile: [0.98, 0.2, 0.018],
      bande: [0.97, 0.93, 0.88],
      motif: 0,
    },
    {
      nom: 'Corail',
      dos: [0.9, 0.27, 0.2],
      flanc: [0.97, 0.42, 0.3],
      ventre: [0.99, 0.7, 0.55],
      voile: [0.99, 0.62, 0.48],
      bande: [0.98, 0.96, 0.94],
      motif: 0,
    },
    {
      nom: 'Cannelle',
      dos: [0.03, 0.014, 0.01],
      flanc: [0.4, 0.05, 0.008],
      ventre: [0.93, 0.17, 0.012],
      voile: [0.96, 0.24, 0.02],
      bande: [0.94, 0.95, 0.98],
      motif: 1,
    },
    {
      nom: 'Safran',
      dos: [0.95, 0.42, 0.012],
      flanc: [0.98, 0.58, 0.018],
      ventre: [0.99, 0.78, 0.16],
      voile: [0.99, 0.7, 0.05],
      bande: [0.98, 0.97, 0.95],
      motif: 2,
    },
    {
      nom: 'Minuit',
      dos: [0.01, 0.012, 0.03],
      flanc: [0.022, 0.028, 0.075],
      ventre: [0.06, 0.08, 0.17],
      voile: [0.05, 0.09, 0.24],
      bande: [0.86, 0.94, 1],
      motif: 2,
    },
    {
      nom: 'Nacre',
      dos: [0.86, 0.8, 0.78],
      flanc: [0.95, 0.9, 0.86],
      ventre: [0.98, 0.95, 0.92],
      voile: [0.95, 0.84, 0.8],
      bande: [0.98, 0.66, 0.22],
      motif: 3,
    },
  ],
  CLOWNFISH = {
    nom: 'tomate',
    carre: 2.25,
    profil: [
      [0, -0.03, -0.03, 0],
      [0.01, 0.022, -0.078, 0.043],
      [0.045, 0.087, -0.124, 0.08],
      [0.11, 0.151, -0.166, 0.109],
      [0.2, 0.2, -0.198, 0.128],
      [0.3, 0.217, -0.208, 0.13],
      [0.42, 0.22, -0.21, 0.121],
      [0.55, 0.186, -0.18, 0.095],
      [0.67, 0.122, -0.124, 0.06],
      [0.76, 0.083, -0.087, 0.036],
      [0.815, 0.076, -0.08, 0.023],
      [0.838, 0.07, -0.074, 0.002],
    ],
    nageoires: (r) => [
      fin(
        r,
        PART.dorsale,
        0.235,
        0.755,
        [
          [0, 0.03],
          [0.07, 0.078],
          [0.25, 0.104],
          [0.45, 0.098],
          [0.56, 0.1],
          [0.7, 0.148],
          [0.84, 0.162],
          [0.95, 0.12],
          [1, 0.05],
        ],
        [0.55, 1.35],
        { nu: 46 },
      ),
      fin(
        r,
        PART.anale,
        0.53,
        0.765,
        [
          [0, 0.04],
          [0.15, 0.092],
          [0.45, 0.136],
          [0.75, 0.142],
          [0.94, 0.1],
          [1, 0.045],
        ],
        [0.5, 1.35],
      ),
      tailFin(r, 0.815, 0.62, [
        [0, 0.15],
        [0.1, 0.178],
        [0.5, 0.196],
        [0.9, 0.178],
        [1, 0.15],
      ]),
      ...pairedFins(r, PART.pelvienne, {
        s: 0.355,
        y: -0.165,
        base: 0.03,
        incline: 1.6,
        dir: [0.35, -1.05, 1.15],
        ecart: 0.3,
        long: [
          [0, 0.12],
          [0.3, 0.158],
          [0.6, 0.14],
          [1, 0.075],
        ],
      }),
      ...pairedFins(r, PART.pectorale, {
        s: 0.335,
        y: -0.048,
        base: 0.07,
        incline: 0.25,
        dir: [0.62, -0.1, 1],
        ecart: 0.62,
        long: [
          [0, 0.11],
          [0.2, 0.15],
          [0.5, 0.172],
          [0.8, 0.15],
          [1, 0.105],
        ],
      }),
    ],
    oeil: { s: 0.122, y: 0.038, r: 0.054, enfonce: 0.32, face: 0.42, haut: 0.1, paupiere: !0 },
    bouche: { y: -0.056, l: 0.044, h: 0.0065, r: 0.0066, sourire: 0.0117 },
    onde: [4.6, 0.085, 0.12, 0],
    palme: 1,
    ecailles: [52, 50, 1],
    rayons: 15,
    iris: [0.62, 0.24, 0.035],
    pupille: 0.54,
    uniforms: {
      uDos: { value: new Vector3() },
      uFlanc: { value: new Vector3() },
      uVentre: { value: new Vector3() },
      uVoile: { value: new Vector3() },
      uBande: { value: new Vector3() },
      uMotif: { value: 0 },
    },
    robe: `
uniform vec3 uDos,uFlanc,uVentre,uVoile,uBande;uniform float uMotif;
void robe(vec3 r,float s,float v,float a,float g,out vec3 c,out float ro,out int id,inout float h){
  float n=fbm(r.zy*vec2(17.,15.)+3.,3);
  c=mix(uFlanc,uDos,smoothstep(.05,.20,r.y+(n-.45)*.09));c=mix(c,uVentre,smoothstep(-.045,-.185,r.y+(n-.45)*.07));
  c=mix(c,uFlanc*vec3(1.05,1.35,1.2),smoothstep(.13,.02,s)*.45);
  if(uMotif>.5&&uMotif<1.5)c=mix(c,uDos,smoothstep(.30,.42,s+(n-.45)*.12)*smoothstep(-.17,-.07,r.y)*smoothstep(.86,.72,s));
  c*=.88+.26*n;ro=.36;id=3;if(uMotif>2.5){id=5;ro=.26;}
  // Ouïe : un pli courbe derrière la joue.
  float v2=r.y+.02;float so=.262-1.15*v2*v2+.02*step(v2,0.)*v2;float o=s-so;float dans=smoothstep(.17,.12,abs(v2));
  h+=dans*.0060*smoothstep(.010,-.004,o)*smoothstep(-.11,-.01,o);c*=1.-dans*.55*exp(-o*o*42000.)*step(-.004,o)-dans*.16*smoothstep(.03,0.,abs(o-.012));
  // La bande, juste derrière l'œil, cernée de sombre.
  float w=(vn(vec2(r.y*26.,3.))-.5)*.008;float bc=.232-.10*r.y*r.y*6.+r.y*.16+w,bl=.031+.010*smoothstep(-.1,.2,r.y);
  float b=bande(s,bc,bl,.0035),cerne=bande(s,bc,bl+.0095,.006);
  if(uMotif>1.5&&uMotif<2.5){float c2=.545+.12*r.y*r.y*4.-r.y*.10+w;b=max(b,bande(s,c2,.032,.0035));cerne=max(cerne,bande(s,c2,.0415,.006));b=max(b,bande(s,.795+w,.014,.003));cerne=max(cerne,bande(s,.795+w,.022,.005));}
  c=mix(c,vec3(.030,.010,.012),cerne*(1.-b)*(uMotif>2.5?.35:.92));c=mix(c,uBande*(.92+.12*n),b);if(b>.5){id=5;ro=.30;}
  // Lignes latérale et de la nuque, à peine visibles.
  c*=1.-.10*smoothstep(.004,0.,abs(r.y-.075+.22*(s-.35)*(s-.35)))*smoothstep(.30,.36,s);
}
void voile(int p,float u,float t,float rg,float g,out vec3 c,out float tr,out float al){
  float e=1.-t;c=mix(uFlanc,uVoile,smoothstep(0.,.5,t));c=mix(c,uVoile*vec3(1.05,1.55,1.6),smoothstep(.45,.95,t)*.6);
  float bord=smoothstep(.115,.05,e);c=mix(c,vec3(.10,.018,.016),bord*.75*(p==4?0.:1.));c=mix(c,vec3(.95,.72,.55),smoothstep(.035,.015,e)*.5);
  float f=.5+.5*cos(u*RAYONS*6.28318);al=smoothstep(0.,.030,e-.020*(1.-f)*(p==2&&u<.55?2.2:.7));al*=mix(1.,.90,smoothstep(.3,1.,t));if(p==4)al*=mix(1.,.82,smoothstep(.2,1.,t));tr=mix(.35,.80,smoothstep(.1,.8,t));}
void levres(float v,out vec3 c){c=mix(uFlanc*vec3(.85,1.5,2.6),uVentre*vec3(.92,.80,1.2),smoothstep(.4,-.4,v))*.88;}
`,
  };
function dress(r, t) {
  const e = r.uniforms;
  for (const [n, i] of [
    ['uDos', t.dos],
    ['uFlanc', t.flanc],
    ['uVentre', t.ventre],
    ['uVoile', t.voile],
    ['uBande', t.bande],
  ])
    e[n].value.set(...i);
  e.uMotif.value = t.motif || 0;
}
const finPaint = (
    r,
    t = 'c',
  ) => `void voile(int p,float u,float t,float rg,float g,out vec3 c,out float tr,out float al){c=${r};c=mix(c,${t},smoothstep(.6,1.,t));float e=1.-t;al=smoothstep(0.,.05,e)*mix(1.,.86,t);tr=mix(.25,.7,t);}
void levres(float v,out vec3 c){c=vec3(.3);}
`,
  bodyPaint = (
    r,
  ) => `void robe(vec3 r,float s,float v,float a,float g,out vec3 c,out float ro,out int id,inout float h){ro=.34;id=3;float n=vn(r.zy*30.+g*9.);${r}}
`,
  SMALL_FISH = {
    anneaux: 26,
    tours: 16,
    ecailles: [34, 34, 0.6],
    rayons: 9,
    onde: [5.2, 0.085, 0.12, 0],
    palme: 0.8,
    carre: 2.1,
  },
  smallFins =
    ({
      dos: r = 0.1,
      ventre: t = 0.09,
      queueL: e = 0.2,
      fourche: n = 0.35,
      ouv: i = 0.55,
      s0: s = 0.28,
      s1: o = 0.76,
      sq: a = 0.8,
      sa: c = 0.54,
    }) =>
    (l) => [
      fin(
        l,
        PART.dorsale,
        s,
        o,
        [
          [0, r * 0.3],
          [0.2, r],
          [0.7, r * 0.9],
          [1, r * 0.35],
        ],
        [0.5, 1.2],
        { nu: 12, nt: 3 },
      ),
      fin(
        l,
        PART.anale,
        c,
        o,
        [
          [0, t * 0.4],
          [0.3, t],
          [0.8, t * 0.8],
          [1, t * 0.3],
        ],
        [0.5, 1.2],
        { nu: 9, nt: 3 },
      ),
      tailFin(
        l,
        a,
        i,
        [
          [0, e],
          [0.5, e * (1 - n)],
          [1, e],
        ],
        { nu: 14, nt: 4 },
      ),
      ...pairedFins(l, PART.pectorale, {
        s: 0.33,
        y: -0.03,
        base: 0.045,
        incline: 0.3,
        dir: [0.7, -0.15, 1],
        ecart: 0.45,
        long: [
          [0, 0.09],
          [0.5, 0.14],
          [1, 0.08],
        ],
        nu: 7,
        nt: 3,
      }),
    ],
  CHROMIS = {
    ...SMALL_FISH,
    nom: 'chromis',
    profil: [
      [0, 0, 0, 0],
      [0.02, 0.035, -0.04, 0.026],
      [0.1, 0.105, -0.105, 0.058],
      [0.25, 0.168, -0.162, 0.078],
      [0.42, 0.172, -0.166, 0.074],
      [0.62, 0.105, -0.105, 0.045],
      [0.76, 0.05, -0.052, 0.024],
      [0.83, 0.046, -0.048, 0.004],
    ],
    nageoires: smallFins({ queueL: 0.19, fourche: 0.5 }),
    oeil: { s: 0.105, y: 0.022, r: 0.034, enfonce: 0.35, face: 0.25 },
    iris: [0.55, 0.62, 0.66],
    pupille: 0.56,
    robe:
      bodyPaint(
        'c=mix(vec3(.13,.50,.46),vec3(.10,.42,.66),smoothstep(-.05,.12,r.y));c=mix(c,vec3(.62,.86,.80),smoothstep(-.02,-.14,r.y));c*=.85+.3*n;',
      ) + finPaint('vec3(.16,.50,.56)', 'vec3(.5,.8,.85)'),
  },
  ANTHIAS = {
    ...SMALL_FISH,
    nom: 'anthias',
    profil: [
      [0, 0, 0, 0],
      [0.02, 0.03, -0.034, 0.024],
      [0.1, 0.085, -0.088, 0.05],
      [0.27, 0.132, -0.126, 0.064],
      [0.45, 0.125, -0.12, 0.058],
      [0.64, 0.078, -0.078, 0.036],
      [0.76, 0.045, -0.046, 0.02],
      [0.82, 0.042, -0.043, 0.004],
    ],
    nageoires: smallFins({ dos: 0.12, queueL: 0.27, fourche: 0.62, ouv: 0.62 }),
    oeil: { s: 0.1, y: 0.02, r: 0.03, enfonce: 0.35, face: 0.25 },
    iris: [0.55, 0.3, 0.55],
    pupille: 0.56,
    robe:
      bodyPaint(
        'c=mix(vec3(.96,.30,.08),vec3(.95,.22,.34),smoothstep(.30,.75,s));c=mix(c,vec3(.98,.62,.50),smoothstep(.0,-.11,r.y));c=mix(c,vec3(.72,.20,.62),bande(r.y+s*.1,.02,.010,.008)*smoothstep(.3,.12,s));c*=.85+.3*n;',
      ) + finPaint('vec3(.96,.34,.20)', 'vec3(.80,.30,.75)'),
  },
  SURGEON = {
    ...SMALL_FISH,
    nom: 'chirurgien',
    profil: [
      [0, -0.02, -0.02, 0],
      [0.02, 0.01, -0.045, 0.018],
      [0.09, 0.07, -0.085, 0.036],
      [0.2, 0.2, -0.18, 0.06],
      [0.36, 0.252, -0.238, 0.066],
      [0.55, 0.215, -0.205, 0.052],
      [0.72, 0.085, -0.085, 0.026],
      [0.8, 0.048, -0.048, 0.016],
      [0.84, 0.046, -0.046, 0.004],
    ],
    nageoires: smallFins({ dos: 0.13, ventre: 0.13, queueL: 0.17, fourche: 0.18, s0: 0.24, s1: 0.76, sa: 0.42 }),
    oeil: { s: 0.15, y: 0.085, r: 0.026, enfonce: 0.4, face: 0.2 },
    iris: [0.5, 0.42, 0.1],
    pupille: 0.58,
    robe:
      bodyPaint(
        'c=vec3(.98,.70,.035)*(.86+.26*n);c=mix(c,vec3(.95),bande(s,.755,.022,.006)*bande(r.y,0.,.010,.004));',
      ) + finPaint('vec3(.98,.66,.05)', 'vec3(1.,.85,.30)'),
  },
  BUTTERFLY = {
    ...SMALL_FISH,
    nom: 'papillon',
    profil: [
      [0, -0.02, -0.02, 0],
      [0.02, -0.002, -0.042, 0.014],
      [0.09, 0.045, -0.075, 0.03],
      [0.2, 0.19, -0.17, 0.052],
      [0.38, 0.268, -0.25, 0.06],
      [0.58, 0.215, -0.21, 0.046],
      [0.72, 0.075, -0.08, 0.022],
      [0.8, 0.055, -0.058, 0.004],
    ],
    nageoires: smallFins({ dos: 0.12, ventre: 0.12, queueL: 0.15, fourche: 0.05, s1: 0.72, sa: 0.48, sq: 0.77 }),
    oeil: { s: 0.15, y: 0.05, r: 0.028, enfonce: 0.4, face: 0.2 },
    iris: [0.2, 0.16, 0.08],
    pupille: 0.6,
    robe:
      bodyPaint(
        'c=mix(vec3(.93,.92,.86),vec3(.98,.66,.04),smoothstep(.40,.62,s+r.y*.35));float l=abs(fract((s*1.1+r.y*.75)*11.)-.5);c=mix(c,vec3(.10,.11,.16),smoothstep(.14,.06,l)*smoothstep(.60,.45,s)*smoothstep(.20,.26,s)*.8);c=mix(c,vec3(.012,.012,.016),bande(s,.152+r.y*.12,.024,.006));c*=.9+.2*n;',
      ) + finPaint('vec3(.98,.68,.06)', 'vec3(.06,.05,.05)'),
  },
  none = () => ({}),
  BARRACUDA = {
    nom: 'barracuda',
    anneaux: 90,
    tours: 30,
    carre: 2.2,
    uniforms: none(),
    profil: [
      [0, -0.004, -0.014, 0],
      [0.008, 0.006, -0.026, 0.009],
      [0.06, 0.026, -0.042, 0.019],
      [0.14, 0.05, -0.056, 0.032],
      [0.24, 0.066, -0.066, 0.041],
      [0.42, 0.071, -0.069, 0.044],
      [0.62, 0.06, -0.058, 0.036],
      [0.78, 0.034, -0.034, 0.021],
      [0.87, 0.024, -0.025, 0.012],
      [0.9, 0.023, -0.024, 0.003],
    ],
    nageoires: (r) => [
      fin(
        r,
        PART.dorsale,
        0.4,
        0.48,
        [
          [0, 0.05],
          [0.4, 0.062],
          [1, 0.02],
        ],
        [0.6, 1.4],
        { nu: 10, nt: 5 },
      ),
      fin(
        r,
        PART.dorsale,
        0.655,
        0.735,
        [
          [0, 0.05],
          [0.25, 0.078],
          [1, 0.022],
        ],
        [0.7, 1.7],
        { nu: 10, nt: 5 },
      ),
      fin(
        r,
        PART.anale,
        0.655,
        0.735,
        [
          [0, 0.05],
          [0.25, 0.075],
          [1, 0.022],
        ],
        [0.7, 1.7],
        { nu: 10, nt: 5 },
      ),
      tailFin(
        r,
        0.875,
        0.78,
        [
          [0, 0.15],
          [0.5, 0.05],
          [1, 0.15],
        ],
        { nu: 24, nt: 7 },
      ),
      ...pairedFins(r, PART.pectorale, {
        s: 0.27,
        y: -0.012,
        base: 0.018,
        incline: 0.3,
        dir: [0.4, -0.25, 1],
        ecart: 0.22,
        long: [
          [0, 0.06],
          [0.4, 0.085],
          [1, 0.035],
        ],
      }),
    ],
    oeil: { s: 0.125, y: 0.016, r: 0.0155, enfonce: 0.4, face: 0.25, paupiere: !0 },
    iris: [0.72, 0.66, 0.42],
    pupille: 0.44,
    bouche: { y: -0.016, l: 0.01, h: 0.0022, r: 0.0022, sourire: -0.002, ouvre: 0.012 },
    onde: [5, 0.075, 0.2, 0],
    palme: 0.25,
    ecailles: [120, 60, 0.7],
    rayons: 11,
    robe:
      bodyPaint(
        'c=mix(vec3(.70,.74,.76),vec3(.13,.19,.23),smoothstep(-.01,.050,r.y));c=mix(c,vec3(.90,.92,.92),smoothstep(-.015,-.05,r.y));float b=smoothstep(.15,.45,sin(s*92.+r.y*40.))*smoothstep(-.01,.03,r.y)*smoothstep(.18,.3,s);c*=1.-.42*b;c=mix(c,vec3(.05,.06,.07),smoothstep(.72,.80,vn(vec2(s*42.,r.y*60.+3.)))*smoothstep(.2,.3,s)*smoothstep(.03,-.03,r.y)*.8);float m=r.y+.012+s*.07;c*=1.-.75*exp(-m*m*300000.)*smoothstep(.115,.10,s);ro=.26;c*=.9+.2*n;',
      ) + finPaint('vec3(.10,.13,.15)', 'vec3(.30,.34,.36)'),
  },
  SHARK = {
    nom: 'requin',
    anneaux: 100,
    tours: 40,
    carre: 2.05,
    profil: [
      [0, -0.004, -0.01, 0],
      [0.012, 0.016, -0.022, 0.024],
      [0.06, 0.04, -0.04, 0.05],
      [0.14, 0.064, -0.06, 0.067],
      [0.25, 0.086, -0.078, 0.078],
      [0.38, 0.092, -0.084, 0.078],
      [0.55, 0.07, -0.062, 0.056],
      [0.7, 0.042, -0.038, 0.034],
      [0.8, 0.026, -0.024, 0.02],
      [0.845, 0.024, -0.024, 0.004],
    ],
    nageoires: (r) => [
      fin(
        r,
        PART.dorsale,
        0.34,
        0.455,
        [
          [0, 0.145],
          [0.3, 0.135],
          [0.7, 0.075],
          [1, 0.03],
        ],
        [0.75, 0.9],
        { nu: 18, nt: 9, courbe: 0.25 },
      ),
      fin(
        r,
        PART.dorsale,
        0.69,
        0.735,
        [
          [0, 0.035],
          [0.4, 0.034],
          [1, 0.012],
        ],
        [0.9, 1.3],
        { nu: 8, nt: 4 },
      ),
      fin(
        r,
        PART.anale,
        0.68,
        0.73,
        [
          [0, 0.035],
          [0.4, 0.034],
          [1, 0.012],
        ],
        [0.9, 1.3],
        { nu: 8, nt: 4 },
      ),
      tailFin(
        r,
        0.83,
        0.86,
        [
          [0, 0.115],
          [0.22, 0.066],
          [0.5, 0.052],
          [0.78, 0.098],
          [1, 0.215],
        ],
        { nu: 30, nt: 9 },
      ),
      ...pairedFins(r, PART.pelvienne, {
        s: 0.6,
        y: -0.045,
        base: 0.02,
        incline: 2,
        dir: [0.7, -0.55, 0.9],
        ecart: 0.2,
        long: [
          [0, 0.05],
          [0.4, 0.052],
          [1, 0.03],
        ],
      }),
      ...pairedFins(r, PART.pectorale, {
        s: 0.255,
        y: -0.048,
        base: 0.026,
        incline: 2.6,
        dir: [1, -0.32, 0.62],
        ecart: 0.13,
        long: [
          [0, 0.195],
          [0.35, 0.19],
          [0.7, 0.13],
          [1, 0.075],
        ],
      }),
    ],
    oeil: { s: 0.085, y: 0.012, r: 0.0082, enfonce: 0.35, face: 0.2, paupiere: !0 },
    iris: [0.62, 0.6, 0.42],
    pupille: 0.36,
    onde: [4.2, 0.085, 0.22, 0],
    palme: 0.1,
    ecailles: [200, 100, 0],
    rayons: 0.01,
    robe:
      bodyPaint(
        'float l=r.y+.010+.012*sin(s*19.)+.010*(vn(vec2(s*30.,2.))-.5);c=mix(vec3(.72,.74,.72),vec3(.17,.205,.23),smoothstep(-.012,.014,l));c*=.86+.26*fbm(r.zy*vec2(16.,40.),3);for(int i=0;i<5;i++){float g=s-(.192+float(i)*.0125)-.16*r.y*r.y*8.;c*=1.-.72*exp(-g*g*900000.)*bande(r.y,.004,.032,.006);}float m=r.y+.034-(s-.045)*.20;c*=1.-.8*exp(-m*m*240000.)*bande(s,.060,.030,.006);ro=.5;id=2;',
      ) +
      finPaint('mix(vec3(.17,.205,.23),vec3(.16,.19,.21),t)', '(p==1||p==2?vec3(.05,.055,.06):vec3(.12,.14,.15))'),
  },
  MORAY = {
    nom: 'murene',
    anneaux: 130,
    tours: 22,
    carre: 2,
    profil: [
      [0, 0, -0.004, 0],
      [0.004, 0.009, -0.012, 0.008],
      [0.03, 0.022, -0.025, 0.015],
      [0.07, 0.036, -0.036, 0.021],
      [0.12, 0.046, -0.044, 0.027],
      [0.3, 0.045, -0.042, 0.026],
      [0.7, 0.032, -0.03, 0.018],
      [0.96, 0.01, -0.01, 0.005],
      [1, 0.004, -0.004, 0.001],
    ],
    nageoires: (r) => [
      fin(
        r,
        PART.dorsale,
        0.11,
        0.985,
        [
          [0, 0.012],
          [0.1, 0.026],
          [0.8, 0.026],
          [1, 0.012],
        ],
        [0.4, 0.8],
        { nu: 60, nt: 4 },
      ),
      fin(
        r,
        PART.anale,
        0.45,
        0.985,
        [
          [0, 0.008],
          [0.2, 0.018],
          [1, 0.01],
        ],
        [0.4, 0.8],
        { nu: 30, nt: 3 },
      ),
    ],
    oeil: { s: 0.03, y: 0.01, r: 0.006, enfonce: 0.3, face: 0.35, paupiere: !0 },
    iris: [0.86, 0.8, 0.55],
    pupille: 0.38,
    bouche: { y: -0.0095, l: 0.0085, h: 0.0016, r: 0.0017, sourire: 0.0015, ouvre: 0.017 },
    onde: [9.5, 0.055, 0.1, 0],
    palme: 0,
    ecailles: [200, 80, 0],
    rayons: 40,
    robe:
      bodyPaint(
        'float q=vn(vec2(s*62.+g*7.,a*17.))*.6+vn(vec2(s*130.,a*36.+4.))*.4;c=mix(vec3(.78,.62,.20),vec3(.10,.060,.018),smoothstep(.44,.56,q));c=mix(c,vec3(.80,.66,.28),smoothstep(.05,.0,s)*.4);c*=.85+.3*n;ro=.30;id=2;',
      ) + finPaint('vec3(.34,.24,.07)', 'vec3(.72,.70,.30)'),
  };

export { fromNose, mix, fin, tailFin, pairedFins, COATS, CLOWNFISH, dress, finPaint, bodyPaint, SMALL_FISH, smallFins, CHROMIS, ANTHIAS, SURGEON, BUTTERFLY, none, BARRACUDA, SHARK, MORAY };
