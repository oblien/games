import {
  n as e,
  v as t
} from './classes-BBJhPp0P.js';
import {
  o as n,
  t as r
} from './abilities-BijQv1Pl.js';
import {
  i,
  n as a,
  r as o,
  t as s,
  u as c
} from './world-3qRJ45ut.js';
var l = `
class ArenaMaster extends AudioWorkletProcessor {
  constructor(o) {
    super(); const p = o.processorOptions ?? {};
    this.ceil = Math.pow(10, (p.ceiling ?? -2.3) / 20); this.N = Math.round(sampleRate * 0.0035); this.pos = 0;
    this.dl = [new Float32Array(this.N), new Float32Array(this.N)];
    this.need = new Float32Array(this.N).fill(1);              // ønsket forsterkning for hver prøve i framsynet
    this.sm = new Float32Array(this.N).fill(1); this.sum = this.N; this.g = 1; this.ms = 0; this.glue = 1;
    this.aRms = 1 - Math.exp(-1 / (sampleRate * 0.03)); this.att = 1 - Math.exp(-1 / (sampleRate * 0.018)); this.rel = 1 - Math.exp(-1 / (sampleRate * 0.22)); this.lrel = 1 - Math.exp(-1 / (sampleRate * 0.09));
    this.th = p.threshold ?? -17; this.slope = 1 - 1 / (p.ratio ?? 1.6); this.max = p.maxGlue ?? 3; this.makeup = Math.pow(10, (p.makeup ?? 0) / 20); this.min = 1; this.peak = 0; this.n = 0;
    this.meter = !!p.meter;
  }
  process(inputs, outputs) {
    const a = inputs[0], out = outputs[0], L = a[0], R = a[1] ?? a[0], oL = out[0], oR = out[1] ?? out[0]; if (!oL) return true;
    const n = oL.length, N = this.N, c = this.ceil; let gt = this.glue;
    for (let i = 0; i < n; i++) {
      const l = L ? L[i] : 0, r = R ? R[i] : 0;
      this.ms += (l * l + r * r - this.ms) * this.aRms;
      if ((i & 15) === 0) { const lev = 10 * Math.log10(this.ms * 0.5 + 1e-10), over = lev - this.th; const red = over <= -4 ? 0 : over < 4 ? this.slope * (over + 4) * (over + 4) / 16 : this.slope * over; gt = Math.pow(10, -Math.min(this.max, red) / 20); }
      this.glue += (gt - this.glue) * (gt < this.glue ? this.att : this.rel);
      const k = this.glue * this.makeup, x = l * k, y = r * k, p = Math.max(Math.abs(x), Math.abs(y)), want = p > c ? c / p : 1;
      // laveste ønske i vinduet: skriv kravet bakover bare der det er strengere (sjelden, så det er billig)
      const w = this.pos; this.need[w] = 1; if (want < 1) for (let j = 0; j < N; j++) if (this.need[j] > want) this.need[j] = want;
      const nx = w + 1 === N ? 0 : w + 1, target = this.need[nx]; this.need[nx] = 1;
      this.g = target < this.g ? target : this.g + (1 - this.g) * this.lrel; if (this.g > target) this.g = target;
      this.sum += this.g - this.sm[w]; this.sm[w] = this.g; const gain = this.sum / N;
      const dl = this.dl[0][w], dr = this.dl[1][w]; this.dl[0][w] = x; this.dl[1][w] = y; this.pos = nx;
      let u = dl * gain, v = dr * gain; if (u > c) u = c; else if (u < -c) u = -c; if (v > c) v = c; else if (v < -c) v = -c;
      oL[i] = u; if (oR !== oL) oR[i] = v;
      if (gain < this.min) this.min = gain;
    }
    if (++this.n % 750 === 0) this.sum = this.sm.reduce((s, v) => s + v, 0);   // avrundingsfeil samler seg ikke opp
    if (this.meter && this.n % 36 === 0) { this.port.postMessage({ min: this.min, glue: this.glue }); this.min = 1; }
    return true;
  }
}
registerProcessor('arena-master', ArenaMaster);
`,
  u = (e) => 10 ** (e / 20),
  d = (e, t, n) => (e < t ? t : e > n ? n : e),
  f = 5,
  p = 0.45,
  m = 0.8 ** 1.6;

function h(e, t = 1.5) {
  let n = Math.round(e.sampleRate * t),
    r = e.createBuffer(2, n, e.sampleRate),
    i = 7919,
    a = () => ((i = (i * 16807) % 0x7fffffff) / 0x7fffffff) * 2 - 1;
  for (let t = 0; t < 2; t++) {
    let i = r.getChannelData(t),
      o = 0,
      s = 0;
    for (let t = Math.round(0.022 * e.sampleRate); t < n; t++) {
      let n = t / e.sampleRate,
        r = Math.exp(-n * 6.4) * 0.34 * Math.min(1, (n - 0.022) / 0.05),
        c = d(0.5 - n * 0.42, 0.06, 0.5);
      ((o += (a() * r - o) * c), (s += (o - s) * 0.012), (i[t] = o - s));
    }
    for (let [n, r, o] of [
        [41, 0.5, 0],
        [58, 0.42, 1],
        [83, 0.38, 0],
        [97, 0.33, 1],
        [128, 0.27, 1],
        [151, 0.22, 0],
        [187, 0.17, 1],
        [214, 0.13, 0],
      ]) {
      let s = Math.round(((n + t * 1.7) / 1e3) * e.sampleRate),
        c = r * (o === t ? 1 : 0.45),
        l = Math.round(0.0045 * e.sampleRate);
      for (let e = 0; e < l; e++) i[s + e] += a() * c * 0.42 * Math.exp(-e / (l * 0.35));
    }
  }
  return r;
}
async function g(e, {
  meter: t
} = {}) {
  let n = (t = 1) => {
      let n = e.createGain();
      return ((n.gain.value = t), n);
    },
    r = () => e.currentTime,
    i = (e, t, n = 0.03, i = r()) => {
      (e.cancelScheduledValues(i), e.setTargetAtTime(t, i, n));
    },
    a = n(p),
    o = n(1),
    s = null,
    c = `worklet`,
    g = 1;
  try {
    let n = URL.createObjectURL(new Blob([l], {
      type: `text/javascript`
    }));
    (await e.audioWorklet.addModule(n),
      URL.revokeObjectURL(n),
      (s = new AudioWorkletNode(e, `arena-master`, {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
        processorOptions: {
          meter: t
        },
      })));
  } catch {
    ((c = `kompressor`),
      (s = e.createDynamicsCompressor()),
      Object.assign(s, {}),
      (s.threshold.value = -9),
      (s.ratio.value = 20),
      (s.knee.value = 3),
      (s.attack.value = 0.002),
      (s.release.value = 0.12),
      (o.gain.value = g = u(-5)));
  }
  (a.connect(s), s.connect(o), o.connect(e.destination));
  let _ = 1,
    v = m;

  function y(e = v, t = 0.04) {
    ((v = e), i(o.gain, Math.min(1, e / m) * g, t), i(a.gain, p * _ * Math.max(1, e / m), t));
  }
  let b = {
      effekter: n(0.9),
      omgivelser: n(0.7),
      musikk: n(0.55)
    },
    x = n(1),
    S = n(1),
    ee = n(1),
    C = n(1),
    w = n(1),
    T = n(0.5),
    E = e.createConvolver(),
    D = n(1),
    O = n(1),
    k = e.createBiquadFilter();
  ((E.normalize = !1),
    (E.buffer = h(e)),
    (k.type = `lowpass`),
    (k.frequency.value = 2e4),
    (k.Q.value = 0.2),
    ee.connect(x),
    C.connect(x),
    D.connect(E),
    E.connect(T),
    T.connect(x),
    x.connect(b.effekter),
    w.connect(b.effekter),
    O.connect(k),
    k.connect(S),
    S.connect(b.musikk));
  for (let e of Object.values(b)) e.connect(a);
  let A = n(1),
    te = n(1);
  (te.connect(A), A.connect(b.omgivelser));
  let ne = {
      egen: ee,
      andre: C,
      ui: w,
      omgivelser: te,
      stille: te,
      musikk: O
    },
    j = {
      x: 0,
      y: 1.6,
      z: 0,
      rx: -1,
      rz: 0,
      fx: 0,
      fz: 1,
      px: 0,
      pz: 0,
      on: !1
    },
    re = () => !1;

  function M(e, t = 0.62, n = {}, r = 0.56, i = !1) {
    if (!e || !j.on) return ((n.pan = 0), (n.gain = 1), (n.lp = 2e4), (n.d = 0), n);
    let a = e.x - j.x,
      o = e.z - j.z,
      s = ((e.y ?? 1) - j.y) * 0.6,
      c = Math.hypot(a, o),
      l = Math.hypot(c, s),
      u = a * j.rx + o * j.rz,
      p = a * j.fx + o * j.fz,
      m = Math.min(1, c / 3.5),
      h = f / (f + t * Math.max(0, l - f)),
      g = 19e3 * Math.exp(-l / 42);
    if (p < 0 && !i) {
      let e = (-p / Math.max(c, 0.01)) * m;
      ((h *= 1 - 0.16 * e), (g *= 1 - 0.45 * e));
    }
    l > 2.5 && re(j.px, j.pz, e.x, e.z) && ((h *= r), (g = Math.min(g, 1300 * (r / 0.56) ** 2)));
    let _ = c < 0.05 ? 0 : u / c;
    return (
      (n.pan = Math.sign(_) * Math.abs(_) ** 0.72 * m * 0.92),
      (n.gain = h),
      (n.lp = d(g, 500, 2e4)),
      (n.d = l),
      n
    );
  }
  let N = new Set(),
    ie = new Map(),
    P = {
      started: 0,
      stolen: 0,
      dropped: 0,
      peak: 0
    },
    F = null,
    I = {};

  function L(e, t = 0.03) {
    if (e.dead) return;
    ((e.dead = !0), N.delete(e));
    let n = r();
    (e.g.gain.cancelScheduledValues(n), e.g.gain.setTargetAtTime(0, n, t / 3));
    try {
      e.src.stop(n + t * 1.6 + 0.01);
    } catch {}
  }

  function ae(e, t) {
    let n = t ? 32 : 26,
      i = 0,
      a = null,
      o = r();
    for (let e of N) {
      if (e.loop !== t || e.t0 > o + 0.5) continue;
      i++;
      let n = e.score - (t ? 0 : (o - e.t0) * 9);
      (!a || n < a.s) && (a = {
        s: n,
        v: e
      });
    }
    return i < n ? !0 : a.s >= e ? !1 : (P.stolen++, L(a.v), !0);
  }
  let oe = -1,
    se = 0,
    ce = 1,
    le = 0,
    ue = 0;
  return {
    ctx: e,
    bus: ne,
    vol: b,
    post: o,
    main: y,
    crowd: function(e) {
      ((_ = u(e <= 2 ? 2.5 : e <= 4 ? 0.9 : 0)), y());
    },
    wet: T,
    kind: c,
    limiter: s,
    voices: N,
    stat: P,
    listener: function(e, t, n, r, i = e, a = n) {
      let o = Math.sin(r),
        s = Math.cos(r);
      ((j.x = e),
        (j.y = t),
        (j.z = n),
        (j.fx = o),
        (j.fz = s),
        (j.rx = -s),
        (j.rz = o),
        (j.px = i),
        (j.pz = a),
        (j.on = !0));
    },
    place: M,
    play: function(t) {
      let i = r(),
        a = i + Math.max(0, t.when ?? 0),
        o = !!t.loop,
        s = t.own ? M(null, 1, I) : M(t.follow?.() ?? t.pos, t.roll, I, t.veil, t.threat),
        c = u(t.gain ?? 0) * s.gain,
        l = (t.prio ?? 1) * 9 + 20 * Math.log10(u(t.full ?? t.gain ?? 0) * s.gain + 1e-4);
      if (!o && c < 0.012) return (P.dropped++, null);
      if (!o) {
        let e = t.name,
          n = ie.get(e);
        if (n && Math.abs(a - n.when) < (t.minGap ?? 0.035) && !t.stack) {
          if (c <= n.g * 1.05 || n.v.dead) return (P.dropped++, null);
          L(n.v, 0.008);
        }
      }
      if (!ae(l, o)) return (P.dropped++, null);
      let d = e.createBufferSource(),
        f = n(0),
        p = e.createStereoPanner(),
        m = e.createBiquadFilter(),
        h = n(0);
      ((d.buffer = t.buffer),
        (d.playbackRate.value = t.rate ?? 1),
        (m.type = `lowpass`),
        (m.Q.value = 0.3),
        (m.frequency.value = Math.min(s.lp, t.lp ?? 2e4)),
        (p.pan.value = s.pan),
        d.connect(m),
        m.connect(f),
        f.connect(p),
        p.connect(ne[t.bus ?? `andre`]));
      let g = t.send ?? 0.22;
      g > 0 && (p.connect(h), h.connect(D), (h.gain.value = g * (0.6 + (1.7 * s.d) / (s.d + 11))));
      let _ = t.fadeIn ?? 0;
      _ > 0 ?
        (f.gain.setValueAtTime(0, a), f.gain.linearRampToValueAtTime(c, a + _)) :
        f.gain.setValueAtTime(c, Math.max(0, a - 0.001));
      let v = Math.max(0, t.offset ?? 0);
      o
        ?
        ((d.loop = !0),
          (d.loopStart = t.loop.s),
          (d.loopEnd = t.loop.e),
          d.start(a, t.loop.s + (t.offset ?? Math.random()) * (t.loop.e - t.loop.s))) :
        d.start(a, v);
      let y = {
        src: d,
        g: f,
        pan: p,
        lp: m,
        send: h,
        loop: o,
        score: l,
        t0: a,
        name: t.name,
        o: t,
        base: t.gain ?? 0,
        tilt: 1,
        cut: t.lp ?? 2e4,
        dead: !1,
        end: o ? 1 / 0 : a + (t.buffer.duration - v) / (t.rate ?? 1),
      };
      ((d.onended = () => {
          ((y.dead = !0), N.delete(y), m.disconnect(), f.disconnect(), p.disconnect(), h.disconnect());
        }),
        N.add(y),
        P.started++,
        o || ie.set(t.name, {
          when: a,
          g: c,
          v: y
        }));
      let b = 0;
      for (let e of N) e.t0 <= i + 0.05 && b++;
      return (
        (P.peak = Math.max(P.peak, b)),
        F?.(y, c, s, a),
        (y.stop = (e = 0.08) => L(y, e)),
        (y.setRate = (e, t = 0.05) => d.playbackRate.setTargetAtTime(e, r(), t)),
        (y.setLevel = (e) => {
          y.base = e;
        }),
        (y.setCut = (e) => {
          y.cut = e;
        }),
        y
      );
    },
    move: function() {
      let e = r();
      if (e - oe < 0.03) return;
      let t = Math.min(0.2, e - oe);
      oe = e;
      for (let n of N) {
        if ((!n.loop && !n.o.follow) || n.dead) continue;
        let r = n.o.own ? null : (n.o.follow?.() ?? n.o.pos),
          i = M(r, n.o.roll, I, n.o.veil, n.o.threat),
          a = 0.045;
        if (
          !(n.o.fadeIn && e < n.t0 + n.o.fadeIn + 0.03) &&
          (n.g.gain.setTargetAtTime(u(n.base) * i.gain, e, a),
            n.pan.pan.setTargetAtTime(i.pan, e, a),
            n.lp.frequency.setTargetAtTime(Math.min(i.lp, n.cut), e, a * 1.5),
            n.o.doppler && r)
        ) {
          let r = Math.max(0.1, i.d),
            a = n.pd === void 0 ? 0 : (r - n.pd) / t;
          ((n.pd = r),
            n.src.playbackRate.setTargetAtTime(
              (n.o.rate ?? 1) * d(1 - (a * n.o.doppler) / 343, 0.8, 1.25),
              e,
              0.05,
            ));
        }
      }
    },
    duckMusic: function(e, t = 0.4, n = 0.7) {
      let i = r(),
        a = u(-e);
      (i < se && a > ce) ||
      ((ce = a),
        (se = i + t),
        O.gain.cancelScheduledValues(i),
        O.gain.setTargetAtTime(a, i, 0.025),
        O.gain.setTargetAtTime(1, i + t, n / 2.2));
    },
    focus: function(e = 2.5, t = 0.12) {
      let n = r();
      (n < le && e <= ue + 0.5) ||
      ((le = n + t),
        (ue = e),
        C.gain.cancelScheduledValues(n),
        C.gain.setTargetAtTime(u(-e), n, 0.008),
        C.gain.setTargetAtTime(1, n + t, 0.12));
    },
    stopAll: function(e = 0.2, t = () => !1) {
      for (let n of [...N]) t(n) || L(n, e);
    },
    L: j,
    musLp: k,
    ramp: i,
    lin: u,
    pause(e) {
      (i(x.gain, +!e, e ? 0.09 : 0.06), i(A.gain, e ? 0.45 : 1, 0.25), i(S.gain, e ? 0.6 : 1, 0.25));
    },
    set occluded(e) {
      re = e;
    },
    set onVoice(e) {
      F = e;
    },
  };
}
var _ = `/assets/`,
  v = [`kjerne`, `lokker`, `magi`, `evner`, `sted`];

