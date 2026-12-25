import { d as Lt, M as y9, y as PI, z as U0t, B as X0t } from "/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dragonsong-siege/assets/map-BTntZ7Ml.js";
import { S as Xp, a as jn, r as EI, b as K0t, W as Y0t } from "/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dragonsong-siege/assets/elements-QiB4Q42q.js";
import { M as aS, S as u8, b as SR, T as f8, g as Vft, l as _E, h as j0t, c as u1 } from "/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dragonsong-siege/assets/defs-CM7LMm90.js";
import { h as w2t } from "/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dragonsong-siege/assets/bossmoves-_akpE3BO.js";
import { S as OI } from "/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/dragonsong-siege/assets/sim-BNxAbF9r.js";

const Ott = Math.SQRT2;
class pI {
  constructor(e, s, { cell: n = 1, radius: o = 0.5 } = {}) {
    ((this.cell = n),
      (this.x0 = e.minX),
      (this.z0 = e.minZ),
      (this.nx = Math.floor((e.maxX - e.minX) / n) + 1),
      (this.nz = Math.floor((e.maxZ - e.minZ) / n) + 1));
    const a = this.nx * this.nz;
    this.ok = new Uint8Array(a);
    const r = { x: 0, z: 0 };
    for (let i = 0; i < this.nz; i++)
      for (let l = 0; l < this.nx; l++) {
        const c = this.x0 + l * n,
          h = this.z0 + i * n;
        ((r.x = c),
          (r.z = h),
          s(r, o),
          (this.ok[i * this.nx + l] = Math.abs(r.x - c) + Math.abs(r.z - h) < 0.02 ? 1 : 0));
      }
    ((this.g = new Float32Array(a)),
      (this.from = new Int32Array(a)),
      (this.mark = new Uint32Array(a)),
      (this.closed = new Uint32Array(a)),
      (this.stamp = 0),
      (this.heap = []),
      (this.heapF = []));
  }
  cellOf(e, s) {
    const n = Math.max(0, Math.min(this.nx - 1, Math.round((e - this.x0) / this.cell)));
    return Math.max(0, Math.min(this.nz - 1, Math.round((s - this.z0) / this.cell))) * this.nx + n;
  }
  nearest(e, s) {
    const n = this.cellOf(e, s);
    if (this.ok[n]) return n;
    const o = n % this.nx,
      a = (n / this.nx) | 0;
    for (let r = 1; r < 8; r++) {
      let i = -1,
        l = 1e9;
      for (let c = -r; c <= r; c++)
        for (let h = -r; h <= r; h++) {
          if (Math.max(Math.abs(h), Math.abs(c)) !== r) continue;
          const d = o + h,
            u = a + c;
          if (d < 0 || u < 0 || d >= this.nx || u >= this.nz) continue;
          const f = u * this.nx + d;
          if (!this.ok[f]) continue;
          const p = Math.hypot(this.x0 + d * this.cell - e, this.z0 + u * this.cell - s);
          p < l && ((l = p), (i = f));
        }
      if (i >= 0) return i;
    }
    return -1;
  }
  clear(e, s, n, o) {
    const a = Math.hypot(n - e, o - s),
      r = Math.max(1, Math.ceil(a / (this.cell * 0.5)));
    for (let i = 0; i <= r; i++) {
      const l = i / r;
      if (!this.ok[this.cellOf(e + (n - e) * l, s + (o - s) * l)]) return !1;
    }
    return !0;
  }
  push(e, s) {
    const n = this.heap,
      o = this.heapF;
    let a = n.length;
    for (n.push(e), o.push(s); a > 0;) {
      const r = (a - 1) >> 1;
      if (o[r] <= s) break;
      ((n[a] = n[r]), (o[a] = o[r]), (a = r));
    }
    ((n[a] = e), (o[a] = s));
  }
  pop() {
    const e = this.heap,
      s = this.heapF,
      n = e[0],
      o = e.pop(),
      a = s.pop(),
      r = e.length;
    if (r) {
      let i = 0;
      for (;;) {
        let l = i * 2 + 1;
        if (l >= r || (l + 1 < r && s[l + 1] < s[l] && l++, s[l] >= a)) break;
        ((e[i] = e[l]), (s[i] = s[l]), (i = l));
      }
      ((e[i] = o), (s[i] = a));
    }
    return n;
  }
  path(e, s, n, o) {
    if (this.clear(e, s, n, o)) return [[n, o]];
    const a = this.nearest(e, s),
      r = this.nearest(n, o);
    if (a < 0 || r < 0) return null;
    if (a === r) return [[n, o]];
    const { nx: i, nz: l, ok: c, g: h, from: d, mark: u, closed: f, cell: p } = this,
      m = ++this.stamp;
    ((this.heap.length = 0), (this.heapF.length = 0));
    const v = r % i,
      g = (r / i) | 0,
      w = (L) => {
        const T = Math.abs((L % i) - v),
          C = Math.abs(((L / i) | 0) - g);
        return (T + C + (Ott - 2) * Math.min(T, C)) * p;
      };
    ((h[a] = 0), (d[a] = -1), (u[a] = m), this.push(a, w(a)));
    let x = !1,
      y = 0;
    for (; this.heap.length && y++ < 2e4;) {
      const L = this.pop();
      if (f[L] === m) continue;
      if (((f[L] = m), L === r)) {
        x = !0;
        break;
      }
      const T = L % i,
        C = (L / i) | 0;
      for (let A = -1; A <= 1; A++)
        for (let _ = -1; _ <= 1; _++) {
          if (!_ && !A) continue;
          const E = T + _,
            B = C + A;
          if (E < 0 || B < 0 || E >= i || B >= l) continue;
          const P = B * i + E;
          if (!c[P] || f[P] === m || (_ && A && (!c[C * i + E] || !c[B * i + T]))) continue;
          const H = h[L] + (_ && A ? Ott : 1) * p;
          (u[P] === m && H >= h[P]) || ((h[P] = H), (d[P] = L), (u[P] = m), this.push(P, H + w(P)));
        }
    }
    if (!x) return null;
    const b = [];
    for (let L = r; L >= 0; L = d[L]) b.push(L);
    b.reverse();
    const M = b.map((L) => [this.x0 + (L % i) * p, this.z0 + ((L / i) | 0) * p]);
    M[M.length - 1] = [n, o];
    const z = [];
    let k = e,
      S = s,
      R = 0;
    for (; R < M.length;) {
      let L = R;
      for (let T = M.length - 1; T > R; T--)
        if (this.clear(k, S, M[T][0], M[T][1])) {
          L = T;
          break;
        }
      (z.push(M[L]), (k = M[L][0]), (S = M[L][1]), (R = L + 1));
    }
    return z;
  }
}
const Ntt = {
    caibang: {
      hp: 1.15,
      atk: 1,
      speed: 1,
      mp: 1,
      range: 2.8,
      lock: 0.36,
      skills: [
        { aim: 'line', range: 17.5, r: 1.2, cd: 1.6, mp: 12, lock: 0.4 },
        { aim: 'area', range: 15, r: 4.6, cd: 6, mp: 24, lock: 0.5 },
        { aim: 'self', range: 0, r: 3.6, cd: 12, mp: 30, lock: 0.3 },
        { aim: 'area', range: 16, r: 7.5, cd: 20, mp: 60, lock: 1.0999999999999999 },
      ],
    },
    caibangBong: {
      hp: 1.08,
      atk: 1.06,
      speed: 1.05,
      mp: 1,
      range: 3.4,
      lock: 0.34,
      skills: [
        { aim: 'line', range: 8, r: 1.3, cd: 4, mp: 14, lock: 0.35 },
        { aim: 'self', range: 0, r: 4.2, cd: 8, mp: 24, lock: 0.45 },
        { aim: 'cone', range: 8, r: 4.181497831445274, cd: 10, mp: 28, lock: 0.75 },
        { aim: 'area', range: 12, r: 6, cd: 22, mp: 60, lock: 0.5 },
      ],
    },
    thieulam: {
      hp: 1.25,
      atk: 1.08,
      speed: 0.97,
      mp: 1,
      range: 3,
      lock: 0.38,
      skills: [
        { aim: 'area', range: 9, r: 3.6, cd: 3, mp: 14, lock: 0.2 },
        { aim: 'self', range: 0, r: 7, cd: 9, mp: 26, lock: 0.5 },
        { aim: 'self', range: 0, r: 3.2, cd: 12, mp: 30, lock: 0.2 },
        { aim: 'self', range: 0, r: 6, cd: 24, mp: 60, lock: 0.7 },
      ],
    },
    thieulamQuyen: {
      hp: 1.15,
      atk: 1.14,
      speed: 1,
      mp: 1,
      range: 2.4,
      lock: 0.3,
      skills: [
        { aim: 'line', range: 10, r: 1.3, cd: 3, mp: 12, lock: 0.4 },
        { aim: 'self', range: 0, r: 4.5, cd: 7, mp: 22, lock: 1.2 },
        { aim: 'self', range: 0, r: 3, cd: 12, mp: 26, lock: 0.3 },
        { aim: 'line', range: 11, r: 3, cd: 22, mp: 60, lock: 1 },
      ],
    },
    vodang: {
      hp: 1,
      atk: 1.12,
      speed: 1,
      mp: 1,
      range: 3.1,
      lock: 0.36,
      skills: [
        { aim: 'line', range: 14, r: 1.2, cd: 2, mp: 12, lock: 0.35 },
        { aim: 'area', range: 15, r: 4.8, cd: 7, mp: 26, lock: 0.5 },
        { aim: 'self', range: 0, r: 4.5, cd: 12, mp: 30, lock: 0.3 },
        { aim: 'area', range: 16, r: 7.5, cd: 20, mp: 60, lock: 1.1 },
      ],
    },
    vodangKhi: {
      hp: 0.9,
      atk: 1.06,
      speed: 1,
      mp: 1.2,
      range: 9,
      lock: 0.42,
      skills: [
        { aim: 'area', range: 13, r: 2.6, cd: 2.2, mp: 12, lock: 0.35 },
        { aim: 'area', range: 14, r: 5, cd: 9, mp: 26, lock: 0.45 },
        { aim: 'line', range: 14, r: 1.1, cd: 11, mp: 30, lock: 0.5 },
        { aim: 'area', range: 16, r: 7.5, cd: 22, mp: 60, lock: 0.9 },
      ],
    },
    ngami: {
      hp: 0.85,
      atk: 1.03,
      speed: 1.03,
      mp: 1.15,
      range: 8.5,
      lock: 0.4,
      skills: [
        { aim: 'cone', range: 9, r: 4.314829847437827, cd: 1.8, mp: 12, lock: 0.4 },
        { aim: 'self', range: 0, r: 7, cd: 10, mp: 34, lock: 0.45 },
        { aim: 'area', range: 15, r: 4.6, cd: 11, mp: 28, lock: 0.45 },
        { aim: 'self', range: 0, r: 6.5, cd: 24, mp: 60, lock: 0.6 },
      ],
    },
    ngamiKiem: {
      hp: 0.95,
      atk: 1.12,
      speed: 1.08,
      mp: 1.05,
      range: 3,
      lock: 0.32,
      skills: [
        { aim: 'line', range: 11, r: 1.5, cd: 1.8, mp: 12, lock: 0.35 },
        { aim: 'area', range: 10, r: 5, cd: 8, mp: 26, lock: 0.3 },
        { aim: 'self', range: 0, r: 3.4, cd: 12, mp: 28, lock: 0.3 },
        { aim: 'line', range: 14, r: 3.5, cd: 22, mp: 60, lock: 0.5 },
      ],
    },
    ngudoc: {
      hp: 0.88,
      atk: 1.08,
      speed: 1.03,
      mp: 1.05,
      range: 8,
      lock: 0.38,
      skills: [
        { aim: 'line', range: 13, r: 1.5, cd: 2, mp: 12, lock: 0.4 },
        { aim: 'area', range: 15, r: 4.8, cd: 8, mp: 26, lock: 0.45 },
        { aim: 'area', range: 10, r: 5.5, cd: 14, mp: 30, lock: 0.4 },
        { aim: 'line', range: 12, r: 3, cd: 20, mp: 60, lock: 0.7 },
      ],
    },
    ngudocDao: {
      hp: 1.05,
      atk: 1.16,
      speed: 1.1,
      mp: 1,
      range: 2.6,
      lock: 0.28,
      skills: [
        { aim: 'line', range: 10, r: 1.1, cd: 4, mp: 12, lock: 0.4 },
        { aim: 'self', range: 0, r: 5, cd: 6, mp: 22, lock: 0.35 },
        { aim: 'cone', range: 8, r: 4.517139787160283, cd: 9, mp: 26, lock: 0.35 },
        { aim: 'area', range: 14, r: 6.5, cd: 22, mp: 60, lock: 0.8 },
      ],
    },
    thienvuong: {
      hp: 1.2,
      atk: 1.1,
      speed: 0.95,
      mp: 1,
      range: 2.7,
      lock: 0.5,
      skills: [
        { aim: 'line', range: 10, r: 1.2, cd: 4, mp: 12, lock: 0.45 },
        { aim: 'cone', range: 7, r: 3.9524973137652477, cd: 8, mp: 24, lock: 0.55 },
        { aim: 'line', range: 12, r: 1.75, cd: 12, mp: 28, lock: 0.5 },
        { aim: 'line', range: 16, r: 4, cd: 22, mp: 60, lock: 0.8 },
      ],
    },
    thienvuongThuong: {
      hp: 1.05,
      atk: 1.1,
      speed: 1.1,
      mp: 1,
      range: 4.2,
      lock: 0.36,
      skills: [
        { aim: 'line', range: 9, r: 1, cd: 4, mp: 12, lock: 0.75 },
        { aim: 'self', range: 0, r: 6, cd: 14, mp: 26, lock: 0.6 },
        { aim: 'self', range: 0, r: 2.5, cd: 12, mp: 28, lock: 0.1 },
        { aim: 'line', range: 18, r: 3.5, cd: 22, mp: 60, lock: 0.8 },
      ],
    },
    hoason: {
      hp: 1.12,
      atk: 1.15,
      speed: 1.08,
      mp: 1,
      range: 3,
      lock: 0.27,
      skills: [
        { aim: 'line', range: 12, r: 0.8, cd: 3, mp: 12, lock: 0.3 },
        { aim: 'cone', range: 5, r: 4.207354924039483, cd: 6, mp: 22, lock: 0.35 },
        { aim: 'area', range: 6, r: 2.2, cd: 9, mp: 26, lock: 0.5 },
        { aim: 'self', range: 0, r: 7, cd: 24, mp: 60, lock: 0.5 },
      ],
    },
    hoasonKhi: {
      hp: 1,
      atk: 1.08,
      speed: 0.98,
      mp: 1.3,
      range: 5,
      lock: 0.42,
      skills: [
        { aim: 'line', range: 12, r: 1.5, cd: 4, mp: 16, lock: 0.4 },
        { aim: 'self', range: 0, r: 4, cd: 12, mp: 0, lock: 1.2 },
        { aim: 'self', range: 0, r: 8, cd: 10, mp: 0, lock: 0.5 },
        { aim: 'self', range: 0, r: 9, cd: 24, mp: 60, lock: 0.9 },
      ],
    },
    thanhthanh: {
      hp: 1,
      atk: 1.08,
      speed: 1.08,
      mp: 1,
      range: 3,
      lock: 0.32,
      skills: [
        { aim: 'line', range: 10, r: 1, cd: 3.5, mp: 12, lock: 0.35 },
        { aim: 'self', range: 0, r: 3.5, cd: 1.5, mp: 6, lock: 0.25 },
        { aim: 'self', range: 0, r: 6, cd: 11, mp: 26, lock: 0.3 },
        { aim: 'area', range: 12, r: 6.5, cd: 22, mp: 60, lock: 0.8 },
      ],
    },
    thanhthanhXoa: {
      hp: 1.06,
      atk: 1.1,
      speed: 1.08,
      mp: 1,
      range: 3.6,
      lock: 0.36,
      skills: [
        { aim: 'cone', range: 9, r: 4.314829847437827, cd: 4, mp: 12, lock: 0.45 },
        { aim: 'self', range: 0, r: 5, cd: 7, mp: 22, lock: 0.5 },
        { aim: 'line', range: 9, r: 2.5, cd: 10, mp: 26, lock: 0.9 },
        { aim: 'area', range: 10, r: 7, cd: 24, mp: 60, lock: 0.8 },
      ],
    },
  },
  Q2 = (t, e) => t + Math.random() * (e - t),
  el = (t) => Math.round(t * 100) / 100,
  O7 = (t) => t[Math.floor(Math.random() * t.length)],
  uw = 1e5,
  Ftt = 1e3,
  Vt = {
    rounds: 7,
    farm: 90,
    duel: 75,
    reward: 3,
    first: 5,
    ring: null,
    seats: 4,
    pvp: 0.15,
    xpMul: 1.55,
    goldMul: 1.1,
    tierGrow: 4.5,
    tierXp: 0.85,
    tierGold: 0.5,
    kingTier: 5,
    beastHp: 1.3,
    beastAtk: 1.3,
    campHpStep: 0.1,
    campAtkStep: 0.07,
    campStaggerCd: 1.65,
    campDamageByGap: [1, 1, 0.75, 0.55, 0.35, 0.25],
    kingXp: 0.3,
    kingGold: 0.6,
    botPots: 2,
    potPrice: 70,
    potHeal: 0.45,
    potCd: 8,
    botHp: 1.03,
    botAtk: 1.03,
    botPace: 1.15,
    botSpread: 0.12,
    bossFrom: 4,
    bossWait: 2.5,
    bossLook: 0.4,
    bossSpeed: 6.2,
    bossCd: 1,
    bossWindup: 0.4,
    bossSkillRate: 2,
    bossFirst: 1,
    bossStagger: 1.6,
    bossSummonCd: 14,
    botDodge: 0.4,
    bossHpBy: [16e3, 26e3, 42e3, 68e3],
    bossAtkBy: [55, 90, 150, 230],
    bossHp: (t) => Vt.bossHpBy[Math.max(0, Math.min(Vt.bossHpBy.length - 1, t - Vt.bossFrom))],
    bossAtk: (t) => Vt.bossAtkBy[Math.max(0, Math.min(Vt.bossAtkBy.length - 1, t - Vt.bossFrom))],
    bossGold: (t) => 300 + 100 * Math.max(0, t - 4),
    bossXp: (t) => 600 + 200 * Math.max(0, t - 4),
    bossLevel: (t) => 12 + 2 * Math.max(0, Math.min(3, t - 4)),
    botGearCost: 600,
    botGearStep: 120,
    botReach: 26,
    kingHp: 0.3,
    kingAtk: 0.65,
    loseGold: (t) => 120 + 60 * t,
    winEdge: 100,
    winGold: (t) => Vt.loseGold(t) + Vt.winEdge,
    prize: !1,
    killGold: 60,
    pointsBy: [1, 1, 1, 2, 2, 2, 3],
    points: (t) => Vt.pointsBy[Math.max(1, Math.min(Vt.pointsBy.length, t | 0)) - 1],
    catchUp: 0.25,
    catchMax: 1,
    headGold: 100,
    botMark: 0.25,
    botMarkStep: 0.25,
    botLead: 0.7,
    respawn: 6,
    zoneMul: 1.6,
    bounty: (t) => 80 + 20 * t,
  },
  eO = {};
