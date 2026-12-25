function gt(t, n, a, o, e, r, s, i) {
  const c = Math.hypot(a, o);
  return {
    x: t,
    z: n,
    dx: a / c,
    dz: o / c,
    half: e,
    size: r,
    count: s,
    length: r * s,
    steps: i
  };
}

function Kt(t, n, a, o, e, r) {
  for (const s of t) {
    const i = n - s.x,
      c = a - s.z;
    if (Math.abs(i * s.dz - c * s.dx) > s.half) continue;
    const u = i * s.dx + c * s.dz;
    if (u < 0 || u > s.length) continue;
    const h = s.steps(o) * s.size * e,
      d = h > 0 ? Math.max(0, Math.min(h, s.length - r - u)) : Math.min(0, Math.max(h, r - u));
    return [n + d * s.dx, a + d * s.dz, 0, 0];
  }
  return null;
}
const Pn = Math.PI / 2,
  tt = Math.SQRT1_2,
  z = 9,
  Pt = 9,
  On = 4,
  T = (z * Pt) / 2,
  Mt = 4.5,
  nt = 13.5,
  Bt = 22.45,
  _t = 22.5,
  U = 9,
  vt = [0, 1, 7, 8],
  C = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  w = [
    [1, -1],
    [1, 1],
    [-1, 1],
    [-1, -1],
  ],
  En = [4.75, 13.35],
  Rn = [13.65, 22.3],
  kn = {
    a: 4.7,
    r: 13.3
  },
  O = {
    every: 60,
    first: 25,
    warn: 5,
    gap: 0.3,
    dur: {
      turn: 1.25,
      drift: 1.1
    },
    edge: 0.6
  },
  y = 53,
  _ = 65.25,
  Ft = C.map(([t, n], a) => gt(t * T, n * T, t, n, 2.65, z, 3, (o) => (o.type === 'drift' ? o.out[a] : 0))),
  Ut = C.map(([t, n], a) => {
    const o = w[a][0] * _ - t * y,
      e = w[a][1] * _ - n * y,
      r = 5 / Math.hypot(o, e);
    return gt(t * y + r * o, n * y + r * e, o, e, 2.45, z, 6, (s) => (s.type === 'turn' ? -s.k[1] : 0));
  }),
  V = (t, n, a) => Math.max(n, Math.min(a, t)),
  ft = (t, n, a) => {
    const o = V((a - t) / (n - t), 0, 1);
    return o * o * (3 - 2 * o);
  },
  Zt = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  Xt = (t, n, a) => {
    const o = Math.cos(a),
      e = Math.sin(a);
    return [t * o + n * e, -t * e + n * o];
  };

function Ln(t = Math.random, n = !0) {
  const a = (s) => s[Math.floor(t() * s.length)],
    o = a(n ? ['TD', 'TD', 'DT', 'DT', 'TDT', 'TDT', 'DTD'] : ['TD', 'DT']);
  let e = a(['H', 'V']);
  const r = [...o].map((s) => {
    if (s === 'D') return {
      type: 'drift',
      out: C.map(() => a(n ? [1, 2, 2, 3, 3] : [1, 2]))
    };
    const i = a(n ? [-2, -1, 1, 2] : [-1, 1]);
    let c = n ? a([-2, -1, 1, 2]) : -i;
    c === i && (c = -i);
    const u = vt.slice();
    for (let d = u.length - 1; d > 0; d--) {
      const l = Math.floor(t() * (d + 1));
      [u[d], u[l]] = [u[l], u[d]];
    }
    const h = {
      type: 'turn',
      k: [i, c],
      mode: e,
      lines: u.slice(0, n ? a([2, 3, 3, 4]) : 2).map((d) => ({
        i: d,
        k: a(n ? [-2, -1, 1, 2] : [-1, 1])
      })),
    };
    return ((e = e === 'H' ? 'V' : 'H'), h);
  });
  if (o === 'TDT') {
    const s = r[0].k[0],
      i = r[2];
    (s + i.k[1]) % 4 === 0 && (i.k[1] = a([-2, -1, 1, 2].filter((c) => (s + c) % 4 !== 0 && c !== i.k[0])));
  }
  return r;
}
const wn = (t) => t.reduce((n, a) => n + O.dur[a.type], 0) + O.gap * Math.max(0, t.length - 1),
  Hn = (t) => ({
    beats: t,
    bi: 0,
    bt: 0,
    be: 0,
    rest: 0,
    t: 0
  });

function Dn(t, n, a, o) {
  if (((t.t += n), t.rest > 0)) return ((t.rest -= n), !1);
  const e = t.beats[t.bi];
  if (!e) return !0;
  t.bt += n;
  const r = Math.min(1, t.bt / O.dur[e.type]),
    s = Zt(r),
    i = t.be;
  return (
    (t.be = s),
    a && a(e, i, s - i, r),
    r < 1 ?
    !1 :
    (o && o(e, t.bi),
      t.bi++,
      (t.bt = 0),
      (t.be = 0),
      t.bi >= t.beats.length ? !0 : ((t.rest = O.gap), !1))
  );
}
const kt = (t, n, a, o) => {
    const e = w[a][0],
      r = w[a][1],
      s = t * e - o * tt,
      i = n * r - o * tt;
    return s >= z / 2 && i >= z / 2 && s * s + i * i <= nt * nt;
  },
  jt = (t) => [0.55 * ft(0, 0.18, t) * (1 - ft(0.82, 1, t)), -0.62 * ft(0, 0.12, t)];

