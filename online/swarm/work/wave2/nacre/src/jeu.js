(function() {
  const e = document.createElement('link').relList;
  if (e && e.supports && e.supports('modulepreload')) return;
  for (const s of document.querySelectorAll('link[rel="modulepreload"]')) n(s);
  new MutationObserver((s) => {
    for (const o of s)
      if (o.type === 'childList')
        for (const i of o.addedNodes) i.tagName === 'LINK' && i.rel === 'modulepreload' && n(i);
  }).observe(document, {
    childList: !0,
    subtree: !0
  });

  function t(s) {
    const o = {};
    return (
      s.integrity && (o.integrity = s.integrity),
      s.referrerPolicy && (o.referrerPolicy = s.referrerPolicy),
      s.crossOrigin === 'use-credentials' ?
      (o.credentials = 'include') :
      s.crossOrigin === 'anonymous' ?
      (o.credentials = 'omit') :
      (o.credentials = 'same-origin'),
      o
    );
  }

  function n(s) {
    if (s.ep) return;
    s.ep = !0;
    const o = t(s);
    fetch(s.href, o);
  }
})();
const Pe = 'modulepreload',
  Le = function(r, e) {
    return new URL(r, e).href;
  },
  te = {},
  Te = function(e, t, n) {
    let s = Promise.resolve();
    if (t && t.length > 0) {
      let l = function(u) {
        return Promise.all(
          u.map((p) =>
            Promise.resolve(p).then(
              (E) => ({
                status: 'fulfilled',
                value: E
              }),
              (E) => ({
                status: 'rejected',
                reason: E
              }),
            ),
          ),
        );
      };
      const i = document.getElementsByTagName('link'),
        a = document.querySelector('meta[property=csp-nonce]'),
        c = a?.nonce || a?.getAttribute('nonce');
      s = l(
        t.map((u) => {
          if (((u = Le(u, n)), u in te)) return;
          te[u] = !0;
          const p = u.endsWith('.css'),
            E = p ? '[rel="stylesheet"]' : '';
          if (n)
            for (let y = i.length - 1; y >= 0; y--) {
              const m = i[y];
              if (m.href === u && (!p || m.rel === 'stylesheet')) return;
            }
          else if (document.querySelector(`link[href="${u}"]${E}`)) return;
          const d = document.createElement('link');
          if (
            ((d.rel = p ? 'stylesheet' : Pe),
              p || (d.as = 'script'),
              (d.crossOrigin = ''),
              (d.href = u),
              c && d.setAttribute('nonce', c),
              document.head.appendChild(d),
              p)
          )
            return new Promise((y, m) => {
              (d.addEventListener('load', y),
                d.addEventListener('error', () => m(new Error(`Unable to preload CSS for ${u}`))));
            });
        }),
      );
    }

    function o(i) {
      const a = new Event('vite:preloadError', {
        cancelable: !0
      });
      if (((a.payload = i), window.dispatchEvent(a), !a.defaultPrevented)) throw i;
    }
    return s.then((i) => {
      for (const a of i || []) a.status === 'rejected' && o(a.reason);
      return e().catch(o);
    });
  },
  qe = Math.PI * 2,
  re = (r, e, t, n, s, o, i = 26) =>
  Array.from({
    length: i + 1
  }, (a, c) => {
    const l = s + ((o - s) * c) / i;
    return [r + Math.cos(l) * t, e + Math.sin(l) * n];
  }),
  R = (r, e, t, n, s, o = 12) =>
  Array.from({
    length: o + 1
  }, (i, a) => {
    const c = a / o;
    return [r + (t - r) * c, e + (n - e) * c + Math.sin(c * Math.PI * 1.6 + 0.4) * s];
  }),
  ge = [{
      p: R(0.15, 0.14, 0.165, 0.85, 0),
      e: [0.128, 0.112]
    },
    {
      p: R(0.165, 0.85, 0.64, 0.15, 0),
      e: [0.112, 0.112]
    },
    {
      p: R(0.64, 0.15, 0.655, 0.86, 0),
      e: [0.112, 0.128]
    },
    {
      p: R(0.93, 0.135, 1.265, 0.865, 0),
      e: [0.128, 0.105]
    },
    {
      p: R(1.265, 0.865, 1.6, 0.135, 0),
      e: [0.105, 0.128]
    },
    {
      p: R(1.11, 0.345, 1.43, 0.345, 0.018),
      e: [0.072, 0.072]
    },
    {
      p: re(2.2, 0.5, 0.355, 0.375, Math.PI * 0.27, Math.PI * 1.73),
      e: [0.112, 0.112]
    },
    {
      p: R(2.83, 0.14, 2.84, 0.85, 0),
      e: [0.128, 0.112]
    },
    {
      p: [
        [2.84, 0.858],
        [2.98, 0.862],
        ...re(3.04, 0.668, 0.205, 0.194, Math.PI / 2, -Math.PI / 2, 16),
        [2.95, 0.47],
        [2.86, 0.468],
      ],
      e: [0.108, 0.098],
    },
    {
      p: [
        [3.02, 0.46],
        [3.12, 0.39],
        [3.21, 0.26],
        [3.33, 0.135],
      ],
      e: [0.1, 0.126],
    },
    {
      p: [
        [4.13, 0.862],
        [3.96, 0.872],
        [3.79, 0.85],
        [3.69, 0.78],
        [3.672, 0.68],
        [3.668, 0.5],
        [3.672, 0.32],
        [3.69, 0.22],
        [3.79, 0.15],
        [3.96, 0.128],
        [4.14, 0.138],
      ],
      e: [0.108, 0.114],
    },
    {
      p: R(3.69, 0.505, 4.04, 0.505, 0.014),
      e: [0.094, 0.094]
    },
  ],
  _ = 4.29,
  N = {
    x: 2.255,
    y: 0.5,
    r: 0.172
  },
  Ae = () =>
  `<svg viewBox="0 -1.02 ${_} 1.04" role="img" aria-label="Nacre" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${ge.map((r) => `<path stroke-width="${(r.e[0] + r.e[1]).toFixed(3)}" d="M${r.p.map(([e, t]) => `${e.toFixed(3)} ${(-t).toFixed(3)}`).join('L')}"/>`).join('')}<circle cx="${N.x}" cy="${-0.5}" r="${N.r}" fill="currentColor" stroke="none"/></svg>`,
  Re = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
  Ce = `#version 300 es
precision highp float;uniform sampler2D tD;uniform vec2 uRes,uOrg,uSou;uniform float uH,uT,uPart;out vec4 o;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,r=0.;for(int k=0;k<4;k++){r+=a*vn(p);p=p*2.03+7.1;a*=.5;}return r;}
vec3 iris(float x){return .5+.5*cos(6.28318*(vec3(1.,1.03,1.07)*x+vec3(.00,.34,.68)));}
float cau(vec2 u,float t){vec2 p=mod(u*6.28318,6.28318)-250.;vec2 i=p;float c=1.;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+1));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),7.);}
const float R=.112;
float sd(vec2 p){return texture(tD,vec2((p.x+.2)/${(_ + 0.4).toFixed(2)},(p.y+.2)/1.4)).r;}
float haut(float d){float k=clamp(d/R,0.,1.);return R*sqrt(max(0.,1.-(1.-k)*(1.-k)));}
void main(){vec2 p=(gl_FragCoord.xy-uOrg)/uH;float px=1./uH;float d=sd(p);
  vec2 q=p-vec2(${N.x},${N.y});float rp=length(q),dp=${N.r}-rp;
  float m=smoothstep(-px,px,d),mp=smoothstep(-px,px,dp);
  // Ombre portée, bleue et douce.
  vec2 os=vec2(.012,-.040);float ds=max(sd(p-os),${N.r}-length(q-os));float ombre=smoothstep(-.095,.03,ds)*.55;
  vec2 L2=(uSou-uOrg)/uH-p;vec3 L=normalize(vec3(clamp(L2*.55,-1.,1.)+vec2(-.15,.55),.85));
  vec3 n;float ph,ep;float e=max(px*1.6,.0045);
  if(mp>.5){vec2 k=q/${N.r};n=vec3(k,sqrt(max(0.,1.-dot(k,k))));ph=n.z*.75+.18*fbm(k*1.6+2.)+.10;ep=1.;}
  else{float gx=haut(sd(p+vec2(e,0.)))-haut(sd(p-vec2(e,0.))),gy=haut(sd(p+vec2(0.,e)))-haut(sd(p-vec2(0.,e)));n=normalize(vec3(-gx,-gy,2.*e*.72));
    float w=fbm(p*vec2(1.9,2.6)+3.);float cou=sin((w*7.+haut(d)*22.)*6.28318*.5);n=normalize(n+vec3(cou*.045,cou*.03,0.));ph=w*1.25+n.z*.45+n.y*.20+uT*.012;ep=.0;}
  float dif=max(dot(n,L),0.);vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(dot(n,H),0.),90.),sl=pow(max(dot(n,H),0.),12.);
  vec3 ir=iris(ph);ir=mix(vec3(dot(ir,vec3(.33))),ir,.78);vec3 base=mix(vec3(1.,.955,.905),ir*.62+.44,mix(.46,.42,ep));
  vec3 c=base*(.50+.56*dif)+vec3(.55,.85,.88)*.13*max(n.y,0.)+vec3(.98,.52,.40)*.12*max(-n.y,0.);
  c+=ir*sl*.10+vec3(1.,.98,.95)*sp*.90;c+=vec3(.80,1.,1.)*cau(p*.52+n.xy*.06,uT*.55+4.)*.30*(.35+.65*max(n.y+.3,0.));
  float fr=pow(1.-max(n.z,0.),2.5);c=mix(c,vec3(.42,.60,.70)*(.55+.55*ir),fr*.50);
  if(mp<=.5){float op=smoothstep(.055,.0,-dp);c*=1.-op*.38;c*=mix(.62,1.,smoothstep(0.,.045,d));}
  float al=max(m,mp);float entree=smoothstep(0.,1.,clamp(uPart*1.6-p.x/${_.toFixed(2)}*.6,0.,1.));
  c=clamp(c,0.,1.);al*=entree;ombre*=entree*(1.-al);o=vec4(c*al+vec3(.004,.045,.075)*ombre,al+ombre);}`;