function Idt(t) {
  if (((t = PI(t) ? t : X0t[0]), eO[t])) return eO[t];
  const e = y9[t],
    s = [
      ...e.CAMPS.filter((n) => n.tier >= 5).map((n) => ({ x: n.x, z: n.z, r: 8 })),
      ...e.KING_SPOTS.map((n) => ({ x: n.x, z: n.z, r: 9, king: 1 })),
    ];
  return (eO[t] = { id: t, M: e, ring: e.ARENA.ring, camps: e.CAMPS, zones: s });
}
const jGt = (t) => Math.max(1, Math.min(6, Math.floor(((t | 0) + 1) / 2))),
  HU = (t) => 2 * Math.max(1, t | 0) - 1,
  qdt = (t) => t > 1 && t <= HU(Vt.kingTier + 1),
  Gdt = (t, e) => (t >= 2 && qdt(e) ? t : 0);
function mI(t, e) {
  if (!(e > t) || !qdt(e)) return 1;
  const s = Vt.campDamageByGap;
  return s[Math.min(e - t, s.length - 1)];
}
const QGt = (t, e, s, n = !1) => (PI(U0t(t)) ? new Wdt(t) : new OI(t, e, s, n)),
  vE = Idt(Lt);
vE.id;
vE.camps;
const gE = vE.zones;
Vt.ring = vE.ring;
function fw(t, e, s = 0, n = gE) {
  for (let o = 0; o < n.length; o++) {
    const a = n[o];
    if (Math.hypot(t - a.x, e - a.z) <= a.r + s) return o;
  }
  return -1;
}
function Az(t, e, s, n, o, a = gE) {
  return t === 'duel' ? !0 : t === 'farm' && fw(n, o, 0, a) >= 0 && fw(e, s, 4, a) >= 0;
}
const JGt = [
    'wolfKing',
    'boss',
    'bearKing',
    'tigerVanguard',
    'bullKing',
    'rhinoKing',
    'leopardKing',
    'craneSage',
    'peacockKing',
    'sandChampion',
    'nightClaw',
    'bronzeBones',
    'ironFlower',
    'greatKhan',
    'ironArms',
    'needleMaid',
    'bellMonk',
    'lacquerGeneral',
    'asuraFist',
  ],
  Itt = {},
  tWt = (t) =>
    Itt[t] ||
    (Itt[t] = {
      ...u1[t],
      ab: (u1[t].ab || []).map((e) => ({
        ...e,
        ph: 0,
        enraged: !1,
        ...(e.k === 'summon' ? { cd: Math.max(e.cd, Vt.bossSummonCd) } : null),
      })),
      intro: 0,
      ally: null,
      split: null,
      bond: null,
      bondHeal: 0,
      burst: null,
      ember: null,
      frenzy: null,
      regen: 0,
      phases: null,
      hop: 0,
      stealth: !1,
      life: 0,
      kind: 'melee',
      aggro: 999,
      leash: 999,
      get speed() {
        return Vt.bossSpeed;
      },
      get cd() {
        return Vt.bossCd;
      },
      get windup() {
        return Vt.bossWindup;
      },
    }),
  qtt = {},
  eWt = (t) =>
    qtt[t] ||
    (qtt[t] = { ...u1[t], aggro: Math.min(11, Math.max(u1[t].aggro, 7)), leash: Math.max(u1[t].leash, 13) }),
  Gtt = [1.1, 2, 2.6, 2.3, 4.6],
  sWt = 7.6;