function Nn(t, n, a, o, e, r) {
  if (a.type === 'turn') {
    const i = Math.hypot(t, n);
    if (i < Bt) {
      if (i < Mt) return null;
      const l = a.k[i < nt ? 0 : 1] * Pn * e,
        f = Xt(t, n, l);
      return [f[0], f[1], l, 0];
    }
    if (Math.abs(t) > T || Math.abs(n) > T) return Kt(Ut, t, n, a, e, O.edge);
    if (Math.abs(t) < _t && Math.abs(n) < _t) return null;
    const c = V(Math.floor(((a.mode === 'H' ? n : t) + T) / z), 0, Pt - 1);
    let u = 0;
    for (const l of a.lines) l.i === c && (u = l.k);
    if (!u) return null;
    const h = u * z * e,
      d = T - O.edge;
    return a.mode === 'H' ? [V(t + h, -d, d), n, 0, 0] : [t, V(n + h, -d, d), 0, 0];
  }
  for (let i = 0; i < 4; i++) {
    const c = C[i][0],
      u = C[i][1],
      h = t * c + n * u,
      d = Math.abs(t * u - n * c);
    if (h < Mt || d > z / 2) continue;
    const l = Ft[i],
      f = d <= l.half ? T + l.length : T;
    if (h > f) continue;
    const m = Math.max(h, Math.min(f - O.edge, h + l.steps(a) * z * e));
    return [t + c * (m - h), n + u * (m - h), 0, 0];
  }
  const s = U * o;
  for (let i = 0; i < 4; i++) {
    const c = kt(t, n, i, s);
    if (!c && !kt(t, n, i, U + s)) continue;
    const u = t + w[i][0] * U * e * tt,
      h = n + w[i][1] * U * e * tt,
      d = Math.hypot(u, h);
    if (d > 23.4) return null;
    const l = jt(r);
    return [u, h, 0, c ? l[0] : d < 22.8 ? l[1] : 0];
  }
  return null;
}
const Ca = Object.freeze(
    Object.defineProperty({
        __proto__: null,
        CELL: z,
        CORNER: kn,
        DIAG: w,
        ENVOY: _,
        FLOOR: O,
        GALLERY_ROADS: Ft,
        GALLERY_WALKS: Ut,
        HALF: T,
        JUNCTION: y,
        KD: U,
        LINES: vt,
        MID: On,
        N: Pt,
        RIN: nt,
        RING0: En,
        RING1: Rn,
        RK: Mt,
        ROUT: Bt,
        RT: _t,
        SIDE: C,
        carry: Nn,
        cornerLift: jt,
        ease: Zt,
        makePlan: Ln,
        moveTime: wn,
        newRun: Hn,
        rotY: Xt,
        stepRun: Dn,
      },
      Symbol.toStringTag, {
        value: 'Module'
      },
    ),
  ),
  at = Math.PI * 2,
  x = at / 8,
  q = at / 16,
  I = 14,
  xt = 11.2,
  yn = 14.5,
  Ot = 22.5,
  G = 22.5,
  S = 46.5,
  K = 87,
  B = 2.5,
  Yt = 1.5,
  ot = 8,
  $t = 3 * ot,
  ct = 66,
  Qt = 1.6,
  Z = 76,
  Vt = 16.3,
  ht = 15.3,
  qt = 19.5,
  Jt = 50.5,
  tn = 18.5,
  H = {
    every: 60,
    first: 25,
    warn: 5,
    gap: 0.35,
    dur: {
      turn: 1.5,
      drift: 1.3
    },
    chime: 45
  },
  Et = ['huu', 'sinh', 'thuong', 'do', 'canh', 'tu', 'kinh', 'khai'],
  In = {
    huu: 'jade',
    sinh: 'jade',
    khai: 'jade',
    thuong: 'red',
    tu: 'red',
    kinh: 'red',
    do: 'amber',
    canh: 'amber',
  },
  A = {
    thuong: {
      bleed: 0.09,
      boss: 0.012
    },
    tu: {
      every: 3,
      hit: 0.45,
      boss: 0.03
    },
    kinh: {
      slow: 6
    },
    canh: {
      daze: 6,
      boss: 2
    },
    sinh: {
      heal: 0.03
    },
    huu: {
      haste: 1.5
    },
    khai: {
      dmg: 1.2
    },
  },
  Gn = (t, n, a) => Math.max(n, Math.min(a, t)),
  E = (t) => ((Math.round(t) % 8) + 8) % 8,
  nn = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  lt = (t, n) => {
    const a = n * Math.sin(t),
      o = -n * Math.cos(t);
    return [Math.abs(a) < 1e-9 ? 0 : a, Math.abs(o) < 1e-9 ? 0 : o];
  },
  an = (t) => (t.type === 'turn' ? Math.sign(t.ki) : 0),
  on = Array.from({
    length: 8
  }, (t, n) => {
    const [a, o] = lt(n * x, 1),
      e = K - 1.5 - 4 * ot;
    return gt(a * e, o * e, a, o, B - 0.1, ot, 4, (r) => (r.type === 'drift' ? 2 : 0));
  }),
  D = (t, n) => Math.atan2(t, -n),
  dt = (t) => ((t = (t + Math.PI) % at), t < 0 && (t += at), t - Math.PI),
  ut = (t, n) => E(D(t, n) / x);

function sn(t, n) {
  const a = Math.hypot(t, n);
  if (a < G || a > S) return -1;
  const o = D(t, n) / x,
    e = Math.round(o);
  return Math.abs(a * Math.sin((o - e) * x)) <= B + 0.25 ? E(e) : -1;
}
const j = (t, n) => Et[E(t - n)],
  en = (t, n) => E(Et.indexOf(t) + n);

function rn(t, n = 0.5, a = 0) {
  let o = Math.hypot(t.x, t.z);
  if (o < 1e-6) return ((t.x = 0), (t.z = I + n), t);
  const e = (r) => {
    ((t.x *= r / o), (t.z *= r / o), (o = r));
  };
  if ((o > K - 0.4 - n ? e(K - 0.4 - n) : o < I + n && e(I + n), o > G + 0.25 && o < S - 0.25)) {
    const r = D(t.x, t.z) / q - a * 2,
      s = Math.round(r),
      i = o * Math.sin((r - s) * q),
      c = (s % 2 === 0 ? B : Yt) - 0.45;
    if (Math.abs(i) > c) {
      const u = Math.abs(i) - c,
        h = o - G,
        d = S - o;
      if (u < Math.min(h, d) + 1.2) {
        const l = (s + a * 2) * q + Math.asin((Math.sign(i) * c) / o);
        ((t.x = o * Math.sin(l)), (t.z = -o * Math.cos(l)));
      } else e(h < d ? G + 0.25 : S - 0.25);
    }
  }
  return t;
}

function Wn(t = Math.random) {
  const n = (o) => o[Math.floor(t() * o.length)],
    a = n([1, 1, 2, 2, 3]) * n([-1, 1]);
  return [{
    type: 'turn',
    ko: a,
    ki: -Math.sign(a) * n([1, 2, 2, 3])
  }, {
    type: 'drift'
  }];
}
const cn = (t) => [{
    type: 'turn',
    ko: t < 0 ? -1 : 1,
    ki: 0
  }],
  Cn = (t) => t.reduce((n, a) => n + H.dur[a.type], 0) + H.gap * Math.max(0, t.length - 1),
  hn = (t) => ({
    beats: t,
    bi: 0,
    bt: 0,
    be: 0,
    rest: 0,
    t: 0
  });

function Kn(t, n, a, o) {
  if (((t.t += n), t.rest > 0)) return ((t.rest -= n), !1);
  const e = t.beats[t.bi];
  if (!e) return !0;
  t.bt += n;
  const r = Math.min(1, t.bt / H.dur[e.type]),
    s = nn(r),
    i = t.be;
  return (
    (t.be = s),
    a && a(e, i, s - i, r),
    r < 1 ?
    !1 :
    (o && o(e, t.bi),
      t.bi++,
      (t.bt = 0),
      (t.be = 0),
      t.bi >= t.beats.length ? !0 : ((t.rest = H.gap), !1))
  );
}

function Bn(t, n) {
  n.type === 'turn' && ((t.out = E(t.out + n.ko)), (t.inn = E(t.inn + n.ki)));
}

function vn(t, n, a, o, e, r) {
  const s = Math.hypot(t, n);
  if (s <= I) return null;
  if (a.type === 'turn') {
    const f = s >= S ? (Math.abs(s - ct) <= Qt ? an(a) : 0) : s > Ot ? a.ko : a.ki;
    if (!f) return null;
    const m = f * x * e,
      v = Math.cos(m),
      Rt = Math.sin(m);
    return [t * v - n * Rt, t * Rt + n * v, -m, 0];
  }
  if (s >= S) return Kt(on, t, n, a, e, 0.9);
  const i = D(t, n),
    c = Math.round(i / x) * x,
    u = dt(i - c),
    h = B - 0.7;
  let d = s * Math.cos(u),
    l = s * Math.sin(u);
  return (
    (l += (Gn(l, -h, h) - l) * Math.min(1, e * 14)),
    (d = Math.max(d, Math.min(S - 0.9, d + $t * e))),
    [d * Math.sin(c) + l * Math.cos(c), -d * Math.cos(c) + l * Math.sin(c), 0, 0]
  );
}
const Fn = (t) => {
    const n = t.length,
      a = t.map((o, e) => {
        const r = t[Math.max(0, e - 1)],
          s = t[Math.min(n - 1, e + 1)],
          i = s[0] - r[0],
          c = s[1] - r[1],
          u = Math.hypot(i, c) || 1;
        return [c / u, -i / u];
      });
    return {
      pts: t,
      normals: a,
      last: n - 1
    };
  },
  Un = (t = Math.random) => ({
    out: Math.floor(t() * 8),
    inn: 0,
    tuT: A.tu.every,
    chimeT: 0,
    steer: !1
  }),
  ln = (t, n, a) => {
    const o = t.M.LANES[n];
    return o.alt != null && a ? o.alt : o.gate;
  };