function Ie(r, e, t) {
  const n = document.createElement('canvas');
  ((n.width = r), (n.height = e));
  const s = n.getContext('2d', {
    willReadFrequently: !0
  });
  s.fillStyle = '#fff';
  for (const p of ge) {
    const d = p.p,
      y = [0];
    for (let m = 1; m < d.length; m++)
      y.push(y[m - 1] + Math.hypot(d[m][0] - d[m - 1][0], d[m][1] - d[m - 1][1]));
    for (let m = 0; m <= 420; m++) {
      const L = (y.at(-1) * m) / 420;
      let b = 1;
      for (; b < d.length - 1 && y[b] < L;) b++;
      const x = (L - y[b - 1]) / (y[b] - y[b - 1] || 1),
        S = d[b - 1][0] + (d[b][0] - d[b - 1][0]) * x,
        g = d[b - 1][1] + (d[b][1] - d[b - 1][1]) * x;
      (s.beginPath(),
        s.arc((S + 0.2) * t, (g + 0.2) * t, (p.e[0] + ((p.e[1] - p.e[0]) * m) / 420) * t, 0, qe),
        s.fill());
    }
  }
  const o = s.getImageData(0, 0, r, e).data,
    i = 1e12,
    a = (p) => {
      const E = new Float64Array(r * e);
      for (let x = 0; x < r * e; x++) {
        const S = o[x * 4 + 3] / 255;
        E[x] = (p ? S : 1 - S) > 0.5 ? i : Math.max(0, p ? S : 1 - S) ** 2;
      }
      const d = Math.max(r, e),
        y = new Int32Array(d),
        m = new Float64Array(d + 1),
        L = new Float64Array(d),
        b = (x, S, g) => {
          for (let f = 0; f < g; f++) L[f] = E[x + f * S];
          let v = 0;
          ((y[0] = 0), (m[0] = -i), (m[1] = i));
          for (let f = 1; f < g; f++) {
            let $;
            do {
              const T = y[v];
              $ = (L[f] + f * f - L[T] - T * T) / (2 * f - 2 * T);
            } while ($ <= m[v] && --v > -1);
            (v++, (y[v] = f), (m[v] = $), (m[v + 1] = i));
          }
          v = 0;
          for (let f = 0; f < g; f++) {
            for (; m[v + 1] < f;) v++;
            const $ = y[v];
            E[x + f * S] = (f - $) ** 2 + L[$];
          }
        };
      for (let x = 0; x < r; x++) b(x, r, e);
      for (let x = 0; x < e; x++) b(x * r, 1, r);
      return E;
    },
    c = a(!0),
    l = a(!1),
    u = new Float32Array(r * e);
  for (let p = 0; p < r * e; p++) u[p] = (Math.sqrt(c[p]) - Math.sqrt(l[p])) / t;
  return u;
}
class Ne {
  constructor(e) {
    ((this.c = e), (this.part = 0), (this.t = 0), (this.s = [0, 0]), (this.but = null));
    const t = (this.g = e.getContext('webgl2', {
      alpha: !0,
      premultipliedAlpha: !0,
      antialias: !1,
      powerPreference: 'high-performance',
    }));
    if (!t) return;
    const n = (c, l) => {
        const u = t.createShader(c);
        return (t.shaderSource(u, l), t.compileShader(u), u);
      },
      s = (this.p = t.createProgram());
    if (
      (t.attachShader(s, n(t.VERTEX_SHADER, Re)),
        t.attachShader(s, n(t.FRAGMENT_SHADER, Ce)),
        t.linkProgram(s),
        !t.getProgramParameter(s, t.LINK_STATUS))
    ) {
      (console.error(t.getProgramInfoLog(s)), (this.g = null));
      return;
    }
    this.u = Object.fromEntries(
      ['tD', 'uRes', 'uOrg', 'uSou', 'uH', 'uT', 'uPart'].map((c) => [c, t.getUniformLocation(s, c)]),
    );
    const o = 240,
      i = Math.round((_ + 0.4) * o),
      a = Math.round(1.4 * o);
    ((this.tex = t.createTexture()),
      t.bindTexture(t.TEXTURE_2D, this.tex),
      t.texImage2D(t.TEXTURE_2D, 0, t.R16F, i, a, 0, t.RED, t.FLOAT, Ie(i, a, o)));
    for (const [c, l] of [
        [t.TEXTURE_MIN_FILTER, t.LINEAR],
        [t.TEXTURE_MAG_FILTER, t.LINEAR],
        [t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE],
        [t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE],
      ])
      t.texParameteri(t.TEXTURE_2D, c, l);
    ((this.vao = t.createVertexArray()),
      addEventListener('pointermove', (c) => {
        this.but = [c.clientX, c.clientY];
      }));
  }
  dessiner(e) {
    const {
      g: t,
      c: n
    } = this;
    if (!t) return;
    const s = n.getBoundingClientRect();
    if (!s.width) return;
    const o = Math.min(devicePixelRatio || 1, 2),
      i = Math.round(s.width * o),
      a = Math.round(s.height * o);
    ((n.width !== i || n.height !== a) && ((n.width = i), (n.height = a)),
      (this.t += e),
      (this.part = Math.min(1, this.part + e * 0.9)));
    const c = i / (_ + 0.36),
      l = [0.18 * c, (a - c) / 2],
      u = this.but || [s.x + s.width * (0.5 + 0.35 * Math.sin(this.t * 0.4)), s.y - s.height * 0.2];
    ((this.s[0] += (u[0] - this.s[0]) * Math.min(1, e * 5)),
      (this.s[1] += (u[1] - this.s[1]) * Math.min(1, e * 5)),
      t.viewport(0, 0, i, a),
      t.clearColor(0, 0, 0, 0),
      t.clear(t.COLOR_BUFFER_BIT),
      t.disable(t.BLEND),
      t.useProgram(this.p),
      t.bindVertexArray(this.vao),
      t.activeTexture(t.TEXTURE0),
      t.bindTexture(t.TEXTURE_2D, this.tex),
      t.uniform1i(this.u.tD, 0),
      t.uniform2f(this.u.uRes, i, a),
      t.uniform2f(this.u.uOrg, ...l),
      t.uniform2f(this.u.uSou, (this.s[0] - s.x) * o, a - (this.s[1] - s.y) * o),
      t.uniform1f(this.u.uH, c),
      t.uniform1f(this.u.uT, this.t),
      t.uniform1f(this.u.uPart, this.part),
      t.drawArrays(t.TRIANGLES, 0, 3));
  }
}
const D = new URLSearchParams(globalThis.location?.search || ''),
  je = D.has('essai'),
  ut = Number(D.get('graine')) || 0,
  ve = D.has('tel') || !!globalThis.matchMedia?.('(hover: none) and (pointer: coarse)').matches,
  xe = {
    leger: ve || D.has('leger')
  },
  ne = (r, e) => (xe.leger ? e : r),
  A = {
    perles: 8
  },
  ht = {
    surface: 12,
    rayon: 33,
    patates: 15
  },
  pt = {
    taille: 0.13,
    allure: 1.55,
    sprint: 3.5,
    elan: 7,
    souffle: 3.2,
    recup: 2.4,
    corps: 0.05
  },
  dt = {
    champ: 60,
    champSprint: 12,
    distance: 0.44,
    hauteur: 0.12,
    sensibilite: 0.0021
  },
  ft = {
    duree: 390,
    nuit: 110
  },
  mt = {
    attente: [16, 34],
    guet: 5.2,
    portee: 13,
    vitesse: 7.5
  },
  gt = {
    portee: 0.95,
    avertit: 0.55,
    repos: 7
  },
  vt = {
    guet: 6.5,
    repos: 3.2,
    vitesse: 6.2
  },
  xt = {
    alarme: 1.05,
    seuil: 1.75,
    ferme: 4.5
  },
  yt = {
    pixels: Number(D.get('pixels')) || ne(16e5, 5e5),
    sortie: ne(34e5, 8e5)
  },
  V = [
    ['#f6efe8', [0.97, 0.93, 0.88]],
    ['#38d6d8', [0.06, 0.72, 0.74]],
    ['#ff8fc0', [0.98, 0.24, 0.52]],
    ['#ffd04a', [0.99, 0.62, 0.04]],
    ['#b38cf5', [0.42, 0.22, 0.9]],
    ['#8fe36a', [0.24, 0.8, 0.14]],
  ],
  se = (r) => (V[r] ?? V[0])[0],
  bt = (r) => (V[r] ?? V[0])[1],
  oe = ['#f8591c', '#fbac94', '#a8481a', '#fcc83a', '#2d3a74', '#f6e8dd'],
  Ue = (r) => oe[r] ?? oe[0],
  _e = {
    perle: [50, 'Perle cueillie'],
    noire: [150, 'Perle noire !'],
    banc: [30, 'À travers le banc'],
    passage: [40, 'Passage éclair'],
    courant: [15, 'Porté par le courant'],
    tortue: [40, 'Avec la tortue'],
    esquive: [80, 'Esquive !'],
    ensemble: [30, 'Nage en banc'],
  },
  De = {
    blanche: 100,
    rose: 140,
    noire: 300
  },
  B = {
    duree: 7,
    max: 8
  };