class Wdt extends OI {
  constructor(e = Lt) {
    const s = Idt(e);
    (super(s.id, null, 'vhard'), (this.A = s), (this.nav = null), this.reset(!1));
  }
  reset(e = !0) {
    if ((super.reset(!1), !!this.A)) {
      ((this.camps = this.M.CAMPS.map(() => ({ alive: 0, t: 0 }))),
        (this.hazards = []),
        (this.ar = 'farm'),
        (this.round = 0),
        (this.champ = 0),
        (this.rounds = Vt.rounds));
      for (const s of this.players.values()) this.freshHero(s);
      ((this.rosterDirty = !0), e && this.emit({ e: 'reset' }));
    }
  }
  get activeCount() {
    return 1;
  }
  setDiff() {
    return !1;
  }
  get pauseLimited() {
    let e = 0;
    for (const s of this.players.values()) s.bot || e++;
    return e > 1 || !this.players.has(this.owner);
  }
  freshHero(e) {
    ((e.level = 1),
      (e.xp = 0),
      (e.purse = 0),
      (e.wins = 0),
      (e.score = 0),
      (e.pdmg = 0),
      (e.hkills = 0),
      (e.kills = 0),
      (e.dmg = 0),
      (e.deaths = 0),
      (e.lastBy = 0),
      (e.out = !1),
      e.bot && e.bot.reset(this));
  }
  addPlayer(e, s, n) {
    const o = super.addPlayer(e, s, n);
    if (
      ((o.x = this.M.HERO_SPAWN.x), (o.z = this.M.HERO_SPAWN.z), this.freshHero(o), this.phase === 'combat')
    ) {
      this.ar === 'duel' && (o.out = !0);
      let a = 99;
      for (const r of this.players.values()) r !== o && (a = Math.min(a, r.level));
      a < 99 && (o.level = a);
    }
    if (e < Ftt) {
      const a = [...this.players.values()].filter((r) => r.bot);
      a.length && this.players.size > Vt.seats && this.removePlayer(a[a.length - 1].id);
    }
    return o;
  }
  addBot(e) {
    let s = Ftt;
    for (; this.players.has(s);) s++;
    const n = new Set([...this.players.values()].map((i) => i.sect)),
      o = e || O7(SR.filter((i) => !n.has(i))) || O7(SR),
      a = Wtt.filter((i) => ![...this.players.values()].some((l) => l.name === i)),
      r = this.addPlayer(s, O7(a.length ? a : Wtt), o);
    return ((r.bot = new oWt(r)), r.bot.reset(this), (this.rosterDirty = !0), r);
  }
  fillSeats() {
    const e = Math.min(Vt.seats, aS);
    for (; this.players.size < e;) this.addBot();
    this.sortMettle();
  }
  sortMettle() {
    const e = [...this.players.values()].filter((n) => n.bot).sort(() => Math.random() - 0.5),
      s = e.length;
    e.forEach((n, o) => {
      ((n.bot.mettle = s > 1 ? 1 + Vt.botSpread * ((2 * o) / (s - 1) - 1) : 1), n.bot.recalc(!0));
    });
  }
  command(e, s) {
    this.players.has(e) &&
      (s === 'start' && this.phase === 'lobby'
        ? this.begin()
        : s === 'restart' && (this.phase === 'victory' || this.phase === 'defeat')
          ? (this.reset(!0), this.begin())
          : s === 'pause' && super.command(e, s));
  }
  begin() {
    ((this.rounds = Vt.rounds),
      this.fillSeats(),
      (this.phase = 'combat'),
      (this.round = 0),
      this.startFarm(1, Vt.farm + Vt.first));
  }
  startFarm(e, s) {
    ((this.round = e),
      (this.wave = e),
      (this.ringBoss = e >= Vt.bossFrom ? O7(JGt) : ''),
      (this.ar = 'farm'),
      (this.countdown = s),
      (this.enemies = []),
      (this.blasts = []),
      (this.delayed = []),
      (this.hazards = []),
      this.asTier(Vt.kingTier, () =>
        this.M.KING_SPOTS.forEach((i, l) => {
          this.spawnWild(i.type, i.x, i.z, i.f, 100 + l, i.lane).king = l;
        }),
      ),
      this.M.CAMPS.forEach((i, l) => this.fillCamp(l)));
    const n = [],
      o = this.players.size > Vt.seats,
      a = Q2(0, Math.PI * 2);
    let r = 0;
    for (const i of this.players.values()) {
      ((i.out = !1), (i.lastBy = 0));
      const l = o ? a + (r++ / this.players.size) * Math.PI * 2 : Q2(0, Math.PI * 2),
        c = o ? this.M.HERO_SPAWN.r * 1.5 : Q2(0, this.M.HERO_SPAWN.r);
      (n.push([i.id, el(this.M.HERO_SPAWN.x + Math.cos(l) * c), el(this.M.HERO_SPAWN.z + Math.sin(l) * c)]),
        i.bot && i.bot.toSpawn(this, n[n.length - 1]));
    }
    (this.emit({
      e: 'farm',
      n: e,
      of: this.rounds,
      t: Math.round(s),
      at: n,
      pts: Vt.points(e),
      ...(this.ringBoss ? { boss: this.ringBoss } : null),
    }),
      (this.rosterDirty = !0));
  }
  startDuel() {
    ((this.ar = 'duel'),
      (this.countdown = Vt.duel),
      (this.enemies = []),
      (this.blasts = []),
      (this.delayed = []),
      (this.hazards = []),
      this.camps.forEach((a) => {
        ((a.alive = 0), (a.t = 999));
      }));
    const e = this.A.ring,
      s = [...this.players.values()].filter((a) => !a.away),
      n = [];
    s.forEach((a, r) => {
      const i = (r / s.length) * Math.PI * 2 + Math.PI / 4,
        l = { x: e.x + Math.cos(i) * e.r * 0.36, z: e.z + Math.sin(i) * e.r * 0.36 };
      this.resolve(l, 0.5);
      const c = el(l.x),
        h = el(l.z);
      (n.push([a.id, c, h]),
        (a.out = !1),
        (a.lastBy = 0),
        (a.dead = !1),
        (a.rdmg = 0),
        a.bot && a.bot.toRing(this, c, h));
    });
    for (const a of this.players.values()) a.away && (a.out = !0);
    const o = this.leader();
    (this.emit({
      e: 'duel',
      n: this.round,
      of: this.rounds,
      t: Vt.duel,
      at: n,
      ring: [e.x, e.z, e.r],
      pts: Vt.points(this.round),
      lead: o ? o.id : 0,
      head: this.headPrice(),
    }),
      this.ringBoss && this.spawnRingBoss(this.ringBoss),
      (this.rosterDirty = !0));
  }
  endDuel() {
    const e = [...this.players.values()].filter((r) => !r.away && !r.out && !r.dead);
    let s = null;
    if (e.length === 1) s = e[0];
    else {
      const r = e.length ? e : [...this.players.values()].filter((i) => !i.away);
      for (const i of r)
        (!s ||
          i.hp / i.mhp > s.hp / s.mhp + 1e-6 ||
          (Math.abs(i.hp / i.mhp - s.hp / s.mhp) < 1e-6 && i.rdmg > s.rdmg)) &&
          (s = i);
    }
    const n = this.round,
      o = Vt.points(n),
      a = [];
    for (const r of this.players.values()) {
      const i = r === s ? Vt.winGold(n) : Vt.loseGold(n);
      ((r.purse += i), a.push([r.id, i]), Vt.prize && r.bot && r === s && (r.bot.gear += 1));
    }
    (s && (s.wins++, (s.score += o)),
      (this.ar = 'reward'),
      (this.countdown = Vt.reward),
      (this.enemies = []),
      (this.blasts = []),
      (this.hazards = []),
      (this.delayed = this.delayed.filter((r) => r.fn)),
      this.emit({ e: 'duelend', n, win: s ? s.id : 0, pay: a, pts: o, item: s && Vt.prize ? O7(nWt) : '' }),
      (this.rosterDirty = !0));
  }
  leader() {
    let e = null,
      s = !1;
    for (const n of this.players.values())
      !e || n.score > e.score ? ((e = n), (s = !1)) : n.score === e.score && (s = !0);
    return e && e.score > 0 && !s ? e : null;
  }
  leadBy() {
    const e = this.leader();
    if (!e) return 0;
    let s = 0;
    for (const n of this.players.values()) n !== e && (s = Math.max(s, n.score));
    return e.score - s;
  }
  headPrice() {
    return Vt.headGold * this.leadBy();
  }
  markChance() {
    const e = this.leadBy();
    return e > 0 ? Math.min(1, Vt.botMark + Vt.botMarkStep * e) : 0;
  }
  catchUpOf(e) {
    let s = 0;
    for (const n of this.players.values()) s = Math.max(s, n.level);
    return 1 + Math.min(Vt.catchMax, Vt.catchUp * Math.max(0, s - e.level));
  }
  finish() {
    let e = null;
    for (const s of this.players.values())
      (!e || s.score > e.score || (s.score === e.score && s.pdmg > e.pdmg)) && (e = s);
    ((this.champ = e ? e.id : 0),
      (this.phase = 'victory'),
      (this.rosterDirty = !0),
      this.emit({ e: 'end', victory: !0, champ: this.champ, wave: this.round, time: Math.round(this.time) }));
  }
  update(e) {
    if (!(e > 0)) return;
    e > 0.1 && (e = 0.1);
    for (const o of this.players.values()) {
      if (o.bot) {
        o.seen = 0;
        continue;
      }
      ((o.seen += e), !o.away && o.seen > f8.awayAfter && ((o.away = !0), (this.rosterDirty = !0)));
    }
    if (
      ((this.tallyT -= e) <= 0 &&
        ((this.tallyT = 1),
        !this.rosterDirty && this.tallySum() !== this.tallyMark && (this.rosterDirty = !0)),
      this.paused)
    ) {
      if ((this.pauseLimited && (this.pauseT += e), this.pauseT < f8.pauseMax)) return;
      this.setPaused(!1);
    }
    if (this.phase !== 'combat') {
      for (const o of this.enemies) o.moving = !1;
      return;
    }
    this.time += e;
    for (let o = this.delayed.length - 1; o >= 0; o--) {
      const a = this.delayed[o];
      (a.t -= e) > 0 ||
        (this.delayed.splice(o, 1), a.fn ? a.fn() : (!a.id || this.byId(a.id)) && this.emit(a.ev));
    }
    const s = Math.ceil(this.countdown);
    this.countdown -= e;
    const n = Math.ceil(this.countdown);
    if (
      (n < s && n >= 1 && n <= 5 && this.ar !== 'reward' && this.emit({ e: 'tick', n }), this.ar === 'farm')
    ) {
      for (let o = this.enemies.length - 1; o >= 0; o--) this.updateEnemy(this.enemies[o], e);
      for (const o of this.enemies)
        o.home ||
          ((o.home = { x: o.x, z: o.z, f: o.f }),
          (o.camp = -1),
          (o.state === 'march' || o.state === 'siege') && (o.state = 'guard'),
          (o.back = 'guard'));
      (this.separate(), this.updateBlasts(e), this.updateCamps(e));
    }
    this.ar !== 'reward' && this.stepHazards(e);
    for (const o of this.players.values()) o.bot && o.bot.update(this, e);
    if (this.ar === 'farm') this.countdown <= 0 && this.startDuel();
    else if (this.ar === 'duel') {
      this.enemies.length && this.stepRingBoss(e);
      let o = 0;
      for (const a of this.players.values()) !a.away && !a.out && !a.dead && o++;
      (o <= 1 || this.countdown <= 0) && this.endDuel();
    } else
      this.ar === 'reward' &&
        this.countdown <= 0 &&
        (this.round >= this.rounds ? this.finish() : this.startFarm(this.round + 1, Vt.farm));
  }
  setPlayerState(e, s) {
    const n = this.players.get(e);
    if (!n || n.bot) return;
    const o = n.dead;
    (super.setPlayerState(e, s), n.dead && !o && this.fell(n));
  }
  fell(e, s) {
    if (this.ar === 'duel') {
      e.out = !0;
      const n = this.players.get(e.lastBy);
      let o = 0,
        a = 0;
      (n &&
        n !== e &&
        ((a = this.leader() === e ? this.headPrice() : 0), (o = Vt.killGold + a), (n.purse += o), n.hkills++),
        this.emit({
          e: 'ko',
          pid: e.id,
          by: n ? n.id : 0,
          g: n ? o || Vt.killGold : 0,
          ...(a ? { head: 1 } : null),
          ...(s ? { b: 1 } : null),
        }),
        (this.rosterDirty = !0));
    } else if (this.ar === 'farm') {
      const n = this.time - (e.lastByAt || -99) < 10 ? this.players.get(e.lastBy) : null;
      if (((e.lastBy = 0), !n || n === e)) return;
      const o = Vt.bounty(this.round);
      ((n.purse += o),
        n.hkills++,
        this.emit({ e: 'ko', pid: e.id, by: n.id, g: o, hunt: 1 }),
        (this.rosterDirty = !0));
    }
  }
  applyHits(e, s) {
    const n = this.players.get(e);
    if (!n || !Array.isArray(s) || this.paused || this.phase !== 'combat') return;
    const o = [];
    for (const a of s) {
      if (!Array.isArray(a)) continue;
      const r = a[0] | 0;
      if (r < uw) {
        o.push(a);
        continue;
      }
      if (n.dead || n.out) continue;
      const i = this.players.get(r - uw);
      if (!i || i === n || i.dead || i.out || i.away || !Az(this.ar, n.x, n.z, i.x, i.z, this.A.zones))
        continue;
      const l = Math.max(0, Math.min(3e3, +a[1] || 0));
      l &&
        this.heroHit(n, i, l, {
          kx: +a[2] || 0,
          kz: +a[3] || 0,
          crit: a[4] ? 1 : 0,
          freeze: +a[6] || 0,
          slow: +a[7] || 0,
          stun: +a[8] || 0,
        });
    }
    o.length && super.applyHits(e, o);
  }
  heroHit(e, s, n, o = {}) {
    ((e.pdmg += n),
      (e.rdmg = (e.rdmg || 0) + n),
      (s.lastBy = e.id),
      (s.lastByAt = this.time),
      (e.dmg += n),
      s.bot
        ? (s.bot.hurt(this, n, o, e),
          this.emit({ e: 'hhit', id: uw + s.id, pid: e.id, d: Math.round(n), c: o.crit || 0 }))
        : this.emit({
            e: 'atk',
            pid: s.id,
            d: Math.round(n),
            el: jn.indexOf(Xp[e.sect]),
            by: e.id,
            pv: 1,
            fz: el(Math.min(1.2, o.freeze || 0)),
            sl: el(Math.min(3, o.slow || 0)),
            st: el(Math.min(1, o.stun || 0)),
            kx: el(o.kx || 0),
            kz: el(o.kz || 0),
          }));
  }
  stepHazards(e) {
    if (!this.hazards.length) return;
    const s = (n) => this.players.get(n);
    for (let n = this.hazards.length - 1; n >= 0; n--) {
      const o = this.hazards[n];
      if (((o.age += e), o.id && !this.byId(o.id))) {
        this.hazards.splice(n, 1);
        continue;
      }
      if ((o.prep && o.prep(o.age, s), o.age < o.from)) continue;
      const a = o.group || o,
        r = a.struck || (a.struck = new Map());
      for (const i of this.players.values()) {
        if (!i.bot || i.dead || i.out) continue;
        const l = r.get(i.id);
        (l != null && this.time - l < o.cool) ||
          (o.hit(i.x, i.z, o.age, i.id) &&
            (r.set(i.id, this.time),
            !(Math.random() < Vt.botDodge) &&
              (i.bot.hurt(this, o.d * 0.85, {}, null),
              o.pullTo &&
                !i.dead &&
                ((i.x = o.pullTo[0]),
                (i.z = o.pullTo[1]),
                this.resolve(i, 0.45),
                (i.bot.stun = Math.max(i.bot.stun, o.hold || 0))))));
      }
      o.age >= o.to && this.hazards.splice(n, 1);
    }
  }
  spawnRingBoss(e) {
    const s = this.A.ring,
      n = this.round,
      o = Q2(0, Math.PI * 2),
      a = this.spawnWild(e, s.x + Math.cos(o) * 4.5, s.z + Math.sin(o) * 4.5, o, -1, 0);
    ((a.def = tWt(e)),
      (a.chargeT = 0),
      (a.stealth = !1),
      (a.lifeT = 0),
      (a.phase = 9),
      (a.abT = a.def.ab.map((i, l) => Vt.bossFirst + l * Vt.bossStagger)),
      (a.home = { x: s.x, z: s.z, f: 0 }));
    let r = 0;
    for (const i of this.players.values()) i.out || r++;
    return (
      (a.hp = a.mhp = Math.round(Vt.bossHp(n) * Math.max(1, r / Vt.seats))),
      (a.atk = Vt.bossAtk(n)),
      (a.ring = !0),
      (a.huntT = 0),
      (a.stun = Vt.bossWait),
      (a.cd = 0.6),
      this.emit({ e: 'ringboss', id: a.id, type: e, n }),
      a
    );
  }
  ringNav() {
    if (!this._ringNav) {
      const e = this.A.ring,
        s = e.r + 2;
      this._ringNav = new pI({ minX: e.x - s, maxX: e.x + s, minZ: e.z - s, maxZ: e.z + s }, this.resolve, {
        cell: 1,
        radius: 1.25,
      });
    }
    return this._ringNav;
  }
  stepRingBoss(e) {
    const s = this.A.ring;
    for (let n = this.enemies.length - 1; n >= 0; n--) {
      const o = this.enemies[n];
      if (o.ring && (o.huntT -= e) <= 0 && (o.state === 'guard' || o.state === 'chase')) {
        o.huntT = Vt.bossLook;
        let d = null,
          u = 1e9;
        for (const f of this.players.values()) {
          if (f.dead || f.out || f.away) continue;
          const p = Math.hypot(f.x - o.x, f.z - o.z);
          p < u && ((u = p), (d = f));
        }
        d && ((o.target = d.id), (o.state = 'chase'), (o.stuck = 0));
      }
      if (o.ring && o.abT && !(o.stun > 0))
        for (let d = 0; d < o.abT.length; d++) o.abT[d] -= e * (Vt.bossSkillRate - 1);
      const a = o.ring && o.state === 'chase' ? this.players.get(o.target) : null;
      if (a && (o.pathT = (o.pathT || 0) - e) <= 0) {
        o.pathT = 0.5;
        const d = this.ringNav(),
          u = d.clear(o.x, o.z, a.x, a.z) ? null : d.path(o.x, o.z, a.x, a.z);
        o.way = u && u.length > 1 ? u : null;
      }
      a || (o.way = null);
      const r = o.x,
        i = o.z;
      if ((this.updateEnemy(o, e), o.way && o.state === 'chase' && !(o.stun > 0))) {
        for (; o.way.length > 1 && Math.hypot(o.way[0][0] - o.x, o.way[0][1] - o.z) < 1.2;) o.way.shift();
        o.way.length > 1
          ? ((o.x = r),
            (o.z = i),
            this.move(o, o.way[0][0], o.way[0][1], o.def.speed * (o.slow > 0 ? 0.6 : 1), e),
            (o.stuck = 0))
          : (o.way = null);
      }
      const l = o.x - s.x,
        c = o.z - s.z,
        h = Math.hypot(l, c);
      h > s.r - 1 && ((o.x = s.x + (l / h) * (s.r - 1)), (o.z = s.z + (c / h) * (s.r - 1)));
    }
    (this.separate(), this.updateBlasts(e));
  }
  asTier(e, s) {
    const n = this.wave;
    this.wave = 1 + (e - 1) * Vt.tierGrow;
    try {
      return s();
    } finally {
      this.wave = n;
    }
  }
  fillCamp(e) {
    this.asTier(this.M.CAMPS[e].tier || 1, () => super.fillCamp(e));
  }
  tierOf(e) {
    return e.king >= 0 || e.def.king
      ? Vt.kingTier + 1
      : (e.camp >= 0 && e.camp < this.M.CAMPS.length && this.M.CAMPS[e.camp].tier) || 1;
  }
  levelOf(e) {
    return e.ring ? Vt.bossLevel(this.round) : e.home ? HU(this.tierOf(e)) : 0;
  }
  spawnWild(e, s, n, o, a, r) {
    const i = super.spawnWild(e, s, n, o, a, r),
      l = i.def.king;
    if (i.def.boss && !l) return i;
    const c = Gdt(this.round, this.levelOf(i));
    l || ((i.def = eWt(e)), c && (i.staggerCd = Vt.campStaggerCd));
    const h = i.mhp * (l ? Vt.kingHp : Vt.beastHp) * (1 + c * Vt.campHpStep);
    return (
      (i.hp = i.mhp = l ? Math.round(h) : h),
      (i.atk *= (l ? Vt.kingAtk : Vt.beastAtk) * (1 + c * Vt.campAtkStep)),
      i
    );
  }
  hitScale(e, s) {
    return this.ar === 'farm' ? mI(e.level, this.levelOf(s)) : 1;
  }
  emit(e) {
    if (this.phase === 'combat' && this.hazards) {
      const s = w2t(
        e,
        [...this.players.values()].filter((n) => !n.dead && !n.out && !n.away),
      );
      if (s) for (const n of s) this.hazards.push({ ...n, age: 0 });
    }
    if (e.e === 'atk' && !e.pv) {
      const s = this.players.get(e.pid);
      s && s.bot && s.bot.hurt(this, e.d * 0.85, {}, null);
    } else if (e.e === 'shot' && e.d)
      for (const s of this.players.values())
        s.bot &&
          !s.dead &&
          Math.hypot(s.x - e.tx, s.z - e.tz) < 1.2 &&
          s.bot.hurt(this, e.d * 0.85, {}, null);
    this.events.push(e);
  }
  kill(e, s) {
    const n = this.players.get(s),
      o = this.purse;
    if ((super.kill(e, s), (this.purse = o), !n)) return;
    const a = e.home && fw(e.home.x, e.home.z, 0, this.A.zones) >= 0 ? Vt.zoneMul : 1,
      r = Math.min(Vt.kingTier, this.tierOf(e)) - 1;
    if (e.ring) {
      const d = Vt.bossGold(this.round),
        u = Vt.bossXp(this.round);
      ((n.purse += d), this.gainXpFor(n, u));
      for (let f = this.events.length - 1; f >= 0; f--)
        if (this.events[f].e === 'die' && this.events[f].id === e.id) {
          ((this.events[f].xp = u), (this.events[f].g = d));
          break;
        }
      (this.emit({ e: 'bossdown', pid: n.id, g: d, type: e.type }), (this.rosterDirty = !0));
      return;
    }
    const i = this.catchUpOf(n),
      l = Math.round(
        i *
          a *
          e.def.xp *
          Vt.xpMul *
          (e.summoned ? 0.4 : 1) *
          (1 + Vt.tierXp * r) *
          (e.def.king ? Vt.kingXp : 1),
      ),
      c = Math.max(
        1,
        Math.round(
          i *
            a *
            Vft(e.def) *
            Vt.goldMul *
            (e.summoned ? 0.4 : 1) *
            (1 + Vt.tierGold * r) *
            (e.def.king ? Vt.kingGold : 1),
        ),
      );
    ((n.purse += c), this.gainXpFor(n, l));
    let h = null;
    for (let d = this.events.length - 1; d >= 0 && !h; d--)
      this.events[d].e === 'die' && this.events[d].id === e.id && (h = this.events[d]);
    h && ((h.xp = l), (h.g = c));
  }
  gainXp() {}
  gainXpFor(e, s) {
    e.xp += s;
    let n = _E(e.level),
      o = !1;
    for (; e.xp >= n && e.level < 30;) ((e.xp -= n), e.level++, (n = _E(e.level)), (o = !0));
    o && (this.emit({ e: 'lvl', pid: e.id, n: e.level }), (this.rosterDirty = !0), e.bot && e.bot.levelUp());
  }
  snapshot() {
    const e = super.snapshot();
    ((e.ph = this.phase),
      (e.ar = [
        ['farm', 'duel', 'reward'].indexOf(this.ar),
        this.round,
        this.rounds,
        this.A.ring.x,
        this.A.ring.z,
        this.A.ring.r,
      ]),
      (e.L = []));
    for (const s of this.players.values())
      e.L.push([
        s.id,
        s.level,
        Math.round(s.xp),
        _E(s.level),
        Math.round(s.purse),
        s.wins,
        s.out ? 1 : 0,
        s.bot ? Math.round(s.mhp) : 0,
        s.hkills,
        Math.round(s.pdmg),
        s.score,
      ]);
    return ((e.W = this.rounds), (e.w = this.round), (e.ch = this.champ), e);
  }
  roster() {
    const e = super.roster();
    for (const s of e) {
      const n = this.players.get(s.id);
      Object.assign(s, {
        wins: n.wins,
        score: n.score,
        level: n.level,
        bot: n.bot ? 1 : 0,
        hkills: n.hkills,
        pdmg: Math.round(n.pdmg),
      });
    }
    return e;
  }
  pathFor(e, s, n, o) {
    return (
      this.nav || (this.nav = new pI(this.M.BOUNDS, this.resolve, { cell: 1, radius: 0.5 })),
      this.nav.path(e, s, n, o)
    );
  }
}
const nWt = ['sword', 'mace', 'fang', 'bell', 'charm', 'armor', 'thorn', 'boots', 'vase'],
  Wtt = [
    'Lý Tầm',
    'Mộ Dung',
    'Đoàn Dự',
    'Tiêu Phong',
    'Hư Trúc',
    'Nhạc Linh',
    'Lệnh Hồ',
    'Vương Ngữ',
    'Hoàng Dung',
    'Quách Tĩnh',
    'Dương Qua',
    'Tiểu Long',
  ];