function Lt(t, n, a, o) {
  !(a > 0) ||
  n.hp <= 0 ||
    (o && ((n.hitAge = 0), t.emit({
        e: 'doorhurt',
        id: n.id,
        d: Math.round(a)
      })),
      !t.soak(n, a) && ((n.hp -= a), n.hp <= 0 && t.kill(n, 0)));
}

function Zn(t, n) {
  const a = t.floor,
    o = n.id % 2 ? 1 : -1,
    e = E(n.lane + o),
    r = ln(t, e, n.id % 4 >= 2),
    s = t.standingGate(r, t.G[r].fx, t.G[r].fz),
    i = D(n.x, n.z),
    c = i + dt(e * x - i),
    u = Math.hypot(n.x, n.z),
    h = Math.max(3, Math.ceil(Math.abs(c - i) / 0.2)),
    d = [
      [n.x, n.z]
    ];
  for (let l = 1; l <= h; l++) d.push(lt(i + ((c - i) * l) / h, u + (Jt - u) * Math.min(1, l / 2)));
  ((n.lane = e),
    (n.gate = s),
    (n.det = !0),
    (n.wp = 1),
    (n.rt = Fn([...d, ...t.routes[e][s].pts.slice(2)])),
    j(e, a.out) === 'do' && (n.det = !1));
}

function Xn(t, n) {
  const a = t.floor;
  (a.chimeT > 0 && (a.chimeT -= n), (a.tuT -= n));
  const o = a.tuT <= 0;
  o && (a.tuT = A.tu.every);
  let e = 0;
  for (let r = t.enemies.length - 1; r >= 0; r--) {
    const s = t.enemies[r];
    if (!s) continue;
    if (!s.home && s.state === 'march' && (!s.rt || s.det) && !s.def.fly) {
      const h = Math.hypot(s.x, s.z);
      h < S + 3.4 &&
        h > S + 0.6 &&
        ut(s.x, s.z) === s.lane &&
        Math.abs(dt(D(s.x, s.z) - s.lane * x)) < 0.12 &&
        j(s.lane, a.out) === 'do' &&
        Zn(t, s);
    }
    const i = sn(s.x, s.z);
    if (i < 0) continue;
    const c = j(i, a.out),
      u = !!s.def.boss;
    if (c === 'thuong') Lt(t, s, s.mhp * (u ? A.thuong.boss : A.thuong.bleed) * n, !1);
    else if (c === 'tu') o && (Lt(t, s, s.mhp * (u ? A.tu.boss : A.tu.hit), !0), e++);
    else if (c === 'kinh') s.slow = Math.max(s.slow, A.kinh.slow);
    else if (c === 'canh' && s.mazed !== a.n * 8 + i) {
      s.mazed = a.n * 8 + i;
      const h = u ? A.canh.boss : A.canh.daze;
      ((s.stun = Math.max(s.stun, h)), (s.dazed = Math.max(s.dazed, h)));
    }
  }
  o && t.emit({
    e: 'doorhit',
    d: en('tu', a.out),
    n: e
  });
}

function jn(t, n) {
  if (n.home) return;
  const a = Math.hypot(n.x, n.z),
    o = ut(n.x, n.z),
    e = ln(t, o, n.id % 2);
  ((n.lane = o),
    (n.gate = t.standingGate(e, n.x, n.z)),
    (n.rt = null),
    (n.det = !1),
    (n.wp = a > S + 0.5 ? (a > ct ? 1 : 2) : Math.min(t.rt(n).last, t.nearestWp(n))));
}

function Yn(t, n, a, o) {
  if (!t.home) return !1;
  if (n.type !== 'turn' || (!t.rode && Math.hypot(t.x, t.z) >= S + 0.5)) return !0;
  const e = a < 1 ? Math.min(1, o / (1 - a)) : 1,
    r = t.home.x - t.x,
    s = t.home.z - t.z;
  return (
    (t.rode = !0),
    (t.x += r * e),
    (t.z += s * e),
    e < 1 && Math.hypot(r, s) > 0.3 ?
    ((t.f = Math.atan2(r, s)), (t.moving = !0)) :
    ((t.f = t.home.f), (t.moving = !1)),
    !0
  );
}

function $n(t, n) {
  if (n.king < 0 || !n.home) return !1;
  const a = j(ut(n.home.x, n.home.z), t.floor.out);
  return a === 'do' || a === 'canh';
}