function y(e, {
  onReady: t,
  owners: n = new Map()
} = {}) {
  let r = new Map(),
    i = new Map(),
    a = new Map(),
    o = {
      f: Math.random
    },
    s = null,
    c = new Set(),
    l = async (e) => {
        let t = await fetch(_ + e, {
          priority: `low`
        });
        if (!t.ok) throw Error(`${e}: ${t.status}`);
        return t;
      },
      u = new Map(),
      d = new Map(),
      f = new Set(),
      p = null,
      m = [],
      h = (e) => {
        let t = n.get(e);
        return !t || p === `alle` || !!p?.some((e) => t.has(e));
      },
      g = async (t) => {
        let n = await u.get(t[0]);
        return e.decodeAudioData(n.slice(t[1], t[1] + t[2]));
      };

  function y(e) {
    if (r.has(e) || i.has(e)) return Promise.resolve();
    if (d.has(e)) return d.get(e);
    let t = s.klipp[e],
      n = s.lokker[e];
    if (!t && !n) return Promise.resolve();
    let a = (
      t ?
      Promise.all(t.map(async (e, t) => ({
        buffer: await g(e),
        on: e[4],
        i: t
      }))).then((t) => {
        r.set(e, t);
      }) :
      g(n).then((t) => {
        i.set(e, {
          buffer: t,
          s: n[4],
          e: n[5]
        });
      })
    ).finally(() => d.delete(e));
    return (d.set(e, a), a);
  }
  let b = (e) => [
    ...Object.entries(s.klipp).filter(([, t]) => t[0][0] === e),
    ...Object.entries(s.lokker).filter(([, t]) => t[0] === e),
  ].map(([e]) => e);
  async function x(e) {
    let t = 0;
    await Promise.all(
      Array.from({
        length: 6
      }, async () => {
        for (; t < e.length;) await y(e[t++]);
      }),
    );
  }
  let S = (async () => {
    s = await (await l(`sfx/bank.json?v=2`)).json();
    for (let e of b(`kjerne`)) n.delete(e);
    for (let e of v)
      u.set(
        e,
        l(`sfx/${e}.bank`).then((e) => e.arrayBuffer()),
      );
    for (let e of v)(await u.get(e), await x(b(e).filter((e) => !n.has(e))), c.add(e), t?.(e));
  })();
  return (
    S.catch((e) => console.warn(`Lydene kunne ikke lastes`, e)), {
      ready: S,
      use: async function(e) {
        ((p = e), await S);
        let t = [...Object.keys(s.klipp), ...Object.keys(s.lokker)];
        if (p === e) {
          for (let e of m) h(e) || (r.delete(e), i.delete(e), a.delete(e));
          ((m = t.filter((e) => n.has(e) && h(e))), await x(m));
        }
      },
      got: c,
      missed: f,
      bag: a,
      pick: function(e) {
        let t = r.get(e);
        if (!t?.length)
          return (
            s?.klipp[e] || !s ?
            (f.add(e), s && y(e)) :
            f.has(e) || (f.add(e), console.warn(`Ukjent lyd`, e)),
            null
          );
        if (t.length === 1) return t[0];
        let n = a.get(e);
        if (!n || !n.rest.length) {
          let r = t.map((e, t) => t);
          for (let e = r.length - 1; e > 0; e--) {
            let t = Math.floor(o.f() * (e + 1));
            [r[e], r[t]] = [r[t], r[e]];
          }
          (n && r[r.length - 1] === n.last && r.unshift(r.pop()),
            (n = {
              rest: r,
              last: n?.last
            }),
            a.set(e, n));
        }
        return ((n.last = n.rest.pop()), t[n.last]);
      },
      clips: r,
      loops: i,
      rand: o,
      has: (e) => r.has(e),
      loop: (e) => {
        let t = i.get(e);
        return (!t && s && (f.add(e), y(e)), t ?? null);
      },
      get index() {
        return s;
      },
    }
  );
}
var b = `/assets/music/`,
  x = {
    meny: {
      gain: 1,
      fade: 2.2
    },
    forberedelse: {
      gain: 1,
      fade: 1.4
    },
    kamp: {
      gain: 0.52,
      fade: 0.05,
      out: 0.7
    },
    seier: {
      gain: 1.05,
      fade: 0.02,
      out: 0.35,
      once: !0
    },
    tap: {
      gain: 1.05,
      fade: 0.05,
      out: 0.6,
      once: !0
    },
  },
  S = {
    kamp1: `kamp1_slag`,
    kamp2: `kamp2_slag`
  };

function ee(e, t, n = Math.random) {
  let r = new Map(),
    i = new Map(),
    a = null,
    o = null,
    s = null,
    c = n() < 0.5 ? 0 : 1,
    l = 0,
    u = 0,
    d = 0,
    f = `startRendering` in e ? 9 : 2,
    p = (e) => (e === `kamp` ? (c % 2 ? `kamp2` : `kamp1`) : e),
    m = (e) => (
      r.has(e) ||
      r.set(
        e,
        fetch(`${b}${e}.ogg`, {
          priority: `low`
        }).then((t) => {
          if (!t.ok) throw Error(`${e}.ogg: ${t.status}`);
          return t.arrayBuffer();
        }),
      ),
      r.get(e)
    ),
    h = async () => (a ??= await fetch(b + `musikk.json?v=2`).then((e) => e.json()));
  async function g(t) {
    if (i.has(t)) {
      let e = i.get(t);
      return (i.delete(t), i.set(t, e), e);
    }
    let n = Promise.all(
      [t, S[t]].filter(Boolean).map((t) => m(t).then((t) => e.decodeAudioData(t.slice(0)))),
    );
    for (
      i.set(t, n),
      n.catch(() => {
        i.delete(t);
        for (let e of [t, S[t]]) r.delete(e);
      }); i.size > f;
    )
      i.delete(i.keys().next().value);
    return n;
  }
  let _ = (e) =>
    e < 0.12 ?
    0.1 :
    e < 0.5 ?
    0.1 + ((e - 0.12) / 0.38) * 0.9 :
    1 + Math.min(1, (e - 0.5) / 0.45) * 0.65;

  function v(t, n) {
    let r = e.currentTime;
    (t.g.gain.cancelScheduledValues(r), t.g.gain.setTargetAtTime(0, r, n / 3));
    for (let e of [t.src, t.slag?.src])
      try {
        e?.stop(r + n * 1.7 + 0.02);
      } catch {}
  }
  async function y(n) {
    if (n === o) return;
    (o === `kamp` && n !== `kamp` && c++, (o = n));
    let r = ++l,
      i = x[n];
    if ((clearTimeout(d), !i)) {
      s &&= (v(s, 1), null);
      return;
    }
    let a = p(n),
      f,
      b;
    (n === `forberedelse` && g(p(`kamp`)).catch(() => {}),
      n === `kamp` && (m(`seier`).catch(() => {}), m(`tap`).catch(() => {})));
    try {
      [f, b] = await Promise.all([g(a), h()]);
    } catch (e) {
      console.warn(`Musikken kunne ikke lastes`, e);
      return;
    }
    if (r !== l) return;
    let S = e.currentTime,
      ee = s;
    ee && v(ee, i.out ?? i.fade);
    let C = e.createGain(),
      w = f[0];
    C.connect(t.bus.musikk);
    let T = n === `meny` && !ee ? 0.15 : 0.02;
    (C.gain.setValueAtTime(0, S),
      C.gain.setValueAtTime(0, S + T),
      C.gain.linearRampToValueAtTime(i.gain, S + T + i.fade));
    let E = b[a],
      D = (t, n) => {
        let r = e.createBufferSource();
        return (
          (r.buffer = t),
          r.connect(n),
          !i.once && E?.e ?
          ((r.loop = !0), (r.loopStart = E.s), (r.loopEnd = E.e), r.start(S + T, E.s)) :
          r.start(S + T),
          r
        );
      },
      O = D(w, C),
      k = null;
    if (f[1]) {
      let t = e.createGain();
      ((t.gain.value = _(u)), t.connect(C), (k = {
        src: D(f[1], t),
        g: t
      }));
    }
    ((s = {
        src: O,
        g: C,
        slag: k,
        state: n,
        n: a,
        t0: S + T
      }),
      (O.onended = () => C.disconnect()),
      i.once &&
      (d = setTimeout(
        () => {
          o === n && ((o = null), y(`meny`));
        },
        w.duration * 1e3 + 900,
      )));
  }
  return {
    play: y,
    prefetch: (e) => Promise.all([e, S[e]].filter(Boolean).map((e) => m(e).catch(() => {}))),
    buffer: g,
    info: h,
    get state() {
      return o;
    },
    get current() {
      return s;
    },
    intensity(n, r) {
      u += (n - u) * (1 - Math.exp(-r / (n > u ? 0.6 : 3.5)));
      let i = o === `kamp` ? u : 1;
      return (
        s?.slag && s.slag.g.gain.setTargetAtTime(_(u), e.currentTime, 0.25),
        t.musLp.frequency.setTargetAtTime(
          1500 * (2e4 / 1500) ** Math.min(1, 0.45 + i * 0.6),
          e.currentTime,
          0.3,
        ),
        u
      );
    },
  };
}
var C = [
    [57.9, 4, -110.6],
    [-118, 6, 52],
    [128, 6, 58],
    [-42, 6, 126],
  ],
  w = {
    stottannringen: `assets/world/`,
    lovegarden: `assets/world2/`
  };
