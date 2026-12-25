export const __ranges='22014-22022,22313-22325,22333-22395,26932-26934,27297-27513';
var st = Math.PI * 2, pi = Math.PI, Ce = (t, e = 0, i = 1) => Math.min(i, Math.max(e, t)), he = (t, e, i) => t + (e - t) * i, tt = (t) => ((t = Ce(t)), t * t * (3 - 2 * t));
  function _t(t) {
    let e = t | 0;
    return () => ((e = (Math.imul(e, 1664525) + 1013904223) | 0), (e >>> 0) / 4294967296);
  }
  var al = 0.064,
    Mn = (t) => (t.x - 500) * al,
    vn = (t) => (t.y - 320) * al,
    Ms = (t, e) => ({ x: Math.round(t / al + 500), y: Math.round(e / al + 320) }),
    Pt = (t) => 36.6 + Math.sin(0.161 * t) * 1.5 + Math.cos(0.31 * t) * 1.27,
    xt = 4.5,
    Er = -0.47,
    f0 = 38,
    p0 = 4.65,
    s1 = 7.5,
    Xa = { long: 0.16, short: 0.46, rise: 3.35, ripple: 0.49 },
    m0 = (t) => Math.sin((t - f0) * Xa.long) * Xa.rise + Math.sin((t - f0) * Xa.short) * Xa.ripple,
    ma = (t) => xt + m0(t) * tt((Math.abs(t - Pt(xt)) - p0) / s1);
  function g0(t = 0, e = 0, i = !1) {
    let n = t === 3,
      a = t === 2,
      r = t === 1,
      s = [6134864, 9611592, 14059831, 14740724][t],
      o = [2187846, 3631428, 8210481, 8824516][t],
      d = [11717212, 15189084, 16760396, 16775406][t],
      c = e === 1 ? 2118501 : e === 2 ? 1333065 : 2708821,
      l = [n ? 14740706 : s, n ? 9083275 : a ? 8735018 : c, d],
      h = _t(9716 + e * 16341 + (r ? 835 : 0)),
      f = [];
    function m(b, p) {
      let { sin: u, cos: v, abs: M, max: S } = Math,
        T =
          u(b * 0.23 + p * 0.09) * 0.13 +
          v(p * 0.31) * 0.068 +
          0.083 * u(p * 0.21 - b * 0.11) +
          u(b * 0.16 + p * 0.23) * 0.044,
        P = S(0, M(b) - 32, M(p) - 21),
        y = 0.5 + u(b * 0.13 + e * 3) * 0.33 + v(p * 0.19) * 0.23 + 0.12 * v(0.23 * b - 0.28 * p),
        I = T + tt(P / 30) * (3.45 + y * 6.8 + u(0.32 * b + p * 0.073) * 1.07) + tt(P / 55) * 4;
      if (
        (i &&
          (I = he(
            I,
            0.051 * u(b * 1.42) * v(p * 0.63) - tt(-p / 6) * 1.4,
            1 - tt((Math.hypot(b, p) - 2.2) / 10),
          )),
        i)
      )
        I -= tt((-p - 8) / 18) * 11.3;
      else {
        let A = 1 - tt((M(p - ma(b)) - 1.61) / 3.52),
          _ = tt((M(b) - 26) / 5),
          $ = tt((b < 0 ? -b - 32 : b - 42) / 21);
        I = he(I, 0.098 + $ * 5.65, _ * A);
      }
      let E = M(b - Pt(p));
      return (E < 5.3 && (I = he(-0.92, he(-0.13, I, tt((E - 2.4) / 2.9)), tt((E - 1.35) / 1.1))), I);
    }
    function g(b, p) {
      return Co(b, p) ? Math.max(m(b, p), 0.21 + 0.25 * Math.cos((b - Pt(xt)) * 0.384)) : m(b, p);
    }
    return {
      region: e,
      season: t,
      summer: r,
      winter: n,
      autumn: a,
      cover: i,
      green: s,
      moss: o,
      light: d,
      shade: c,
      hues: l,
      rand: h,
      hits: f,
      y: m,
      walkY: g,
    };
  }
  var Co = (t, e) => Math.abs(e - xt) < 1.13 && Math.abs(t - Pt(xt)) < 4.65,
    wo = (t) => g0(t.season, t.region);
  function Hl(t) {
    return 1.38 + 0.98 * tt((t - 1) / 3.1) + 1.04 * tt((t - 4) / 2.69);
  }
  var Sn = (t, e) => Math.hypot(t.x - e.x, t.z - e.z),
    og = (t, e) => Math.atan2(Math.sin(e - t), Math.cos(e - t)),
    Oi = (t, e) => 1 - Math.exp(-t * e),
    Ka = (t, e, i) => t + og(t, e) * i,
    a3 = (t, e, i = 0) => Math.abs(t - Pt(e)) < 2.55 + i && (!Co(t, e) || Math.abs(e - xt) > 1.13 - i);
  function dg(t, e, i = 0.29) {
    let n = (t.x - e.x) / (e.rx + i),
      a = (t.z - e.z) / (e.rz + i);
    return e.box ? Math.abs(n) < 1 && Math.abs(a) < 1 : n * n + a * a < 1;
  }
  var _s = (t, e, i = 0.29) => a3(t.x, t.z, Math.max(0, i - 0.29)) || e.some((n) => dg(t, n, i));
  function kr(t, e, i = 0.29) {
    let n = { x: t.x, z: t.z };
    for (let a = 0; a < 256; a++) {
      if (!_s(n, e, i)) return n;
      let r = 0.51 * Math.sqrt(a + 1),
        s = a * 2.399963229728653;
      ((n.x = t.x + r * Math.sin(s)), (n.z = t.z + r * Math.cos(s)));
    }
    return { x: Pt(xt), z: xt };
  }
  function cg(t, e, i, n, a, r, s, o) {
    for (let d = 0.38; d < o; d += 0.227) {
      let c = { x: i.x + a * d, z: i.z + s * d },
        l = n + r * d;
      if (l < t.walkY(c.x, c.z) + 0.25 || e.some((h) => h.y + 0.21 > l && dg(c, h, 0.19)))
        return Math.max(0.345, d - 0.31);
    }
    return o;
  }
  var w0 = [1.15, 2.15, 3.15],
    Vl = class {
      points = [];
      clear() {
        this.points.length = 0;
      }
      record({ x: e, z: i }) {
        let n = this.points,
          a = n[0],
          r = a ? a.distance + Math.hypot(e - a.x, i - a.z) : 0;
        if (a && r === a.distance) return;
        let s = { x: e, z: i, distance: r };
        n.length > 1 && r - n[1].distance < 0.04 ? (n[0] = s) : n.unshift(s);
        let o = r - w0[w0.length - 1];
        for (; n.length > 2 && n[n.length - 2].distance <= o;) n.pop();
      }
      follow(e, i, n) {
        let a = this.points;
        if (!a.length || n <= 0) return 0;
        let r = a[0].distance - w0[e],
          s = 0;
        for (; s + 1 < a.length && a[s + 1].distance > r;) s++;
        let o = a[s],
          d = a[s + 1] ?? o,
          c = o === d ? 0 : (o.distance - r) / (o.distance - d.distance),
          l = he(o.x, d.x, c) - i.x,
          h = he(o.z, d.z, c) - i.z,
          f = Math.hypot(l, h);
        if (f < 1e-8) return 0;
        let m = Math.min(f, n * 7.9);
        return ((i.x += l * (m / f)), (i.z += h * (m / f)), m);
      }
    },
    Jl = class {
      x = 0;
      z = 0;
      y = 0;
      yaw = pi;
      vx = 0;
      vz = 0;
      distance = 0;
      pace = 0;
      cycle = 0;
      contacts = 0;
      stepLength = Hl(0);
      landed = 1;
      footing(e) {
        let i = Math.sin(this.yaw),
          n = Math.cos(this.yaw),
          a = this.y - this.air,
          r = (s, o) => Ce(e.walkY(this.x + n * s + i * o, this.z + n * o - i * s) - a, -0.134, 0.134);
        return {
          cycle: this.cycle,
          stepLength: this.stepLength,
          flight: tt(this.air / 0.54),
          compression: Math.sin(Math.PI * Ce(this.landed / 0.19)),
          slope: r,
        };
      }
      target = null;
      hops = [];
      stop() {
        ((this.target = null), (this.hops = []), (this.stuck = 0));
      }
      go(e, i) {
        ((this.hops = r3(this, e, i)), (this.target = this.hops.shift() ?? null), (this.stuck = 0));
      }
      stuck = 0;
      ay = 0;
      air = 0;
      ready = !0;
      get grounded() {
        return this.ready;
      }
      jump() {
        this.ready && ((this.ay = 4.48), (this.ready = !1));
      }
      teleport(e, i, n) {
        let a = kr(e, n, 0.426);
        ((this.x = a.x),
          (this.z = a.z),
          (this.y = i.walkY(this.x, this.z)),
          (this.vx = this.vz = this.air = this.ay = this.pace = 0),
          (this.ready = !0),
          (this.landed = 1),
          this.stop());
      }
      step(e, i, n, a, r, s) {
        if (!(e > 0)) return;
        let o = Math.max(1, Math.ceil(e * 90));
        for (let d = 0; d < o; d++) this.move(e / o, i, n, a, r, s);
      }
      move(e, i, n, a, r, s) {
        let o = a ? 6.69 : 3.77;
        this.target &&
          ((i = this.target.x - this.x),
          (n = this.target.z - this.z),
          i * i + n * n < (this.hops.length ? 0.073 : 0.18) &&
            ((this.target = this.hops.shift() ?? null), (i = n = 0)));
        let d = Math.max(1, Math.hypot(i, n)),
          c = Oi(this.ready ? 12.5 : 5.4, e);
        ((this.vx = he(this.vx, (i * o) / d, c)), (this.vz = he(this.vz, (n * o) / d, c)));
        let l = this.x,
          h = this.z;
        ((this.x = Ce(this.x + this.vx * e, -39, 48)),
          _s(this, s) && (this.x = l),
          (this.z = Ce(this.z + this.vz * e, -34, 30)),
          _s(this, s) && (this.z = h));
        let f = Math.hypot(this.x - l, this.z - h);
        if (f > 5e-5) {
          let g = Math.atan2(this.x - l, this.z - h);
          this.yaw += Ce(og(this.yaw, g) * Oi(15, e), -13 * e, 13 * e);
        }
        ((this.stuck = this.target && f < 6e-4 ? this.stuck + e : 0),
          this.stuck > 0.31 && this.stop(),
          (this.landed += e),
          (this.ay -= 13.62 * e),
          (this.air += this.ay * e),
          this.air <= 0 &&
            (this.ready || ((this.landed = 0), this.contacts++),
            (this.air = this.ay = 0),
            (this.ready = !0)),
          (this.stepLength = he(this.stepLength, Hl(f / e), Oi(17, e))));
        let m = this.cycle;
        ((this.cycle += (f / this.stepLength) * (this.ready ? 1 : 0.36)),
          this.ready &&
            this.landed > 0.09 &&
            Math.floor(m * 2) < Math.floor(this.cycle * 2) &&
            this.contacts++,
          (this.distance += f),
          (this.pace = he(this.pace, Ce((f / e) * 0.274), Oi(16, e))),
          (this.y = r.walkY(this.x, this.z) + this.air));
      }
    };
  function Fl(t, e, i) {
    let n = Math.max(1, Math.ceil(Sn(t, e) / 0.21));
    for (let a = 1; a <= n; a++)
      if (_s({ x: he(t.x, e.x, a / n), z: he(t.z, e.z, a / n) }, i, 0.52)) return !1;
    return !0;
  }
  function r3(t, e, i) {
    let n = kr({ x: Ce(e.x, -38.8, 47.8), z: Ce(e.z, -33.8, 29.8) }, i, 0.49);
    if (Fl(t, n, i)) return [n];
    let a = 117,
      r = 86,
      s = a * r,
      o = 0.75,
      d = (v) => ({ x: -39 + (v % a) * o, z: -34 + ((v / a) | 0) * o }),
      c = (v) => Math.round((v.x + 39) / o) + a * Math.round((v.z + 34) / o),
      l = new Int32Array(s),
      h = new Int32Array(s).fill(-1),
      f = 0,
      m = 0,
      g = c(t),
      b = Sn(t, n);
    for (l[m++] = g, h[g] = g; f < m; f++) {
      let v = l[f],
        M = d(v),
        S = Sn(M, n);
      if ((S < b && ((b = S), (g = v)), S < 1.14 && Fl(M, n, i))) {
        g = v;
        break;
      }
      for (let T of [1, -1, a, -a, a + 1, a - 1, -a + 1, -a - 1]) {
        let P = v + T;
        if (P < 0 || P >= s || h[P] !== -1 || Math.abs((P % a) - (v % a)) > 1) continue;
        let y = d(P);
        if (_s(y, i, 0.52)) {
          h[P] = -2;
          continue;
        }
        (Math.abs(T) !== a &&
          Math.abs(T) !== 1 &&
          _s({ x: (M.x + y.x) * 0.5, z: (M.z + y.z) * 0.5 }, i, 0.51)) ||
          ((h[P] = v), (l[m++] = P));
      }
    }
    let p = Fl(d(g), n, i) ? [n] : [];
    for (let v = g; v !== h[v]; v = h[v]) p.push(d(v));
    let u = [];
    for (let v = p.length - 1; v >= 0;) {
      let M = 0;
      for (; M < v && !Fl(u.at(-1) ?? t, p[M], i);) M++;
      (u.push(p[M]), (v = M - 1));
    }
    return u;
  }
export { g0 as makeLand, Jl as Walker, Vl as Trail, r3 as findPath, _s as blocked, kr as nearestFree, Pt as riverX, ma as roadZ, Co as onBridge, xt as BRIDGE_Z, Er as WATER_Y, _t as lcg };