class oWt {
  constructor(e) {
    ((this.p = e), (this.gear = 0), (this.spent = 0), (this.mettle = 1), (this.marks = !1));
  }
  get kit() {
    return Ntt[this.p.sect] || Ntt.caibang;
  }
  reset(e) {
    ((this.gear = 0),
      (this.spent = 0),
      (this.cd = [0, 0, 0, 0, 0]),
      (this.lock = 0),
      (this.path = null),
      (this.pathT = 0),
      (this.goal = null),
      (this.target = null),
      (this.respawnT = 0),
      (this.thinkT = 0),
      (this.stun = 0),
      (this.slow = 0),
      (this.campI = -1),
      (this.kvx = 0),
      (this.kvz = 0),
      (this.pots = 0),
      (this.potCd = 0),
      (this.drinkT = null),
      (this.shopped = 0),
      (this.marks = !1),
      this.recalc(!0));
    const s = this.p;
    ((s.x = e.M.HERO_SPAWN.x + Q2(-2, 2)), (s.z = e.M.HERO_SPAWN.z + Q2(-2, 2)), (s.dead = !1));
  }
  recalc(e) {
    const s = this.p,
      n = this.kit,
      o = j0t(s.level),
      a = 1 + 0.1 * this.gear,
      r = s.mhp || 1;
    ((s.mhp = Math.round(o.maxHp * n.hp * a * Vt.botHp * this.mettle)),
      (this.atk = o.atk * n.atk * (1 + 0.09 * this.gear) * Vt.botAtk * this.mettle),
      (this.mmp = Math.round(o.maxMp * n.mp)),
      e
        ? ((s.hp = s.mhp), (this.mp = this.mmp))
        : s.dead || (s.hp = Math.min(s.mhp, s.hp + Math.max(0, s.mhp - r))),
      (this.speed = sWt * (n.speed || 1) * 0.92));
  }
  levelUp() {
    (this.recalc(!1), this.p.dead || ((this.p.hp = this.p.mhp), (this.mp = this.mmp)));
  }
  toSpawn(e, [, s, n]) {
    const o = this.p;
    for (
      o.x = s,
        o.z = n,
        o.dead = !1,
        this.respawnT = 0,
        this.recalc(!0),
        this.cd.fill(0),
        this.path = null,
        this.goal = null,
        this.target = null,
        this.campI = -1,
        e.ar === 'farm' && this.shopped !== e.round && ((this.shopped = e.round), this.stock(e));
      o.purse - this.spent >= Vt.botGearCost + Vt.botGearStep * this.gear;
    )
      ((this.spent += Vt.botGearCost + Vt.botGearStep * this.gear), this.gear++);
    this.recalc(!0);
  }
  toRing(e, s, n) {
    const o = this.p;
    ((o.x = s),
      (o.z = n),
      (o.dead = !1),
      (this.respawnT = 0),
      (this.stun = 0),
      (this.slow = 0),
      this.recalc(!0),
      this.cd.fill(0),
      (this.path = null),
      (this.goal = null),
      (this.target = null),
      (this.lock = Q2(0.5, 1.4)),
      (this.potCd = 0),
      (this.drinkT = null),
      (this.marks = Math.random() < e.markChance()),
      (o.rdmg = 0));
  }
  stock(e) {
    const s = Vt.botPots + (e.round >= 3 ? 1 : 0),
      n = this.p;
    for (; this.pots < s && n.purse - this.spent >= Vt.potPrice;) ((this.spent += Vt.potPrice), this.pots++);
    ((this.potCd = 0), (this.drinkT = null));
  }
  drink(e, s) {
    const n = this.p;
    if (((this.potCd -= s), this.pots <= 0 || this.potCd > 0 || n.hp >= n.mhp * 0.4)) {
      this.drinkT = null;
      return;
    }
    if (this.drinkT == null) {
      this.drinkT = Q2(0.3, 0.8);
      return;
    }
    (this.drinkT -= s) > 0 ||
      ((n.hp = Math.min(n.mhp, n.hp + n.mhp * Vt.potHeal)),
      this.pots--,
      (this.potCd = Vt.potCd),
      (this.drinkT = null),
      e.emit({ e: 'bpot', pid: n.id }));
  }
  hurt(e, s, n, o) {
    const a = this.p;
    if (!(a.dead || a.out || e.phase !== 'combat')) {
      if (o && o.bot) {
        const r = EI(Xp[o.sect], Xp[a.sect]);
        s *= r > 0 ? K0t : r < 0 ? Y0t : 1;
      }
      ((a.hp -= s),
        n.stun && (this.stun = Math.max(this.stun, Math.min(1, n.stun))),
        n.freeze && (this.stun = Math.max(this.stun, Math.min(1.2, n.freeze))),
        n.slow && (this.slow = Math.max(this.slow, Math.min(3, n.slow))),
        (n.kx || n.kz) &&
          ((this.kvx += Math.max(-12, Math.min(12, n.kx)) * 0.6),
          (this.kvz += Math.max(-12, Math.min(12, n.kz)) * 0.6)),
        a.hp <= 0 &&
          ((a.hp = 0),
          (a.dead = !0),
          a.deaths++,
          (e.rosterDirty = !0),
          (this.respawnT = Vt.respawn),
          (this.target = null),
          (this.path = null),
          e.fell(a, !o)));
    }
  }
  moveTo(e, s, n, o, a = 0.4) {
    const r = this.p;
    for (
      this.pathT -= o,
        (!this.path || this.pathT <= 0 || !this.goal || Math.hypot(this.goal[0] - s, this.goal[1] - n) > 2) &&
          ((this.pathT = 0.6), (this.goal = [s, n]), (this.path = e.pathFor(r.x, r.z, s, n) || [[s, n]]));
      this.path.length > 1 && Math.hypot(this.path[0][0] - r.x, this.path[0][1] - r.z) < 0.8;
    )
      this.path.shift();
    const [i, l] = this.path.length === 1 ? [s, n] : this.path[0],
      c = i - r.x,
      h = l - r.z,
      d = Math.hypot(c, h);
    if (this.path.length === 1 && d <= a) return !0;
    const u = Math.min(d, this.speed * (this.slow > 0 ? 0.6 : 1) * o);
    return (
      (r.x += (c / (d || 1)) * u),
      (r.z += (h / (d || 1)) * u),
      e.resolve(r, 0.45),
      (r.f = Math.atan2(c, h)),
      (r.moving = !0),
      !1
    );
  }
  face(e, s) {
    const n = this.p;
    Math.hypot(e - n.x, s - n.z) > 0.05 && (n.f = Math.atan2(e - n.x, s - n.z));
  }
  targetPos(e) {
    return e.bot !== void 0 || e.sect ? [e.x, e.z, 0.45] : [e.x, e.z, e.def.radius];
  }
  alive(e, s) {
    return s
      ? s.def
        ? e.enemies.includes(s)
        : !s.dead &&
          !s.out &&
          !s.away &&
          e.players.has(s.id) &&
          Az(e.ar, this.p.x, this.p.z, s.x, s.z, e.A.zones)
      : !1;
  }
  strike(e, s, n, o) {
    const a = this.p;
    if (s.def) {
      const r = [s.id, Math.round(n * (o ? 1.8 : 1)), 0, 0, o ? 1 : 0, 0];
      e.applyHitsAsBot(a.id, [r]);
    } else
      !s.dead &&
        !s.out &&
        Az(e.ar, a.x, a.z, s.x, s.z, e.A.zones) &&
        e.heroHit(a, s, n * Vt.pvp * (o ? 1.6 : 1), { crit: o ? 1 : 0 });
  }
  rivals(e) {
    return e.ar !== 'duel' && fw(this.p.x, this.p.z, 4, e.A.zones) < 0
      ? []
      : [...e.players.values()].filter((s) => s !== this.p && this.alive(e, s));
  }
  around(e, s, n, o) {
    const a = [];
    for (const r of this.rivals(e)) Math.hypot(r.x - s, r.z - n) <= o + 0.45 && a.push(r);
    for (const r of e.enemies) Math.hypot(r.x - s, r.z - n) <= o + r.def.radius && a.push(r);
    return a;
  }
  inLine(e, s, n, o, a) {
    const r = this.p,
      i = [],
      l = [...e.enemies, ...this.rivals(e)];
    for (const c of l) {
      const h = c.x - r.x,
        d = c.z - r.z,
        u = h * s + d * n,
        f = Math.abs(-h * n + d * s),
        p = c.def ? c.def.radius : 0.45;
      u > -0.5 && u < o + p && f < a + p && i.push(c);
    }
    return i;
  }
  cast(e, s, n) {
    const o = this.p,
      a = this.kit,
      r = a.skills[s - 1],
      [i, l] = this.targetPos(n);
    let c = i - o.x,
      h = l - o.z;
    const d = Math.hypot(c, h) || 1;
    ((c /= d), (h /= d));
    let u = i,
      f = l;
    (r.aim === 'self'
      ? ((u = o.x), (f = o.z))
      : r.aim === 'area' && d > r.range && ((u = o.x + c * r.range), (f = o.z + h * r.range)),
      (this.cd[s] = r.cd * (1 - Math.min(0.3, 0.03 * this.gear))),
      (this.mp -= r.mp),
      (this.lock = r.lock),
      this.face(i, l),
      e.emit({
        e: 'cast',
        pid: o.id,
        i: s,
        x: el(o.x),
        z: el(o.z),
        dx: el(c),
        dz: el(h),
        tx: el(u),
        tz: el(f),
      }));
    const p = this.atk * Gtt[s],
      m = Math.random() < 0.15,
      v = () => {
        if (o.dead || e.phase !== 'combat') return;
        let g;
        r.aim === 'line'
          ? (g = this.inLine(e, c, h, r.range, Math.max(1, r.r)))
          : r.aim === 'cone'
            ? (g = this.inLine(e, c, h, r.range, Math.max(1.5, r.r)))
            : r.aim === 'self'
              ? (g = this.around(e, o.x, o.z, Math.max(2.5, r.r)))
              : (g = this.around(e, u, f, Math.max(2, r.r)));
        for (const w of g) this.strike(e, w, p, m);
      };
    e.delayed.push({ t: 0.35 + Math.min(0.6, r.lock * 0.5), id: 0, fn: v });
  }
  basic(e, s) {
    const n = this.p,
      o = this.kit;
    ((this.lock = o.lock * Vt.botPace),
      this.face(s.x, s.z),
      e.emit({ e: 'cast', pid: n.id, i: 0, id: s.def ? s.id : uw + s.id, x: el(n.x), z: el(n.z) }));
    const a = this.atk * Gtt[0],
      r = Math.random() < 0.15;
    e.delayed.push({
      t: o.range > 5 ? 0.35 : 0.15,
      id: 0,
      fn: () => {
        !n.dead && this.alive(e, s) && this.strike(e, s, a, r);
      },
    });
  }
  fight(e, s, n) {
    const o = this.p,
      a = this.kit,
      [r, i, l] = this.targetPos(s),
      c = Math.hypot(r - o.x, i - o.z) - l;
    if (this.lock <= 0)
      for (let h = 4; h >= 1; h--) {
        const d = a.skills[h - 1];
        if (o.level < u8[h] || this.cd[h] > 0 || this.mp < d.mp) continue;
        const u = d.aim === 'self' ? Math.max(2.5, d.r) : d.range;
        if (
          !(c > u) &&
          !(e.ar === 'farm' && h === 4 && s.def && !s.def.boss && s.hp < this.atk * 3) &&
          Math.random() < 0.75 + 0.15 * (e.ar === 'duel')
        ) {
          this.cast(e, h, s);
          return;
        }
      }
    c > a.range
      ? this.moveTo(e, r, i, n, a.range * 0.85 + l)
      : this.lock <= 0
        ? this.basic(e, s)
        : this.face(r, i);
  }
  update(e, s) {
    const n = this.p;
    if (((n.moving = !1), e.phase === 'combat')) {
      for (let o = 0; o < 5; o++) this.cd[o] > 0 && (this.cd[o] -= s);
      if (
        ((this.lock -= s),
        (this.slow -= s),
        (this.mp = Math.min(this.mmp, this.mp + (3.2 + n.level * 0.5) * 1.4 * s)),
        n.dead)
      ) {
        e.ar === 'farm' &&
          ((this.respawnT -= s),
          this.respawnT <= 0 &&
            this.toSpawn(e, [0, e.M.HERO_SPAWN.x + Q2(-2, 2), e.M.HERO_SPAWN.z + Q2(-2, 2)]));
        return;
      }
      if (this.kvx * this.kvx + this.kvz * this.kvz > 0.02) {
        ((n.x += this.kvx * s), (n.z += this.kvz * s));
        const o = Math.exp(-7 * s);
        ((this.kvx *= o), (this.kvz *= o), e.resolve(n, 0.45));
      }
      if (e.ar === 'duel') {
        const o = e.A.ring,
          a = n.x - o.x,
          r = n.z - o.z,
          i = Math.hypot(a, r);
        i > o.r - 0.5 && ((n.x = o.x + (a / i) * (o.r - 0.5)), (n.z = o.z + (r / i) * (o.r - 0.5)));
      }
      if ((this.drink(e, s), this.stun > 0)) {
        this.stun -= s;
        return;
      }
      if (
        (e.ar !== 'duel' && !this.target && (n.hp = Math.min(n.mhp, n.hp + n.mhp * 0.04 * s)),
        e.ar !== 'reward')
      ) {
        if (((this.thinkT -= s), e.ar === 'duel')) {
          if (!this.alive(e, this.target) || this.thinkT <= 0) {
            this.thinkT = 1.2;
            let o = null,
              a = 1e9;
            const r = e.leader();
            for (const i of e.players.values()) {
              if (i === n || !this.alive(e, i)) continue;
              const l =
                Math.hypot(i.x - n.x, i.z - n.z) *
                (0.6 + i.hp / i.mhp) *
                (i === r && this.marks ? Vt.botLead : 1);
              l < a && ((a = l), (o = i));
            }
            for (const i of e.enemies) {
              const l = Math.hypot(i.x - n.x, i.z - n.z);
              i.ring && l < 5 && l * 1.5 < a && ((a = l * 1.5), (o = i));
            }
            this.target = o;
          }
          this.target && this.fight(e, this.target, s);
          return;
        }
        if (n.hp < n.mhp * 0.3 && (!this.target || !this.target.def)) {
          this.target = null;
          const o = e.M.NPC_SPOTS.teaLady;
          this.moveTo(e, o[0], o[1] + 1.5, s, 1.5) && (n.hp = Math.min(n.mhp, n.hp + n.mhp * 0.12 * s));
          return;
        }
        if (
          (this.target && !this.alive(e, this.target) && (this.target = null),
          !this.target || this.thinkT <= 0)
        ) {
          this.thinkT = 0.8;
          let o = null,
            a = 9;
          for (const r of e.enemies) {
            if (r.target !== n.id || r.state === 'guard' || e.hitScale(n, r) < 1) continue;
            const i = Math.hypot(r.x - n.x, r.z - n.z);
            i < a && ((a = i), (o = r));
          }
          if (!o && n.hp > n.mhp * 0.5 && fw(n.x, n.z, 0, e.A.zones) >= 0) {
            let r = 9;
            for (const i of this.rivals(e)) {
              const l = Math.hypot(i.x - n.x, i.z - n.z) * (0.6 + i.hp / i.mhp) * (i.bot ? 1 : 1.2);
              l < r && ((r = l), (o = i));
            }
          }
          (o || (o = this.campTarget(e)), (this.target = o));
        }
        this.target && this.fight(e, this.target, s);
      }
    }
  }
  campTarget(e) {
    const s = this.p,
      n = s.level === 2 ? 2 : jGt(s.level);
    let o = null,
      a = 1e9;
    for (const r of e.enemies) {
      if (!r.home) continue;
      const i = e.tierOf(r);
      if (i > n) continue;
      const l = Math.hypot(r.x - s.x, r.z - s.z);
      let c = 0;
      const h = fw(r.home.x, r.home.z, 0, e.A.zones) >= 0;
      for (const u of e.players.values())
        u !== s &&
          !u.dead &&
          Math.hypot(u.x - r.x, u.z - r.z) < (u.bot ? 7 : 11) &&
          (c += h ? 0.4 : u.bot ? 1 : 2.5);
      const d = l + c * 25 - i * Vt.botReach - (h ? 10 : 0);
      d < a && ((a = d), (o = r));
    }
    return o;
  }
}
Wdt.prototype.applyHitsAsBot = function (t, e) {
  OI.prototype.applyHits.call(this, t, e);
};
export { Wdt as ArenaSim, oWt as ArenaBot, Vt as TUNING, Ntt as KITS, pI as NavGrid, Idt as arenaMap, Az as pvpAllowed, fw as zoneAt, uw as HERO_ID, Ftt as BOT_ID, JGt as RING_BOSSES, Wtt as BOT_NAMES };