async function T({
  mixer: e,
  bank: t,
  rand: n = Math.random,
  arena: r = `stottannringen`
}) {
  let i = (e) =>
    fetch(`/` + e)
    .then((e) => (e.ok ? e.json() : null))
    .catch(() => null),
    a = null,
    o = !1,
    s = [],
    c = [],
    l = C,
    u = 0;
  async function d(e) {
    let t = ++u,
      n = w[e] ?? w.stottannringen,
      r = e === `lovegarden`,
      [d, f] = await Promise.all([i(n + `arena.json`), r ? null : i(n + `land.json`)]);
    return (
      t === u &&
      ((a = e),
        (o = r),
        (s = d?.fires ?? []),
        (c = d?.banners ?? []),
        (l = r ? [] : f?.falls?.length ? f.falls.map((e) => [e.x, (e.top + e.bottom) / 2, e.z]) : C),
        !0)
    );
  }
  await d(r);
  let f = [],
    p = !1,
    m = 3,
    h = 22,
    g = 1,
    _ = 1,
    v = e.L,
    y = (e, t) => [...e].sort((e, t) => Math.hypot(e.x - v.x, e.z - v.z) - Math.hypot(t.x - v.x, t.z - v.z))[t];

  function b(r, i, a) {
    let o = t.loop(r);
    if (!o) return;
    let s = e.play({
      name: r,
      buffer: o.buffer,
      loop: o,
      gain: i,
      bus: `omgivelser`,
      prio: 5,
      send: 0,
      fadeIn: 1.8,
      offset: n(),
      ...a,
    });
    return (s && f.push(s), s);
  }

  function x() {
    if (p || !t.got.has(`lokker`)) return;
    p = !0;
    let e =
      (e, t = 7) =>
      () => ({
        x: v.x + v.rx * e * t,
        y: 2,
        z: v.z + v.rz * e * t
      });
    if (o)
      (b(`amb_fjell`, -4, {
          follow: e(-1),
          roll: 0,
          offset: 0.1
        }),
        b(`amb_fjell`, -4, {
          follow: e(1),
          roll: 0,
          offset: 0.56,
          rate: 0.93
        }));
    else {
      (b(`amb_vind`, -5, {
          follow: e(-1),
          roll: 0,
          offset: 0.1
        }),
        b(`amb_vind`, -5, {
          follow: e(1),
          roll: 0,
          offset: 0.56,
          rate: 0.94
        }),
        b(`amb_gress`, -9, {
          follow: e(-1, 5),
          roll: 0,
          offset: 0.3
        }),
        b(`amb_gress`, -9, {
          follow: e(1, 5),
          roll: 0,
          offset: 0.8,
          rate: 1.05
        }));
      for (let e of [1, -1])
        b(`amb_klan`, -4, {
          pos: {
            x: 6 * e,
            y: 3,
            z: 54 * e
          },
          roll: 0.6,
          lp: 3200,
          rate: e > 0 ? 0.94 : 1.03,
        });
    }
    for (let [e, t] of l.slice(0, 3).entries())
      b(`amb_foss`, 1 + e * -1, {
        pos: {
          x: t[0],
          y: t[1],
          z: t[2]
        },
        roll: 0.55,
        lp: 2600,
        rate: 1 - e * 0.05,
      });
    for (let e = 0; e < 2 && s.length; e++)
      b(`amb_fyrfat`, 0, {
        follow: () => y(s, e),
        roll: 2.4,
        rate: e ? 0.93 : 1
      });
    for (let e = 0; e < (o ? 2 : 1) && c.length; e++)
      b(`amb_banner`, -5 - e * 2, {
        follow: () => y(c, e),
        roll: 1.7,
        rate: e ? 0.9 : 1
      });
  }

  function S(n, r, i, a) {
    let o = t.pick(n);
    o?.buffer &&
      e.play({
        name: n,
        buffer: o.buffer,
        gain: r,
        pos: i,
        bus: `omgivelser`,
        prio: 0,
        send: 0.3,
        roll: 0.5,
        ...a,
      });
  }
  return {
    start: x,
    get started() {
      return p;
    },
    get arena() {
      return a;
    },
    async set(e) {
      if (e !== a && w[e] && (await d(e))) {
        for (let e of f.splice(0)) e.stop?.(0.6);
        p && ((p = !1), x());
      }
    },
    crowd(e, t, n, r = 0) {
      for (let i of [-1, 1])
        S(
          e,
          n + (i < 0 ? 0 : -1.5), {
            x: 9 * i,
            y: 4,
            z: (t === 0 ? 1 : -1) * 47
          }, {
            when: r + (i > 0 ? 0.09 : 0),
            stack: !0,
            prio: 2,
            roll: 0.3,
            rate: i < 0 ? 0.97 : 1.02,
            send: 0.35,
          },
        );
    },
    update(t, r) {
      if (p) {
        if (
          ((g += ((r ? 0.66 : 1) - g) * Math.min(1, t / 2)),
            Math.abs(g - _) > 0.01 &&
            ((_ = g), e.bus.stille.gain.setTargetAtTime(g, e.ctx.currentTime, 0.1)),
            (m -= t) < 0)
        ) {
          m = o ? 1e9 : 5 + n() * 14;
          let e = n() * 6.283,
            t = 30 + n() * 30;
          !r &&
            !o &&
            S(
              `fugl`,
              -12 + n() * 4, {
                x: Math.sin(e) * t,
                y: 9,
                z: Math.cos(e) * t
              }, {
                rate: 0.92 + n() * 0.2,
                lp: 6500
              },
            );
        }
        if ((h -= t) < 0) {
          h = (o ? 25 : 45) + n() * 60;
          let e = n() * 6.283;
          S(
            `orn`,
            -12, {
              x: Math.sin(e) * 55,
              y: 35,
              z: Math.cos(e) * 55
            }, {
              rate: 0.95,
              send: 0.5,
              lp: 5200
            },
          );
        }
        return g;
      }
    },
  };
}
var E = {
    'orc-warrior': {
      weapon: `oks`,
      voice: `ork`,
      vRate: 0.87,
      foot: `tung`,
      stride: 2.35,
      step: -11,
      rate: 0.94,
      armour: 0.35,
      grip: `grep_oks`,
      drakt: [`drakt_laer`, -19, 0.92],
      hale: [`hale_laer`, 0, 0.95],
    },
    'orc-shaman': {
      weapon: `kolle`,
      voice: `orkkvinne`,
      vRate: 1.13,
      foot: `tung`,
      stride: 2.2,
      step: -13,
      rate: 1.03,
      armour: 0,
      grip: `grep_kolle`,
      drakt: [`drakt_perler`, -16, 1],
      hale: [`hale_bein`, -2, 1],
    },
    'undead-rogue': {
      weapon: `dolk`,
      voice: `vandod`,
      vRate: 0.95,
      foot: `lett`,
      stride: 2.1,
      step: -17,
      rate: 0.95,
      armour: 0,
      grip: `grep_dolk`,
      drakt: [`drakt_laer`, -34, 1.2],
      hale: [`hale_laer`, -2, 1.15],
    },
    'gnome-mage': {
      weapon: `stav`,
      voice: `gnom`,
      vRate: 1.2,
      foot: `lett`,
      stride: 1.45,
      step: -16,
      rate: 1.18,
      armour: 0,
      grip: `grep_stav`,
      drakt: [`drakt_kappe`, -21, 1.1],
      hale: [`hale_kappe`, -1, 1.1],
    },
    'human-paladin': {
      weapon: `hammer`,
      voice: `menneske`,
      vRate: 0.95,
      foot: `tung`,
      stride: 2.2,
      step: -12,
      rate: 1,
      armour: 1,
      grip: `grep_hammer`,
      drakt: [`drakt_plate`, -17, 1],
      hale: [`hale_plate`, 0, 1],
    },
  },
  D = {
    oks: [`drag_tung`, -6, 1],
    dolk: [`drag_lett`, -9, 1],
    hammer: [`drag_tung`, -6, 0.94],
    kolle: [`drag_tung`, -7, 1.1],
    stav: [`drag_tung`, -11, 1.3],
  },
  O = {
    oks: {
      flesh: [`hugg_oks_laer`, 0, 1],
      steel: [`hugg_oks_stal`, 0, 1]
    },
    dolk: {
      flesh: [`hugg_dolk_laer`, -2, 1],
      steel: [`hugg_dolk_stal`, -3, 1]
    },
    hammer: {
      flesh: [`hugg_hammer_laer`, 0, 1],
      steel: [`hugg_hammer_stal`, 0, 1]
    },
    kolle: {
      flesh: [`hugg_kolle_laer`, 0, 1],
      steel: [`hugg_kolle_stal`, 0, 1]
    },
    stav: {
      flesh: [`hugg_kolle_laer`, -5, 1.25],
      steel: [`hugg_kolle_stal`, -5, 1.25]
    },
  },
  k = {
    auto: {
      base: -7
    },
    hogg: {
      base: 0,
      add: [
        [`treff_spark`, -6, 0.8],
        [`treff_nadestot`, -8, 1.05],
      ],
      voice: 0.75,
      big: 1,
    },
    storm: {
      base: null,
      add: [
        [`treff_storm`, 1, 1]
      ],
      big: 2
    },
    virvel: {
      base: -3,
      tyngde: -6,
      hale: !1
    },
    knekk: {
      base: -11,
      add: [
        [`treff_knekk`, 1, 1]
      ],
      tyngde: !1,
      voice: 0.3
    },
    nadestot: {
      base: -7,
      add: [
        [`treff_nadestot`, 4, 1]
      ],
      tyngde: -7,
      voice: 1,
      vBig: !0,
      big: 2
    },
    sprekk: {
      base: -4,
      add: [
        [`sprekk`, 1.5, 1]
      ],
      voice: 0.9,
      vBig: !0,
      big: 1
    },
    nevestot: {
      base: null,
      add: [
        [`treff_neve`, 0, 1]
      ],
      tyngde: -9,
      voice: 0.5,
      whoosh: [`drag_lett`, -8, 0.8],
    },
    blodhogg: {
      base: -9,
      add: [
        [`blodhogg`, 0, 1]
      ],
      tyngde: -8,
      voice: 0.4,
      whoosh: [`drag_lett`, -14, 0.85],
    },
    seiershogg: {
      base: -2,
      add: [
        [`seiershogg`, 1, 1]
      ],
      voice: 0.9,
      big: 1
    },
    bakhold: {
      base: null,
      add: [
        [`treff_bakhold`, 2, 1],
        [`treff_spark`, -8, 0.95],
      ],
      tyngde: -5,
      voice: 0.7,
      vBig: !0,
      big: 1,
    },
    nattsnitt: {
      base: -4,
      add: [
        [`treff_nattsnitt`, -4, 1]
      ],
      voice: 0.2
    },
    innvollsstikk: {
      base: -6,
      add: [
        [`treff_innvoll`, 2, 0.97]
      ],
      tyngde: -6,
      voice: 0.7,
      big: 1
    },
    nyrestot: {
      base: -13,
      add: [
        [`treff_nyrestot`, 2, 1]
      ],
      voice: 0.4
    },
    strupegrep: {
      base: -8,
      add: [
        [`strupegrep`, 0.5, 1]
      ],
      voice: 0.2
    },
    spark: {
      base: null,
      add: [
        [`treff_spark`, -1, 1.05],
        [`treff_neve`, -5, 1],
      ],
      voice: 0.4,
      whoosh: [`drag_tung`, -9, 1.25],
    },
    blodspor: {
      base: -14,
      add: [
        [`blodspor`, 0.5, 1]
      ],
      tyngde: !1,
      voice: 0.5
    },
    oregrep: {
      base: null,
      voice: 0.3,
      whoosh: [`drag_lett`, -10, 0.85]
    },
    avvaepning: {
      base: null,
      voice: 0.8,
      whoosh: [`drag_tung`, -6, 1.1]
    },
    bladvirvel: {
      base: -6,
      tyngde: -6,
      hale: !1
    },
    korsslag: {
      base: 1,
      add: [
        [`treff_spark`, -5, 0.9],
        [`lag_hellig`, -14, 1],
      ],
      voice: 0.7,
      big: 1,
    },
    lysvirvel: {
      base: -6,
      tyngde: -6,
      hale: !1
    },
  },
  A = {
    brytfri: {
      out: [
        [`fri`, 3, 1]
      ],
      voice: 1,
      vBig: !0,
      big: 1,
      tell: !0
    },
    storm: {
      out: []
    },
    steinhud: {
      out: [
        [`slipp_steinhud`, 0, 1]
      ],
      voice: 0.7,
      vBig: !0,
      tell: !0
    },
    krigsbrol: {
      out: [
        [`krigsbrol`, 4, 1]
      ],
      big: 2,
      tell: !0
    },
    skjelvslag: {
      out: [],
      slam: [
        [`skjelvslag`, 4, 1]
      ],
      voice: 1,
      vBig: !0,
      big: 2
    },
    krigsrus: {
      storm: !0,
      big: 2
    },
    kastoks: {
      out: [],
      shot: [`kastoks_ut`, -4, 1],
      fly: [`reise_oks`, -1, 1],
      hit: [
        [`kastoks_treff`, 0, 1]
      ],
      voice: 0.6,
    },
    jordtramp: {
      out: [],
      slam: [
        [`jordtramp`, 2, 1]
      ],
      whoosh: [`drag_lett`, -30, 0.8],
      voice: 0.5,
      big: 1,
    },
    kjempesprang: {
      out: [
        [`sprang_opp`, 0, 1]
      ],
      voice: 1,
      vBig: !0,
      down: [
        [`sprang_ned`, 4, 1]
      ],
      big: 1,
    },
    dekkvenn: {
      out: []
    },
    speilvern: {
      out: [
        [`speilvern`, 1, 1]
      ],
      tell: !0
    },
    oksevern: {
      out: [
        [`oksevern`, 0, 1]
      ],
      voice: 0.6,
      tell: !0
    },
    jernvilje: {
      out: [
        [`jernvilje`, 0, 1]
      ],
      voice: 0.8,
      vBig: !0,
      tell: !0
    },
    samlingsrop: {
      out: [
        [`samlingsrop`, 2, 1]
      ],
      big: 1,
      tell: !0
    },
    krigsbanner: {
      out: [
        [`krigsbanner`, 1, 1]
      ],
      big: 1
    },
    lynbolt: {
      cast: [`kast_lyn`, 0, 1],
      out: [
        [`slipp_lynbolt`, -4, 1.06]
      ],
      fly: [`reise_lyn`, -2],
      hit: [
        [`treff_lynbolt`, 1, 1]
      ],
    },
    kjedelyn: {
      cast: [`kast_kjedelyn`, 0, 1],
      out: [
        [`slipp_lynbolt`, -4, 0.95]
      ],
      hit: [
        [`treff_kjedelyn`, 0, 1],
        [`treff_lynbolt`, -5, 1.12],
      ],
    },
    froststot: {
      out: [],
      hit: [
        [`treff_froststot`, 1, 1]
      ]
    },
    vindstot: {
      out: [
        [`treff_vindstot`, 0, 1]
      ],
      outAt: `mid`
    },
    helbredelse: {
      cast: [`kast_naturheal`, 1, 1],
      out: [],
      heal: [
        [`treff_naturheal`, 0, 1],
        [`slipp_andelop`, -8, 1.15],
      ],
    },
    livstotem: {
      out: [
        [`slipp_livstotem`, 1, 1]
      ]
    },
    tordenbrak: {
      out: [],
      slam: [
        [`slipp_tordenbrak`, 3, 1],
        [`treff_storm`, -4, 0.85],
      ],
      voice: 0.8,
      vBig: !0,
      hit: [
        [`hugg_kolle_laer`, -8, 0.85]
      ],
      big: 2,
    },
    andelop: {
      out: [
        [`slipp_andelop`, 0, 1]
      ]
    },
    jordskjold: {
      out: [
        [`jordskjold`, 1, 1]
      ],
      outAt: `dst`,
      tell: !0,
      heal: [
        [`treff_naturheal`, -10, 1.2]
      ],
    },
    forheks: {
      cast: [`kast_forheks`, 1, 1],
      out: []
    },
    stormand: {
      storm: !0,
      big: 2
    },
    flammestot: {
      out: [],
      hit: [
        [`flammestot`, 0.5, 1]
      ]
    },
    lavaskudd: {
      cast: [`kast_lava`, 1, 1],
      out: [
        [`lava_ut`, -2, 1]
      ],
      fly: [`reise_lava`, -1],
      hit: [
        [`lava_treff`, 2, 1]
      ],
      big: 1,
    },
    livsbolge: {
      out: [],
      heal: [
        [`livsbolge`, -1, 1]
      ]
    },
    kjedehjelp: {
      cast: [`kast_naturheal`, 1, 1.1],
      out: [
        [`kjedehjelp`, 0, 1]
      ],
      outAt: `dst`,
      heal: [
        [`treff_naturheal`, -9, 1.15]
      ],
    },
    forfedre: {
      out: [
        [`forfedre`, 0, 1]
      ]
    },
    rens: {
      out: [
        [`rens`, 0, 1]
      ],
      outAt: `dst`
    },
    utrensk: {
      out: [
        [`utrensk`, 0, 1]
      ],
      outAt: `dst`
    },
    lenketotem: {
      out: [
        [`lenketotem`, 0, 1]
      ]
    },
    vekketotem: {
      out: [
        [`vekketotem`, 0, 1]
      ]
    },
    slukertotem: {
      out: [
        [`slukertotem`, 1, 1]
      ],
      tell: !0
    },
    rotgrep: {
      out: []
    },
    andeskall: {
      out: [
        [`andeskall`, 1, 1]
      ],
      tell: !0
    },
    snik: {
      out: [
        [`slipp_skygge`, -4, 1]
      ],
      quiet: !0
    },
    skyggesteg: {
      out: []
    },
    unnvik: {
      out: [
        [`unnvik`, -3, 0.85],
        [`slipp_skygge`, -9, 1.2],
      ],
      tell: !0,
    },
    forsvinn: {
      out: [
        [`slipp_forsvinn`, 1, 1]
      ],
      tell: !0
    },
    oyestov: {
      out: [
        [`drag_lett`, -10, 0.8]
      ]
    },
    nattenstime: {
      storm: !0,
      big: 2
    },
    kastedolk: {
      out: [],
      shot: [`kastedolk_ut`, -7, 1],
      fly: [`reise_kniv`, -9, 1],
      hit: [
        [`treff_kastedolk`, 0, 1]
      ],
    },
    dvaletak: {
      out: []
    },
    bladrytme: {
      out: [
        [`bladrytme`, -1, 1]
      ]
    },
    sargift: {
      out: [
        [`sargift`, -1, 1]
      ]
    },
    bladvirvel: {
      out: [],
      slam: [
        [`bladvirvel`, 1, 1]
      ],
      voice: 0.4
    },
    kvikkfot: {
      out: [
        [`kvikkfot`, -1, 1]
      ]
    },
    skyggekappe: {
      out: [
        [`skyggekappe`, 1, 1, 0, 0.2]
      ],
      tell: !0
    },
    roykteppe: {
      out: [
        [`roykteppe`, 2, 1]
      ],
      big: 1
    },
    blodeliksir: {
      out: [
        [`blodeliksir`, -2, 1]
      ]
    },
    frostbolt: {
      cast: [`kast_frost`, 1, 1],
      out: [
        [`slipp_frostbolt`, -4, 1]
      ],
      fly: [`reise_frost`, -4],
      hit: [
        [`treff_frostbolt`, 0.5, 1]
      ],
    },
    ildkule: {
      cast: [`kast_ild`, 1, 1],
      out: [
        [`slipp_ildkule`, -2, 1]
      ],
      fly: [`reise_ild`, 0],
      hit: [
        [`treff_ildkule`, 2, 1],
        [`treff_spark`, -7, 0.75],
      ],
      big: 1,
    },
    frostnova: {
      out: [
        [`slipp_frostnova`, 2, 1]
      ],
      big: 1
    },
    glimt: {
      out: []
    },
    isfengsel: {
      cast: [`kast_isfengsel`, 1, 1],
      out: []
    },
    motformel: {
      out: [
        [`treff_motformel`, 0, 1]
      ],
      outAt: `dst`
    },
    arkanstorm: {
      cast: [`kast_arkan`, 0, 1],
      fly: [`reise_arkan`, -7],
      shot: [`slipp_arkan`, -5, 1.08],
      hit: [
        [`treff_arkan`, -1.5, 1.04]
      ],
    },
    isblokk: {
      out: [
        [`slipp_isblokk`, 1, 1]
      ],
      tell: !0
    },
    meteor: {
      cast: [`kast_meteor`, 1, 1],
      out: [
        [`slipp_meteor`, -4, 1]
      ],
      impact: [
        [`treff_meteor`, 6, 1],
        [`krit2`, 0, 0.8],
      ],
    },
    isbarriere: {
      out: [
        [`isbarriere`, 0, 1]
      ],
      tell: !0
    },
    dragepust: {
      out: [
        [`dragepust`, 2, 1, 0.05]
      ],
      voice: 0.3,
      big: 1
    },
    arkanglod: {
      storm: !0,
      big: 2
    },
    forvandling: {
      cast: [`kast_vrien`, 1, 1],
      out: []
    },
    isspyd: {
      out: [],
      shot: [`isspyd_ut`, -5, 1],
      fly: [`reise_frost`, -9, 1.2],
      hit: [
        [`isspyd_treff`, 0, 1]
      ],
    },
    flammesmell: {
      out: [],
      hit: [
        [`flammesmell`, 1.5, 1]
      ],
      big: 1
    },
    brennmerke: {
      out: []
    },
    iskjegle: {
      out: [],
      slam: [
        [`iskjegle`, 2, 1]
      ],
      voice: 0.4
    },
    frostring: {
      out: [
        [`frostring`, 1, 1]
      ],
      outAt: `ground`
    },
    magirover: {
      out: [
        [`magirover`, 0, 1, 0, 0.22]
      ],
      outAt: `dst`
    },
    losne: {
      out: [
        [`losne`, 0, 1]
      ],
      outAt: `dst`
    },
    tilbakespoling: {
      out: [
        [`tilbakespoling`, 1, 1, 0, 0.4]
      ]
    },
    speilbilder: {
      out: [
        [`speilbilder`, 0, 1]
      ],
      tell: !0
    },
    nykraft: {
      cast: [`kast_nykraft`, -3, 1],
      out: [],
      done: [
        [`nykraft`, -4, 1]
      ]
    },
    lysdom: {
      out: [
        [`drag_tung`, -11, 1.1]
      ],
      hit: [
        [`treff_lysdom`, 0.5, 1],
        [`lag_hellig`, -10, 0.9],
      ],
    },
    helliglys: {
      cast: [`kast_hellig`, 1, 1],
      out: [],
      heal: [
        [`treff_helliglys`, 1, 1]
      ]
    },
    lysglimt: {
      cast: [`kast_lysglimt`, 1, 1],
      out: [],
      heal: [
        [`treff_lysglimt`, 0, 1]
      ]
    },
    rettferdshammer: {
      out: [
        [`drag_tung`, -8, 1]
      ],
      land: [
        [`treff_rettferd`, 1, 1],
        [`hugg_hammer_stal`, -4, 0.9],
      ],
    },
    gudeskjold: {
      out: [
        [`slipp_gudeskjold`, 2, 1]
      ],
      voice: 0.6,
      vBig: !0,
      tell: !0
    },
    frihet: {
      out: [
        [`slipp_frihet`, -4, 0.94],
        [`lag_hellig`, -8, 1.1],
      ],
      outAt: `dst`,
    },
    innvigelse: {
      out: [
        [`slipp_innvigelse`, 1, 1]
      ]
    },
    skjoldkast: {
      out: [],
      shot: [`slipp_skjoldkast`, -3, 1],
      fly: [`reise_skjold`, -6],
      hit: [
        [`treff_skjold`, 0, 1.03],
        [`tyngde_lett`, -4, 1],
      ],
    },
    anger: {
      cast: [`kast_anger`, 1, 1],
      out: []
    },
    gyllenvrede: {
      storm: !0,
      big: 2
    },
    vernendehand: {
      out: [
        [`vernendehand`, 1, 1]
      ],
      outAt: `dst`,
      tell: !0
    },
    lyspil: {
      out: [],
      shot: [`lyspil_ut`, -5, 1],
      fly: [`reise_lys`, -7],
      hit: [
        [`lyspil_treff`, 0, 1]
      ],
    },
    vredeshammer: {
      out: [],
      shot: [`vredes_ut`, -3, 1],
      fly: [`reise_skjold`, -5, 0.8],
      hit: [
        [`vredes_treff`, 2, 1]
      ],
      voice: 0.6,
      vBig: !0,
      big: 1,
    },
    lysvirvel: {
      out: [],
      slam: [
        [`lysvirvel`, 1, 1]
      ],
      voice: 0.5
    },
    ridderspore: {
      out: [
        [`ridderspore`, 0, 1]
      ]
    },
    blendendelys: {
      out: [],
      slam: [
        [`blendendelys`, 2, 1]
      ],
      voice: 0.6,
      big: 1
    },
    rensendelys: {
      out: [
        [`rensendelys`, 0, 1]
      ],
      outAt: `dst`
    },
    offerhand: {
      out: [
        [`offerhand`, 1, 1]
      ],
      outAt: `dst`,
      tell: !0
    },
    vernesirkel: {
      out: [
        [`vernesirkel`, 1, 1]
      ],
      big: 1,
      tell: !0
    },
    helligskjerm: {
      out: [
        [`helligskjerm`, 0, 1]
      ],
      tell: !0
    },
    lysband: {
      out: [
        [`lysband`, -1, 1]
      ],
      outAt: `dst`
    },
    sistehap: {
      out: [],
      heal: [
        [`sistehap`, 3, 1]
      ],
      big: 2,
      voice: 1,
      vBig: !0,
      tell: !0
    },
  },
  te = {
    livstotem: [`sone_livstotem`, -7],
    innvigelse: [`sone_innvigelse`, -5],
    meteor: [`sone_brann`, -1],
    krigsbanner: [`sone_banner`, -9],
    lenketotem: [`sone_lenker`, -7],
    vekketotem: [`sone_vekke`, -7],
    slukertotem: [`sone_sluker`, -6],
    roykteppe: [`sone_royk`, -8],
    vernesirkel: [`sone_sirkel`, -7],
    frostring: [`aura_is`, -10],
  },
  ne = new Set([`livstotem`, `krigsbanner`, `lenketotem`, `vekketotem`, `slukertotem`]),
  j = {
    krigsrus: [`lokke_krigsrus`, -8],
    stormand: [`lokke_stormand`, -10],
    nattenstime: [`lokke_nattenstime`, -8],
    arkanglod: [`lokke_arkanglod`, -11],
    gyllenvrede: [`lokke_gyllenvrede`, -9],
  },
  re = {
    storm: {
      on: [
        [`lammet`, -4, 1]
      ]
    },
    bakhold: {
      on: [
        [`lammet`, -3, 0.95]
      ]
    },
    nyrestot: {
      on: [
        [`lammet`, -5, 1.08]
      ]
    },
    rettferdshammer: {
      on: [
        [`lammet`, -6, 0.92]
      ]
    },
    skjelvslag: {
      on: [
        [`lammet`, -4, 0.9]
      ]
    },
    krigsbrol: {
      loop: [`aura_frykt`, -10],
      mine: !0
    },
    steinhud: {
      off: [
        [`treff_stein`, -5, 0.8]
      ]
    },
    gift: {
      on: [
        [`gift`, -10, 1]
      ],
      once: !0
    },
    ildkule: {
      loop: [`sone_brann`, -11]
    },
    flammestot: {
      loop: [`aura_brann`, -9]
    },
    brennmerke: {
      on: [
        [`brennmerke`, -1, 1]
      ],
      loop: [`aura_brann`, -12]
    },
    frostnova: {
      on: [
        [`treff_froststot`, -10, 0.95]
      ],
      off: [
        [`brudd_is`, -10, 1.15]
      ],
      broken: [
        [`brudd_is`, -4, 1.1]
      ],
    },
    frostring: {
      on: [
        [`treff_froststot`, -3, 0.9],
        [`brudd_is`, -9, 0.8],
      ],
      off: [
        [`brudd_is`, -10, 1.1]
      ],
      broken: [
        [`brudd_is`, -4, 1.05]
      ],
    },
    isfengsel: {
      on: [
        [`treff_isfengsel`, 1.5, 1]
      ],
      loop: [`aura_is`, -8],
      off: [
        [`brudd_is`, -2, 1]
      ],
      broken: [
        [`brudd_is`, 1, 1]
      ],
    },
    isblokk: {
      loop: [`aura_is`, -6],
      off: [
        [`brudd_is`, 1, 0.9]
      ]
    },
    isbarriere: {
      off: [
        [`brudd_is`, -8, 1.2]
      ],
      broken: [
        [`brudd_is`, -1, 1.08]
      ]
    },
    jordskjold: {
      off: [
        [`treff_stein`, -6, 0.9]
      ],
      broken: [
        [`treff_stein`, -1, 0.8],
        [`tyngde_lett`, -4, 1],
      ],
    },
    gudeskjold: {
      loop: [`aura_gudeskjold`, -5],
      off: [
        [`lag_hellig`, -8, 0.8]
      ]
    },
    vernendehand: {
      loop: [`aura_gudeskjold`, -10]
    },
    helligskjerm: {
      off: [
        [`lag_hellig`, -12, 0.8]
      ]
    },
    skjoldkast: {
      on: [
        [`demp`, -5, 1]
      ]
    },
    strupegrep: {
      on: [
        [`demp`, -9, 1.1]
      ]
    },
    forheks: {
      on: [
        [`forheks`, 1, 1]
      ],
      off: [
        [`losne`, -9, 0.8]
      ]
    },
    oyestov: {
      on: [
        [`oyestov`, 1, 1]
      ]
    },
    dvaletak: {
      on: [
        [`dvaletak`, 0.5, 1]
      ]
    },
    oregrep: {
      on: [
        [`oregrep`, 0, 1]
      ]
    },
    anger: {
      on: [
        [`anger_land`, 1, 1]
      ]
    },
    rotgrep: {
      on: [
        [`rotgrep`, 1, 1]
      ],
      off: [
        [`totem_knekk`, -10, 1.2]
      ]
    },
    avvaepning: {
      on: [
        [`avvaepning`, 1, 1]
      ]
    },
    dekkvenn: {
      on: [
        [`dekkvenn`, 0, 1]
      ]
    },
    forvandling: {
      on: [
        [`forvandling`, 2, 1]
      ],
      off: [
        [`losne`, -5, 0.9]
      ]
    },
    andelop: {
      loop: [`aura_fart`, -11]
    },
    skyggesteg: {
      loop: [`aura_fart`, -15]
    },
    frihet: {
      loop: [`aura_fart`, -15]
    },
    kvikkfot: {
      loop: [`aura_fart`, -11]
    },
    ridderspore: {
      loop: [`aura_fart`, -12]
    },
    snik: {
      loop: [`aura_snik`, -9],
      mine: !0
    },
  },
  M = [
    `treff_absorb`,
    `treff_stein`,
    `slipp_glimt`,
    `slipp_skyggesteg`,
    `slipp_skygge`,
    `lag_hellig`,
    `treff_naturheal`,
    `reise_meteor`,
    `lammet`,
    `aura_fart`,
    `virvel`,
    `brudd_is`,
    `fri`,
    `varsel`,
    `varsel_kort`,
    `dom`,
    `ladning`,
    `sluk`,
    `totem_knekk`,
    `totem_press`,
    `bilde_brast`,
    `brennmerke_smell`,
    `hone`,
    `losne`,
  ],
  N = (e) =>
  /^(ui_|horn|klan|port|tromme_|krigsbrol|varsel|uttelling|fare|drap|venn|ladning|hone)|_(inn|ut)$/.test(
    e,
  ) ?
  [0.8, 0.5] :
  /^(ork|vandod|gnom|menneske)/.test(e) ?
  [3.5, 1] :
  /^(steg|drakt|fot|land|hopp)/.test(e) ?
  [7, 2] :
  /^(hugg|hale|tyngde|drag)/.test(e) ?
  [5, 1.2] :
  /^(slipp|lag|demp|kast|vern|lys|sistehap|kjede|livs|forfedre|speil)/.test(e) ?
  [2, 0.8] :
  [3.5, 1],
  ie = (e) =>
  /^(krigsbrol|treff_meteor|reise_meteor|horn|slipp_tordenbrak|port|skjelvslag|sprang_ned|samlingsrop|brennmerke_smell)/.test(
    e,
  ) ?
  0.34 :
  /^(steg|drakt|fot|hopp|land|grep)/.test(e) ?
  1.25 :
  /^(hale|drag)/.test(e) ?
  1 :
  /_dod$/.test(e) ?
  0.42 :
  0.62,
  P = (e) =>
  /^(krigsbrol|treff_meteor|horn|tromme|slipp_tordenbrak|krit|drap|venn_falt|skjelvslag|sprang_ned|sistehap|samlingsrop)|_(dod|inn)$/.test(
    e,
  ) ?
  0.38 :
  /^(steg|drakt|fot|ui|gift|hopp|tomt|puls|fare)/.test(e) ?
  0.07 :
  /^(tyngde|hale|drag)/.test(e) ?
  0.12 :
  /^(slipp|lag|treff_helliglys|treff_lysglimt|treff_naturheal)/.test(e) ?
  0.28 :
  /^(hugg|treff|parer|blokk)/.test(e) ?
  0.24 :
  0.2,
  F = null,
  I = !1;