class Et {
  constructor() {
    this.zero();
  }
  zero() {
    ((this.total = 0),
      (this.enjeu = 0),
      (this.mult = 1),
      (this.reste = 0),
      (this.avant = []),
      (this.fois = {}),
      (this.meilleur = 1));
  }
  gagner(e) {
    const [t, n] = _e[e],
      s = e === 'perle' || e === 'noire',
      o = (this.fois[e] = (this.fois[e] || 0) + 1),
      i = s || o <= 3 ? 1 : o <= 7 ? 0.5 : 0.2;
    (this.reste > 0 && !this.avant.includes(e) && (this.mult = Math.min(B.max, this.mult + 1)),
      (this.avant = [e, this.avant[0]].slice(0, 2)),
      (this.reste = B.duree),
      (this.meilleur = Math.max(this.meilleur, this.mult)));
    const a = Math.max(1, Math.round(t * this.mult * i));
    return ((this.enjeu += a), {
      points: a,
      mult: this.mult,
      texte: n
    });
  }
  deposer(e) {
    const t = De[e] * this.mult;
    return (
      (this.total += t),
      this.reste > 0 && (this.reste = B.duree), {
        points: t,
        mult: this.mult,
        texte: e === 'noire' ? 'Perle noire à l’abri' : 'Perle à l’abri'
      }
    );
  }
  ranger() {
    const e = this.enjeu;
    return ((this.total += e), (this.enjeu = 0), e);
  }
  mordu() {
    const e = Math.ceil(this.enjeu / 2);
    return ((this.enjeu -= e), (this.mult = 1), (this.reste = 0), (this.avant = []), e);
  }
  avancer(e) {
    return this.reste <= 0 ?
      !1 :
      ((this.reste -= e), this.reste <= 0 ? ((this.mult = 1), (this.avant = []), !0) : !1);
  }
}
const I = [0, 1500, 4e3, 8e3, 14e3, 22e3],
  O = (r) => I.filter((e) => r >= e).length,
  ie = (r) => {
    const e = I.findIndex((t) => r < t);
    return e < 0 ? null : {
      i: e,
      seuil: I[e],
      manque: I[e] - r,
      part: (r - I[e - 1]) / (I[e] - I[e - 1])
    };
  },
  Fe = [
    [0, 'Alevin'],
    [600, 'Curieux du lagon'],
    [1400, 'Éclaireur du récif'],
    [2600, 'Chercheur de perles'],
    [4200, 'Gardien de l’anémone'],
    [6500, 'Légende du grand bleu'],
  ],
  ae = (r) => Fe.filter(([e]) => r >= e).at(-1)[1];