function Qn(t, n, a) {
  const o = t.floor,
    e = t.players.get(n);
  if (
    !e ||
    e.dead ||
    t.phase !== 'combat' ||
    o.run ||
    o.chimeT > 0 ||
    o.t < H.warn + 1.5 ||
    Math.hypot(e.x, e.z) > Ot + 1.5
  )
    return !1;
  ((o.chimeT = H.chime), (o.steer = !0), o.n++, (o.run = hn(cn(a))));
  for (const r of t.enemies) r.moving = !1;
  return (t.emit({
    e: 'floor',
    n: o.n,
    beats: o.run.beats,
    by: n
  }), !0);
}
const Ka = Object.freeze(
    Object.defineProperty({
        __proto__: null,
        A16: q,
        A8: x,
        DOOR: A,
        DOORS: Et,
        FAMILY: In,
        FLOOR: H,
        FRONT: Vt,
        GARDEN_WALK: ct,
        HEART_FRONT: ht,
        LANDING_ROADS: on,
        LW: B,
        OUT: $t,
        OUTER_COURT: Z,
        P: lt,
        POST: tn,
        PW: Yt,
        RG0: G,
        RG1: S,
        RING_WALK: qt,
        RP0: yn,
        RP1: Ot,
        RSH: K,
        RT: I,
        SHORE_WALK: Jt,
        SLAB: ot,
        SR: xt,
        WALK_HALF: Qt,
        angOf: D,
        begin: Un,
        carry: vn,
        chime: Qn,
        chimePlan: cn,
        dirAt: ut,
        dirOfDoor: en,
        doorAt: j,
        doors: Xn,
        ease: nn,
        fence: rn,
        gardenTurn: an,
        kept: $n,
        landed: jn,
        laneAt: sn,
        makePlan: Wn,
        mod8: E,
        moveTime: Cn,
        newRun: hn,
        recall: Yn,
        settle: Bn,
        stepRun: Kn,
        wrap: dt,
      },
      Symbol.toStringTag, {
        value: 'Module'
      },
    ),
  ),
  Ba = !0,
  dn = [{
      id: 'west',
      x: -20,
      z: -36,
      frontZ: -32.8,
      halfWidth: 2.4,
      nx: 0,
      nz: 1,
      front: 3.2
    },
    {
      id: 'main',
      x: 0,
      z: -36,
      frontZ: -32.8,
      halfWidth: 3,
      nx: 0,
      nz: 1,
      front: 3.2
    },
    {
      id: 'east',
      x: 20,
      z: -36,
      frontZ: -32.8,
      halfWidth: 2.4,
      nx: 0,
      nz: 1,
      front: 3.2
    },
  ],
  un = {
    minZ: -33.8,
    maxZ: -30.4,
    halfWidth: 24
  },
  Vn = {
    x: 0,
    z: -19,
    r: 2.5
  },
  R = [{
      id: 'east',
      gate: 2,
      pts: [
        [44, 41],
        [31, 37],
        [27, 27],
        [39, 16],
        [35, 3],
        [19, 6],
        [10, -2],
        [0, -6],
      ],
    },
    {
      id: 'west',
      gate: 0,
      pts: [
        [-39.5, 29.5],
        [-35, 39],
        [-27, 29],
        [-39, 15],
        [-30, 1],
        [-16, 6],
        [-8, -2],
        [0, -6],
      ],
    },
    {
      id: 'south',
      gate: 1,
      pts: [
        [0, 53],
        [9, 45],
        [3, 35],
        [-7, 26],
        [-4, 13],
        [9, 8],
        [3, 0],
        [0, -6],
      ],
    },
  ],
  pn = [
    [
      [-9, -16],
      [-20, -25],
      [-20, -32.8],
    ],
    [
      [0, -20],
      [0, -32.8],
    ],
    [
      [9, -16],
      [20, -25],
      [20, -32.8],
    ],
  ],
  qn = {
    elder: [-7.4, -22.2],
    teaLady: [9.2, -22.6],
    captain: [-5.4, -28.6]
  },
  mt = [{
      type: 'kingPipa',
      lane: 0,
      x: 49.5,
      z: 45.5,
      r: 5,
      f: -2.25
    },
    {
      type: 'kingSerpent',
      lane: 1,
      x: -46,
      z: 33,
      r: 5,
      f: 2.1
    },
    {
      type: 'kingSword',
      lane: 2,
      x: -5,
      z: 51,
      r: 5,
      f: 2.6
    },
  ],
  Jn = [{
      id: 'herb',
      gate: 0,
      x: -26.5,
      z: -27,
      r: 3.8
    },
    {
      id: 'book',
      gate: 1,
      x: 5.5,
      z: -28.5,
      r: 3.8
    },
    {
      id: 'arms',
      gate: 2,
      x: 26.5,
      z: -27,
      r: 3.8
    },
  ],
  ta = [{
      id: 'pond',
      x: 19,
      z: 14,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['toad', 3]
      ]
    },
    {
      id: 'nest',
      x: -15.5,
      z: 27,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['viper', 3]
      ]
    },
    {
      id: 'cairn',
      x: 50,
      z: 5,
      r: 5,
      respawn: 80,
      mobs: [
        ['golem', 1]
      ]
    },
    {
      id: 'marsh',
      x: -50,
      z: -12,
      r: 5,
      respawn: 60,
      mobs: [
        ['toad', 2],
        ['viper', 2],
      ],
    },
  ],
  na = {
    expanded: !0,
    BOUNDS: {
      minX: -80,
      maxX: 80,
      minZ: -35.2,
      maxZ: 92.48
    },
    LANES: [{
        ...R[0],
        pts: [
          [62, 64],
          [49, 60],
          [42, 49], ...R[0].pts.slice(1)
        ]
      },
      {
        ...R[1],
        pts: [
          [-63.5, 48.5],
          [-59, 58],
          [-45, 54], ...R[1].pts.slice(1)
        ]
      },
      {
        ...R[2],
        pts: [
          [0, 82],
          [9, 74],
          [3, 64], ...R[2].pts
        ]
      },
    ],
    KING_SPOTS: [{
        ...mt[0],
        x: 67.5,
        z: 68.5
      },
      {
        ...mt[1],
        x: -70,
        z: 52
      },
      {
        ...mt[2],
        x: -5,
        z: 80
      },
    ],
    CAMPS: [
      ...ta,
      {
        id: 'frostPool',
        look: 'pond',
        x: 65,
        z: 27,
        r: 4.5,
        respawn: 60,
        mobs: [
          ['toad', 2],
          ['viper', 1],
        ],
      },
      {
        id: 'highCairn',
        look: 'cairn',
        x: 36,
        z: 76,
        r: 5,
        respawn: 80,
        mobs: [
          ['golem', 1]
        ]
      },
      {
        id: 'wolfHollow',
        look: 'nest',
        x: -39,
        z: 74,
        r: 5,
        respawn: 60,
        mobs: [
          ['wolf', 3]
        ]
      },
      {
        id: 'iceMire',
        look: 'marsh',
        x: -66,
        z: 4,
        r: 5,
        respawn: 60,
        mobs: [
          ['viper', 2],
          ['toad', 1],
        ],
      },
    ],
  },
  g = Math.SQRT1_2,
  P = [{
      id: 'west',
      x: -30,
      z: 0,
      halfWidth: 2.6,
      nx: 0,
      nz: 1,
      front: 3.2
    },
    {
      id: 'main',
      x: -7,
      z: -7,
      halfWidth: 3,
      nx: g,
      nz: g,
      front: 3.2
    },
    {
      id: 'east',
      x: 0,
      z: -25,
      halfWidth: 2.6,
      nx: 1,
      nz: 0,
      front: 3.2
    },
  ],
  M = (t) => [t.x + t.nx * t.front, t.z + t.nz * t.front],
  At = {
    minX: -80,
    maxX: 80,
    minZ: -35.2,
    maxZ: 92.48
  },
  va = [
    [At.minX, 0],
    [-14, 0],
    [0, -14],
    [0, At.minZ],
  ],
  k = {
    x: -12,
    z: -8,
    r: 32,
    R: 43,
    bridges: [{
        id: 'east',
        a: -0.0908,
        w: 3.6
      },
      {
        id: 'south',
        a: 1.6635,
        w: 3.6
      },
      {
        id: 'main',
        a: Math.PI / 4,
        w: 3.6
      },
    ],
  },
  wt = (t, n) => [
    Math.round((k.x + Math.cos(t) * n) * 10) / 10,
    Math.round((k.z + Math.sin(t) * n) * 10) / 10,
  ],
  aa = (t) => [wt(k.bridges[t].a, k.r - 1), wt(k.bridges[t].a, k.R + 1)],
  [Ht, Dt, Nt] = [0, 1, 2].map(aa),
  J = [-10, 9],
  fn = [{
      id: 'east',
      gate: 2,
      pts: [
        [73, -24],
        [66, -15],
        [57, -16],
        [51, -22],
        [44, -16], Ht[1], Ht[0],
        [8, -3], J
      ],
    },
    {
      id: 'west',
      gate: 0,
      pts: [
        [-57, 79],
        [-45, 76],
        [-38, 63],
        [-30, 53],
        [-20, 46], Dt[1], Dt[0],
        [-12, 15], J
      ],
    },
    {
      id: 'south',
      gate: 1,
      pts: [
        [58, 78],
        [62, 66],
        [52, 50],
        [40, 42],
        [28, 33], Nt[1], Nt[0],
        [0, 11.5], J
      ],
    },
  ],
  st = [
    [
      [-18, 9.5],
      [-26, 8.2], M(P[0])
    ],
    [M(P[1])],
    [
      [1, -3],
      [3.6, -13], M(P[2])
    ]
  ],
  oa = fn.map((t) => st.map((n) => [...t.pts, ...n])),
  yt = (t) => [...st[t]].reverse(),
  sa = P.map((t, n) =>
    P.map((a, o) =>
      n === o ?
      null :
      n + o === 3 ?
      n === 1 ?
      [M(P[1]), ...st[2]] :
      [...yt(2), M(P[1])] :
      [...yt(n), J, ...st[o]],
    ),
  ),
  Fa = (() => {
    const {
      x: t,
      z: n,
      r: a,
      R: o,
      bridges: e
    } = k,
    r = (a + o) / 2,
      s = (o - a) / 2,
      i = [],
      c = (h, d, l) => {
        const f = h - t,
          m = d - n;
        return f * Math.cos(l.a) + m * Math.sin(l.a) < 0 ?
          1 / 0 :
          Math.abs(-f * Math.sin(l.a) + m * Math.cos(l.a));
      },
      u = Math.round((2 * Math.PI * r) / 3.4);
    for (let h = 0; h < u; h++) {
      const d = (h / u) * Math.PI * 2,
        l = t + Math.cos(d) * r,
        f = n + Math.sin(d) * r;
      l < -64 ||
        l > 64 ||
        f < -44 ||
        f > 64 ||
        e.some((m) => c(l, f, m) < s + m.w + 0.1) ||
        i.push([Math.round(l * 100) / 100, Math.round(f * 100) / 100, s]);
    }
    for (const h of e)
      for (const d of [-1, 1])
        for (let l = a + 1.6; l <= o - 1.5; l += 2.6) {
          const f = h.w + 2.4,
            m = t + Math.cos(h.a) * l - Math.sin(h.a) * f * d,
            v = n + Math.sin(h.a) * l + Math.cos(h.a) * f * d;
          i.push([Math.round(m * 100) / 100, Math.round(v * 100) / 100, 2.3]);
        }
    return i;
  })(),
  Ua = {
    x: 900,
    z: 900,
    r: 11
  },
  ea = [{
      id: 'isle',
      look: 'cairn',
      x: 46,
      z: -3,
      r: 5,
      respawn: 80,
      mobs: [
        ['frostStag', 1]
      ]
    },
    {
      id: 'grove',
      look: 'nest',
      x: -47,
      z: 30,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['pineSable', 3]
      ]
    },
    {
      id: 'spring',
      look: 'pond',
      x: 4,
      z: 49,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['snowHare', 3]
      ]
    },
    {
      id: 'ledge',
      look: 'marsh',
      x: 47,
      z: 15,
      r: 5,
      respawn: 60,
      mobs: [
        ['snowHare', 2],
        ['pineSable', 2],
      ],
    },
    {
      id: 'jadeBasin',
      look: 'cairn',
      idleYaw: 0.14,
      x: 67,
      z: 24,
      r: 5,
      respawn: 80,
      mobs: [
        ['moonBear', 1]
      ],
    },
    {
      id: 'snowPines',
      look: 'nest',
      x: -65,
      z: 37,
      r: 5,
      respawn: 60,
      mobs: [
        ['redPanda', 3]
      ]
    },
    {
      id: 'mirrorSpring',
      look: 'pond',
      x: -17,
      z: 74,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['rimeCrane', 3]
      ]
    },
    {
      id: 'cloudMarsh',
      look: 'marsh',
      x: 24,
      z: 71,
      r: 5,
      respawn: 60,
      mobs: [
        ['rimeCrane', 2],
        ['pineSable', 2],
      ],
    },
  ],
  ra = [{
      type: 'kingViper',
      lane: 0,
      x: 66,
      z: -28,
      r: 5,
      f: -0.64
    },
    {
      type: 'kingMantis',
      lane: 1,
      x: -64,
      z: 75,
      r: 5,
      f: 2.15
    },
    {
      type: 'kingMonkey',
      lane: 2,
      x: 50,
      z: 79,
      r: 5,
      f: -2.42
    },
  ],
  ia = [{
      id: 'herb',
      gate: 0,
      x: -33.6,
      z: 8,
      r: 3.8
    },
    {
      id: 'book',
      gate: 1,
      x: -16.8,
      z: 3.8,
      r: 3.8
    },
    {
      id: 'arms',
      gate: 2,
      x: 11.5,
      z: -16.5,
      r: 3.8
    },
  ],
  b = ([t, n], a = 1) => {
    for (let o = 0; o < (a & 3); o++)[t, n] = [-n, t];
    return [t === 0 ? 0 : t, n === 0 ? 0 : n];
  },
  pt = (t, n) => t.map((a) => b(a, n)),
  Y = 50 * Math.SQRT2,
  ca = {
    minX: -Y,
    maxX: Y,
    minZ: -Y,
    maxZ: Y
  },
  Tt = ['ne', 'se', 'sw', 'nw'],
  et = 4,
  St = {
    d: 13,
    r: 3,
    front: 4.4
  },
  zt = {
    r: 5.2,
    front: 6.7
  },
  W = [
    ...Tt.map((t, n) => {
      const [a, o] = b([St.d, -13], n),
        [e, r] = b([g, -g], n);
      return {
        id: t,
        x: a,
        z: o,
        halfWidth: 2.6,
        nx: e,
        nz: r,
        front: St.front,
        rad: St.r
      };
    }),
    {
      id: 'heart',
      x: 0,
      z: 0,
      halfWidth: 3,
      nx: 0,
      nz: 0,
      front: 0,
      hpK: 1.6,
      heart: !0,
      rad: zt.r,
      faces: Tt.map((t, n) => {
        const [a, o] = b([g, -g], n);
        return {
          nx: a,
          nz: o,
          front: zt.front,
          halfWidth: 3
        };
      }),
    },
  ],
  ha = [
    [59, -60],
    [64.5, -50],
    [57.5, -42],
    [44.5, -30],
    [43.5, -17.5],
    [35.5, -9.5],
    [26.5, -11.5],
    [22.5, -19],
  ],
  mn = Tt.map((t, n) => ({
    id: t,
    gate: n,
    pts: pt(ha, n)
  })),
  la = [
    [20.5, -12.5],
    [16.5, -7],
  ],
  Sn = (t) => b([zt.front * g, -6.7 * g], t),
  da = mn.map((t, n) => W.map((a, o) => (o === et ? [...t.pts, ...pt(la, n), Sn(n)] : [...t.pts, M(W[n])]))),
  ua = W.map((t, n) =>
    W.map((a, o) =>
      n < et && o === et ?
      [
        M(W[n]),
        ...pt(
          [
            [19.3, -12],
            [16.5, -7],
          ],
          n,
        ),
        Sn(n),
      ] :
      null,
    ),
  ),
  Za = [0, 1, 2, 3].flatMap((t) => [
    [34, -22, 4.6],
    [33, -27.5, 3.4],
    [36, -17.5, 2.5],
    [21, -37.5, 4.4],
    [26.5, -40.5, 3.2],
    [15.5, -35.5, 3],
    [39, -53, 5.6],
    [34, -55, 4.2],
    [44, -51, 3.5],
  ].map(([n, a, o]) => [...b([n, a], t), o]), ),
  pa = [{
      type: 'kingArcher',
      lane: 0,
      x: 64,
      z: -64,
      r: 5,
      f: -Math.PI / 4
    },
    {
      type: 'kingLancer',
      lane: 1,
      x: 64,
      z: 64,
      r: 5,
      f: (-3 * Math.PI) / 4
    },
    {
      type: 'kingShaman',
      lane: 2,
      x: -64,
      z: 64,
      r: 5,
      f: (3 * Math.PI) / 4
    },
    {
      type: 'kingFalconer',
      lane: 3,
      x: -64,
      z: -64,
      r: 5,
      f: Math.PI / 4
    },
  ],
  fa = [{
      id: 'herb',
      gate: 3,
      x: -11.5,
      z: 0,
      r: 3.8
    },
    {
      id: 'book',
      gate: 0,
      x: 0,
      z: -11.5,
      r: 3.8
    },
    {
      id: 'arms',
      gate: 1,
      x: 11.5,
      z: 0,
      r: 3.8
    },
  ],
  ma = [{
      id: 'rocks',
      look: 'cairn',
      x: 44,
      z: 5,
      r: 5,
      respawn: 80,
      mobs: [
        ['duneScorpion', 1]
      ]
    },
    {
      id: 'wreck',
      look: 'nest',
      x: -5,
      z: 44,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['sunScarab', 3]
      ]
    },
    {
      id: 'oasis',
      look: 'badlands',
      x: -44,
      z: -5,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['frillLizard', 3]
      ]
    },
    {
      id: 'bones',
      look: 'marsh',
      x: 5,
      z: -44,
      r: 5,
      respawn: 60,
      mobs: [
        ['frillLizard', 2],
        ['sunScarab', 2],
      ],
    },
    {
      id: 'ruins',
      look: 'cairn',
      idleYaw: 1.43,
      x: 60,
      z: -9,
      r: 5,
      respawn: 80,
      mobs: [
        ['duneRam', 1]
      ]
    },
    {
      id: 'caravan',
      look: 'nest',
      x: 9,
      z: 60,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['fennec', 3]
      ]
    },
    {
      id: 'desertSpring',
      look: 'badlands',
      x: -60,
      z: 9,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['hoopoe', 3]
      ]
    },
    {
      id: 'arch',
      look: 'marsh',
      x: -9,
      z: -60,
      r: 5,
      respawn: 60,
      mobs: [
        ['hoopoe', 2],
        ['fennec', 2],
      ],
    },
  ],
  $ = 60 * Math.SQRT2,
  Sa = {
    minX: -$,
    maxX: $,
    minZ: -$,
    maxZ: $
  },
  bt = ['n', 'e', 's', 'w'],
  rt = 4,
  F = {
    r: 4.6,
    front: 3,
    heartFront: 6.3
  },
  L = [
    ...bt.map((t, n) => {
      const [a, o] = b([0, -1], n);
      return {
        id: t,
        x: a * F.r,
        z: o * F.r,
        halfWidth: 2.4,
        nx: a,
        nz: o,
        front: F.front
      };
    }),
    {
      id: 'heart',
      x: 0,
      z: 0,
      halfWidth: 2.4,
      nx: 0,
      nz: 0,
      front: 0,
      hpK: 1.6,
      heart: !0,
      rad: F.r,
      faces: bt.map((t, n) => {
        const [a, o] = b([0, -1], n);
        return {
          nx: a,
          nz: o,
          front: F.heartFront,
          halfWidth: 2.4
        };
      }),
    },
  ],
  Ma = [
    [0, -73],
    [0, -y],
  ],
  Mn = bt.map((t, n) => ({
    id: t,
    gate: n,
    pts: pt(Ma, n)
  })),
  _n = (t) => b([0, -6.3], t),
  _a = Mn.map((t, n) => L.map((a, o) => (o === rt ? [...t.pts, M(L[n]), _n(n)] : [...t.pts, M(L[n])]))),
  xa = L.map((t, n) => L.map((a, o) => (n < rt && o === rt ? [M(L[n]), _n(n)] : null))),
  Aa = [{
      type: 'kingSpider',
      lane: 0,
      x: _,
      z: -_,
      r: 5,
      f: -Math.PI / 4
    },
    {
      type: 'kingPainter',
      lane: 1,
      x: _,
      z: _,
      r: 5,
      f: (-3 * Math.PI) / 4
    },
    {
      type: 'kingDrum',
      lane: 2,
      x: -_,
      z: _,
      r: 5,
      f: (3 * Math.PI) / 4
    },
    {
      type: 'kingIncense',
      lane: 3,
      x: -_,
      z: -_,
      r: 5,
      f: Math.PI / 4
    },
  ],
  Ta = [{
      id: 'herb',
      gate: 2,
      x: -18.6,
      z: 18.6,
      r: 3.8
    },
    {
      id: 'book',
      gate: 3,
      x: -18.6,
      z: -18.6,
      r: 3.8
    },
    {
      id: 'arms',
      gate: 0,
      x: 18.6,
      z: -18.6,
      r: 3.8
    },
  ],
  za = [{
      id: 'cistern',
      look: 'pond',
      x: -24,
      z: -52,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['brassKoi', 3]
      ]
    },
    {
      id: 'forge',
      look: 'cairn',
      x: 52,
      z: -24,
      r: 5,
      respawn: 80,
      mobs: [
        ['kilnLion', 1]
      ]
    },
    {
      id: 'store',
      look: 'nest',
      x: 24,
      z: 52,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['windupMouse', 3]
      ]
    },
    {
      id: 'scrap',
      look: 'marsh',
      x: -52,
      z: 24,
      r: 5,
      respawn: 60,
      mobs: [
        ['brassKoi', 2],
        ['windupMouse', 2],
      ],
    },
    {
      id: 'orrery',
      look: 'cairn',
      idleYaw: 1.51,
      x: 33,
      z: -69,
      r: 5,
      respawn: 80,
      mobs: [
        ['starTortoise', 1]
      ],
    },
    {
      id: 'bells',
      look: 'nest',
      x: 69,
      z: 33,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['jadeMantis', 3]
      ]
    },
    {
      id: 'kiln',
      look: 'marsh',
      x: -33,
      z: 69,
      r: 5,
      respawn: 60,
      mobs: [
        ['dialOwl', 2],
        ['jadeMantis', 2],
      ],
    },
    {
      id: 'waterclock',
      look: 'pond',
      x: -69,
      z: -33,
      r: 4.5,
      respawn: 50,
      mobs: [
        ['dialOwl', 3]
      ]
    },
  ],
  Xa = T,
  Q = K + 4,
  ba = {
    minX: -Q,
    maxX: Q,
    minZ: -Q,
    maxZ: Q
  },
  xn = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'],
  it = 4,
  p = (t, n, a = 0) => {
    const o = t * x,
      [e, r] = lt(o, n);
    return a ? [e + a * Math.cos(o), r + a * Math.sin(o)] : [e, r];
  },
  X = [
    ...['n', 'e', 's', 'w'].map((t, n) => {
      const [a, o] = p(n * 2, xt),
        [e, r] = p(n * 2, 1);
      return {
        id: t,
        x: a,
        z: o,
        halfWidth: 2.6,
        nx: e,
        nz: r,
        front: Vt - xt
      };
    }),
    {
      id: 'heart',
      x: 0,
      z: 0,
      halfWidth: 2.6,
      nx: 0,
      nz: 0,
      front: 0,
      hpK: 1.6,
      heart: !0,
      rad: I,
      faces: xn.map((t, n) => {
        const [a, o] = p(n, 1);
        return {
          nx: a,
          nz: o,
          front: ht,
          halfWidth: 2.6
        };
      }),
    },
  ],
  An = xn.map((t, n) => ({
    id: t,
    gate: n >> 1,
    alt: n & 1 ? ((n + 1) >> 1) % 4 : void 0,
    pts: [K - 1, ct, S + 1, G + 1].map((a) => p(n, a)),
  })),
  ga = An.map((t, n) =>
    X.map((a, o) => {
      if (o === it) return [...t.pts, p(n, ht)];
      let e = o * 2 - n;
      if (((e = ((e + 12) % 8) - 4), !e)) return [...t.pts, M(a)];
      const r = Math.abs(e) * 2,
        s = Array.from({
          length: r + 1
        }, (i, c) => p(n + (e * c) / r, qt));
      return [...t.pts, ...s, M(a)];
    }),
  ),
  Pa = X.map((t, n) => X.map((a, o) => (n < it && o === it ? [M(X[n]), p(n * 2, ht)] : null))),
  Oa = [
    'gateWater',
    'gateMountain',
    'gateThunder',
    'gateWind',
    'gateFire',
    'gateEarth',
    'gateLake',
    'gateHeaven',
  ],
  Ea = Oa.map((t, n) => {
    const [a, o] = p(n, 50, (B * 2) / 3);
    return {
      type: t,
      lane: n,
      x: a,
      z: o,
      r: 4,
      f: Math.atan2(-a, -o),
      stays: n % 2 === 1
    };
  }),
  It = p(3.5, 54.5),
  Gt = p(4, tn),
  Ra = [{
      id: 'herb',
      gate: 2,
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(4.5, 55.5)),
      r: 3.8
    },
    {
      id: 'book',
      gate: 0,
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(7.5, 55.5)),
      r: 3.8
    },
    {
      id: 'arms',
      gate: 0,
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(0.5, 55.5)),
      r: 3.8
    },
  ],
  ka = [{
      id: 'tidepool',
      look: 'pond',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(1.5, 55)),
      r: 4.5,
      respawn: 50,
      mobs: [
        ['pearlPuffer', 3]
      ],
    },
    {
      id: 'seacave',
      look: 'cairn',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(2.5, 54.25)),
      r: 5,
      respawn: 80,
      mobs: [
        ['reefCrab', 1]
      ],
    },
    {
      id: 'driftwood',
      look: 'nest',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(5.5, 55)),
      r: 4.5,
      respawn: 50,
      mobs: [
        ['seaOtter', 3]
      ],
    },
    {
      id: 'saltmarsh',
      look: 'marsh',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(6.5, 55)),
      r: 5,
      respawn: 60,
      mobs: [
        ['pearlPuffer', 2],
        ['seaOtter', 2],
      ],
    },
    {
      id: 'lotusmere',
      look: 'pond',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(0.5, Z)),
      r: 5,
      respawn: 60,
      mobs: [
        ['lotusSprite', 4]
      ],
    },
    {
      id: 'bellruin',
      look: 'cairn',
      idleYaw: 0.075,
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(3.5, Z)),
      r: 5,
      respawn: 80,
      mobs: [
        ['peachQilin', 1]
      ],
    },
    {
      id: 'petalfall',
      look: 'nest',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(4.5, Z)),
      r: 5,
      respawn: 50,
      mobs: [
        ['petalMoth', 3]
      ],
    },
    {
      id: 'reedbay',
      look: 'marsh',
      ...(([t, n]) => ({
        x: t,
        z: n
      }))(p(7.5, Z)),
      r: 5,
      respawn: 60,
      mobs: [
        ['lotusSprite', 2],
        ['petalMoth', 2],
      ],
    },
  ],
  N = (t, n) => ({
    id: t,
    ...n,
    HERO_START: n.HERO_START || n.HERO_SPAWN,
    GATE: n.GATES[n.HEART ?? 1]
  }),
  Wt = ['lamdu', 'truongbach', 'daimac', 'huyenco', 'daohoa'],
  Tn = {
    lamdu: N('lamdu', {
      ...na,
      GATES: dn,
      WALL_WALK: un,
      HERO_SPAWN: Vn,
      GATE_PATHS: pn,
      NPC_SPOTS: qn,
      SHOPS: Jn,
    }),
    truongbach: N('truongbach', {
      BOUNDS: At,
      GATES: P,
      WALL_WALK: null,
      HERO_SPAWN: {
        x: -20.8,
        z: 15.2,
        r: 2.5
      },
      LANES: fn,
      GATE_PATHS: null,
      ROUTES: oa,
      LINKS: sa,
      NPC_SPOTS: {
        elder: [-16.8, 14.6],
        teaLady: [-28.5, 13.3],
        captain: [-23.6, 11.8]
      },
      KING_SPOTS: ra,
      SHOPS: ia,
      CAMPS: ea,
    }),
    daimac: N('daimac', {
      BOUNDS: ca,
      GATES: W,
      HEART: et,
      ALLY_HOME: [8, 8],
      WALL_WALK: null,
      HERO_SPAWN: {
        x: 0,
        z: 11,
        r: 2.5
      },
      LANES: mn,
      GATE_PATHS: null,
      ROUTES: da,
      LINKS: ua,
      NPC_SPOTS: {
        elder: [-3.8, 13.4],
        teaLady: [1.8, 14.8],
        captain: [-2.2, 8.4]
      },
      KING_SPOTS: pa,
      SHOPS: fa,
      CAMPS: ma,
    }),
    huyenco: N('huyenco', {
      BOUNDS: Sa,
      GATES: L,
      HEART: rt,
      FLOOR: !0,
      WALL_WALK: null,
      HERO_SPAWN: {
        x: 18.4,
        z: 18.4,
        r: 2
      },
      LANES: Mn,
      GATE_PATHS: null,
      ROUTES: _a,
      LINKS: xa,
      NPC_SPOTS: {
        elder: [21.2, 14.6],
        teaLady: [21.4, 21.4],
        captain: [14.6, 21.2]
      },
      KING_SPOTS: Aa,
      SHOPS: Ta,
      CAMPS: za,
    }),
    daohoa: N('daohoa', {
      BOUNDS: ba,
      GATES: X,
      HEART: it,
      FLOOR: 'formation',
      FENCE: rn,
      WALL_WALK: null,
      HERO_SPAWN: {
        x: It[0],
        z: It[1],
        r: 2
      },
      HERO_START: {
        x: Gt[0],
        z: Gt[1],
        r: 2
      },
      LANES: An,
      GATE_PATHS: null,
      ROUTES: ga,
      LINKS: Pa,
      NPC_SPOTS: {
        elder: p(3.38, 57.5),
        teaLady: p(3.62, 57.5),
        captain: p(3.5, 51.5, -2.6)
      },
      KING_SPOTS: Ea,
      SHOPS: Ra,
      CAMPS: ka,
    }),
  },
  La = {
    minX: -126,
    maxX: 126,
    minZ: -117,
    maxZ: 117
  },
  wa = {
    x: 0,
    z: 0,
    r: 36
  },
  Ha = [{
      id: 'spring',
      sx: 1,
      sz: -1
    },
    {
      id: 'summer',
      sx: 1,
      sz: 1
    },
    {
      id: 'autumn',
      sx: -1,
      sz: 1
    },
    {
      id: 'winter',
      sx: -1,
      sz: -1
    },
  ],
  ja = {
    minX: -21,
    maxX: 21,
    minZ: -116,
    maxZ: -96
  },
  Da = [
    [34, 12, 1],
    [40, 82, 1],
    [62, 14, 2],
    [14, 60, 2],
    [96, 22, 3],
    [50, 60, 3],
    [84, 50, 4],
    [70, 100, 5],
  ],
  Ct = [
    [
      [
        [
          ['monkeyRogue', 2],
          ['monkey', 1],
        ],
        'grove',
      ],
      [
        [
          ['bandit', 3]
        ], 'tents'
      ],
      [
        [
          ['fox', 2],
          ['quill', 1],
        ],
        'grove',
      ],
      [
        [
          ['toad', 3]
        ], 'pond'
      ],
      [
        [
          ['mantis', 2],
          ['craneFencer', 1],
        ],
        'shrine',
      ],
      [
        [
          ['mutant', 1],
          ['fox', 2],
        ],
        'den',
      ],
      [
        [
          ['mutant', 2],
          ['craneFencer', 2],
        ],
        'den',
      ],
      [
        [
          ['brute', 1],
          ['mantis', 2],
        ],
        'ruin',
      ],
    ],
    [
      [
        [
          ['torchRunner', 3]
        ], 'tents'
      ],
      [
        [
          ['steppeBlade', 2],
          ['torchRunner', 1],
        ],
        'tents',
      ],
      [
        [
          ['boar', 2]
        ], 'den'
      ],
      [
        [
          ['toad', 2],
          ['viper', 2],
        ],
        'pond',
      ],
      [
        [
          ['horseArcher', 2],
          ['steppeBlade', 2],
        ],
        'tents',
      ],
      [
        [
          ['sandStalker', 2],
          ['boar', 1],
        ],
        'den',
      ],
      [
        [
          ['grappler', 2],
          ['horseArcher', 2],
        ],
        'tents',
      ],
      [
        [
          ['ironRider', 2],
          ['grappler', 1],
        ],
        'ruin',
      ],
    ],
    [
      [
        [
          ['wheelRunner', 3]
        ], 'ruin'
      ],
      [
        [
          ['woodBlade', 2],
          ['archer', 1],
        ],
        'tents',
      ],
      [
        [
          ['boltPuppet', 2],
          ['woodBlade', 1],
        ],
        'ruin',
      ],
      [
        [
          ['fox', 2],
          ['archer', 1],
        ],
        'grove',
      ],
      [
        [
          ['shadowDoll', 2],
          ['boltPuppet', 1],
        ],
        'shrine',
      ],
      [
        [
          ['assassin', 2],
          ['archer', 1],
        ],
        'shrine',
      ],
      [
        [
          ['gearBrawler', 2],
          ['boltPuppet', 2],
        ],
        'ruin',
      ],
      [
        [
          ['bronzeOx', 1],
          ['puppet', 2],
        ],
        'ruin',
      ],
    ],
    [
      [
        [
          ['wolf', 3]
        ], 'den'
      ],
      [
        [
          ['wolfBlade', 2],
          ['wolf', 1],
        ],
        'tents',
      ],
      [
        [
          ['wolf', 2],
          ['wolfBlade', 2],
        ],
        'den',
      ],
      [
        [
          ['croc', 1],
          ['wolf', 2],
        ],
        'pond',
      ],
      [
        [
          ['croc', 2]
        ], 'den'
      ],
      [
        [
          ['mutant', 1],
          ['assassin', 1],
        ],
        'shrine',
      ],
      [
        [
          ['rhinoRam', 1],
          ['wolfBlade', 2],
        ],
        'tents',
      ],
      [
        [
          ['golem', 1],
          ['wolf', 3],
        ],
        'cairn',
      ],
    ],
  ],
  Na = Ha.flatMap((t, n) =>
    Da.map(([a, o, e], r) => {
      const s = ((n * 7 + r * 13) % 7) - 3,
        i = ((n * 5 + r * 11) % 7) - 3;
      return [t.sx * (a + s), t.sz * (o + i), e, Ct[n][r][0], n, Ct[n][r][1]];
    }),
  ),
  ya = Na.map(([t, n, a, o, e, r], s) => ({
    id: 'a' + s,
    x: t,
    z: n,
    r: 4.5,
    tier: a,
    respawn: 30 + a * 6,
    mobs: o,
    season: e,
    look: r || '',
  })),
  zn = [{
      type: 'kingPipa',
      lane: 0,
      x: 100,
      z: -91,
      r: 5,
      season: 0
    },
    {
      type: 'kingSword',
      lane: 1,
      x: 100,
      z: 91,
      r: 5,
      season: 1
    },
    {
      type: 'kingMantis',
      lane: 2,
      x: -100,
      z: 91,
      r: 5,
      season: 2
    },
    {
      type: 'kingSerpent',
      lane: 0,
      x: -100,
      z: -91,
      r: 5,
      season: 3
    },
  ].map((t) => ({
    ...t,
    f: Math.atan2(-t.x, -t.z)
  })),
  Ya = [
    [
      [0, -100],
      [0, -60],
      [0, -17],
    ],
    ...zn.map((t) => {
      const n = Math.sign(t.x),
        a = Math.sign(t.z);
      return [
        [n * 10.5, a * 10.5],
        [n * 38, a * 34],
        [n * 61, a * 47],
        [n * 79, a * 70],
        [t.x - n * 5, t.z - a * 4.5],
      ];
    }),
    [
      [-20, -103],
      [-50, -94],
      [-79, -70],
    ],
    [
      [20, -103],
      [50, -94],
      [79, -70],
    ],
  ],
  $a = [{
      x: 26,
      z: 44,
      r: 7,
      kind: 'lotus'
    },
    {
      x: -26,
      z: -44,
      r: 6.5,
      kind: 'ice'
    },
  ];