async function L() {
  if (!I) {
    I = !0;
    try {
      let e = await fetch(`/assets/world2/tex/gulv_maske.webp`);
      if (!e.ok) return;
      let t = await createImageBitmap(await e.blob(), {
          resizeWidth: 64,
          resizeHeight: 100,
          resizeQuality: `medium`,
          colorSpaceConversion: `none`,
        }),
        n = new OffscreenCanvas(64, 100).getContext(`2d`, {
          willReadFrequently: !0
        });
      (n.drawImage(t, 0, 0), t.close());
      let r = n.getImageData(0, 0, 64, 100).data;
      F = new Uint8Array(6400);
      for (let e = 0; e < 6400; e++) F[e] = r[e * 4];
    } catch {
      I = !1;
    }
  }
}

function ae(e) {
  e === `lovegarden` && L();
}

function oe(e, t) {
  if (i === `lovegarden`) {
    let n = Math.floor(e + 32),
      r = Math.floor(t + 50);
    return F && n >= 0 && n < 64 && r >= 0 && r < 100 && F[r * 64 + n] > 110 ? `sno` : `stein`;
  }
  if (Math.abs(t) > o + 0.3 && Math.abs(e) < 6) return `tre`;
  let n = Math.hypot(e, t);
  if (Math.abs(n - 7.5) < 0.5 || Math.abs(n - 10.5) < 0.5) return `stein`;
  for (let n of s ?? [])
    if (Math.hypot(e - n.x, t - n.z) < (n.baseRadius ?? n.r ?? 1.6) + 0.9) return `gress`;
  return Math.sqrt((e * e) / (a * a) + (t * t) / (o * o)) +
    Math.sin(e * 0.7 + 1.3) * Math.cos(t * 0.53 - 0.4) * 0.07 >
    0.87 ?
    `gress` :
    `sand`;
}
var se = {
    grass: `gress`,
    dirt: `sand`,
    jord: `sand`,
    sand: `sand`,
    wood: `tre`,
    plank: `tre`,
    planke: `tre`,
    stone: `stein`,
    slate: `stein`,
    snow: `sno`,
  },
  ce = {
    sand: 0,
    gress: -1,
    stein: 1.5,
    tre: 2,
    sno: 0
  };