function Oe(r, e, t) {
  return r === 'requin' ?
    {
      titre: e >= t ? 'Si près de l’anémone…' : 'Le requin a vu ta lumière',
      texte: 'La nuit, nager vite allume le plancton. Avance doucement, ou rentre plus tôt.',
      gagne: !1,
    } :
    r === 'aube' ?
    {
      titre: 'Une nuit blanche',
      texte: e >= t ?
        'Tu as tenu jusqu’à l’aube, et ton collier est complet.' :
        `Tu as tenu jusqu’à l’aube, avec ${e} perle${e > 1 ? 's' : ''} sur huit.`,
      gagne: e >= t,
    } :
    e > t ?
    {
      titre: 'Un trésor de nacre',
      texte: `${e} perles dorment avec toi. Il n’en fallait que huit.`,
      gagne: !0,
    } :
    e >= t ?
    {
      titre: 'Le collier est complet',
      texte: 'Huit perles à l’abri. L’anémone se referme sur toi, bonne nuit.',
      gagne: !0,
    } :
    e === 0 ?
    {
      titre: 'Une nuit sans perle',
      texte: 'Les bénitiers s’ouvrent si tu approches doucement.',
      gagne: !1,
    } :
    {
      titre: 'Bonne nuit, petit poisson',
      texte: `${e} perle${e > 1 ? 's' : ''} sur huit. Il en reste dans le récif pour demain.`,
      gagne: !1,
    };
}
const h = (r) => document.getElementById(r),
  ce = 'nacre',
  C = {
    lire() {
      try {
        return JSON.parse(localStorage.getItem(ce) || '{}');
      } catch {
        return {};
      }
    },
    ecrire(r) {
      try {
        localStorage.setItem(ce, JSON.stringify({
          ...this.lire(),
          ...r
        }));
      } catch {}
    },
  },
  q = (r) => String(Math.round(r)).replace(/\B(?=(\d{3})+$)/g, ' '),
  ke = (r) => {
    const e = Math.floor(r / 60),
      t = Math.floor(r % 60);
    return e ? `${e} min ${String(t).padStart(2, '0')} s` : `${t} s`;
  },
  U = Array.from({
    length: A.perles
  }, (r, e) => {
    const t = (e / (A.perles - 1)) * 2 - 1;
    return [98 + t * 84, 12 + 20 * (1 - t * t)];
  }),
  Be = () =>
  `<svg viewBox="0 0 196 48" aria-hidden="true"><path class="fil" d="M4 4Q14 10 ${U[0][0]} ${U[0][1]}Q98 52 ${U.at(-1)[0]} ${U.at(-1)[1]}Q182 10 192 4"/>${U.map(([r, e]) => `<g class="p" transform="translate(${r.toFixed(1)} ${e.toFixed(1)})"><circle class="vide" r="8"/><g class="pleine"><circle r="9.2"/><ellipse cx="-3" cy="-3.6" rx="3" ry="2.1" transform="rotate(-35 -3 -3.6)"/></g></g>`).join('')}</svg>`,
  Ge = (r) => `rgb(${r.map((e) => Math.round(255 * Math.min(1, e) ** (1 / 2.2))).join(',')})`,
  St = (r) => {
    const [e, t, n, s, o] = [r.dos, r.flanc, r.ventre, r.voile, r.bande].map(Ge),
      i = r.motif,
      a = `r${r.nom}`;
    return `<svg viewBox="0 0 120 84" aria-hidden="true"><defs><linearGradient id="${a}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e}"/><stop offset=".45" stop-color="${t}"/><stop offset="1" stop-color="${n}"/></linearGradient><clipPath id="c${a}"><path d="M106 44C104 27 88 15 66 15 47 15 36 28 27 36v14c9 9 21 20 40 20 22 0 37-10 39-26z"/></clipPath></defs>
  <path d="M29 43C20 28 11 24 6 26c-3 11-3 24 0 34 6 2 14-3 23-17z" fill="${s}"/><path d="M80 17C68 3 44 5 34 20c-3 5-2 10 1 11 12-6 28-12 45-14z" fill="${s}"/><path d="M64 68c-6 9-18 11-24 4-2-4 0-8 3-11z" fill="${s}"/>
  <path d="M106 44C104 27 88 15 66 15 47 15 36 28 27 36v14c9 9 21 20 40 20 22 0 37-10 39-26z" fill="url(#${a})"/><g clip-path="url(#c${a})">${i === 1 ? `<path d="M70 8H20v46q26 4 48-4z" fill="${e}" opacity=".9"/>` : ''}<path d="M84 8q-8 34 1 66" fill="none" stroke="#1c0c10" stroke-width="11" opacity="${i === 3 ? 0.25 : 0.85}"/><path d="M84 8q-8 34 1 66" fill="none" stroke="${o}" stroke-width="8"/>${i === 2 ? `<path d="M55 8q5 34-2 66M31 30v26" fill="none" stroke="#1c0c10" stroke-width="10" opacity=".8"/><path d="M55 8q5 34-2 66M31 30v26" fill="none" stroke="${o}" stroke-width="7"/>` : ''}</g>
  <path d="M72 44c-9-6-17-3-19 4 3 8 12 9 19 3z" fill="${s}" stroke="#0003"/><circle cx="94.500" cy="36" r="6.400" fill="#1a0d08"/><circle cx="94.500" cy="36" r="5.600" fill="${i > 1 ? '#6b5530' : '#a4571c'}"/><circle cx="95" cy="36" r="3.700" fill="#050507"/><circle cx="93.400" cy="34.200" r="1.500" fill="#fff"/><path d="M100 50q3 .6 5-2" fill="none" stroke="#5a1c0c" stroke-width="1.600" stroke-linecap="round"/></svg>`;
  };