Tn.hoason = N('hoason', {
  BOUNDS: La,
  GATES: dn,
  WALL_WALK: un,
  HERO_SPAWN: {
    x: 0,
    z: -104,
    r: 2.5
  },
  LANES: R,
  GATE_PATHS: pn,
  NPC_SPOTS: {
    elder: [-6.5, -109.5],
    teaLady: [7.5, -100],
    captain: [-8, -100.5]
  },
  KING_SPOTS: zn,
  SHOPS: [{
      id: 'herb',
      gate: 0,
      x: -14,
      z: -106,
      r: 3.8
    },
    {
      id: 'book',
      gate: 1,
      x: 0,
      z: -112,
      r: 3.8
    },
    {
      id: 'arms',
      gate: 2,
      x: 14,
      z: -106,
      r: 3.8
    },
  ],
  CAMPS: ya,
  ARENA: {
    ring: wa
  },
});
const bn = ['hoason'],
  Ia = (t) => bn.includes(t),
  Ga = (t) => (Wt.includes(t) || bn.includes(t) ? t : Wt[0]),
  gn = Ga(globalThis.__QALN_MAP),
  Wa = Tn[gn],
  Qa = Ia(gn),
  {
    BOUNDS: Va,
    GATES: qa,
    GATE: Ja,
    WALL_WALK: to,
    HERO_SPAWN: no,
    HERO_START: ao,
    LANES: oo,
    GATE_PATHS: so,
    ROUTES: eo,
    NPC_SPOTS: ro,
    KING_SPOTS: io,
    SHOPS: co,
    CAMPS: ho,
  } = Wa;
