import { noise, fbm, hash, clamp, smooth, mix } from './noise.js';
import { contourAt } from './obstacles.js';
// The trail. Lifted from the original (class yx). Exact copy of its maths, checked number by number (tools/golden.mjs).
//   Centre line every 0.5 m: x z y, h heading, k curvature, demi half width, releve banking, pente slope, foret, fete.
//   s = metres along the trail, lat = metres to the right of the centre line. Forward is (-sin h, -cos h), right is (cos h, -sin h).
//   depart start line, arrivee finish line, sauts jumps { s lip, h, table }, bosses rollers, marches drops, virages turns.
// New: addBump / removeBump and the ramp (genre 3). Bumps change the ground under the wheels only, traps draw their own picture.
const STEP = 0.5,
  CELL = 8,
  REACH = 56,
  WILD = 16,
  RUN_IN = 16,
  RUN_OUT = 60,
  RAD = Math.PI / 180;
class Track {
  /** def: { sections, versant, relief, col?, terrasses? } from trails.js. data: the plain data of a track built elsewhere (worker -> page). */
  constructor(def, data = null) {
    this.def = def;
    if (data) {
      Object.assign(this, data);
      return;
    }
    (this.#e(), this.#t(), this.#i(), this.#r(), this.#n(), this.#l());
  }
  #e() {
    const e = [],
      t = [],
      n = [],
      i = [],
      s = [],
      a = [];
    ((this.virages = []), (this.sauts = []), (this.bosses = []), (this.marches = []));
    let o = this.def.sections[0][0] * RAD,
      c = {
        foret: this.def.sections[0][2]?.foret ?? 0
      };
    const l = (m, p, _) => {
      (e.push(m),
        t.push(p.large ?? 0),
        n.push(p.foret ?? 0),
        i.push(p.fete ?? 0),
        s.push(p.pierres ?? 0),
        a.push(p.racines ?? 0));
    };
    for (let m = 0; m < RUN_IN / STEP; m++) l(o, c);
    for (const [m, p, _ = {}] of this.def.sections) {
      const x = m * RAD,
        v = x - o,
        T = _.rayon ?? 24,
        w = e.length;
      if (Math.abs(v) > 0.01) {
        const C = clamp(T * 0.45, 5, 14),
          S = Math.max(2 * C, Math.abs(v) * T + C),
          M = Math.round(S / STEP),
          D = [];
        for (let V = 0; V < M; V++) {
          const Y = (V + 0.5) * STEP;
          D.push(Math.min(smooth(Y, 0, C), smooth(S - Y, 0, C)));
        }
        const N = D.reduce((V, Y) => V + Y, 0);
        let H = o;
        for (const V of D)((H += (v * V) / N), l(H, {
          ..._,
          pierres: 0,
          racines: 0,
          fete: _.fete ?? 0
        }));
        this.virages.push({
          de: w * STEP,
          a: e.length * STEP,
          sens: Math.sign(v),
          angle: Math.abs(v),
          rayon: T,
          releve: _.releve ?? 0,
        });
      }
      o = x;
      const P = e.length * STEP;
      for (let C = 0; C < p / STEP; C++) l(o, _);
      (_.saut && this.sauts.push({
          s: P + Math.max(24, p * 0.42),
          h: _.saut,
          table: _.table ?? 7
        }),
        _.bosses && this.bosses.push({
          s: P + 6,
          n: _.bosses,
          long: 9.5,
          h: 0.34
        }),
        _.marche && this.marches.push({
          s: P + p * 0.45,
          h: _.marche
        }));
    }
    for (let m = 0; m < RUN_OUT / STEP; m++) l(o, {
      ...this.def.sections.at(-1)[2],
      pierres: 0
    });
    const u = (this.n = e.length),
      h = (m, p) => blur(Float64Array.from(p), m / STEP);
    ((this.longueurTotale = (u - 1) * STEP),
      (this.depart = RUN_IN),
      (this.arrivee = this.longueurTotale - RUN_OUT),
      (this.longueur = this.arrivee - this.depart),
      (this.inters = [0.33, 0.66].map((m) => this.depart + m * this.longueur)),
      (this.foret = h(14, n)),
      (this.fete = h(5, i)),
      (this.pierres = h(2.5, s)),
      (this.racines = h(2.5, a)));
    const f = new Float64Array(u);
    for (const m of this.virages)
      if (m.releve)
        for (let p = Math.max(0, Math.floor((m.de - 3) / STEP)); p < Math.min(u, (m.a + 3) / STEP); p++)
          f[p] = -m.sens * m.releve;
    this.releve = blur(f, 2.6 / STEP);
    const d = new Float64Array(u);
    ((this.x = new Float64Array(u)), (this.z = new Float64Array(u)));
    let g = 0,
      b = 0;
    for (let m = 0; m < u; m++)
      d[m] = -(
        e[m] +
        0.085 *
        noise((m * STEP) / 26, 7.7) *
        (1 - Math.min(1, Math.abs(this.releve[m]) * 1.5)) *
        smooth(m * STEP, 20, 60)
      );
    this.h = blur(d, 1.2 / STEP);
    for (let m = 0; m < u; m++)
      ((this.x[m] = g), (this.z[m] = b), (g -= Math.sin(this.h[m]) * STEP), (b -= Math.cos(this.h[m]) * STEP));
    ((this.k = blur(
        this.h.map((m, p) => (this.h[Math.min(u - 1, p + 1)] - this.h[Math.max(0, p - 1)]) / (2 * STEP)),
        1 / STEP,
      )),
      (this.demi = blur(
        Float64Array.from(
          t,
          (m, p) => 1.16 + m + 0.55 * Math.abs(this.releve[p]) + 0.16 * noise((p * STEP) / 21, 3.3),
        ),
        2.5 / STEP,
      )));
  }
  donnees() {
    const {
      def: e,
      lissePente: t,
      q: n,
      ...i
    } = this;
    return i;
  }
  montagne(e, t) {
    const n = this.def.versant,
      i = this.def.relief,
      s = -n * e,
      a = 62 + 26 * noise(t / 380, 1.7) - 0.1 * Math.max(0, -e - 160),
      o = -n * 1420 + 10 * noise(e / 500, t / 500);
    let c = softMin(s, a, 46);
    c = -softMin(-c, -o, 70);
    const l = smooth(e, 1500, 3300),
      u = smooth(-t, 2700, 5200),
      h = smooth(-e, 700, 2600);
    c +=
      (Math.max(l * 1120, u * 860) + h * 260) *
      (0.45 + 0.75 * (1 - Math.abs(fbm(e / 1700 + 40, t / 1700, 3, 0.36))) ** 2);
    const f = smooth(Math.abs(t + 1e3), 1700, 3600) * 240 * fbm(e / 900 - 9, t / 900 + 4, 3);
    c += f + i * (30 * fbm(e / 330 + 3.1, t / 330 - 7.7, 3, 0.42) + 5 * fbm(e / 74, t / 74, 3));
    const d = this.def.col;
    if (d) {
      const x = e - d.x,
        v = t - d.z,
        T = Math.hypot(x, v),
        w = smooth(T, 500, 1300);
      if (w > 0) {
        const P = Math.max(0, Math.abs(Math.atan2(x, -v) - d.cap) + 0.07 * fbm(e / 640 + 5, t / 640, 3));
        c += (softMin(c, d.y + T * (4.2 * P * P + 0.3 * P - 0.02), 60) - c) * w;
      }
    }
    if (!this.def.terrasses) return c;
    const g = smooth(Math.hypot(e - 700, t + 900), 1700, 3e3);
    if (g > 0) {
      const x = 40 + 210 * fbm(e / 1300 + 11, t / 1300, 2),
        v = 210,
        T = softMin(c + 120 * fbm(e / 420, t / 420 + 8, 3), x, 26) / v,
        w = Math.floor(T);
      c += ((w + smooth(T - w, 0.5, 0.86)) * v - c) * g;
    }
    const b = 46,
      m = c / b + 0.35 * fbm(e / 260, t / 260, 2),
      p = Math.floor(m),
      _ = m - p;
    return (
      c + (p + smooth(_, 0.62, 0.96) - m) * b * 0.62 * smooth(Math.abs(e - 600) + Math.abs(t + 900) * 0.4, 0, 900)
    );
  }
  #t() {
    const e = this.n,
      t = blur(
        this.x.map((s, a) => this.montagne(s, this.z[a])),
        9 / STEP,
      ),
      n = (this.y = new Float64Array(e));
    n[0] = t[0];
    for (let s = 1; s < e; s++)
      n[s] =
      n[s - 1] +
      STEP *
      clamp((t[s] - t[s - 1]) / STEP + (t[s] - n[s - 1]) * 0.1, -0.46, s * STEP < this.arrivee ? -0.045 : 0.02);
    ((this.y = blur(n, 5 / STEP)), (this.lisse = this.y.slice()));
    const i = (s, a, o) => {
      for (let c = Math.max(0, Math.floor(s / STEP)); c < Math.min(e, a / STEP); c++) this.y[c] += o(c * STEP);
    };
    for (const s of this.sauts)
      i(s.s - 8, s.s + s.table + 11, (a) => {
        const o = a - s.s;
        return o <= 0 ?
          s.h * smooth(o, -9, -1) ** 0.5 * clamp(1 + o / 8, 0, 1) ** 1.8 :
          o < s.table ?
          s.h * (1 - (0.1 * o) / s.table) :
          s.h * 0.9 * (1 - smooth(o, s.table, s.table + 11));
      });
    for (const s of this.bosses)
      i(s.s, s.s + s.n * s.long, (a) => s.h * 0.5 * (1 - Math.cos(((a - s.s) / s.long) * Math.PI * 2)));
    for (const s of this.marches)
      i(s.s - 16, s.s + 1.5, (a) => s.h * smooth(a, s.s - 16, s.s - 2) * (1 - smooth(a, s.s, s.s + 1.2)));
    this.pente = this.y.map(
      (s, a) => (this.y[Math.min(e - 1, a + 1)] - this.y[Math.max(0, a - 1)]) / (2 * STEP),
    );
  }
  #i() {
    let e = 1 / 0,
      t = -1 / 0,
      n = 1 / 0,
      i = -1 / 0;
    for (let c = 0; c < this.n; c++)
      ((e = Math.min(e, this.x[c])),
        (t = Math.max(t, this.x[c])),
        (n = Math.min(n, this.z[c])),
        (i = Math.max(i, this.z[c])));
    this.boite = {
      x0: e,
      x1: t,
      z0: n,
      z1: i
    };
    const s = (this.grille = {
      x: e - 88,
      z: n - 88,
      w: Math.ceil((t - e + 176) / CELL),
      h: Math.ceil((i - n + 176) / CELL),
    });
    s.pres = new Int32Array(s.w * s.h).fill(-1);
    const a = new Float32Array(s.w * s.h).fill(REACH * REACH),
      o = Math.ceil(REACH / CELL);
    for (let c = 0; c < this.n; c += 2) {
      const l = Math.floor((this.x[c] - s.x) / CELL),
        u = Math.floor((this.z[c] - s.z) / CELL);
      for (let h = Math.max(0, u - o); h <= Math.min(s.h - 1, u + o); h++)
        for (let f = Math.max(0, l - o); f <= Math.min(s.w - 1, l + o); f++) {
          const d = s.x + (f + 0.5) * CELL - this.x[c],
            g = s.z + (h + 0.5) * CELL - this.z[c],
            b = d * d + g * g,
            m = h * s.w + f;
          b < a[m] && ((a[m] = b), (s.pres[m] = c));
        }
    }
  }
  #s(e, t, n) {
    const i = this.x[e] - t,
      s = this.z[e] - n;
    return i * i + s * s;
  }
  situer(e, t, n) {
    const i = this.grille,
      s = Math.floor((e - i.x) / CELL),
      a = Math.floor((t - i.z) / CELL);
    if (s < 0 || a < 0 || s >= i.w || a >= i.h) return !1;
    let o = 1 / 0,
      c = -1;
    for (let g = -1; g <= 1; g++)
      for (let b = -1; b <= 1; b++) {
        const m = i.pres[clamp(a + g, 0, i.h - 1) * i.w + clamp(s + b, 0, i.w - 1)];
        if (m < 0) continue;
        const p = this.#s(m, e, t);
        p < o && ((o = p), (c = m));
      }
    if (c < 0) return !1;
    for (let g = 16; g >= 1; g >>= 1)
      for (;;) {
        const b = c >= g ? this.#s(c - g, e, t) : 1 / 0,
          m = c + g < this.n ? this.#s(c + g, e, t) : 1 / 0;
        if (b < o && b <= m)((o = b), (c -= g));
        else if (m < o)((o = m), (c += g));
        else break;
      }
    const l = -Math.sin(this.h[c]),
      u = -Math.cos(this.h[c]),
      h = e - this.x[c],
      f = t - this.z[c],
      d = clamp(h * l + f * u, -STEP, STEP);
    return ((n.i = c), (n.s = c * STEP + d), (n.lat = h * -u + f * l), (n.dist = Math.sqrt(o)), n.dist < REACH);
  }
  a(e, t) {
    const n = clamp(t / STEP, 0, this.n - 1.001),
      i = Math.floor(n);
    return e[i] + (e[i + 1] - e[i]) * (n - i);
  }
  point(e, t = 0, n = {}) {
    const i = this.a(this.h, e);
    return (
      (n.x = this.a(this.x, e) + Math.cos(i) * t),
      (n.z = this.a(this.z, e) - Math.sin(i) * t),
      (n.h = i),
      (n.y = this.hauteur(n.x, n.z)),
      n
    );
  }
  #r() {
    this.marge = [-1, 1].map((t) => {
      const n = new Float64Array(this.n).fill(16),
        i = {};
      for (let a = 0; a < this.n; a += 4)
        for (let o = 4; o < 16; o += 1) {
          const c = this.x[a] + Math.cos(this.h[a]) * o * t,
            l = this.z[a] - Math.sin(this.h[a]) * o * t;
          if ((this.situer(c, l, i), Math.abs(i.i - a) > 14)) {
            n[a] = o - 1;
            break;
          }
        }
      const s = n.map((a, o) => {
        let c = 16;
        for (let l = Math.max(0, o - 16); l <= Math.min(this.n - 1, o + 16); l++) c = Math.min(c, n[l]);
        return c;
      });
      return blur(s, 4);
    });
  }
  #n() {
    const t = this.boite,
      n = (this.ecart = {
        x: t.x0 - 700,
        z: t.z0 - 700,
        w: Math.ceil((t.x1 - t.x0 + 700 * 2) / WILD) + 2,
        h: Math.ceil((t.z1 - t.z0 + 700 * 2) / WILD) + 2,
      });
    n.v = new Float32Array(n.w * n.h);
    const i = [];
    for (let s = 0; s < this.n; s += 20)
      i.push([this.x[s], this.z[s], this.lisse[s] - this.montagne(this.x[s], this.z[s])]);
    for (let s = 0; s < n.h; s++)
      for (let a = 0; a < n.w; a++) {
        const o = n.x + a * WILD,
          c = n.z + s * WILD;
        let l = 1 / 400 ** 4,
          u = 0;
        for (const h of i) {
          const f = h[0] - o,
            d = h[1] - c,
            g = f * f + d * d + 120,
            b = 1 / (g * g);
          ((l += b), (u += b * h[2]));
        }
        n.v[s * n.w + a] = u / l;
      }
  }
  #a(e, t) {
    const n = this.ecart,
      i = clamp((e - n.x) / WILD, 1, n.w - 3),
      s = clamp((t - n.z) / WILD, 1, n.h - 3),
      a = Math.floor(i),
      o = Math.floor(s),
      c = i - a,
      l = s - o,
      u = (h) => {
        const f = (o + h) * n.w + a;
        return cubic(n.v[f - 1], n.v[f], n.v[f + 1], n.v[f + 2], c);
      };
    return cubic(u(-1), u(0), u(1), u(2), l);
  }
  sauvage(e, t) {
    return this.montagne(e, t) + this.#a(e, t) + 0.9 * fbm(e / 13, t / 13, 3);
  }
  hauteur(e, t, n = (this.q ??= {})) {
    return (n.sur = this.situer(e, t, n)) ? this.coupe(e, t, n) : this.sauvage(e, t);
  }
  coupe(e, t, n) {
    const i = n.s,
      s = n.lat,
      a = Math.abs(s),
      o = s < 0 ? 0 : 1,
      c = this.marge[o][n.i];
    if (n.dist > c + 1) return this.sauvage(e, t) + this.#c(e, t);
    const u = this.a(this.demi, i),
      h = this.a(this.releve, i),
      f = s * Math.sign(h),
      d = Math.abs(h);
    let g = this.a(this.y, i) - 0.02 * clamp(s, -u, u),
      b = u + 0.15;
    if (d > 0.02) {
      const v = clamp((f + u * 0.35) / (u * 1.35 + 0.45), 0, 1);
      ((g += d * 1.25 * v * v - d * 0.1 * smooth(-f, 0, u)), f > 0 && (b = u + 0.15 + 0.35 * d));
    }
    const m = a - b;
    if (m <= 0) return g + this.#o(e, t, i, s, u) + this.#c(e, t);
    const l = this.sauvage(e, t),
      p = Math.abs(l - g),
      _ = clamp(b + 0.7 + p * 1.05, b + 1.2, Math.max(b + 1.3, c)),
      x = smooth(a, b - 0.1, _);
    return (
      mix(g, l, x) +
      this.#c(e, t) +
      0.1 * noise(e / 1.5, t / 1.5) * smooth(m, 0, 0.8) +
      0.05 * smooth(m, 0, 0.35) * (1 - smooth(m, 0.35, 0.9))
    );
  }
  #o(e, t, n, i, s) {
    let a =
      0.02 * noise(e / 2.3, t / 2.3) +
      0.01 * noise(e / 0.75, t / 0.75) -
      0.03 * Math.exp(-((i - 0.25 * noise(n / 14, 2)) ** 2) / 0.16) +
      0.03 * smooth(Math.abs(i), s - 0.6, s);
    const o = this.a(this.freinage, n);
    return (
      o > 0.01 &&
      (a +=
        o *
        0.03 *
        Math.sin((n / 1.25) * Math.PI * 2 + 1.4 * noise(n / 6, 9)) *
        (1 - 0.5 * smooth(Math.abs(i), 0.3, 1.2))),
      a
    );
  }
  #l() {
    const e = new Float64Array(this.n);
    for (const i of this.virages)
      if (i.angle > 0.35 && i.rayon < 30)
        for (let s = Math.max(0, ((i.de - 15) / STEP) | 0); s < i.de / STEP; s++) e[s] = 1;
    ((this.freinage = blur(e, 2 / STEP)), (this.cailloux = []), (this.bois = []), (this.cases = new Map()));
    const t = (i, s, a, o) => {
        for (let c = Math.floor((a - o) / 2); c <= Math.floor((a + o) / 2); c++)
          for (let l = Math.floor((s - o) / 2); l <= Math.floor((s + o) / 2); l++) {
            const u = l * 65537 + c;
            (this.cases.get(u) ?? this.cases.set(u, []).get(u)).push(i);
          }
      },
      n = (i) => !this.sauts.some((s) => i > s.s - 12 && i < s.s + s.table + 14);
    for (let i = 0; i < this.longueurTotale / 0.55; i++) {
      const s = i * 0.55,
        a = this.a(this.pierres, s);
      if (!(s < this.depart + 12 || a < 0.05 || !n(s)))
        for (let o = 0; o < 2; o++) {
          if (hash(i, o, 21) > a * 0.62) continue;
          const c = this.a(this.demi, s),
            l = (hash(i, o, 22) * 2 - 1) * (c + 0.5),
            u = this.point(s, l),
            h = hash(i, o, 23) ** 2.2,
            f = 0.14 + 0.34 * h,
            d = (0.035 + 0.085 * h) * (Math.abs(l) < 0.5 ? 0.75 : 1.6),
            g = {
              genre: 0,
              x: u.x,
              z: u.z,
              y: 0,
              r: f,
              h: d,
              tour: hash(i, o, 24) * 6.28,
              sorte: Math.floor(hash(i, o, 25) * 3),
              teinte: hash(i, o, 26),
            };
          ((g.y = u.y), this.cailloux.push(g));
        }
    }
    for (let i = 0; i < this.longueurTotale / 1.15; i++) {
      const s = i * 1.15 + hash(i, 1, 31) * 0.8,
        a = this.a(this.racines, s);
      if (a < 0.05 || hash(i, 2, 31) > a * 0.85 || !n(s)) continue;
      const o = (hash(i, 3, 31) - 0.5) * 1.1,
        c = this.a(this.demi, s),
        l = (hash(i, 4, 31) - 0.5) * 1.6,
        u = c * (0.75 + 0.6 * hash(i, 5, 31)),
        h = this.point(s - o * u, l - u),
        f = this.point(s + o * u, l + u),
        d = 0.03 + 0.03 * hash(i, 6, 31),
        g = {
          genre: 1,
          ax: h.x,
          az: h.z,
          bx: f.x,
          bz: f.z,
          r: d,
          graine: i
        };
      this.bois.push(g);
    }
    for (const i of this.cailloux) t(i, i.x, i.z, i.r);
    for (const i of this.bois)
      t(i, (i.ax + i.bx) / 2, (i.az + i.bz) / 2, Math.hypot(i.bx - i.ax, i.bz - i.az) / 2 + 0.2);
  }
  ajouterBosses(e) {
    for (const t of e) {
      t.genre = 2;
      for (let n = Math.floor((t.z - t.rmax) / 2); n <= Math.floor((t.z + t.rmax) / 2); n++)
        for (let i = Math.floor((t.x - t.rmax) / 2); i <= Math.floor((t.x + t.rmax) / 2); i++) {
          const s = i * 65537 + n;
          (this.cases.get(s) ?? this.cases.set(s, []).get(s)).push(t);
        }
    }
  }
  #cells(b) {
    const keys = [];
    for (let n = Math.floor((b.z - b.rmax) / 2); n <= Math.floor((b.z + b.rmax) / 2); n++)
      for (let i = Math.floor((b.x - b.rmax) / 2); i <= Math.floor((b.x + b.rmax) / 2); i++) keys.push(i * 65537 + n);
    return keys;
  }
  /** A bump that a trap adds while the game runs. ramp: { genre: 3, x, z (middle), dx, dz (unit vector uphill), long, large, haut, rmax } */
  addBump(b) {
    for (const key of this.#cells(b)) (this.cases.get(key) ?? this.cases.set(key, []).get(key)).push(b);
  }
  removeBump(b) {
    for (const key of this.#cells(b)) {
      const cell = this.cases.get(key), i = cell?.indexOf(b) ?? -1;
      if (i >= 0) cell.splice(i, 1);
    }
  }
  #c(e, t) {
    const n = this.cases?.get(Math.floor(e / 2) * 65537 + Math.floor(t / 2));
    if (!n) return 0;
    let i = 0;
    for (const s of n)
      if (s.genre === 0) {
        const a = ((e - s.x) ** 2 + (t - s.z) ** 2) / (s.r * s.r);
        a < 1 && (i = Math.max(i, s.h * Math.sqrt(1 - a)));
      } else if (s.genre === 2) {
      const a = e - s.x,
        o = t - s.z,
        c = Math.hypot(a, o);
      if (c < s.rmax) {
        const l = c / Math.max(0.05, contourAt(s, Math.atan2(o, a)));
        l < 1 && (i = Math.max(i, s.h * Math.sqrt(1 - l * l)));
      }
    } else if (s.genre === 3) {
      const a = e - s.x,
        o = t - s.z,
        u = (a * s.dx + o * s.dz) / s.long + 0.5;
      u >= 0 && u <= 1 && Math.abs(a * s.dz - o * s.dx) <= s.large / 2 && (i = Math.max(i, s.haut * u ** 1.5));
    } else {
      const a = s.bx - s.ax,
        o = s.bz - s.az,
        c = clamp(((e - s.ax) * a + (t - s.az) * o) / (a * a + o * o), 0, 1),
        l = Math.hypot(e - s.ax - a * c, t - s.az - o * c) / (s.r * 1.6);
      l < 1 && (i = Math.max(i, s.r * 1.15 * Math.sqrt(1 - l * l) * smooth(c, 0, 0.12) * smooth(1 - c, 0, 0.12)));
    }
    return i;
  }
  normale(e, t, n, i = 0.25) {
    const s = (this.q ??= {}),
      a = this.hauteur(e - i, t, s),
      o = this.hauteur(e + i, t, s),
      c = this.hauteur(e, t - i, s),
      l = this.hauteur(e, t + i, s),
      u = a - o,
      h = c - l,
      f = 2 * i,
      d = Math.hypot(u, f, h);
    return ((n[0] = u / d), (n[1] = f / d), (n[2] = h / d), n);
  }
}
const softMin = (r, e, t) => {
    const n = Math.max(t - Math.abs(r - e), 0) / t;
    return Math.min(r, e) - n * n * t * 0.25;
  },
  cubic = (r, e, t, n, i) => e + 0.5 * i * (t - r + i * (2 * r - 5 * e + 4 * t - n + i * (3 * (e - t) + n - r)));

function blur(r, e) {
  const t = Math.ceil(e * 2.6),
    n = [];
  let i = 0;
  for (let o = -t; o <= t; o++)(n.push(Math.exp((-o * o) / (2 * e * e))), (i += n[o + t]));
  const s = r.length,
    a = new Float64Array(s);
  for (let o = 0; o < s; o++) {
    let c = 0;
    for (let l = -t; l <= t; l++) c += n[l + t] * r[clamp(o + l, 0, s - 1)];
    a[o] = c / i;
  }
  return a;
}

export { Track, blur, STEP };