class ze {
  constructor() {
    ((this.vu = {}), (this.t = 0), (this.score = 0), (this.montre = 0));
    for (const e of document.querySelectorAll('.collier')) e.innerHTML = Be();
    for (const e of document.querySelectorAll('.marque')) e.innerHTML = Ae();
  }
  get tactile() {
    return document.body.classList.contains('tactile');
  }
  mode(e) {
    document.body.dataset.mode = e;
  }
  poser(e, t, n) {
    this.vu[e] !== t && ((this.vu[e] = t), n(t));
  }
  jeu() {
    (this.mode('jeu'),
      (this.vu = {}),
      (this.score = this.montre = 0),
      (h('gains').innerHTML = ''),
      h('message').classList.remove('vu'),
      (this.t = 0),
      this.danger(0),
      this.invite(''));
  }
  perles(e, t, n = 0) {
    this.poser('perles', `${e.join()}|${t || ''}|${n}`, () => {
      const s = h('reserve'),
        o = e.length;
      (n && (e = e.slice(0, Math.min(A.perles, Math.floor((o / n) * A.perles + 1e-6)))),
        [...s.querySelectorAll('.p')].forEach((i, a) => {
          const c = e[a],
            l = c ? `p ${c} on` : a === e.length && t ? `p ${t} porte` : 'p';
          i.getAttribute('class') !== l && i.setAttribute('class', l);
        }),
        (h('surplus').textContent = n ? `${o} / ${n}` : e.length > A.perles ? `+${e.length - A.perles}` : ''),
        s.setAttribute(
          'aria-label',
          `${o} perles à l’abri sur ${n || A.perles}${t ? ', une dans la bouche' : ''}`,
        ));
    });
  }
  points(e) {
    ((this.score = e.total),
      this.poser('jeu', e.enjeu, (t) => {
        h('enjeu').textContent = t ? `+${q(t)} à ranger` : '';
      }),
      this.poser('mult', e.mult, (t) => {
        const n = h('mult');
        ((n.querySelector('b').textContent = `×${t}`),
          n.classList.toggle('vu', t > 1),
          t > 1 && (n.classList.remove('saut'), n.offsetWidth, n.classList.add('saut')));
      }),
      this.reste(e.reste));
  }
  reste(e) {
    this.poser('reste', Math.round((e / B.duree) * 60), (t) =>
      h('mult').style.setProperty('--r', Math.max(0, t / 60)),
    );
  }
  gain({
    points: e,
    mult: t,
    texte: n
  }) {
    const s = document.createElement('p');
    ((s.innerHTML = `<b>+${q(e)}</b><span></span>`),
      (s.querySelector('span').textContent = t > 1 ? `${n} ×${t}` : n),
      (s.className = t > 3 ? 'fort' : ''));
    const o = h('gains');
    for (o.prepend(s); o.children.length > 3;) o.lastChild.remove();
    setTimeout(() => s.remove(), 1700);
  }
  rangement(e) {
    this.gain({
      points: e,
      mult: 1,
      texte: 'rangés à l’abri'
    });
  }
  dire(e, t = 5) {
    ((h('message').textContent = e), h('message').classList.add('vu'), (this.t = t));
  }
  invite(e) {
    this.poser('invite', e, () => {
      h('invite').classList.toggle('vu', e === 'dormir');
      const t = h('t-dormir');
      (t.classList.toggle('vu', !!e),
        t.classList.toggle('appel', e === 'appel'),
        (t.querySelector('span').textContent = e === 'appel' ? 'Par ici' : 'Dormir'),
        t.querySelector('use').setAttribute('href', e === 'appel' ? '#i-appel' : '#i-lune'));
    });
  }
  equipe(e, t) {
    (document.body.classList.toggle('ensemble', !!e),
      this.poser(
        'equipe',
        e ? JSON.stringify([e.map((n) => n?.la && [n.nom, n.robe, n.perles, n.dort]), t]) : '',
        () => {
          h('equipe').replaceChildren(
            ...(e || []).flatMap((n, s) => {
              if (!n?.la) return [];
              const o = document.createElement('li');
              return (
                (o.innerHTML = '<i></i><span></span><b></b>'),
                o.style.setProperty('--c', se(s)),
                (o.className = `${s === t ? 'moi' : ''} ${n.dort ? 'dort' : ''}`),
                (o.querySelector('span').textContent = n.nom),
                (o.querySelector('b').textContent = n.dort ? 'dort' : n.perles || ''),
                [o]
              );
            }),
          );
        },
      ));
  }
  coupure(e) {
    h('coupure').classList.toggle('vu', e);
  }
  bilanCommun(e, {
    points: t,
    toi: n
  }) {
    const s = C.lire(),
      o = s.cumul || 0,
      i = o + t,
      a = e.perles >= e.objectif,
      c = O(i) - O(o);
    (C.ecrire({
        cumul: i,
        parties: (s.parties || 0) + 1
      }),
      (h('b-titre').textContent = a ?
        'Le grand collier est complet !' :
        e.cause === 'aube' ?
        'L’aube se lève sur le récif' :
        'Bonne nuit, tout le monde'),
      (h('b-texte').textContent =
        `${e.perles} perle${e.perles > 1 ? 's' : ''} sur ${e.objectif}, ${e.joueurs.length > 1 ? 'tous ensemble' : 'à toi tout seul'}.`),
      [...h('b-collier').querySelectorAll('.p')].forEach((l, u) =>
        l.setAttribute(
          'class',
          u < Math.floor((e.perles / e.objectif) * A.perles + 1e-6) ? 'p blanche on' : 'p',
        ),
      ),
      (h('b-total').textContent = q(t)),
      (h('b-grade').textContent = ae(t)),
      (h('b-record').textContent = ''),
      h('bilan').classList.remove('perdu'),
      h('b-equipe').replaceChildren(
        ...e.joueurs.map((l) => {
          const u = document.createElement('li');
          return (
            (u.innerHTML = '<i></i><span></span><em></em><b></b>'),
            u.style.setProperty('--c', se(l.place)),
            l.place === n && (u.className = 'moi'),
            (u.querySelector('span').textContent = l.nom),
            (u.querySelector('em').textContent = `${l.perles} perle${l.perles > 1 ? 's' : ''}`),
            (u.querySelector('b').textContent = q(l.points)),
            u
          );
        }),
      ),
      this.robe?.({
        neuves: c,
        cumul: i,
        p: ie(i)
      }),
      this.mode('fin'));
  }
  suite(e) {
    this.poser('suite', e, () => {
      h('b-suite').textContent = e > 0 ? `Nouveau récif dans ${e} s` : 'Le récif arrive…';
    });
  }
  danger(e, t = 'murene', n = !1, s = '') {
    this.poser('danger', e < 0.02 ? 0 : `${Math.round(e * 50)}${t}${n}${s}`, () => {
      const o = h('danger');
      (o.classList.toggle('vu', e >= 0.02),
        !(e < 0.02) &&
        ((o.dataset.genre = t),
          o.classList.toggle('cache', n),
          o.classList.toggle('vif', e > 0.95),
          o.style.setProperty('--v', e),
          (o.querySelector('span').textContent =
            s === 'charge' ?
            'Esquive !' :
            e >= 0.99 ?
            'Il attaque !' :
            n ?
            'À couvert' :
            t === 'murene' ?
            'Trop près de son trou' :
            t === 'requin' ?
            'Il voit ta lumière' :
            'Il t’a repéré')));
    });
  }
  jour(e, t) {
    this.poser('jour', Math.round(e * 300), () => {
      const n = h('course'),
        s = e >= 1,
        o = s ? Math.min(1, (e - 1) / (t - 1)) : 0.12 + 0.88 * e,
        i = Math.PI * (1 - o);
      ((n.className = s ? 'nuit' : e > 0.8 ? 'soir' : ''),
        n.style.setProperty('--x', `${65 + 54 * Math.cos(i)}px`),
        n.style.setProperty('--y', `${50 - 42 * Math.sin(i)}px`),
        n.style.setProperty('--t', 100 * o),
        n.setAttribute(
          'aria-label',
          s ? `Nuit : ${Math.round((1 - o) * 100)} % avant l’aube` : `Jour écoulé à ${Math.round(e * 100)} %`,
        ));
    });
  }
  repere(e) {
    const t = h('repere');
    (this.poser('rep', e ? e.genre : '', (n) => {
        (t.classList.toggle('vu', !!n),
          n && t.querySelector('use').setAttribute('href', n === 'maison' ? '#i-anemone' : '#i-perle'));
      }),
      e &&
      ((t.style.transform = `translate(${(e.x * innerWidth).toFixed(1)}px,${(e.y * innerHeight).toFixed(1)}px)`),
        t.style.setProperty('--a', `${e.angle.toFixed(2)}rad`),
        t.classList.toggle('bord', !e.dedans),
        this.poser('repd', Math.round(e.d), (n) => {
          t.querySelector('span').textContent = `${n} m`;
        })));
  }
  souffle(e) {
    this.poser('souffle', Math.round(e * 40), () => {
      const t = h('souffle');
      (t.classList.toggle('vu', e < 0.985),
        t.classList.toggle('bas', e < 0.25),
        t.style.setProperty('--v', e));
    });
  }
  tic(e) {
    if (
      (this.t > 0 && (this.t -= e) <= 0 && h('message').classList.remove('vu'), this.montre !== this.score)
    ) {
      const t = this.score - this.montre;
      ((this.montre = Math.abs(t) < 2 ? this.score : this.montre + t * Math.min(1, e * 7)),
        (h('score').textContent = q(this.montre)));
    } else
      this.poser('s0', this.score, (t) => {
        h('score').textContent = t ? q(t) : '';
      });
  }
  bilan(e) {
    const t = C.lire(),
      n = Oe(e.cause, e.perles, A.perles),
      s = t.cumul || 0,
      o = s + e.total,
      i = t.record || 0,
      a = O(o) - O(s),
      c = ie(o);
    (C.ecrire({
        cumul: o,
        record: Math.max(i, e.total),
        parties: (t.parties || 0) + 1
      }),
      (h('b-titre').textContent = n.titre),
      (h('b-texte').textContent = n.texte),
      h('bilan').classList.toggle('perdu', e.cause === 'requin'),
      [...h('b-collier').querySelectorAll('.p')].forEach((l, u) =>
        l.setAttribute('class', e.teintes[u] ? `p ${e.teintes[u]} on` : 'p'),
      ),
      (h('b-total').textContent = q(e.total)),
      (h('b-grade').textContent = ae(e.total)),
      (h('b-record').textContent = i ? (e.total > i ? 'Nouveau record !' : `Ton record : ${q(i)}`) : ''),
      (h('b-temps').textContent = ke(e.temps)),
      (h('b-distance').textContent = `${q(e.distance)} m`),
      (h('b-chaine').textContent = `×${e.enchainement}`),
      (h('b-esquives').textContent = e.esquives),
      this.robe?.({
        neuves: a,
        cumul: o,
        p: c
      }),
      this.mode('fin'),
      h('rejouer').focus({
        preventScroll: !0
      }));
  }
}
const Ve = `#version 300 es
precision highp float;uniform float uN;out vec3 c;void main(){float i=float(gl_InstanceID),k=float(gl_VertexID/3);vec3 p=vec3(fract(i*.6180)*1.9-.95,fract(i*.7548)*1.9-.95,0.);
vec3 q=p+k*.01;for(int j=0;j<6;j++){q=fract(q.zxy*1.7+sin(q*3.1+float(j)))*.9+.05;q+=cross(q,q.yzx)*.1;}int v=gl_VertexID%3;c=q;gl_Position=vec4(p.xy+q.xy*.05+vec2(v==1?.012:0.,v==2?.012:0.),q.z*.5,1.);}`,
  He = `#version 300 es
precision highp float;in vec3 c;out vec4 o;void main(){o=vec4(c,1.);}`,
  Xe = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`,
  Je = `#version 300 es