function le(e) {
  let t = new Map(),
    n = new Set(),
    r = 0;

  function i(t, n, i = 0, a = {}) {
    let o = E[t.klass];
    if (!o) return;
    let s = se[n] ?? n;
    e(`steg_${o.foot}_${s}`, o.step + i + ce[s], o.rate, {
      follow: t,
      y: 0.1,
      ...a
    });
    let [c, l, u] = o.drakt;
    (t.klass === `human-paladin` || (r = (r + 1) % 3)) && e(c, l + i, u, {
      follow: t,
      y: 0.8,
      ...a
    });
  }
  return {
    step: i,
    real: n,
    reset() {
      t.clear();
    },
    event(e, t) {
      (n.add(e.src), i(t, e.surface ?? oe(t.pos.x, t.pos.z), e.soft ? -6 : 0));
    },
    update(e, r, a) {
      for (let o of e) {
        let e = o.view ?? o.pos,
          s = t.get(o.id);
        if (!s) {
          t.set(o.id, (s = {
            x: e.x,
            z: e.z,
            d: 0
          }));
          continue;
        }
        let c = Math.hypot(e.x - s.x, e.z - s.z);
        if (((s.x = e.x), (s.z = e.z), n.has(o.id) || o.dead || !o.grounded || c > 3 || r <= 0)) {
          s.d = 0.4;
          continue;
        }
        let l = c / r;
        if (l < 0.6) {
          s.d = 0.55;
          continue;
        }
        let u = E[o.klass].stride * Math.min(1.25, Math.max(0.5, 0.35 + l / 10.8));
        if (((s.d += c / u), s.d >= 1)) {
          (--s.d, s.d > 1 && (s.d = 0));
          let t = a(o);
          t !== null && i(o, oe(e.x, e.z), t + (l < 3.5 ? -5 : l > 9 ? 2 : 0));
        }
      }
    },
  };
}
var ue = {
    hogg: 7.7,
    virvel: 7.7,
    knekk: 3.4,
    nadestot: 3.3,
    sprekk: 2,
    storm: 5.9,
    nevestot: 6.3,
    skjelvslag: 1.1,
    steinhud: 7.8,
    brytfri: 8.7,
    krigsbrol: 3.1,
    krigsrus: 2.8,
    kastoks: 3.6,
    blodhogg: 4,
    seiershogg: 1.6,
    jordtramp: 4.2,
    kjempesprang: -7,
    dekkvenn: 2.2,
    speilvern: 3.1,
    oksevern: 7.7,
    jernvilje: 5.6,
    avvaepning: 2.3,
    samlingsrop: -2.3,
    krigsbanner: 1.9,
    lynbolt: 6.1,
    kjedelyn: 8,
    froststot: 7.3,
    helbredelse: 5,
    livstotem: 3.3,
    andelop: 4.1,
    vindstot: 5.1,
    tordenbrak: 6.4,
    jordskjold: 5.6,
    forheks: 1.7,
    stormand: 6.7,
    flammestot: 5.5,
    lavaskudd: 1.6,
    livsbolge: 3,
    kjedehjelp: 2.1,
    forfedre: 0.9,
    rens: -0.4,
    utrensk: -0.4,
    lenketotem: 3.3,
    vekketotem: 2.3,
    slukertotem: 3.6,
    rotgrep: 1.7,
    andeskall: 5.4,
    nattsnitt: 6,
    innvollsstikk: 2.6,
    nyrestot: 2.7,
    bakhold: 2.8,
    strupegrep: 0.4,
    skyggesteg: 9,
    spark: 5.5,
    snik: 2.4,
    unnvik: 9,
    oyestov: -0.4,
    nattenstime: 1.9,
    forsvinn: 6.8,
    kastedolk: 8.2,
    dvaletak: 7.4,
    oregrep: 6.3,
    blodspor: 1.4,
    bladrytme: 3.3,
    sargift: 5.4,
    bladvirvel: 1.7,
    kvikkfot: 2.2,
    skyggekappe: 3.6,
    roykteppe: 2.5,
    blodeliksir: 4.7,
    frostbolt: 7.3,
    ildkule: 6,
    arkanstorm: 3.6,
    meteor: 4.1,
    isfengsel: 1.9,
    glimt: 9,
    motformel: 9,
    frostnova: 4.9,
    isbarriere: 6,
    dragepust: 7.7,
    arkanglod: 0.6,
    isblokk: 4.8,
    forvandling: 0.8,
    isspyd: 5.1,
    flammesmell: 2.3,
    brennmerke: 2,
    iskjegle: 1.6,
    frostring: 6.2,
    magirover: 3,
    losne: -0.1,
    tilbakespoling: 9,
    speilbilder: 2.6,
    nykraft: 9,
    korsslag: 7,
    lysdom: 5.4,
    innvigelse: 5,
    helliglys: 2.8,
    lysglimt: 4,
    frihet: 8.7,
    skjoldkast: 2.4,
    rettferdshammer: 4,
    gudeskjold: 6.1,
    anger: 2.8,
    gyllenvrede: 1.3,
    vernendehand: 4.1,
    lyspil: 4,
    vredeshammer: 3.3,
    lysvirvel: 0.1,
    ridderspore: 3.4,
    blendendelys: 2,
    rensendelys: 1.3,
    offerhand: 2.6,
    vernesirkel: 4.8,
    helligskjerm: 4.8,
    lysband: 3,
    sistehap: 1.1,
  },
  R = (e, t, n) => (e < t ? t : e > n ? n : e),
  de = (e) => R(e, 0, 1) ** 1.6;

function et() {
  let e = new Map(),
    t = (t, n) => {
      if (M.includes(t)) return;
      let r = e.get(t);
      (r || e.set(t, (r = new Set())), r.add(n));
    };
  for (let [e, r] of Object.entries(n))
    for (let n of r) {
      let r = k[n],
        i = A[n],
        a = re[n];
      for (let n of [
          r?.add,
          i?.out,
          i?.slam,
          i?.hit,
          i?.heal,
          i?.land,
          i?.impact,
          i?.done,
          i?.down,
          a?.on,
          a?.off,
          a?.broken,
        ])
        for (let [r] of n ?? []) t(r, e);
      for (let o of [r?.whoosh, i?.cast, i?.fly, i?.shot, a?.loop, te[n], j[n]]) o && t(o[0], e);
      if (i?.storm)
        for (let r of [`_inn`, `_ut`]) t(n + r, e);
    }
  return e;
}