export {
  Ha as $,
  Qa as A,
  bn as B,
  z as C,
  Za as D,
  Va as E,
  In as F,
  ct as G,
  La as H,
  qa as I,
  A as J,
  io as K,
  oo as L,
  Tn as M,
  ro as N,
  sn as O,
  Ba as P,
  On as Q,
  Bt as R,
  co as S,
  k as T,
  ao as U,
  no as V,
  Ka as W,
  Ca as X,
  $a as Y,
  Ya as Z,
  ja as _,
  zt as a,
  it as a0,
  q as a1,
  E as a2,
  rn as a3,
  Z as a4,
  D as a5,
  on as a6,
  Qt as a7,
  dt as a8,
  an as a9,
  T as aa,
  F as ab,
  rt as ac,
  C as ad,
  Pt as ae,
  Rn as af,
  kn as ag,
  U as ah,
  Xt as ai,
  Zt as aj,
  jt as ak,
  Ft as al,
  Ut as am,
  Xa as an,
  Wa as ao,
  Ua as ap,
  Fa as aq,
  St as b,
  et as c,
  gn as d,
  wa as e,
  nt as f,
  M as g,
  Mt as h,
  K as i,
  S as j,
  G as k,
  I as l,
  aa as m,
  va as n,
  J as o,
  ho as p,
  j as q,
  Et as r,
  B as s,
  Ot as t,
  yn as u,
  x as v,
  lt as w,
  Wt as x,
  Ia as y,
  Ga as z,
};