precision highp float;out vec4 o;void main(){vec3 q=vec3(gl_FragCoord.xy*.013,.4);for(int j=0;j<48;j++){q=fract(q.zxy*1.7+sin(q*3.1+float(j)));q+=cross(q,q.yzx)*.1;}o=vec4(q,1.);}`,
  le = {
    points: 0.1,
    surface: 0.76
  },
  Ke = /swiftshader|llvmpipe|softpipe|software|basic render/i,
  k = (r) => new Promise((e) => setTimeout(e, r));
async function Qe(r) {
  const e = r.getExtension('WEBGL_debug_renderer_info'),
    t = String(r.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : r.RENDERER) || ''),
    n = Ke.test(t);
  if (n) return {
    nom: t,
    logiciel: n,
    force: 200
  };
  const s = r.getExtension('KHR_parallel_shader_compile'),
    o = (g, v) => {
      const f = r.createProgram();
      for (const [$, T] of [
          [r.VERTEX_SHADER, g],
          [r.FRAGMENT_SHADER, v],
        ]) {
        const F = r.createShader($);
        (r.shaderSource(F, T), r.compileShader(F), r.attachShader(f, F), r.deleteShader(F));
      }
      return (r.linkProgram(f), f);
    },
    i = [o(Ve, He), o(Xe, Je)];
  for (let g = 0; s && i.some((v) => !r.getProgramParameter(v, s.COMPLETION_STATUS_KHR)); g++) {
    if (g > 150) return {
      nom: t,
      logiciel: n,
      force: 30
    };
    await k(20);
  }
  const a = 640,
    c = 360,
    l = r.createTexture(),
    u = r.createFramebuffer(),
    p = r.createVertexArray(),
    E = new Uint8Array(4);
  (r.bindTexture(r.TEXTURE_2D, l),
    r.texStorage2D(r.TEXTURE_2D, 1, r.RGBA8, a, c),
    r.bindFramebuffer(r.FRAMEBUFFER, u),
    r.framebufferTexture2D(r.FRAMEBUFFER, r.COLOR_ATTACHMENT0, r.TEXTURE_2D, l, 0));
  const d = (g) => {
      (r.bindFramebuffer(r.FRAMEBUFFER, u),
        r.bindVertexArray(p),
        r.viewport(0, 0, a, c),
        r.disable(r.DEPTH_TEST),
        r.enable(r.BLEND),
        r.blendFunc(r.ONE, r.ONE),
        r.readPixels(0, 0, 1, 1, r.RGBA, r.UNSIGNED_BYTE, E));
      const v = performance.now();
      (g(), r.readPixels(0, 0, 1, 1, r.RGBA, r.UNSIGNED_BYTE, E));
      const f = performance.now() - v;
      return (r.disable(r.BLEND), r.bindFramebuffer(r.FRAMEBUFFER, null), r.bindVertexArray(null), f);
    },
    y = (g) =>
    d(() => {
      (r.useProgram(i[0]), r.drawArraysInstanced(r.TRIANGLES, 0, 300, g));
    }),
    m = (g) =>
    d(() => {
      r.useProgram(i[1]);
      for (let v = 0; v < g; v++) r.drawArrays(r.TRIANGLES, 0, 3);
    }),
    L = async (g) => {
      (g(1), await k(0));
      let v = 1e9,
        f = 1;
      for (let $ = 0; $ < 9; $++) {
        const T = g(f * (g === y ? 150 : 1));
        if (((v = Math.min(v, T / f)), T > 30 && $)) break;
        (T < 5 && (f *= 2), await k(0));
      }
      return v;
    };
  let b = 1e9,
    x = 1e9,
    S = 0;
  for (
    let g = 0; g < 4 &&
    ((b = Math.min(b, await L(y))),
      (x = Math.min(x, await L(m))),
      (S = (0.65 * b) / le.points + (0.35 * x) / le.surface),
      !(S < 4 || S > 40)); g++
  )
    await k(250);
  for (const g of i) r.deleteProgram(g);
  return (
    r.deleteTexture(l),
    r.deleteFramebuffer(u),
    r.deleteVertexArray(p), {
      nom: t,
      logiciel: n,
      p: b,
      s: x,
      force: S
    }
  );
}
const ue = {
    version: 1,
    rythme: 7,
    groupe: 1.3
  },
  wt = [3, 5, 8, 11, 14, 17, 21, 26],
  X = (r) => typeof r == 'string' && /^[2-9A-HJ-NP-Z]{6}$/.test(r),
  ye = (r) =>
  String(r ?? '')
  .toUpperCase()
  .replace(/[^A-Z0-9]/g, '')
  .slice(0, 6),
  be = 17,
  J = 27,
  Mt = 1,
  $t = 2,
  Pt = 4,
  Lt = 8,
  Tt = 16,
  Ee = [null, 'blanche', 'rose', 'noire'],
  Se = ['absent', 'ronde', 'vise', 'charge', 'part'],
  he = (r, e, t, n) => r.setInt16(e, Math.max(-32767, Math.min(32767, Math.round(t * n)))),
  j = (r, e, t, n) => r.setInt8(e, Math.max(-127, Math.min(127, Math.round(t * n)))),
  pe = (r) => (Math.atan2(Math.sin(r), Math.cos(r)) / Math.PI) * 127;

function Ye({
  n: r,
  pos: e,
  vel: t,
  lacet: n,
  tangage: s,
  roulis: o,
  drapeaux: i,
  perle: a,
  chasseur: c
}) {
  const l = new DataView(new ArrayBuffer(c ? J : be));
  return (
    l.setUint8(0, 255),
    [e.x, e.y, e.z].forEach((u, p) => he(l, 1 + p * 2, u, 500)),
    [t.x, t.y, t.z].forEach((u, p) => j(l, 7 + p, u, 14)),
    j(l, 10, pe(n), 1),
    j(l, 11, s, 80),
    j(l, 12, o, 60),
    l.setUint8(13, i),
    l.setUint8(14, Math.max(0, Ee.indexOf(a ?? null))),
    l.setUint16(15, r & 65535),
    c &&
    (l.setUint8(17, (c.genre === 'requin' ? 16 : 0) | Math.max(0, Se.indexOf(c.etat))),
      [c.pos.x, c.pos.y, c.pos.z].forEach((u, p) => he(l, 18 + p * 2, u, 500)),
      j(l, 24, pe(Math.atan2(-c.dir.x, -c.dir.z)), 1),
      j(l, 25, Math.asin(Math.max(-1, Math.min(1, c.dir.y))), 80),
      l.setUint8(26, Math.round(Math.max(0, Math.min(1, c.jauge)) * 255))),
    l.buffer
  );
}

function Ze(r) {
  if (!(r instanceof ArrayBuffer) || (r.byteLength !== be && r.byteLength !== J)) return null;
  const e = new DataView(r),
    t = (s, o) => ({
      x: e.getInt16(s) / o,
      y: e.getInt16(s + 2) / o,
      z: e.getInt16(s + 4) / o
    }),
    n = {
      place: e.getUint8(0),
      pos: t(1, 500),
      vel: {
        x: e.getInt8(7) / 14,
        y: e.getInt8(8) / 14,
        z: e.getInt8(9) / 14
      },
      lacet: (e.getInt8(10) / 127) * Math.PI,
      tangage: e.getInt8(11) / 80,
      roulis: e.getInt8(12) / 60,
      drapeaux: e.getUint8(13),
      perle: Ee[e.getUint8(14) & 3],
      n: e.getUint16(15),
      chasseur: null,
    };
  if (r.byteLength === J) {
    const s = e.getUint8(17);
    n.chasseur = {
      genre: s & 16 ? 'requin' : 'barracuda',
      etat: Se[s & 7] ?? 'part',
      pos: t(18, 500),
      lacet: (e.getInt8(24) / 127) * Math.PI,
      tangage: e.getInt8(25) / 80,
      jauge: e.getUint8(26) / 255,
    };
  }
  return n;
}
const We = 6e3,
  et = 4e4,
  tt = 1500,
  rt = {
    4e3: 'veille',
    4001: 'remplace',
    4008: 'debit'
  },
  we = (r) => new URL(`recif/${r}`, location.href.replace(/[?#].*$/, ''));
class H extends Error {
  constructor(e) {
    (super(e), (this.raison = e));
  }
} // Solo build. No reef directory or matchmaking requests.
async function Z(r, e) {
  if (r === 'ouverts') return {
    poissons: 0,
    complet: false,
    recifs: []
  };
  throw new H('reseau');
}
const nt = () => Z('ouverts'),
  qt = (r, e, t) =>
  Z('rejoindre', {
    code: r,
    sauf: e,
    graine: t
  }).then((n) => {
    if (!X(n?.code)) throw new H('reseau');
    return n.code;
  }),
  At = (r) =>
  Z('nouveau', {
    graine: r
  }).then((e) => {
    if (!X(e?.code)) throw new H('reseau');
    return e.code;
  }),
  Rt = (r) => {
    const e = new URL(location.href.replace(/[?#].*$/, ''));
    return (e.searchParams.set('recif', r), e.href);
  };

function st() {
  const r = Array.from(crypto.getRandomValues(new Uint8Array(16)), (e) =>
    e.toString(16).padStart(2, '0'),
  ).join('');
  try {
    const e = sessionStorage.getItem('nacre-place');
    if (/^[0-9a-f]{32}$/.test(e)) return e;
    sessionStorage.setItem('nacre-place', r);
  } catch {}
  return r;
}
class Ct extends EventTarget {
  constructor({
    code: e,
    nom: t,
    robe: n
  }) {
    (super(),
      Object.assign(this, {
        code: e,
        nom: t,
        robe: n,
        cle: st(),
        vue: null,
        toi: -1,
        ferme: !1,
        n: 0,
        prochain: 0,
        ecart: null,
        mesures: [],
        coupe: performance.now(),
        essais: 0,
        entre: !1,
      }),
      this.#t(),
      (this.pouls = setInterval(() => this.#s(), 3e3)));
  }
  heure() {
    return Date.now() + (this.ecart ?? 0);
  }
  get seul() {
    return !this.vue || this.vue.joueurs.filter((e) => e?.la && !e.absent).length < 2;
  }
  #e(e, t) {
    this.dispatchEvent(new CustomEvent(e, {
      detail: t
    }));
  }
  #t() {
    if (this.ferme) return;
    const e = we(this.code);
    e.protocol = e.protocol === 'https:' ? 'wss:' : 'ws:';
    const t = (this.ws = new WebSocket(e));
    t.binaryType = 'arraybuffer';
    const n = setTimeout(() => t.close(), We);
    ((t.onopen = () => {
        (t.send(
            JSON.stringify({
              t: 'bonjour',
              version: ue.version,
              cle: this.cle,
              nom: this.nom,
              robe: this.robe
            }),
          ),
          this.#n());
      }),
      (t.onmessage = (s) => {
        if (t !== this.ws) return;
        if (((this.recu = performance.now()), typeof s.data != 'string')) {
          const a = Ze(s.data);
          a && this.#e('poisson', a);
          return;
        }
        if (s.data === 'pong') return;
        const o = JSON.parse(s.data);
        if (o.t === 'h') {
          const a = performance.now() - o.c;
          ((this.mesures = [...this.mesures.slice(-7), {
              aller: a,
              ecart: o.s + a / 2 - Date.now()
            }]),
            (this.ecart = this.mesures.reduce((c, l) => (l.aller < c.aller ? l : c)).ecart));
          return;
        }
        if (o.t !== 'etat') {
          this.#e('geste', o);
          return;
        }
        (clearTimeout(n), (this.ecart ??= o.h - Date.now()));
        const i = this.vue;
        ((this.vue = o),
          (this.toi = o.toi),
          (this.essais = 0),
          this.coupe !== null &&
          ((this.coupe = null), this.entre && this.#e('lien', 'ok'), (this.entre = !0)),
          this.#e('etat', {
            vue: o,
            avant: i
          }));
      }),
      (t.onclose = (s) => {
        if ((clearTimeout(n), t !== this.ws || this.ferme)) return;
        const o = s.code === 4004 ? s.reason || 'inconnu' : rt[s.code];
        if (o) {
          this.#r(o);
          return;
        }
        if (
          (this.coupe === null && ((this.coupe = performance.now()), this.#e('lien', 'perdu')),
            performance.now() - this.coupe > (this.entre ? et : 15e3))
        ) {
          this.#r('reseau');
          return;
        }
        this.reprise = setTimeout(() => this.#t(), Math.min(4e3, 300 * 1.7 ** this.essais++));
      }));
  }
  #r(e) {
    (this.partir(), this.#e('fin', e));
  }
  #n() {
    this.ws.readyState === 1 && this.ws.send(JSON.stringify({
      t: 'h',
      c: performance.now()
    }));
  }
  #s() {
    if (this.ws?.readyState === 1) {
      if (performance.now() - (this.recu ?? performance.now()) > 9e3) {
        this.ws.close();
        return;
      }
      (this.ws.send('ping'), this.mesures.length < 6 && this.#n());
    }
  }
  dire(e) {
    this.ws?.readyState === 1 && this.ws.send(JSON.stringify(e));
  }
  nager(e) {
    const t = performance.now();
    if (t < this.prochain || this.seul || this.ws?.readyState !== 1 || this.ws.bufferedAmount > tt) return;
    const n = e();
    ((this.prochain = t + 1e3 / (n.calme ? 2 : ue.rythme)), this.ws.send(Ye({
      ...n,
      n: ++this.n
    })));
  }
  partir() {
    ((this.ferme = !0), clearInterval(this.pouls), clearTimeout(this.reprise));
    try {
      this.ws?.close(1e3, 'adieu');
    } catch {}
  }
}
const w = (r) => document.getElementById(r),
  de = [
    'Berlingot',
    'Papaye',
    'Zeste',
    'Bulle',
    'Câpre',
    'Mirabelle',
    'Pépite',
    'Galet',
    'Écume',
    'Mangue',
    'Pistou',
    'Clémentine',
    'Cannelle',
    'Ricochet',
    'Vaguelette',
    'Pompon',
  ],
  ot = {
    complet: 'Le serveur a fait le plein pour aujourd’hui. Seul, tu peux jouer tant que tu veux.',
    souvent: 'Doucement ! Réessaie dans une minute.',
    plein: 'Ce récif est complet : six poissons y nagent déjà.',
    inconnu: 'Ce récif n’existe plus. Entre dans le récif ouvert, ou crée le tien.',
    veille: 'Le récif s’est endormi.',
    remplace: 'Tu nages déjà dans un autre onglet.',
    version: 'Le jeu vient d’être mis à jour. Recharge la page.',
    reseau: 'Le récif ne répond pas. Vérifie ta connexion et réessaie.',
  },
  G = () => {
    let r = C.lire().nom;
    return (r || ((r = de[Math.floor(Math.random() * de.length)]), C.ecrire({
      nom: r
    })), r);
  };
class it {
  constructor(e) {
    ((this.L = null),
      (this.choisir = (t) => {
        (this.garder(), this.dire(''), e({
          ...t,
          nom: G()
        }));
      }),
      (w('prenom').value = G()),
      (w('prenom').onchange = () => this.garder()),
      (w('porte-ouverte').onclick = () => this.choisir({
        genre: 'ouvert',
        code: this.L?.recifs[0]?.code
      })),
      (w('porte-amis').onclick = () => this.choisir({
        genre: 'prive'
      })),
      (w('par-code').onsubmit = (t) => {
        t.preventDefault();
        const n = ye(w('code').value);
        X(n) ?
          this.choisir({
            genre: 'code',
            code: n
          }) :
          this.dire('Un code compte six signes, sans 0 ni 1.');
      }));
    for (const t of ['prenom', 'code']) w(t).addEventListener('keydown', (n) => n.stopPropagation());
    ((this.debut = performance.now()), this.regarder());
  }
  garder() {
    const e = w('prenom').value.replace(/\s+/g, ' ').trim();
    [...e].length >= 2 ? C.ecrire({
      nom: e
    }) : (w('prenom').value = G());
  }
  dire(e) {
    w('plusieurs-mot').textContent = ot[e] ?? e;
  }
  async regarder() {
    clearTimeout(this.minuteur);
    const e = document.body.dataset.panneau === 'plusieurs',
      t = document.body.dataset.mode === 'menu',
      n = performance.now() - this.debut > 6 * 6e4;
    if (!document.hidden && t && (e || !n)) {
      try {
        this.L = await nt();
      } catch {
        this.L = null;
      }
      this.montrer();
    }
    this.minuteur = setTimeout(() => this.regarder(), e ? 6e3 : 25e3);
  }
  ouvrir() {
    ((this.debut = performance.now()), this.dire(''), this.montrer(), this.regarder());
  }
  montrer() {
    const e = this.L,
      t = e?.recifs[0],
      n = e?.poissons ?? 0,
      s = t?.noms ?? [],
      o = w('porte-ouverte');
    (o.querySelector('.bulles').replaceChildren(
        ...(s.length ? t.robes : [null, null, null]).map((i) => {
          const a = document.createElement('i');
          return (i !== null && a.style.setProperty('--c', Ue(i)), a);
        }),
      ),
      (o.querySelector('small').textContent = e?.complet ?
        'Complet pour aujourd’hui.' :
        e ?
        s.length ?
        `${s.slice(0, 2).join(', ')}${s.length > 2 ? ` et ${s.length - 2} autre${s.length > 3 ? 's' : ''}` : ''} ${s.length > 1 ? 'y nagent' : 'y nage'}. Rejoins ${s.length > 1 ? 'les' : 'ce poisson'} !` :
        'Personne pour l’instant. Plonge, les autres te rejoindront.' :
        'Le récif ne répond pas pour l’instant.'),
      (o.disabled = w('porte-amis').disabled = !!e?.complet),
      document.body.dataset.invite ||
      (w('monde').textContent = n ?
        `${n} poisson${n > 1 ? 's nagent' : ' nage'} en ce moment dans le récif` :
        ''));
  }
}
const M = (r) => document.getElementById(r),
  P = document.body,
  at = new ze(),
  K = new Ne(M('logo'));
let z = null,
  Q = null,
  fe = 0;
const Me = (r) => {
  requestAnimationFrame(Me);
  const e = Math.min(0.05, (r - fe) / 1e3);
  ((fe = r), P.dataset.mode === 'menu' && K.dessiner(e));
};
requestAnimationFrame(Me);
const Y = (r, e) => {
    const t = M('charge');
    (t.style.setProperty('--p', r),
      t.setAttribute('aria-valuenow', Math.round(r * 100)),
      e && (M('etape').textContent = e));
  },
  ct = (r) => {
    ((P.dataset.panne = ''),
      Y(0, ''),
      (M('charge').hidden = !0),
      (document.querySelector('.but').textContent = r),
      (M('commencer').disabled = !0));
  },
  W = (r) => {
    if (!z) {
      ((Q = r),
        delete P.dataset.panneau,
        (P.dataset.attente = ''),
        (M('charge').firstElementChild.hidden = !1));
      return;
    }
    r.genre === 'seul' ? z.jouer() : z.plusieurs(r);
  },
  ee = new it(W),
  $e = () => {
    ((P.dataset.panneau = 'plusieurs'), ee.ouvrir(), M('porte-ouverte').focus({
      preventScroll: !0
    }));
  };
M('a-plusieurs').onclick = $e;
document.querySelector('#panneau-plusieurs .fermer').onclick = () => {
  delete P.dataset.panneau;
};
const me = ye(new URLSearchParams(location.search).get('recif'));
if (X(me)) {
  ((P.dataset.invite = me),
    (M('commencer').querySelector('span').textContent = 'Rejoindre'),
    (document.querySelector('.but').textContent = 'Un ami t’attend dans son récif. Plonge !'));
  const r = document.createElement('button');
  ((r.type = 'button'),
    (r.id = 'plutot'),
    (r.textContent = 'Jouer sans lui'),
    (r.onclick = () => {
      delete P.dataset.invite;
      const e = new URL(location.href);
      (e.searchParams.delete('recif'),
        history.replaceState(null, '', e),
        (M('commencer').querySelector('span').textContent = 'Seul'),
        (document.querySelector('.but').textContent = 'Rapporte huit perles à ton anémone avant la nuit.'),
        (M('monde').textContent = ''),
        ee.montrer());
    }),
    M('monde').append(r));
}
M('commencer').onclick = () =>
  W(P.dataset.invite ? {
    genre: 'code',
    code: P.dataset.invite,
    nom: G()
  } : {
    genre: 'seul'
  });
const lt = (r) => {
  try {
    const e = Number(sessionStorage.getItem('relu')) || 0;
    if (e < 3)
      return (
        sessionStorage.setItem('relu', e + 1),
        setTimeout(() => location.reload(), 1500 * (e + 1)),
        new Promise(() => {})
      );
  } catch {}
  throw r;
};
(async () => {
  const r = C.lire(),
    e = K.g && !je && !ve ? await Qe(K.g).catch(() => null) : null;
  ((r.finesse === 0 ||
      Date.now() - (r.leger || 0) < 6048e5 ||
      e?.logiciel ||
      (r.finesse !== 2 && e?.force > 4)) &&
    (xe.leger = !0),
    Y(0.06));
  const {
    creer: t
  } = await Te(() => import('./moteur-DhIiCw-h.js'), [], import.meta.url).catch(lt);
  try {
    sessionStorage.removeItem('relu');
  } catch {}
  ((z = await t({
      aff: at,
      charge: Y,
      refuser: (n) => {
        ($e(), ee.dire(n));
      },
    })),
    (P.dataset.moteur = 'pret'),
    delete P.dataset.attente,
    Q && W(Q));
})().catch((r) => {
  (console.error(r),
    ct(
      r.message === 'webgl' ?
      'Ce navigateur ne peut pas afficher la mer : il lui faut WebGL 2 et l’accélération graphique.' :
      'Le récif n’a pas pu se former. Recharge la page ; si cela recommence, essaie un autre navigateur.',
    ));
});
export {
  mt as B,
  Pt as D,
  ut as G,
  ft as J,
  Ct as L,
  ht as M,
  pt as N,
  Et as P,
  yt as R,
  Mt as S,
  ve as T,
  dt as V,
  vt as a,
  gt as b,
  xt as c,
  A as d,
  bt as e,
  Tt as f,
  ue as g,
  $t as h,
  Lt as i,
  wt as j,
  O as k,
  je as l,
  C as m,
  q as n,
  At as o,
  qt as p,
  I as q,
  xe as r,
  ne as s,
  se as t,
  Rt as u,
  St as v,
};