function tt({
  context: n,
  seed: a,
  meter: o = !1,
  ui: s = !n,
  shared: l = null
} = {}) {
  let u = a ?? 0,
    d = a === void 0 ? Math.random : () => (u = (u * 1664525 + 0x3c6ef35f) >>> 0) / 4294967296,
    f;
  try {
    f = n ?? new AudioContext({
      latencyHint: `interactive`,
      sampleRate: 48e3
    });
  } catch (e) {
    return (console.warn(`Lyd er ikke tilgjengelig`, e), nt());
  }
  let p = !n,
    m = null,
    h = null,
    _ = null,
    v = !1,
    b =
    l ??
    y(f, {
      owners: et(),
      onReady: (e) => {
        e === `lokker` && h?.start();
      },
    });
  b.rand.f = d;
  let x = null,
    S = (async () => {
      ((m = await g(f, {
          meter: o
        })),
        (m.occluded = (e, t, n, r) => !c(e, t, n, r)),
        (x = ee(f, m, d)),
        w(0.001),
        z && m.crowd(z.units.size),
        (h = await T({
          mixer: m,
          bank: b,
          rand: d,
          arena: i
        })),
        ae(i),
        h.arena !== i && (await h.set(i)),
        h.start(),
        _ && (I() || !p) && x.play(_),
        await b.ready);
      for (let e of [`forberedelse`, `kamp1`, `kamp2`, `seier`, `tap`]) p && (await x.prefetch(e));
    })();
  S.catch((e) => console.warn(`Lyden startet ikke`, e));
  let C = new Proxy({}, {
    get: (e, n) => t.get(`volumes.` + String(n)),
    set: (e, n, r) => (t.set(`volumes.` + String(n), r), !0),
  }, );

  function w(e = 0.04) {
    m &&
      (m.main(M ? 0 : de(C.hoved ?? 0.8), e),
        m.ramp(m.vol.effekter.gain, de(C.effekter ?? 0.9) * 0.93, e),
        m.ramp(m.vol.omgivelser.gain, de(C.omgivelser ?? 0.7) * 1.05, e),
        m.ramp(m.vol.musikk.gain, de(C.musikk ?? 0.55) * 1.35, e));
  }
  let M = !1,
    F = t.on((e) => {
      (!e || e.startsWith(`volumes`)) && w();
    }),
    I = () => f.state === `running`;

  function L() {
    !v &&
      p &&
      (I() ||
        f
        .resume()
        .then(() => {
          m && _ && x.play(_);
        })
        .catch(() => {}));
  }
  let se = [`pointerdown`, `pointerup`, `keydown`, `touchend`],
    ce = () => {
      if ((L(), I()))
        for (let e of se) window.removeEventListener(e, ce, !0);
    };
  if (p) {
    let e = () => {
      for (let e of se) window.addEventListener(e, ce, !0);
    };
    (e(),
      f.addEventListener(`statechange`, () => {
        I() ? _ && x?.play(_) : !v && !document.hidden && e();
      }),
      document.addEventListener(`visibilitychange`, tt));
  }

  function tt() {
    m && ((M = document.hidden), w(0.12), document.hidden || L());
  }
  let z = null,
    B = null,
    rt = 0,
    it = 0,
    at = 0,
    ot = !1,
    st = 0,
    ct = 0,
    V = new Map(),
    H = new Map(),
    lt = new Map(),
    U = new Map(),
    ut = new Map(),
    dt = new Map(),
    en = new Map(),
    W = (e, t) => {
      let n = f.currentTime;
      return n - (en.get(e) ?? -9) < t ? !1 : (en.set(e, n), !0);
    },
    G = (e) => z?.units.get(e) ?? null,
    tn = (e) => e.height ?? 2,
    K = (e, t = 0.55) => {
      let n = e.view ?? e.pos;
      return {
        x: n.x,
        y: (n.y ?? 0) + tn(e) * t,
        z: n.z
      };
    },
    nn = (e) => e.stealth && B && e.team !== B.team && !z.canSee(B.id, e.id),
    q = (e, t = 0) => {
      let n = B && (e.src === B.id || e.dst === B.id);
      return {
        prio: n ? 3 : t > 1 ? 2.5 : t ? 2 : 1,
        db: !B || n ? 0 : t > 1 ? -1.5 : t ? -3.5 : -6,
        bus: n ? `egen` : `andre`,
      };
    },
    rn = (e, t) => {
      let n = q(e, t);
      return ((n.db += ue[e.ability] ?? 0), n);
    },
    an = (e) => !!(B && e && e.team !== B.team);

  function J(e, t = 0, n = 1, r = {}) {
    if (!m) return null;
    let i = b.pick(e);
    if (!i?.buffer) return null;
    let [a, o] = N(e),
      s = r.follow,
      c = n * (1 + ((d() * 2 - 1) * a) / 100),
      l = r.skip ?? (r.sync ? Math.max(0, i.on - 0.002 - (r.lead ?? 0)) : 0),
      u = r.own ? null : (r.pos ?? (s ? K(s, r.y) : null));
    return m.play({
      name: e,
      buffer: i.buffer,
      gain: t + (d() * 2 - 1) * o,
      rate: c,
      pos: u,
      own: r.own,
      follow: r.track && s ? () => K(s, r.y) : void 0,
      threat: r.threat,
      when: r.when,
      offset: l,
      prio: r.prio ?? 1,
      bus: r.bus,
      roll: r.roll ?? ie(e),
      send: r.send ?? P(e),
      stack: r.stack,
      minGap: r.minGap,
      lp: r.lp,
      fadeIn: r.sync && l > 0.02 ? 0.004 : 0,
    });
  }
  let Y = (e, t, n, r = 0) => {
    for (let [i, a, o, s, c] of e ?? [])
      J(i, a + t.db + r, o, {
        ...t,
        ...n,
        db: void 0,
        when: (n.when ?? 0) + (s ?? 0),
        lead: c ?? n.lead,
      });
  };

  function X(e, t, n) {
    let r = b.loop(e);
    return !m || !r ?
      null :
      m.play({
        name: e,
        buffer: r.buffer,
        loop: r,
        gain: t,
        offset: d(),
        send: 0.14,
        roll: 0.62,
        fadeIn: 0.09,
        ...n,
      });
  }
  let on = {
    angrep: 1,
    smerte: 2,
    stor: 3,
    dod: 9
  };

  function Z(e, t, n = 0, r = {}) {
    if (!e || (e.dead && t !== `dod`) || nn(e)) return;
    let i = E[e.klass];
    if (!i) return;
    let a = f.currentTime,
      o = ut.get(e.id),
      s = on[t];
    if ((o && a < o.until && s <= o.rank) || (o && a < o.until && o.v?.stop?.(0.05), $.has(e.id)))
      return;
    let c = `${i.voice}_${t}`,
      l = q({
        src: e.id
      }, t === `dod` ? 2 : 0),
      u = J(c, n - 5 + (e === B ? -1.5 : 0) + l.db + (t === `stor` ? 1.5 : 0), i.vRate, {
        follow: e,
        y: 0.85,
        track: !0,
        prio: l.prio + (t === `dod` ? 1 : -0.6),
        bus: l.bus,
        ...r,
      });
    ut.set(e.id, {
      v: u,
      rank: s,
      until: a + (r.when ?? 0) + {
        angrep: 1.5,
        smerte: 1.1,
        stor: 1.9,
        dod: 9
      } [t],
    });
  }
  let Q = (e, t, n = 1, r = {}) => J(e, t, n, {
    own: !0,
    prio: 4,
    bus: `ui`,
    send: 0,
    ...r
  });

  function sn(e, t, n) {
    let r = k[e.ability] ?? k.auto,
      i = r.big ?? 0,
      a = rn(e, i),
      o = E[t?.klass]?.weapon ?? `kolle`,
      s = O[o],
      c = E[n.klass],
      l = n.auras?.some((e) => e.id === `steinhud`),
      u = c?.armour ?? 0,
      f = u >= 1 || d() < u,
      p = a.prio === 3,
      m = e.ability === `auto`,
      h = {
        follow: n,
        y: 0.6,
        sync: !0
      },
      g = e.crit ? 1.5 : 0;
    if (r.base !== null && s) {
      let [e, t, n] = s[f ? `steel` : `flesh`];
      J(e, t + r.base + a.db + g, n, {
        ...a,
        ...h
      });
    }
    if (
      (Y(r.add, a, h, g),
        r.base === null && f && J(`treff_skjold`, -9 + a.db, 1.1, {
          ...a,
          ...h
        }),
        l && J(`treff_stein`, -3 + a.db, 1, {
          ...a,
          ...h
        }),
        p || i)
    ) {
      let t = r.hale === !1 ? null : c?.hale,
        s = (r.tyngde || 0) + a.db;
      (r.tyngde === !1 ||
        (i || e.crit ?
          J(`tyngde_tung`, (i > 1 ? 1 : -2) + s, o === `dolk` ? 1.18 : 1, {
            ...a,
            ...h
          }) :
          J(`tyngde_lett`, (m ? -7 : -3) + s, 1, {
            ...a,
            ...h
          })),
        t &&
        J(t[0], t[1] + (i ? -6 : m ? -13 : -9) + a.db, t[2], {
          follow: n,
          y: 0.6,
          ...a,
          prio: a.prio - 1.5,
          when: 0.03,
        }));
    }
    return a;
  }

  function cn(e, t, n) {
    !B ||
      (e.src !== B.id && e.dst !== B.id) ||
      (W(`uttelling`, 0.4) &&
        J(`uttelling`, e.src === B.id ? -2 : -7, 1, {
          ...n,
          follow: t,
          sync: !0,
          prio: 3.4
        }));
  }
  let ln = (e) => e.auras?.some((e) => e.id === `flammestot` || e.id === `brennmerke`),
    un = {
      swing(e) {
        let t = G(e.src);
        if (!t) return;
        r[e.ability]?.finisher && (ir.get(t.id) ?? 0) >= 5 && rr.add(e.src + e.ability);
        let n = E[t.klass],
          i = k[e.ability] ?? k.auto,
          a = q(e, i.big),
          o = Math.max(0, e.hitAt - e.t),
          [s, c, l] = i.whoosh ?? D[n.weapon] ?? D.kolle,
          u = b.pick(s);
        if (m && u?.buffer) {
          let n = o - 0.045 - u.on / l;
          m.play({
            name: s,
            buffer: u.buffer,
            gain: c + a.db + (e.ability === `auto` ? -4 : 0) + d() * 2 - 1,
            rate: l * (0.97 + d() * 0.06),
            follow: () => K(t, 0.7),
            when: Math.max(0, n),
            offset: Math.max(0, -n * l),
            fadeIn: n < 0 ? 0.02 : 0,
            prio: a.prio - 0.4,
            bus: a.bus,
            send: 0.1,
          });
        }
        d() < (i.voice ?? (e.ability === `auto` ? 0.16 : 0.3)) &&
          Z(t, i.vBig ? `stor` : `angrep`, e.ability === `auto` ? -4 : 0, {
            when: Math.max(0, o - 0.2),
          });
      },
      damage: function(e) {
        let t = G(e.src),
          n = G(e.dst);
        if (!n) return;
        let i = e.amount / (n.hpMax || 1e4),
          a = B && (e.src === B.id || e.dst === B.id);
        if (
          ((at = Math.min(1.4, at + i * (a ? 3.2 : 1.3))),
            e.dot || e.ability === `arena` || e.ability === `offerhand`)
        ) {
          (e.dst === B?.id &&
            e.ability === `innvigelse` &&
            W(`innv`, 0.9) &&
            J(`lag_hellig`, -13, 0.8, {
              follow: n
            }),
            e.amount > 60 && W(`dot` + e.dst, 3.2) && Z(n, `smerte`, -6));
          return;
        }
        let o = r[e.ability],
          s = A[e.ability],
          c;
        (!o || k[e.ability] ?
          (c = sn(e, t, n)) :
          e.ability === `meteor` ?
          (c = q(e, 1)) :
          ((c = rn(e, s?.big)),
            Y(s?.hit, c, {
              follow: n,
              y: 0.6,
              sync: !0
            }, e.crit ? 1.5 : 0),
            a &&
            s?.hit &&
            J(e.heavy ? `tyngde_tung` : `tyngde_lett`, e.heavy ? -4 : -7, 1, {
              ...c,
              follow: n,
              sync: !0,
            })),
          e.crit &&
          (a || (k[e.ability]?.big ?? s?.big)) &&
          (J(`krit2`, (e.src === B?.id ? -1 : -4) + c.db, 1, {
              ...c,
              follow: n,
              sync: !0
            }),
            a && m.duckMusic(3, 0.18, 0.5)),
          (e.bonus || (e.ability === `lavaskudd` && e.crit && ln(n)) || rr.delete(e.src + e.ability)) &&
          (e.bonus === `dom` && J(`dom`, 0 + c.db, 1, {
              ...c,
              follow: n,
              sync: !0
            }),
            (e.bonus === `splintre` || e.bonus === `frosset`) &&
            J(`brudd_is`, -5 + c.db, 1.1, {
              ...c,
              follow: n,
              sync: !0
            }),
            cn(e, n, c)),
          e.dst === B?.id ?
          (J(i > 0.07 || e.crit ? `tyngde_tung` : `tyngde_lett`, -7 + R(i * 45, 0, 7), 0.86, {
              own: !0,
              prio: 3,
              bus: `egen`,
              sync: !0,
              send: 0.05,
              stack: !0,
            }),
            i > 0.025 && m.focus(2.5, 0.1)) :
          e.src === B?.id &&
          (m.duckMusic(e.crit || e.heavy ? 3.5 : 2, 0.12, 0.4),
            m.focus(e.crit || e.heavy ? 4 : 1.5, 0.12)),
          !n.dead &&
          d() < R(i * 6 + (e.crit ? 0.4 : 0), 0.1, 0.95) &&
          Z(n, `smerte`, R(-3 + i * 30, -3, 2), {
            when: 0.045
          }));
      },
      castStart(e) {
        let t = G(e.src);
        if (!t) return;
        lr(t.id, 0.04);
        let n = A[e.ability],
          i = B && t.team !== B.team,
          a = q(e, i ? 2 : 0),
          o = i && e.dst === B.id,
          s = e.ability === `virvel` ? `virvel` : n?.cast?.[0];
        if (!s) return;
        let [, c, l] = n?.cast ?? [0, -2, 1],
          u = X(s, -24, {
            follow: () => K(t, 0.7),
            rate: l,
            bus: a.bus,
            prio: i ? 3 : a.prio,
            full: c,
            roll: i ? 0.3 : 0.52,
            veil: i ? 0.75 : 0.6,
            threat: i,
          });
        if (
          (V.set(t.id, {
              v: u,
              db: c + (t === B ? -2 : i ? (o ? 4.5 : 2) : -5),
              r: l,
              t0: e.t,
              dur: Math.max(0.2, e.dur),
              channel: e.channel,
              ability: e.ability,
            }),
            e.ability === `virvel`)
        ) {
          Z(t, `stor`, 1);
          let n = r.virvel.ticks,
            i = e.dur / n;
          V.get(t.id).air = Array.from({
              length: n
            }, (e, n) =>
            J(`drag_tung`, -3 + a.db, 1.12 - 0.02 * n, {
              ...a,
              follow: t,
              track: !0,
              y: 0.6,
              stack: !0,
              when: Math.max(0, i * (n + 1) - 0.24),
            }),
          );
        }
      },
      castStop(e) {
        lr(e.src, e.reason === `done` ? 0.14 : 0.07);
        let t = G(e.src);
        t && e.reason === `done` && Y(A[e.ability]?.done, q(e), {
          follow: t,
          sync: !0
        });
      },
      castRelease(e) {
        let t = G(e.src),
          n = A[e.ability];
        if (!t || !n) return;
        let i = an(t);
        if (n.quiet && (nn(t) || i)) return;
        let a = i && n.tell,
          o = rn(e, a ? Math.max(1, n.big ?? 0) : n.big),
          s = G(e.dst),
          c = r[e.ability]?.windup ?? 0,
          l = r[e.ability]?.radius;
        (i &&
          l &&
          B &&
          Math.hypot(t.pos.x - B.pos.x, t.pos.z - B.pos.z) < l + 1.5 &&
          ((o.prio = 3), (o.bus = `egen`), (o.db = ue[e.ability] ?? 0)),
          a && ((o.prio = 3), (o.db = Math.max(o.db, -1.5 + (ue[e.ability] ?? 0)))));
        let u =
          n.outAt === `dst` && s ?
          {
            follow: s
          } :
          n.outAt === `mid` && s ?
          {
            pos: {
              x: (K(t).x + K(s).x * 2) / 3,
              y: 1.3,
              z: (K(t).z + K(s).z * 2) / 3
            }
          } :
          n.outAt === `ground` && e.ground ?
          {
            pos: {
              x: e.ground.x,
              y: 0.4,
              z: e.ground.z
            }
          } :
          {
            follow: t,
            y: 0.65
          };
        if (
          (n.storm ?
            tr(t, e.ability, i) :
            Y(n.out, o, {
              ...u,
              sync: !0,
              lead: 0.06,
              ...(a ? {
                threat: !0,
                roll: 0.36
              } : null)
            }),
            n.slam)
        ) {
          let i = n.whoosh ?? D[E[t.klass].weapon];
          (r[e.ability].weapon &&
            J(i[0], i[1] + 1 + o.db, i[2] * 0.92, {
              ...o,
              follow: t,
              track: !0,
              sync: !0,
              lead: Math.max(0.02, c - 0.05),
            }),
            Y(n.slam, o, {
              follow: t,
              y: 0.3,
              sync: !0,
              lead: 0.01,
              when: c
            }));
        }
        (e.instant &&
          r[e.ability]?.cast &&
          t === B &&
          J(`ladning`, -9, 1.5, {
            ...o,
            follow: t,
            sync: !0
          }),
          n.big > 1 && m?.duckMusic(5, 0.5, 0.9),
          e.ability !== `krigsbrol` &&
          d() < (n.voice ?? 0.16) &&
          Z(
            t,
            n.vBig ? `stor` : `angrep`,
            n.vBig ? 0 : -2,
            n.slam ? {
              when: Math.max(0, c - 0.12)
            } : {},
          ));
      },
      projectile(e) {
        let t = A[e.ability],
          n = rn(e, 1),
          r = B && G(e.src)?.team !== B.team;
        if (e.ability === `meteor`) {
          let t = e.t,
            n = Math.max(0.2, e.hitAt - e.t),
            r = b.pick(`reise_meteor`);
          if (!m || !r?.buffer) return;
          let i = m.play({
            name: `reise_meteor`,
            buffer: r.buffer,
            gain: -4,
            rate: 1.05,
            follow: () => {
              let r = R((rt - t) / n, 0, 1);
              return {
                x: e.pos.x + (e.to.x - e.pos.x) * r,
                y: e.pos.y * (1 - r),
                z: e.pos.z + (e.to.z - e.pos.z) * r,
              };
            },
            fadeIn: 0.25,
            prio: 3,
            bus: `egen`,
            roll: 0.34,
            send: 0.3,
          });
          i && H.set(e.projectileId, {
            v: i,
            t0: t,
            dur: n,
            from: -6,
            to: 5
          });
          return;
        }
        if (
          (t?.shot &&
            J(t.shot[0], t.shot[1] + n.db, t.shot[2], {
              ...n,
              follow: G(e.src),
              y: 0.7,
              sync: !0,
              lead: 0.05,
              minGap: 0.02,
            }),
            e.instant || !t?.fly)
        )
          return;
        let i = z?.projectiles?.find((t) => t.id === e.projectileId);
        if (!i) return;
        let a = X(t.fly[0], t.fly[1] + (r ? 1 : n.db), {
          follow: () => i.pos,
          doppler: 1.6,
          rate: t.fly[2] ?? 1,
          threat: r && e.dst === B?.id,
          bus: n.bus,
          prio: e.dst === B?.id ? 3 : 1.4,
          fadeIn: 0.05,
          send: 0.18,
        });
        a && H.set(e.projectileId, {
          v: a
        });
      },
      projectileHit(e) {
        (H.get(e.projectileId)?.v.stop(0.05), H.delete(e.projectileId));
        let t = A[e.ability],
          n = q(e, 1);
        if (e.ability === `meteor`) {
          let n = B ? Math.hypot(e.pos.x - B.pos.x, e.pos.z - B.pos.z) : 20;
          for (let [n, r, i] of t.impact)
            J(n, r, i, {
              pos: {
                ...e.pos,
                y: 0.5
              },
              prio: 4,
              bus: `egen`,
              sync: n === `krit2`
            });
          (m?.duckMusic(R(9 - n * 0.2, 3, 8), 0.7, 1.4), m?.focus(3, 0.25));
        } else
          e.blocked ?
          (Y(t?.hit, n, {
              pos: e.pos,
              sync: !0
            }, -5),
            J(`treff_stein`, -3 + n.db, 1, {
              ...n,
              pos: e.pos,
              sync: !0
            })) :
          e.fizzled && t?.hit && Y(t.hit.slice(0, 1), n, {
            pos: e.pos,
            sync: !0,
            lp: 1800
          }, -10);
      },
      heal(e) {
        let t = G(e.dst),
          n = A[e.ability];
        if (!t || e.amount + (e.over ?? 0) <= 0) return;
        let r = rn(e);
        e.dot ?
          (!B || t.team === B.team) &&
          W(`tikk` + (e.dst === B?.id ? `m` : ``), 0.95) &&
          J(`treff_naturheal`, e.dst === B?.id ? -13 : -17, 1.12, {
            ...r,
            follow: t,
            prio: 0.6
          }) :
          (Y(n?.heal, r, {
              follow: t,
              y: 0.6
            }, +!!e.crit),
            e.crit && J(`lag_hellig`, -7 + r.db, 1, {
              ...r,
              follow: t
            }));
      },
      absorb(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e),
            r = e.aura === `isbarriere`;
          (J(`treff_absorb`, -5 + n.db, 1, {
              ...n,
              follow: t,
              sync: !0
            }),
            J(r ? `brudd_is` : `treff_stein`, (r ? -11 : -4) + n.db, r ? 1.25 : 1, {
              ...n,
              follow: t,
              sync: !0,
            }));
        }
      },
      miss(e) {
        let t = G(e.dst);
        if (!t) return;
        let n = q(e);
        e.reason === `immune` && W(`imm` + e.dst, 0.12) ?
          J(`urorlig`, 0 + n.db, 1, {
            ...n,
            follow: t,
            sync: !0
          }) :
          e.reason === `range` && e.src === B?.id && J(`drag_lett`, -14, 0.9, {
            ...n,
            follow: t
          });
      },
      dodge(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e);
          (J(`unnvik`, -2 + n.db, 1.05, {
              ...n,
              follow: t,
              sync: !0,
              lead: 0.05
            }),
            e.by === `speilbilder` && J(`bilde_brast`, -2 + n.db, 1, {
              ...n,
              follow: t,
              sync: !0
            }));
        }
      },
      parry(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e);
          (J(`parer2`, (e.by ? 0 : -1) + n.db, e.by ? 0.94 : 1, {
              ...n,
              follow: t,
              sync: !0
            }),
            J(`tyngde_lett`, -8 + n.db, 1.2, {
              ...n,
              follow: t,
              sync: !0
            }));
        }
      },
      block(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e);
          (J(`blokk2`, 0 + n.db, 1, {
              ...n,
              follow: t,
              sync: !0
            }),
            t.klass === `human-paladin` &&
            J(`treff_skjold`, -7 + n.db, 0.96, {
              ...n,
              follow: t,
              sync: !0
            }));
        }
      },
      interrupt(e) {
        let t = G(e.dst),
          n = q(e, 2);
        (t && J(`avbrudd`, 1 + n.db, 1, {
            ...n,
            prio: 3.4,
            follow: t,
            sync: !0
          }),
          e.src === B?.id &&
          (Q(`avbrudd`, -9, 1.12, {
              sync: !0,
              bus: `egen`,
              when: 0.02,
              stack: !0
            }),
            m?.duckMusic(4, 0.3, 0.6),
            m?.focus(4, 0.25)),
          e.dst === B?.id &&
          (Q(`avbrudd`, -5, 0.8, {
            sync: !0,
            bus: `egen`,
            stack: !0
          }), m?.focus(4, 0.25)));
      },
      reflect(e) {
        let t = q(e, 2);
        (J(`kastet_tilbake`, 2 + t.db, 1, {
            ...t,
            prio: 3.4,
            pos: e.pos,
            sync: !0,
            threat: !0,
            roll: 0.4,
          }),
          t.prio === 3 && m?.focus(4, 0.3));
      },
      swallow(e) {
        let t = q(e, 2);
        J(`sluk`, 2 + t.db, 1, {
          ...t,
          prio: 3.2,
          pos: {
            ...e.pos,
            y: 1
          },
          sync: !0,
          lead: 0.25,
          roll: 0.4,
        });
      },
      intercept(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e, 1);
          (J(`blokk2`, 0 + n.db, 0.95, {
              ...n,
              follow: t,
              sync: !0
            }),
            J(`tyngde_tung`, -4 + n.db, 1, {
              ...n,
              follow: t,
              sync: !0
            }));
        }
      },
      dispel(e) {
        let t = G(e.dst);
        t && !A[e.ability]?.out?.length && J(`losne`, -4 + q(e).db, 1, {
          ...q(e),
          follow: t,
          sync: !0
        });
      },
      burst(e) {
        let t = q(e, 2);
        (J(`brennmerke_smell`, 3 + t.db, 1, {
            ...t,
            prio: 3,
            pos: {
              ...e.pos,
              y: 0.8
            },
            sync: !0
          }),
          t.prio === 3 && m?.focus(3, 0.2));
      },
      leap(e) {
        let t = G(e.src);
        if (!t) return;
        let n = q(e, 1);
        J(`drag_tung`, -3 + n.db, 0.62, {
          ...n,
          follow: t,
          track: !0,
          when: Math.max(0, e.dur - 0.42)
        });
      },
      auraStack(e) {
        let t = G(e.dst);
        if (!t) return;
        let n = q(e, 1);
        e.aura === `ladning` ?
          dn(t, e.stacks, n) :
          e.aura === `speilbilder` && J(`bilde_brast`, 0 + n.db, 1, {
            ...n,
            follow: t,
            sync: !0
          });
      },
      auraOn(e) {
        let t = G(e.dst);
        if (!t) return;
        if (e.aura === `ladning`) return dn(t, e.stacks ?? 1, q(e, 1));
        e.aura === `forvandling` && !e.refresh && $.set(t.id, {
          next: f.currentTime + 0.75,
          n: 0
        });
        let n = re[e.aura],
          r = rn(e, 1),
          i = A[e.ability];
        if (
          (e.aura === e.ability && i?.land && !e.refresh && Y(i.land, r, {
              follow: t,
              sync: !0
            }),
            !n ||
            (e.refresh && !n.on) ||
            (n.once && (e.refresh || e.stacks > 1)) ||
            (e.refresh || Y(n.on, r, {
                follow: t,
                y: 0.6
              }, e.dst === B?.id ? 1.5 : 0),
              !n.loop || (n.mine && t !== B)))
        )
          return;
        let a = `${e.dst}|${e.aura}`;
        if (U.has(a)) return;
        let o = X(n.loop[0], n.loop[1] + (t === B ? 0 : r.db), {
          follow: () => K(t),
          prio: t === B ? 2 : 0.8,
          bus: r.bus,
          fadeIn: 0.25,
        });
        o && U.set(a, o);
      },
      auraOff(e) {
        let t = `${e.dst}|${e.aura}`;
        (U.get(t)?.stop(0.25), U.delete(t), e.aura === `forvandling` && $.delete(e.dst));
        let n = G(e.dst),
          r = re[e.aura];
        if (n && j[e.aura]) return nr(n, e.aura);
        n &&
          r &&
          !n.dead &&
          Y(e.reason === `expired` ? r.off : (r.broken ?? r.off), q(e, 1), {
            follow: n,
            sync: !0
          });
      },
      charge(e) {
        let t = G(e.src);
        if (!t) return;
        let n = q(e, 2);
        (e.ability !== `dekkvenn` && Z(t, `stor`, 2),
          J(`drag_tung`, -4 + n.db, 0.72, {
            ...n,
            follow: t,
            track: !0
          }));
        let r = X(`aura_fart`, -4 + n.db, {
          follow: () => K(t),
          rate: 0.85,
          bus: n.bus,
          prio: n.prio,
          doppler: 1.5,
        });
        r &&
          (r.setRate(1.15, e.dur * 0.5),
            V.set(t.id + `|storm`, {
              v: r,
              until: f.currentTime + e.dur + 0.05
            }));
      },
      blink(e) {
        if (A[e.ability]?.out?.length) return;
        let t = e.ability === `skyggesteg` ? `slipp_skyggesteg` : `slipp_glimt`,
          n = q(e, 1);
        (J(t, -5 + n.db, 1.06, {
            ...n,
            pos: {
              ...e.pos,
              y: 1.2
            },
            sync: !0,
            lead: 0.05
          }),
          J(t, 0 + n.db, 0.98, {
            ...n,
            pos: {
              ...e.to,
              y: 1.2
            },
            sync: !0,
            lead: 0.05,
            when: 0.05,
            stack: !0,
          }));
      },
      knockback(e) {
        let t = G(e.dst);
        if (t) {
          let n = q(e);
          (J(`drag_tung`, -5 + n.db, 0.8, {
              ...n,
              follow: t,
              track: !0
            }),
            Z(t, `smerte`, 1, {
              when: 0.05
            }));
        }
      },
      jump(e) {
        let t = G(e.src);
        if (!t || nn(t)) return;
        let n = q(e),
          r = E[t.klass];
        (J(`hopp`, r.step + 1 + n.db, r.rate, {
            ...n,
            prio: n.prio - 1.5,
            follow: t,
            y: 0.2
          }),
          d() < 0.12 && Z(t, `angrep`, -9));
      },
      land(e) {
        let t = G(e.src);
        if (!t || nn(t)) return;
        let n = q(e),
          r = E[t.klass],
          i = e.knocked || e.amount > 14;
        if (A[e.ability]?.down) {
          let n = q(e, 2);
          (Y(A[e.ability].down, n, {
            follow: t,
            y: 0.1,
            sync: !0
          }), m?.focus(3, 0.2));
        } else
          (J(`land`, r.step + (i ? 8 : 3) + n.db, r.rate * (i ? 0.9 : 1.05), {
              ...n,
              prio: n.prio - 1,
              follow: t,
              y: 0.1,
              sync: !0,
            }),
            ei.step(t, oe(t.pos.x, t.pos.z), 1, {
              prio: n.prio - 1,
              bus: n.bus
            }),
            e.knocked && J(`fall`, -7 + n.db, 1.1, {
              ...n,
              follow: t,
              y: 0.1,
              sync: !0
            }));
      },
      stealthOff(e) {
        let t = G(e.src);
        t && (!B || t.team === B.team) && J(`slipp_skygge`, -10, 1.25, {
          ...q(e),
          follow: t
        });
      },
      zoneOn(e) {
        let t = te[e.ability];
        if (!t) return;
        let n = q(e),
          r = X(t[0], t[1] + n.db, {
            ...(e.follow ?
              {
                follow: () => (G(e.follow) ? K(G(e.follow), 0.2) : null)
              } :
              {
                pos: {
                  ...e.pos,
                  y: 0.4
                }
              }),
            when: e.impactAt ? Math.max(0, e.impactAt - e.t) : 0.15,
            fadeIn: 0.4,
            bus: n.bus,
            prio: 1.6,
            roll: 0.9,
          });
        r && lt.set(e.zoneId, r);
      },
      zoneOff(e) {
        if (
          (lt.get(e.zoneId)?.stop(e.reason === `expired` ? 0.7 : 0.08),
            lt.delete(e.zoneId),
            e.reason === `stomped`)
        ) {
          let t = q({
              src: e.by,
              dst: e.src
            }, 1),
            n = e.pos ?? G(e.by)?.pos;
          n &&
            J(`totem_knekk`, 1 + t.db, 1, {
              ...t,
              prio: 3,
              pos: {
                x: n.x,
                y: 0.6,
                z: n.z
              },
              sync: !0
            });
        }
      },
      countdown(e) {
        (e.left >= 9 &&
          W(`start`, 8) &&
          (B && Q(E[B.klass].grip, -7, 1, {
              when: 0.5,
              bus: `egen`
            }),
            h?.crowd(`klan_jubel`, B?.team ?? 0, -7, 0.4)),
          e.left > 0 &&
          e.left <= 5 &&
          Q(`tromme`, -5 + (5 - e.left) * 1.1, 1, {
            sync: !0,
            send: 0.3,
            bus: `egen`
          }));
      },
      gates(e) {
        let t = e.open !== !1;
        for (let e of [1, -1])
          J(t ? `port_opp` : `port_ned`, t ? 2 : 0, e > 0 ? 1 : 0.97, {
            pos: {
              x: 0,
              y: 3,
              z: 36 * e
            },
            prio: 3,
            stack: !0,
            bus: `egen`,
          });
        t &&
          (Q(`tromme_stor`, 1, 1, {
              sync: !0,
              send: 0.35,
              bus: `egen`
            }),
            J(`horn`, 2, 1, {
              pos: {
                x: 6,
                y: 7,
                z: (B?.team ? -1 : 1) * 40
              },
              prio: 4,
              bus: `egen`,
              when: 0.06,
            }),
            h?.crowd(`klan_jubel`, B?.team ?? 0, -4, 0.5));
      },
      fail(e) {
        e.reason !== `gcd` &&
          (e.reason === `resource` || e.reason === `combo` ?
            W(`tomt`, 1.8) && Q(`tomt`, -11, 1, {
              sync: !0
            }) :
            W(`fail`, e.reason === `cooldown` ? 0.9 : 0.5) &&
            Q(`ui_ikkeklar`, e.reason === `cooldown` ? -14 : -10, 1));
      },
      death(e) {
        let t = G(e.dst);
        if (!t) return;
        lr(t.id, 0.05);
        for (let [e, n] of U) e.startsWith(t.id + `|`) && (n.stop(0.3), U.delete(e));
        let n = q(e, 2);
        (Z(t, `dod`, 5),
          J(`fall`, 0 + n.db, E[t.klass]?.rate ?? 1, {
            ...n,
            prio: 3,
            follow: t,
            y: 0.1,
            sync: !0,
            when: 0.95,
          }),
          m?.duckMusic(7, 1.1, 1.6),
          m?.focus(4, 0.4));
        let r = B && t.team !== B.team;
        (B &&
          (r ?
            Q(`drap`, e.src === B.id ? 1 : -4, 1, {
              sync: !0,
              bus: `egen`,
              send: 0.3
            }) :
            Q(`venn_falt`, t === B ? 2 : -1, t === B ? 0.84 : 1, {
              sync: !0,
              bus: `egen`,
              send: 0.3,
            })),
          $.delete(t.id),
          nr(t, null),
          B &&
          (h?.crowd(r ? `klan_jubel` : `klan_skuffet`, B.team, r ? -1 : -2, 0.35),
            t !== B && h?.crowd(r ? `klan_skuffet` : `klan_jubel`, 1 - B.team, -6, 0.5)));
      },
      matchEnd(e) {
        for (let e of [V, H, lt, U, er]) {
          for (let t of e.values())(t.v ?? t).stop?.(0.5);
          e.clear();
        }
        ($.clear(),
          e.winner !== null &&
          e.winner !== void 0 &&
          (h?.crowd(`klan_jubel`, e.winner, 2, 0.5), h?.crowd(`klan_jubel`, e.winner, 0, 2.6)));
      },
      emote(e) {
        let t = G(e.src);
        t &&
          !nn(t) &&
          (W(`emote`, 3) && h?.crowd(`klan_jubel`, t.team, e.name === `victory` ? -3 : -8, 0.3),
            e.name !== `dans` && Z(t, `angrep`, -3, {
              when: 0.35
            }));
      },
      footstep(e) {
        let t = G(e.src);
        if (!t) return;
        let n = dr(t);
        n !== null && ((ur = n), ei.event(e, t));
      },
    };

  function dn(e, t, n) {
    t < 1 ||
      t > 3 ||
      J(`ladning`, (e === B ? -5 : an(e) ? -10 : -14) + (t === 3 ? 2 : 0), [1, 1.122, 1.335][t - 1], {
        ...n,
        follow: e,
        sync: !0,
      });
  }
  let er = new Map();

  function tr(e, t, n) {
    let r = e === B,
      i = {
        follow: e,
        y: 0.6,
        track: !0,
        sync: !0,
        lead: 0.28,
        prio: n || r ? 3.8 : 2.6,
        bus: n || r ? `egen` : `andre`,
        roll: n ? 0.2 : 0.4,
        threat: n,
      };
    (n && J(`varsel`, 1, 1, {
        ...i,
        when: 0
      }),
      J(t + `_inn`, (n ? 3 : r ? 1 : -3) + (ue[t] ?? 0), 1, i),
      m?.duckMusic(n ? 7 : 5, 0.9, 1.4),
      m?.focus(n ? 7 : r ? 4 : 1, n ? 0.7 : 0.35));
    let [a, o] = j[t];
    er.get(e.id + t)?.stop(0.1);
    let s = X(a, o + (n ? 2 : r ? -2 : -6), {
      follow: () => K(e),
      prio: n ? 2.9 : r ? 2 : 1,
      bus: n || r ? `egen` : `andre`,
      roll: n ? 0.32 : 0.6,
      threat: n,
      fadeIn: 0.9,
    });
    s && er.set(e.id + t, s);
  }

  function nr(e, t) {
    for (let n of t ? [e.id + t] : Object.keys(j).map((t) => e.id + t)) {
      let t = er.get(n);
      if (!t || (t.stop(0.35), er.delete(n), e.dead)) continue;
      let r = an(e),
        i = e === B;
      J(n.slice(e.id.length) + `_ut`, r ? 0 : i ? -2 : -7, 1, {
        follow: e,
        y: 0.6,
        sync: !0,
        lead: 0.35,
        prio: r || i ? 3.2 : 2,
        bus: r || i ? `egen` : `andre`,
        roll: r ? 0.26 : 0.45,
        threat: r,
      });
    }
  }
  let $ = new Map(),
    rr = new Set(),
    ir = new Map(),
    ar = new Map();

  function or(e) {
    for (let [t, n] of $) {
      let r = G(t);
      !r || r.dead ?
        $.delete(t) :
        e < n.next ||
        (n.n++,
          (n.next = e + 0.5 + d() * 0.75),
          J(
            `hone`,
            (r === B || an(r) ? -1 : -4) + Math.min(3, n.n * 0.5),
            0.96 + d() * 0.16 + (n.n % 3 == 0 ? 0.12 : 0), {
              follow: r,
              y: 0.5,
              track: !0,
              prio: 2.4,
              bus: `egen`
            },
          ));
    }
  }

  function sr() {
    for (let e of z.zones ?? [])
      e.stood > 0.05 &&
      ne.has(e.ability ?? e.id) &&
      W(`knirk` + (e.id ?? e.zoneId), 0.3) &&
      J(`totem_press`, -3 + (e.stood ?? 0) * 5, 0.9 + (e.stood ?? 0) * 0.35, {
        pos: {
          x: e.pos.x,
          y: 0.5,
          z: e.pos.z
        },
        prio: 2.6,
        bus: `egen`,
      });
  }

  function cr() {
    for (let e of z.units.values()) {
      if ((ir.set(e.id, e.combo ?? 0), !B || e.team !== B.team)) continue;
      let t = e.hp / e.hpMax,
        n = ar.get(e.id);
      !n && !e.dead && t > 0 && t < 0.33 ?
        (ar.set(e.id, !0),
          e === B ?
          (Q(`fare`, -4, 1, {
            bus: `egen`,
            sync: !0,
            lead: 0.6
          }), m.focus(3, 0.4)) :
          W(`fare-venn`, 5) &&
          J(`fare`, -9, 1.12, {
            follow: e,
            prio: 2.8,
            bus: `egen`,
            sync: !0,
            lead: 0.4,
            roll: 0.3,
            threat: !0,
          })) :
        n && t > 0.5 && ar.delete(e.id);
    }
  }

  function lr(e, t) {
    let n = V.get(e);
    if (n) {
      n.v?.stop(t);
      for (let e of n.air ?? []) e && e.t0 > f.currentTime && e.stop(0.01);
      V.delete(e);
    }
  }
  let ur = 0,
    dr = (e) => (nn(e) ? null : e === B ? 0 : e.stealth ? -6 : an(e) ? 0 : -3),
    ei = le((e, t, n, r) => {
      let i = r.follow,
        a = i === B;
      (a || !B ? 0 : Math.hypot(i.pos.x - B.pos.x, i.pos.z - B.pos.z)) > (r.y > 0.5 ? 9 : 24) ||
      J(e, t + (a ? -1 : 1) + ($.has(i.id) ? -7 : 0), n * ($.has(i.id) ? 1.5 : 1), {
        ...r,
        prio: r.prio ?? (a ? 0.6 : 0.2),
        bus: r.bus ?? (a ? `egen` : `andre`),
        sync: !0,
      });
    });

  function ti() {
    if (!z || z.phase !== `fight`) return 0;
    let e = +!!er.size,
      t = 0;
    for (let e of z.units.values())
      e.dead || (e.hp / (e.hpMax || 1) < 0.35 && (t = Math.max(t, e === B ? 1 : 0.8)));
    return R(at * 0.42 + e * 0.3 + t * 0.3, 0, 1);
  }

  function ni(e) {
    (ri(0.15),
      (z = e),
      ei.reset(),
      ei.real.clear(),
      dt.clear(),
      ut.clear(),
      (at = 0),
      $.clear(),
      rr.clear(),
      ir.clear(),
      ar.clear(),
      (B = z ? ([...z.units.values()].find((e) => e.control === `player`) ?? null) : null),
      z && m?.crowd(z.units.size),
      z && b.use([...new Set([...z.units.values()].map((e) => e.klass))]));
  }

  function ri(e) {
    for (let e of [V, H, lt, U, er]) e.clear();
    m?.stopAll(e, (e) => e.o.bus === `omgivelser` || e.o.bus === `ui`);
  }

  function ii() {
    if (B && !B.dead && z.phase === `fight`)
      for (let [e, t] of Object.entries(B.cooldowns ?? {})) {
        let n = dt.get(e);
        t > z.time ?
          dt.set(e, t) :
          n !== void 0 &&
          (dt.delete(e),
            (r[e]?.cd ?? 0) >= 9 &&
            W(`klar`, 0.25) &&
            Q(`ui_klar`, r[e].cd >= 45 ? -15 : -20, r[e].cd >= 45 ? 0.84 : 1));
      }
  }

  function ai(e) {
    if (!B || B.dead || z.phase !== `fight`) return;
    let t = B.hp / B.hpMax;
    t < 0.33 && e > ct && ((ct = e + 0.62 + t * 1.5), Q(`puls`, -5 - t * 14, 1, {
      bus: `egen`
    }));
  }
  let oi = p ?
    setInterval(() => {
      m &&
        !ot &&
        z &&
        x.state !== `meny` &&
        z.phase !== `over` &&
        performance.now() - st > 280 &&
        ((ot = !0), m.pause(!0));
    }, 120) :
    0,
    si = (t) => {
      let n = t.target?.closest?.(`button, [role="button"], input[type="checkbox"], select`);
      if (!(!n || n.disabled || n.closest(`[data-lyd="av"]`) || n.classList.contains(`rt`))) {
        if (n.matches(`.m-velg-rad button`)) {
          let t = e[[...n.parentElement.children].indexOf(n)];
          (Q(`ui_bytt`, -9, 1, {
            sync: !0
          }), E[t] && Q(E[t].grip, -10, 1, {
            when: 0.06
          }));
        } else
          n.matches(`.m-kjemp`) ?
          (Q(`ui_bekreft`, -4, 0.92, {
            sync: !0
          }), Q(`ui_start`, -4, 1, {
            when: 0.05,
            send: 0.2
          })) :
          n.matches(`.valg button, .plass`) ?
          Q(`ui_bytt`, -11, 1.05, {
            sync: !0
          }) :
          n.matches(`.btn.gull`) ?
          Q(`ui_bekreft`, -7, 1, {
            sync: !0
          }) :
          Q(`ui_klikk`, -7, 1, {
            sync: !0
          });
      }
    },
    ci = 0,
    li = (e) => {
      if (e.target?.type !== `range`) return;
      let t = performance.now();
      t - ci > 90 && ((ci = t), Q(`ui_klikk`, -8, 1.15, {
        sync: !0
      }));
    };
  s && (document.addEventListener(`click`, si, !0), document.addEventListener(`input`, li, !0));
  let ui = {
    setArena(e) {
      (ae(e), h?.set(e));
    },
    unlock: L,
    onEvent: function(e, t) {
      if (!v) {
        (t && t !== z && ni(t), typeof e.t == `number` && (rt = e.t));
        try {
          un[e.type]?.(e);
        } catch (t) {
          W(`feil` + e.type, 10) && console.warn(`Lydfeil`, e.type, t);
        }
      }
    },
    update: function(e, t = 0) {
      if (!m || v) return;
      let n = f.currentTime,
        r = R(n - it, 0, 0.1);
      if (((it = n), (st = p ? performance.now() : 0), ot && ((ot = !1), m.pause(!1)), z && !B)) {
        for (let e of z.units.values())
          if (e.control === `player`) {
            B = e;
            break;
          }
      }
      let i =
        z &&
        (x.state === `kamp` || x.state === `forberedelse` || z.phase !== `over`) &&
        x.state !== `meny` ?
        B :
        null;
      if (i) {
        let n = B.view ?? B.pos;
        m.listener(n.x + (e.x - n.x) * 0.35, 1.7, n.z + (e.z - n.z) * 0.35, t, n.x, n.z);
      } else m.listener(e.x, e.y ?? 1.6, e.z, t);
      if (z) {
        rt = Math.max(rt, z.time ?? 0) + 0;
        for (let [e, t] of V) {
          if (t.until !== void 0) {
            n > t.until && (t.v?.stop(0.12), V.delete(e));
            continue;
          }
          if (!t.v) continue;
          let r = R((z.time - t.t0) / t.dur, 0, 1);
          if (t.channel) {
            t.v.setLevel(t.db + (t.ability === `virvel` ? 0 : -1));
            continue;
          }
          let i = B && z.units.get(e)?.team !== B.team ? 4 : 8;
          (t.v.setLevel(t.db - i + (i + 1) * Math.sqrt(r)),
            t.v.setRate(t.r * (0.93 + 0.17 * r * r), 0.06),
            t.v.setCut(1100 * 14 ** r));
        }
        for (let e of H.values())
          e.dur && e.v.setLevel(e.from + (e.to - e.from) * R((rt - e.t0) / e.dur, 0, 1));
        i &&
          (ei.update(z.units.values(), r, dr),
            ii(),
            ai(n),
            z.phase === `fight` && (cr(), $.size && or(n), sr()));
      }
      (m.move(), (at *= Math.exp(-r / 5)), x.intensity(ti(), r), h?.update(r, x.state === `kamp`));
    },
    music: function(e) {
      ((_ = e),
        e === `meny` && (m?.crowd(6), (z = null), (B = null), ri(0.4), ot && ((ot = !1), m?.pause(!1))),
        e === `forberedelse` && (st = p ? performance.now() + 1500 : 0),
        x && (I() || !p) && x.play(e));
    },
    volumes: C,
    ready: S,
    ctx: f,
    bank: b,
    emit: J,
    loop: X,
    own: Q,
    get mixer() {
      return m;
    },
    get tracks() {
      return x;
    },
    get places() {
      return h;
    },
    get heat() {
      return at;
    },
    dispose() {
      ((v = !0),
        clearInterval(oi),
        F?.(),
        document.removeEventListener(`click`, si, !0),
        document.removeEventListener(`input`, li, !0),
        document.removeEventListener(`visibilitychange`, tt));
      for (let e of se) window.removeEventListener(e, ce, !0);
      p && f.close().catch(() => {});
    },
  };
  return (p && (globalThis.__audio = ui), ui);
}

function nt() {
  let e = () => {};
  return {
    unlock: e,
    onEvent: e,
    update: e,
    music: e,
    volumes: {},
    ready: Promise.resolve(),
    dispose: e,
  };
}
export {
  tt as createAudio
};