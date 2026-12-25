const Z = (e, r, t) => Math.min(t, Math.max(r, e)),
  q = (e) => e * e,
  _ = (e, r) => q(e.x - r.x) + q(e.z - r.z);
function be(e, r, t, n) {
  const a = r.x - e.x,
    o = r.z - e.z,
    i = a * a + o * o;
  for (const u of n) {
    const s = u.x - e.x,
      f = u.z - e.z,
      c = u.r + t;
    if (
      s + c < Math.min(a, 0) ||
      s - c > Math.max(a, 0) ||
      f + c < Math.min(o, 0) ||
      f - c > Math.max(o, 0)
    )
      continue;
    const d = i > 0 ? Z((s * a + f * o) / i, 0, 1) : 0;
    if (d > 0 && q(s - a * d) + q(f - o * d) < c * c - 1e-6) return !1;
  }
  return !0;
}
function Ne(e, r, t, n = 100) {
  const a = r + 0.05;
  for (let o = 0; o < 4; ++o) {
    ((e.x = Z(e.x, a, n - a)), (e.z = Z(e.z, a, n - a)));
    let i = !1;
    for (const u of t) {
      const s = e.x - u.x,
        f = e.z - u.z,
        c = r + u.r,
        d = s * s + f * f;
      if (d >= c * c - 1e-6) continue;
      i = !0;
      const m = c / Math.sqrt(d || 1);
      ((e.x = u.x + (d ? s * m : c)), (e.z = u.z + f * m));
    }
    if (!i) return e;
  }
  if (((e.x = Z(e.x, a, n - a)), (e.z = Z(e.z, a, n - a)), t.some((o) => _(e, o) < q(o.r + r) - 1e-6)))
    for (let o = 0.04; o < 5; o *= 1.65)
      for (let i = 0; i < 24; ++i) {
        const u = (i * Math.PI) / 12,
          s = e.x + Math.cos(u) * o,
          f = e.z + Math.sin(u) * o;
        if (
          !(s < a || f < a || s > n - a || f > n - a) &&
          !t.some((c) => q(c.x - s) + q(c.z - f) < q(c.r + r))
        )
          return ((e.x = s), (e.z = f), e);
      }
  return e;
}
const P = 101,
  ge = P * P,
  ce = new Float32Array(ge),
  De = new Int32Array(ge),
  D = new Uint8Array(ge),
  K = new Int32Array(ge * 4),
  F = new Float64Array(ge * 4);
let ye = 0;
function gt(e, r) {
  let t = ye++;
  for (; t > 0;) {
    const n = (t - 1) >> 1;
    if (F[n] <= r) break;
    ((K[t] = K[n]), (F[t] = F[n]), (t = n));
  }
  ((K[t] = e), (F[t] = r));
}
function jr() {
  const e = K[0],
    r = --ye;
  let t = 0;
  for (; 2 * t + 1 < r;) {
    let n = 2 * t + 1;
    if ((n + 1 < r && F[n + 1] < F[n] && ++n, F[n] >= F[r])) break;
    ((K[t] = K[n]), (F[t] = F[n]), (t = n));
  }
  return ((K[t] = K[r]), (F[t] = F[r]), e);
}
function Nr(e, r, t, n, a) {
  const o = Ne({ x: r.x, z: r.z }, t + 0.08, n);
  if ((!a || _(o, a) <= a.r * a.r) && be(e, o, t, n)) return [o];
  (D.fill(0), D.fill(1, 0, P), D.fill(1, ge - P));
  for (let d = 1; d < P - 1; ++d) ((D[d * P] = 1), (D[(d + 1) * P - 1] = 1));
  for (const d of n) {
    const m = d.r + t + 0.14,
      h = Math.max(1, Math.ceil(d.x - m)),
      g = Math.min(99, d.x + m);
    for (let y = Math.max(1, Math.ceil(d.z - m)); y <= Math.min(99, d.z + m); ++y)
      for (let k = h; k <= g; ++k) q(k - d.x) + q(y - d.z) < m * m && (D[y * P + k] = 1);
  }
  (ce.fill(1 / 0), (ye = 0));
  let i = -1,
    u = 1 / 0;
  for (let d = 1; d <= 5 && !ye; d += 2)
    for (let m = Math.max(1, Math.floor(e.z) - d); m <= Math.min(99, Math.ceil(e.z) + d); ++m)
      for (let h = Math.max(1, Math.floor(e.x) - d); h <= Math.min(99, Math.ceil(e.x) + d); ++h) {
        const g = m * P + h;
        D[g] ||
          !be(e, { x: h, z: m }, t, n) ||
          ((De[g] = -1),
          (ce[g] = Math.sqrt(_(e, { x: h, z: m }))),
          gt(g, ce[g] + Math.sqrt(_(o, { x: h, z: m }))));
      }
  for (; ye;) {
    const d = jr();
    if (D[d]) continue;
    D[d] = 1;
    const m = d % P,
      h = Math.floor(d / P),
      g = q(m - o.x) + q(h - o.z);
    if ((g < u && ((u = g), (i = d)), a && q(m - a.x) + q(h - a.z) < a.r * a.r)) {
      i = d;
      break;
    }
    if (g < 4 && be({ x: m, z: h }, o, t, n)) {
      i = d;
      break;
    }
    for (let y = -1; y <= 1; ++y)
      for (let k = -1; k <= 1; ++k) {
        const E = d + y * P + k;
        if (D[E]) continue;
        const se = ce[d] + (k * y ? Math.SQRT2 : 1);
        se >= ce[E] - 1e-5 ||
          ((ce[E] = se), (De[E] = d), gt(E, se + 1.08 * Math.sqrt(q(m + k - o.x) + q(h + y - o.z))));
      }
  }
  if (i === -1) return [o];
  const s = [];
  for (let d = i; d !== -1; d = De[d]) s.push({ x: d % P, z: Math.floor(d / P) });
  const f = [];
  let c = e;
  for (; s.length;) {
    let d = 0;
    for (; d < s.length - 1 && !be(c, s[d], t, n);) ++d;
    ((c = s[d]), f.push(c), (s.length = d));
  }
  return ((!a || _(c, a) >= a.r * a.r) && be(c, o, t, n) && f.push(o), f);
}
function N(e, r, t) {
  return { level: e, age: e, time: r, cost: t };
}
const _e = {
  nursery: [N(2, 10, { food: 30, leaf: 35 }), N(3, 14, { food: 45, leaf: 50, amber: 10 })],
  barracks: [N(2, 14, { food: 55, leaf: 60, amber: 20 }), N(3, 20, { food: 95, leaf: 85, amber: 35 })],
  tower: [N(2, 16, { leaf: 70, amber: 35 }), N(3, 22, { leaf: 110, amber: 55 })],
  farm: [N(2, 12, { leaf: 45, amber: 15 }), N(3, 18, { leaf: 70, amber: 25 })],
  lodge: [N(2, 14, { food: 80, amber: 20 }), N(3, 20, { food: 115, amber: 35 })],
  shrine: [N(2, 20, { food: 100, leaf: 40, amber: 60 }), N(3, 28, { food: 150, leaf: 70, amber: 90 })],
};
function Fe(e) {
  if (e.hp <= 0 || (e.progress ?? 1) < 1 || !Object.hasOwn(_e, e.kind)) return;
  const r = e.level ?? 1;
  if (!(r !== 1 && r !== 2)) return _e[e.kind][r - 1];
}
const Fr = { nest: 1850, nursery: 480, barracks: 815, farm: 420, tower: 550, shrine: 650, lodge: 600 },
  Vr = 9;
function Qr(e, r) {
  const t = Fr[e];
  return {
    hp: e === 'nest' ? t + 300 * r : Math.round((t * [100, 125, 155][r]) / 100),
    capacity: e === 'nest' ? 12 : e === 'nursery' ? [12, 18, 24][r] : 0,
    training: e === 'barracks' ? [1, 1.4, 1.8][r] : e === 'nest' || e === 'shrine' ? 1 : 0,
    food: e === 'farm' ? [2.4, 3.6, 5][r] : 0,
    leaf: e === 'lodge' ? [1.6, 2.4, 3.2][r] : 0,
    damage: e === 'tower' ? [22, 30, 40][r] : e === 'nest' ? 18 : 0,
    range: e === 'tower' ? [10, 11.5, 13][r] : e === 'nest' ? 8 : 0,
    vision: e === 'lodge' ? [22, 25, 28][r] : e === 'tower' ? 17 : e === 'nest' ? 21 : 12,
    healing: e === 'shrine' ? [0, 2, 4][r] : 0,
  };
}
const Dr = Object.fromEntries(rt.map((e) => [e, [0, 1, 2].map((r) => Object.freeze(Qr(e, r)))]));
function z(e, r = 1) {
  return Dr[e][r === 3 ? 2 : r === 2 ? 1 : 0];
}
const A = (e) => zr.includes(e),
  H = (e) => rt.includes(e),
  we = (e) => ze.includes(e),
  Or = { worker: 4.1, soldier: 4.3, spitter: 3.9, guardian: 3.1, beetle: 3.4 },
  Ur = {
    worker: 1.2,
    soldier: 0.95,
    spitter: 1.35,
    guardian: 1.45,
    beetle: 1.7,
    tower: 1.1,
    nest: 1.35,
  },
  Gr = {
    worker: {
      name: 'Worker',
      desc: 'Gather food, leaves and amber. Build and repair colony structures.',
      cost: { food: 35 },
      time: 8,
      age: 1,
      r: 0.52,
      hp: 52,
      damage: 5,
      range: 0.55,
    },
    soldier: {
      name: 'Soldier',
      desc: 'Fast melee fighter. Surround enemy spitters and protect your workers.',
      cost: { food: 55, leaf: 10 },
      time: 10,
      age: 1,
      r: 0.65,
      hp: 116,
      damage: 14,
      range: 0.65,
    },
    spitter: {
      name: 'Acid Spitter',
      desc: 'Spray acid from behind the front line. Vulnerable at close range.',
      cost: { food: 50, amber: 20 },
      time: 11,
      age: 1,
      r: 0.57,
      hp: 70,
      damage: 16,
      range: 6.4,
    },
    guardian: {
      name: 'Guardian',
      desc: 'Armored defender. Sweeping mandibles hit multiple nearby foes.',
      cost: { food: 100, leaf: 30, amber: 30 },
      time: 16,
      age: 2,
      r: 0.82,
      hp: 290,
      damage: 24,
      range: 0.85,
    },
    beetle: {
      name: 'Siege Beetle',
      desc: 'A living battering ram. Deals triple damage to structures.',
      cost: { food: 150, amber: 110 },
      time: 23,
      age: 3,
      r: 1.12,
      hp: 490,
      damage: 36,
      range: 0.95,
    },
    nest: {
      name: 'Queen’s Nest',
      desc: 'The heart of your colony. Trains workers, stores resources and fires defensive thorns. Protect it at all costs.',
      cost: {},
      time: 0,
      age: 1,
      r: 3.65,
      hp: z('nest').hp,
      damage: z('nest').damage,
      range: z('nest').range,
    },
    nursery: {
      name: 'Nursery',
      desc: 'Houses 12 more ants and receives resources from nearby workers. Colony limit 84.',
      cost: { leaf: 70 },
      time: 12,
      age: 1,
      r: 2.1,
      hp: z('nursery').hp,
    },
    barracks: {
      name: 'Barracks',
      desc: 'Train soldiers, acid spitters and guardians to defend the colony or take the field.',
      cost: { leaf: 125 },
      time: 18,
      age: 1,
      r: 2.35,
      hp: z('barracks').hp,
    },
    farm: {
      name: 'Fungus Farm',
      desc: 'Cultivate mushrooms for a steady supply of 2.4 food per second.',
      cost: { leaf: 100 },
      time: 16,
      age: 1,
      r: 2.2,
      hp: z('farm').hp,
    },
    tower: {
      name: 'Thorn Tower',
      desc: 'Automatically fires sharp thorns at nearby enemies.',
      cost: { leaf: 100, amber: 45 },
      time: 17,
      age: 1,
      r: 1.3,
      hp: z('tower').hp,
      damage: z('tower').damage,
      range: z('tower').range,
    },
    shrine: {
      name: 'Shrine',
      desc: 'Unlock royal powers and combat upgrades. Train siege beetles in Age III.',
      cost: { leaf: 145, amber: 55 },
      time: 22,
      age: 2,
      r: 2.15,
      hp: z('shrine').hp,
    },
    lodge: {
      name: 'Canopy Lodge',
      desc: 'Build on a tree or stump. Collect 1.6 leaves per second, receive deliveries and scout the surrounding forest.',
      cost: { food: 95, leaf: 40, amber: 20 },
      time: 19,
      age: 1,
      r: 3,
      hp: z('lodge').hp,
    },
    food: {
      name: 'Food',
      desc: 'Send workers here to gather food for training and advancement.',
      cost: {},
      time: 0,
      age: 1,
      r: 1.45,
      hp: 1800,
    },
    leaf: {
      name: 'Leaves',
      desc: 'Gather leaves to construct buildings and strengthen your army.',
      cost: {},
      time: 0,
      age: 1,
      r: 1.7,
      hp: 1800,
    },
    amber: {
      name: 'Amber',
      desc: 'Collect amber to fuel royal powers, military training and research.',
      cost: {},
      time: 0,
      age: 1,
      r: 1.45,
      hp: 1200,
    },
    relic: {
      name: 'Sun Relic',
      desc: 'Keep troops nearby uncontested for 8 seconds to earn vision and 1.5 amber per second.',
      cost: {},
      time: 0,
      age: 1,
      r: 1.9,
      hp: 100,
    },
    harvest: {
      name: 'Leafcutters',
      desc: 'Workers carry 50% more of every resource per trip.',
      cost: { food: 80, leaf: 65, amber: 20 },
      time: 16,
      age: 1,
    },
    attack: {
      name: 'Serrated Jaws',
      desc: 'Your ants and beetles deal 25% more damage.',
      cost: { food: 120, leaf: 60, amber: 75 },
      time: 22,
      age: 2,
    },
    armor: {
      name: 'Hardened Shells',
      desc: 'Your ants and beetles take 20% less damage.',
      cost: { food: 120, leaf: 60, amber: 75 },
      time: 22,
      age: 2,
    },
    age: {
      name: 'Advance to Age II',
      desc: 'Unlock guardians, shrines, royal powers and combat upgrades.',
      cost: { food: 200, leaf: 140, amber: 65 },
      time: 24,
      age: 1,
    },
    surge: {
      name: 'Royal Surge',
      desc: 'Heal nearby allies by 50% of their maximum health. Boost speed and damage for 18 seconds.',
      cost: { amber: 40 },
      time: 60,
      age: 2,
      range: 9,
    },
    summon: {
      name: 'Summon Beetle',
      desc: 'Call a siege beetle to a visible location for 50 seconds.',
      cost: { amber: 90 },
      time: 100,
      age: 2,
    },
  },
  Yr = {
    name: 'Advance to Age III',
    desc: 'Unlock permanent siege beetles at the shrine.',
    cost: { food: 375, leaf: 220, amber: 180 },
    time: 35,
    age: 2,
  },
  Wr = {
    nest: ['worker', 'harvest', 'age'],
    barracks: ['soldier', 'spitter', 'guardian'],
    shrine: ['beetle', 'attack', 'armor'],
  };
function w(e, r = 1) {
  return e === 'age' && r >= 2 ? Yr : Gr[e];
}
function Lt(e) {
  return Wr[e] ?? [];
}
function Kr(e) {
  if ((e.progress ?? 1) < 1) return 6;
  if (H(e.kind)) return z(e.kind, e.level).vision;
  switch (e.kind) {
    case 'relic':
      return 17;
    case 'worker':
      return 11;
    case 'beetle':
    case 'guardian':
    case 'soldier':
    case 'spitter':
      return 14;
    default:
      return 12;
  }
}
const Zr = [
    ['pond', 42, 57, 4.9],
    ['tree', 13, 54, 3],
    ['rock', 32, 77, 2.25],
    ['stump', 11, 72, 2.5],
    ['rock', 38, 49, 1.8],
    ['tree', 8, 82, 3.1],
    ['tree', 4, 61, 3.2],
    ['tree', 23, 95, 3.6],
    ['tree', 4, 6, 3.8],
    ['stump', 8, 14, 2.95],
    ['tree', 36, 4, 3.55],
    ['rock', 30, 8, 2.2],
    ['tree', 4, 33, 3.6],
    ['rock', 5, 39, 1.95],
    ['tree', 42, 94, 3.4],
  ],
  _r = [
    [
      ['pond', 22, 28, 5.9],
      ['tree', 26, 19, 3.2],
      ['rock', 35, 26, 2.3],
      ['rock', 38, 31, 1.75],
      ['tree', 42, 35, 3.3],
      ['stump', 16, 40, 2.9],
      ['stump', 48, 76, 2.45],
      ['rock', 44, 82, 2.1],
    ],
    [
      ['pond', 36, 22, 6],
      ['tree', 24, 28, 3.5],
      ['tree', 30, 36, 3.1],
      ['rock', 36, 40, 2.2],
      ['tree', 44, 28, 2.7],
      ['stump', 16, 34, 2.9],
      ['pond', 49, 79, 6],
      ['rock', 41, 85, 2.2],
    ],
    [
      ['pond', 32, 34, 5.95],
      ['pond', 47, 17, 5],
      ['tree', 20, 29, 3.1],
      ['tree', 42, 25, 3],
      ['rock', 42, 36, 2.4],
      ['rock', 46, 33, 2.1],
      ['tree', 13, 34, 3],
      ['stump', 43, 78, 2.8],
    ],
  ],
  Jr = [
    ['food', 24, 72],
    ['leaf', 17, 65],
    ['amber', 29, 55],
  ],
  Xr = [
    [
      ['food', 13, 24],
      ['amber', 38, 15],
      ['leaf', 31, 37],
      ['food', 25, 44],
      ['amber', 49, 38],
      ['leaf', 18, 81],
      ['food', 37, 85],
      ['amber', 39, 72],
    ],
    [
      ['food', 10, 23],
      ['amber', 23, 16],
      ['leaf', 33, 11],
      ['food', 18, 44],
      ['amber', 42, 38],
      ['leaf', 21, 85],
      ['food', 31, 88],
      ['amber', 41, 71],
    ],
    [
      ['food', 13, 19],
      ['amber', 27, 17],
      ['leaf', 18, 42],
      ['food', 26, 44],
      ['amber', 36, 23],
      ['amber', 49, 40],
      ['food', 17, 78],
      ['leaf', 36, 87],
    ],
  ];
function en(e) {
  const r = e === 2 ? 1 : e === 3 ? 2 : 0,
    t = [],
    n = [];
  for (const [a, o, i, u] of [...Zr, ..._r[r]])
    t.push({ kind: a, x: o, z: i, r: u }, { kind: a, x: 100 - o, z: 100 - i, r: u });
  for (const [a, o, i] of [...Jr, ...Xr[r]]) n.push([a, o, i], [a, 100 - o, 100 - i]);
  return { obstacles: t, deposits: n };
}
const Et = [0, 1],
  Pt = (e) => 1 - e,
  U = (e) => ({ x: e.x, z: e.z }),
  Pe = (e, r) => Math.sqrt(_(e, r)),
  S = (e, r, t) => _(e, r) <= t * t,
  T = (e) => (e.progress ?? 1) >= 1,
  v = (e) => e !== void 0 && e.hp > 0,
  Ie = (e) => (e === 0 ? { x: 26, z: 64 } : { x: 74, z: 36 }),
  Je = (e, r) => (e.angle = Math.atan2(r.x - e.x, r.z - e.z)),
  at = (e) => e.x >= 0 && e.x <= 100 && e.z >= 0 && e.z <= 100;
function J(e, r, t) {
  let n,
    a = 1 / 0;
  for (const o of r) {
    const i = _(e, o);
    i < a && t(o) && ((n = o), (a = i));
  }
  return n;
}
function ot(e) {
  const r = {
    all: new Map(),
    blocks: [...e.obstacles],
    troops: [],
    armies: [[], []],
    structures: [],
    deposits: [],
  };
  for (const t of e.entities)
    v(t) &&
      (r.all.set(t.id, t),
      A(t.kind)
        ? r.troops.push(t)
        : (t.kind !== 'lodge' && r.blocks.push(t),
          we(t.kind) ? r.deposits.push(t) : H(t.kind) && r.structures.push(t)),
      t.team !== 2 && t.kind !== 'relic' && r.armies[t.team].push(t));
  return r;
}
function V(e, r, t, n, a) {
  const o = { type: r, team: t.team, kind: t.kind, ...U(t) };
  (n && (o.message = n), a && (o.to = U(a)), e.events.push(o));
}
function C(e, r, t, n) {
  const a = w(t),
    o = {
      ...U(n),
      id: e.nextId++,
      team: r,
      kind: t,
      r: a.r,
      hp: a.hp,
      maxHp: a.hp,
      angle: A(t) ? (r === 0 ? 2.12 : -1.02) : 0,
      action: 'idle',
    };
  return (
    we(t) && (o.amount = o.hp),
    H(t) && ((o.progress = 1), (o.queue = [])),
    t === 'nest' ? (o.age = 1) : H(t) && (o.level = 1),
    e.entities.push(o),
    o
  );
}
function it(e) {
  for (const r of e.sides) ((r.pop = 0), (r.cap = z('nest').capacity));
  for (const r of e.entities) {
    if (r.team === 2 || !v(r)) continue;
    const t = e.sides[r.team];
    if (
      (A(r.kind) && !r.expire && ++t.pop,
      r.kind === 'nursery' && T(r) && (t.cap = Math.min(84, t.cap + z(r.kind, r.level).capacity)),
      r.queue)
    )
      for (const n of r.queue) A(n.kind) && ++t.pop;
  }
}
function bt() {
  return {
    food: 220,
    leaf: 235,
    amber: 90,
    age: 1,
    pop: 0,
    cap: 0,
    upgrades: [],
    cooldown: { surge: 0, summon: 0 },
    kills: 0,
  };
}
function tn(e, r) {
  const { obstacles: t, deposits: n } = en(e),
    a = {
      seed: e,
      difficulty: r,
      time: 0,
      entities: [],
      obstacles: t,
      sides: [bt(), bt()],
      events: [],
      nextId: 1,
      lastAlert: -100,
      regrowth: [],
      claim: { team: 2, progress: 0 },
      ai: { next: 1, attack: Ae[r].first, waves: 0, mode: r, capture: 0 },
    };
  for (const o of Et) {
    const i = (f, c) => (o === 0 ? { x: f, z: c } : { x: 100 - f, z: 100 - c });
    (C(a, o, 'nest', Ie(o)), C(a, o, 'nursery', i(20, 58)), C(a, o, 'barracks', i(33, 64)));
    const u = n
      .slice(0, 6)
      .filter((f, c) => c % 2 === o)
      .map(([f, c, d]) => C(a, 2, f, { x: c, z: d }));
    ([
      [24.8, 68.6],
      [26.5, 70.2],
      [21.5, 64.9],
      [19.1, 63.4],
      [27.2, 59.6],
      [29.6, 58.4],
    ].forEach(([f, c], d) => {
      const m = C(a, o, 'worker', i(f, c)),
        h = u[d >> 1];
      (L(m, 'gather', h), Je(m, h), (m.action = 'walk'));
    }),
      C(a, o, 'soldier', i(33.6, 59.8)),
      C(a, o, 'soldier', i(35.5, 60.9)),
      C(a, o, 'soldier', i(35.9, 67.1)),
      C(a, o, 'spitter', i(31.3, 59.7)));
  }
  C(a, 2, 'relic', { x: 50, z: 50 });
  for (const [o, i, u] of n.slice(6)) C(a, 2, o, { x: i, z: u });
  return (it(a), a);
}
function L(e, r, t, n) {
  (r === 'build'
    ? e.job && e.target !== void 0 && (e.resume = { id: e.target, kind: e.job, anchor: e.anchor })
    : (e.resume = void 0),
    (e.pendingBuild = void 0),
    (e.order = r),
    (e.action = 'idle'),
    (e.target = t?.id),
    (e.dest = n && U(n)),
    (e.anchor = void 0),
    (e.job = t && we(t.kind) && r === 'gather' ? t.kind : void 0),
    (e.labor = 0),
    (e.path = void 0),
    (e.goal = void 0),
    (e.repath = 0),
    (e.acquire = 0));
}
function Se(e, r) {
  if (e.age < r.age) return 'Requires Age ' + (r.age === 2 ? 'II' : 'III');
  for (const t of ze) if (e[t] + 1e-6 < (r.cost[t] ?? 0)) return 'Not enough ' + w(t).name.toLowerCase();
}
function ie(e, r, t = 1) {
  for (const n of ze) e[n] = Math.max(0, e[n] - (r.cost[n] ?? 0) * t);
}
function Xe(e, r, t) {
  return e.entities.some((n) => n.team === r && v(n) && S(n, t, Kr(n)));
}
function Rt(e, r) {
  const t = e.obstacles.find((n) => n.x === r.x && n.z === r.z);
  if (t?.kind === 'tree' || t?.kind === 'stump') return { kind: t.kind, r: t.r };
}
function st(e, r, t, n) {
  if (t === 'nest') return 'You already have a nest';
  const a = w(t),
    o = a.r,
    i = Se(e.sides[r], a);
  if (i) return i;
  if (t === 'lodge')
    return Rt(e, n)
      ? Xe(e, r, n)
        ? e.entities.some((s) => v(s) && s.kind === 'lodge' && s.x === n.x && s.z === n.z)
          ? 'This trunk already has a lodge'
          : void 0
        : 'Explore this area first'
      : 'Choose a tree or stump';
  if (!at(n) || n.x < o + 1 || n.z < o + 1 || n.x > 99 - o || n.z > 99 - o)
    return 'Too close to the map edge';
  if (!Xe(e, r, n)) return 'Explore this area first';
  if (e.obstacles.some((u) => S(n, u, o + u.r + 0.65))) return 'Terrain in the way';
  if (e.entities.some((u) => v(u) && !A(u.kind) && S(n, u, o + u.r + (u.kind === 'relic' ? 4 : 1.15))))
    return 'Leave more space between buildings and resources';
  if (e.entities.some((u) => u.team === Pt(r) && v(u) && S(u, n, o + u.r))) return 'Enemy in the way';
}
function An(e, r, t) {
  return st(e, 0, r, t);
}
function Bt(e, r, t, n, a, o = !1) {
  const i = st(e, r, t, n);
  if (i) return i;
  const u = w(t);
  ie(e.sides[r], u);
  const s = C(e, r, t, n);
  if (((s.progress = 0), (s.hp = s.maxHp * 0.1), t === 'lodge')) {
    const f = Rt(e, n);
    ((s.treeKind = f.kind), (s.r = f.r));
  }
  for (const f of a)
    o && f.order === 'build' ? ((f.pendingBuild ??= []), f.pendingBuild.push(s.id)) : L(f, 'build', s);
}
function Ht(e, r) {
  if (!H(r.kind) || r.kind === 'nest') return 'This building cannot be upgraded';
  if (!T(r)) return 'Finish construction first';
  if (r.improvement) return 'Upgrade already in progress';
  const t = Fe(r);
  if (!t) return 'Maximum level reached';
  const n = Se(e, t);
  if (n) return n;
  (ie(e, t), (r.improvement = { left: t.time, total: t.time }));
}
function rn(e, r) {
  const t = Fe(r),
    n = r.improvement;
  if (!n || !t) return 'No upgrade in progress';
  (ie(e, t, -Z(n.left / t.time, 0, 1)), (r.improvement = void 0));
}
function jt(e, r) {
  ((e.hp += r - e.maxHp), (e.maxHp = r));
}
function nn(e, r, t) {
  for (const n of r.structures) {
    if (!n.improvement || !v(n) || ((n.improvement.left -= t), n.improvement.left > 1e-6)) continue;
    const a = Fe(n);
    if (((n.improvement = void 0), !a || !H(n.kind))) continue;
    ((n.level = a.level), jt(n, z(n.kind, n.level).hp));
    const o = n.level === 2 ? 'II' : 'III';
    V(e, 'ready', n, n.team === 0 ? w(n.kind).name + ' reached level ' + o : void 0);
  }
}
function an(e, r) {
  const t = e.structures.filter((n) => n.kind === 'shrine' && T(n) && (n.level ?? 1) > 1);
  if (t.length)
    for (const n of e.troops) {
      if (n.hp >= n.maxHp || !v(n)) continue;
      let a = 0;
      for (const o of t)
        o.team === n.team && S(n, o, Vr) && (a = Math.max(a, z('shrine', o.level).healing));
      n.hp = Math.min(n.maxHp, n.hp + a * r);
    }
}
function O(e, r, t, n) {
  if (!T(t)) return 'Finish construction first';
  if (!t.queue || !Lt(t.kind).includes(n)) return 'Cannot train this here';
  if (t.queue.length >= 6) return 'Queue full';
  const a = e.sides[r],
    o = w(n, a.age);
  if (A(n)) {
    if (a.pop >= a.cap)
      return a.cap >= 84 ? 'Colony limit reached' : 'Build another nursery for more population';
  } else {
    if (n === 'age' ? a.age >= 3 : a.upgrades.includes(n)) return 'Already researched';
    if (e.entities.some((u) => u.team === r && v(u) && u.queue?.some((s) => s.kind === n)))
      return 'Already queued';
  }
  const i = Se(a, o);
  if (i) return i;
  (ie(a, o), t.queue.push({ kind: n, left: o.time, total: o.time }), A(n) && ++a.pop);
}
function Nt(e, r, t, n) {
  const a = e.sides[r];
  if (!e.entities.some((i) => i.kind === 'shrine' && i.team === r && v(i) && T(i)))
    return 'Build a shrine first';
  if (a.cooldown[t] > 0) return 'Ready in ' + Math.ceil(a.cooldown[t]) + 's';
  const o = Se(a, w(t));
  if (o) return o;
  if (n) {
    if (!at(n) || !Xe(e, r, n)) return 'Choose a visible location';
    if (t === 'surge' && !e.entities.some((i) => i.team === r && v(i) && A(i.kind) && S(i, n, 9)))
      return 'Target your own troops';
    if (t === 'summon' && e.obstacles.some((i) => S(i, n, i.r))) return 'Choose open ground';
  }
}
function qn(e, r, t) {
  return Nt(e, 0, r, t);
}
function In(e) {
  return e.claim;
}
function Ce(e, r, t, n) {
  const a = Nt(e, r, t, n);
  if (a) return a;
  const o = w(t);
  if ((ie(e.sides[r], o), (e.sides[r].cooldown[t] = o.time), t === 'surge')) {
    for (const i of e.entities)
      i.team === r &&
        v(i) &&
        A(i.kind) &&
        S(i, n, 9) &&
        ((i.buff = 18), (i.hp = Math.min(i.maxHp, i.hp + i.maxHp * 0.5)));
    e.events.push({ type: 'surge', team: r, ...U(n) });
  } else {
    const i = C(e, r, 'beetle', Ne(U(n), w('beetle').r, ot(e).blocks));
    ((i.expire = e.time + 50), V(e, 'summon', i));
  }
}
function Te(e, r, t) {
  if (!e.length) return;
  const n = e.reduce((c, d) => ({ x: c.x + d.x / e.length, z: c.z + d.z / e.length }), { x: 0, z: 0 }),
    a = Math.atan2(r.x - n.x, r.z - n.z),
    o = Math.sin(a),
    i = Math.cos(a),
    u = (c) => (c.kind === 'spitter' ? 500 : c.kind === 'worker' ? 1e3 : 0) + Pe(c, r);
  e.sort((c, d) => u(c) - u(d));
  const s = Math.ceil(Math.sqrt(e.length * 1.35)),
    f = Math.ceil(e.length / s);
  for (let c = 0; c < f; c++) {
    const d = e.slice(c * s, c * s + s).sort((m, h) => (m.x - h.x) * i - (m.z - h.z) * o);
    d.forEach((m, h) => {
      const g = (h - (d.length - 1) / 2) * 1.6,
        y = ((f - 1) / 2 - c) * 1.6;
      L(m, t ? 'march' : 'move', void 0, {
        x: Z(r.x + g * i + y * o, 1, 99),
        z: Z(r.z - g * o + y * i, 1, 99),
      });
    });
  }
}
function Cn(e, r) {
  const t = e;
  if (t.winner !== void 0) return 'Battle is over';
  if ('point' in r && !at(r.point)) return 'Outside the battlefield';
  if (r.type === 'power') return Ce(t, 0, r.kind, r.point);
  if ('id' in r) {
    const s = t.entities.find((c) => c.id === r.id && c.team === 0);
    if (!v(s)) return 'Select your own building';
    if (r.type === 'produce') return O(t, 0, s, r.kind);
    if (r.type === 'improve') return Ht(t.sides[0], s);
    if (r.type === 'cancelImprove') return rn(t.sides[0], s);
    if (r.type === 'cancelBuild') {
      if (!H(s.kind) || T(s)) return 'Only unfinished buildings can be cancelled';
      (ie(t.sides[0], w(s.kind), -(1 - s.progress)), t.entities.splice(t.entities.indexOf(s), 1));
      const c = ot(t);
      for (const d of c.troops)
        (d.pendingBuild && (d.pendingBuild = d.pendingBuild.filter((m) => m !== s.id)),
          d.order === 'build' && d.target === s.id && Ft(d, c));
      return;
    }
    if (!s.queue?.[r.index]) return 'Queue item is no longer available';
    const [f] = s.queue.splice(r.index, 1);
    (ie(t.sides[0], w(f.kind, t.sides[0].age), -1), it(t));
    return;
  }
  const n = new Set(r.ids),
    a = t.entities.filter((s) => n.has(s.id) && s.team === 0 && v(s)),
    o = a.filter((s) => A(s.kind));
  if (r.type === 'build') {
    const s = o.filter((f) => f.kind === 'worker');
    return s.length ? Bt(t, 0, r.kind, r.point, s, r.append) : 'Select a worker first';
  }
  if (r.type === 'stop') {
    for (const s of o) L(s);
    return;
  }
  if (r.type === 'rally' || !o.length) {
    let s = 0;
    for (const f of a) Lt(f.kind).some(A) && ((f.rally = U(r.point)), ++s);
    return s ? void 0 : 'Select a unit or training building';
  }
  const i = t.entities.find((s) => s.id === r.target && v(s));
  if (i && i.team === 1 && i.kind !== 'relic') {
    for (const s of o) L(s, 'fight', i);
    return;
  }
  let u = o;
  if (i && (we(i.kind) || (i.team === 0 && H(i.kind) && i.hp < i.maxHp))) {
    for (const s of o) s.kind === 'worker' && L(s, we(i.kind) ? 'gather' : 'build', i);
    u = o.filter((s) => s.kind !== 'worker');
  }
  Te(u, r.point, r.type === 'attackMove' || i?.kind === 'relic');
}
function xe(e, r, t, n, a, o) {
  Je(t, n);
  const i = Pe(t, n);
  if (i <= a) return ((t.path = void 0), (t.goal = void 0), !0);
  const u = n === t.dest;
  if (!t.goal || !S(t.goal, n, 1) || e.time >= (t.repath ?? 0) || !t.path?.length) {
    const d = u ? 0 : Math.max(0, a - 0.25),
      m = { x: n.x + ((t.x - n.x) * d) / i, z: n.z + ((t.z - n.z) * d) / i };
    ((t.goal = U(n)),
      (t.path = Nr(t, m, t.r, r.blocks, u ? void 0 : { x: n.x, z: n.z, r: a })),
      (t.repath = e.time + 2.25));
  }
  const s = t.path[0];
  ((t.action = 'walk'), Je(t, s));
  const f = Pe(t, s),
    c = Math.min(f, Or[t.kind] * o * (t.buff ? 1.35 : 1));
  return (
    f > 0 && ((t.x += ((s.x - t.x) * c) / f), (t.z += ((s.z - t.z) * c) / f)),
    !!(c >= f && (t.path.shift(), !t.path.length && u))
  );
}
function on(e) {
  const r = e.troops;
  for (let t = 0; t < r.length; ++t) {
    const n = r[t];
    if (v(n)) {
      for (let a = t + 1; a < r.length; ++a) {
        const o = r[a];
        if (!v(o)) continue;
        const i = n.x - o.x,
          u = n.z - o.z,
          s = (n.r + o.r) * (n.team === o.team ? 1.15 : 1.05);
        if (i > s || i < -s || u > s || u < -s) continue;
        const f = i * i + u * u;
        if (f >= s * s) continue;
        const c = Math.sqrt(f),
          d = (s - c) * 0.75,
          m = n.action === 'walk',
          h = o.action === 'walk',
          g = m === h ? 0.5 : m ? 0.35 : 0.65,
          y = c ? (i * d) / c : d,
          k = c ? (u * d) / c : 0;
        ((n.x += y * g), (n.z += k * g), (o.x -= y * (1 - g)), (o.z -= k * (1 - g)));
      }
      Ne(n, n.r, e.blocks);
    }
  }
}
function sn(e, r, t, n) {
  const a = t.team,
    o = e.sides[a];
  let i = r.all.get(t.target);
  if (t.carry) {
    const u = J(
      t,
      r.structures,
      (s) =>
        s.team === a &&
        v(s) &&
        T(s) &&
        (s.kind === 'nest' || s.kind === 'nursery' || s.kind === 'lodge'),
    );
    u &&
      xe(e, r, t, u, u.r + t.r + 0.52, n) &&
      ((o[t.carry] += t.cargo ?? 0),
      (t.carry = void 0),
      (t.cargo = 0),
      (t.action = 'walk'),
      t.anchor && (t.target = J(t.anchor, r.deposits, (s) => v(s) && s.kind === t.job)?.id));
    return;
  }
  if (
    !v(i) &&
    ((i = J(t, r.deposits, (u) => v(u) && u.kind === t.job)),
    (t.anchor ??= U(t)),
    (t.target = i?.id),
    !i)
  ) {
    t.action = 'idle';
    return;
  }
  if (
    xe(e, r, t, i, i.r + t.r + 0.6, n) &&
    ((t.action = 'gather'),
    (t.labor = (t.labor ?? 0) + n),
    !(t.labor < 2.8 - 1e-6) &&
      ((t.labor = 0),
      (t.carry = i.kind),
      (t.cargo = Math.min(
        i.amount,
        (t.carry === 'amber' ? 6 : 8) * (o.upgrades.includes('harvest') ? 1.5 : 1),
      )),
      (i.amount -= t.cargo),
      (i.hp = i.amount),
      !i.amount))
  ) {
    const u = { food: 85, leaf: 110, amber: 145 }[t.carry];
    ((e.regrowth ??= []), e.regrowth.push({ ...U(i), kind: t.carry, at: e.time + u }));
  }
}
function ln(e, r) {
  if (e.regrowth?.length)
    for (let t = e.regrowth.length - 1; t >= 0; t--) {
      const n = e.regrowth[t];
      if (n.at > e.time) continue;
      const a = w(n.kind).r;
      for (let o = 0; o < 180; o++) {
        const i = o === 0 ? 0 : 3 + Math.sqrt(o) * 1.3,
          u = 2.39996 * o,
          s = { x: n.x + i * Math.cos(u), z: n.z + i * Math.sin(u) };
        if (
          s.x < a + 1 ||
          s.z < a + 1 ||
          s.x > 99 - a ||
          s.z > 99 - a ||
          r.blocks.some((c) => S(s, c, a + c.r + 1.15)) ||
          r.troops.some((c) => S(s, c, a + c.r))
        )
          continue;
        const f = C(e, 2, n.kind, s);
        (r.blocks.push(f), r.deposits.push(f), r.all.set(f.id, f), e.regrowth.splice(t, 1));
        break;
      }
      n.at = e.time + 10;
    }
}
function Ft(e, r) {
  const t = e.pendingBuild;
  for (; t?.length;) {
    const o = r.all.get(t.shift());
    if (!(!v(o) || T(o))) {
      (L(e, 'build', o), (e.pendingBuild = t.length ? t : void 0));
      return;
    }
  }
  const n = e.resume,
    a = n && (r.all.get(n.id) ?? J(e, r.deposits, (o) => v(o) && o.kind === n.kind));
  a ? (L(e, 'gather', a), (e.anchor = n?.anchor)) : L(e);
}
function cn(e, r, t, n) {
  const a = r.all.get(t.target);
  if (!v(a) || (T(a) && a.hp >= a.maxHp)) {
    Ft(t, r);
    return;
  }
  if (xe(e, r, t, a, a.r + t.r + 0.68, n))
    if (((t.action = 'build'), T(a))) {
      const o = e.time - (a.hitAt ?? -10) < 3;
      a.hp = Math.min(a.maxHp, a.hp + (o ? 3 : 16) * n);
    } else {
      const o = Math.min(1 - a.progress, n / w(a.kind).time);
      ((a.progress += o),
        (a.hp = Math.min(a.maxHp, a.hp + o * 0.9 * a.maxHp)),
        a.progress >= 1 - 1e-6 &&
          ((a.progress = 1),
          a.hp > a.maxHp - 0.01 && (a.hp = a.maxHp),
          V(e, 'ready', a, a.team === 0 ? w(a.kind).name + ' complete' : void 0)));
    }
}
function un(e, r, t, n) {
  const a = t.queue?.[0],
    o = t.team,
    i = e.sides[o],
    u = z(t.kind, t.level);
  if (
    ((i.food += n * u.food),
    (i.leaf += n * u.leaf),
    !(!a || t.improvement) &&
      ((a.left -= n * u.training * (o === 1 ? Ae[e.difficulty].training : 1)), !(a.left > 1e-6)))
  )
    if ((t.queue.shift(), A(a.kind))) {
      const s = t.rally
          ? Math.atan2(t.rally.x - t.x, t.rally.z - t.z)
          : (o === 0 ? 1.9 : -1.24) + ((e.nextId % 7) - 3) * 0.42,
        f = w(a.kind).r,
        c = t.r + f + 0.3,
        d = Ne({ x: t.x + Math.sin(s) * c, z: t.z + Math.cos(s) * c }, f, r.blocks),
        m = C(e, o, a.kind, d);
      if (((m.angle = s), t.rally)) {
        const h = a.kind === 'worker' && r.deposits.find((g) => v(g) && S(t.rally, g, g.r + 1));
        h ? L(m, 'gather', h) : L(m, 'move', void 0, t.rally);
      }
      V(e, 'ready', m);
    } else
      a.kind === 'age'
        ? ((t.age = ++i.age),
          jt(t, z('nest', t.age).hp),
          V(
            e,
            'age',
            t,
            (o === 0 ? 'Your colony' : 'The rival colony') +
              ' reached Age ' +
              (i.age === 2 ? 'II' : 'III'),
          ))
        : (i.upgrades.push(a.kind), V(e, 'ready', t, o === 0 ? w(a.kind).name + ' researched' : void 0));
}
function vt(e, r, t, n) {
  const a = e.sides[t.team];
  if (
    (A(t.kind) && a.upgrades.includes('armor') && (n *= 0.8),
    (t.hp = Math.max(0, t.hp - n)),
    (t.hitAt = e.time),
    t.team === 0 &&
      (t.kind === 'worker' || H(t.kind)) &&
      e.time - e.lastAlert >= 12 &&
      ((e.lastAlert = e.time),
      V(
        e,
        'alert',
        t,
        t.kind === 'nest' ? 'Your nest is under attack!' : 'Your colony is under attack!',
      )),
    t.hp <= 0)
  ) {
    const o = r.team;
    (A(t.kind) && ++e.sides[o].kills,
      V(e, 'death', t),
      t.kind === 'nest' && e.winner === void 0 && (e.winner = o));
  }
}
function Vt(e, r, t, n) {
  const a = t.team,
    o = H(t.kind),
    i = r.armies[Pt(a)],
    u = o ? z(t.kind, t.level) : w(t.kind),
    s = t.r + u.range,
    f = o ? s : 9 + t.r;
  let c = r.all.get(t.target);
  if (
    ((!v(c) || (t.order !== 'fight' && !S(t, c, f + c.r + (o ? 0 : 3)))) &&
      ((t.target = void 0), (c = void 0), t.order === 'fight' && L(t)),
    !c && (t.acquire ?? 0) <= e.time)
  ) {
    t.acquire = e.time + 0.16 + (t.id % 7) * 0.03;
    let m = 1 / 0;
    for (const h of i) {
      if (!v(h) || !S(t, h, f + h.r)) continue;
      const g = Pe(t, h) - h.r + (H(h.kind) ? 3 : 0) + (h.kind === 'worker' ? 1 : 0);
      g < m && ((c = h), (m = g));
    }
    t.target = c?.id;
  }
  if (!c) return !1;
  if ((!o && !xe(e, r, t, c, s + c.r, n)) || ((t.action = 'attack'), (t.cooldown ?? 0) > e.time))
    return !0;
  t.cooldown = e.time + Ur[t.kind];
  let d = u.damage;
  if (
    (!o && e.sides[a].upgrades.includes('attack') && (d *= 1.25),
    t.buff && (d *= 1.4),
    t.kind === 'beetle' && H(c.kind) && (d *= 3),
    V(e, o || t.kind === 'spitter' ? 'shot' : 'hit', t, void 0, c),
    vt(e, t, c, d),
    t.kind === 'guardian')
  )
    for (const m of i) v(m) && m !== c && A(m.kind) && S(m, c, 2.1) && vt(e, t, m, d * 0.5);
  return !0;
}
function dn(e, r, t, n) {
  if (t.expire && e.time >= t.expire) {
    ((t.hp = 0), V(e, 'death', t));
    return;
  }
  if ((t.buff && (t.buff = Math.max(0, t.buff - n)), t.order === 'gather')) {
    sn(e, r, t, n);
    return;
  }
  if (t.order === 'build') {
    cn(e, r, t, n);
    return;
  }
  if (!(t.order !== 'move' && (t.kind !== 'worker' || t.order) && Vt(e, r, t, n))) {
    if (t.dest) {
      xe(e, r, t, t.dest, 0.35, n) && L(t);
      return;
    }
    t.action = 'idle';
  }
}
function fn(e, r, t) {
  const n = e.entities.find((i) => i.kind === 'relic'),
    a = Et.map((i) => r.armies[i].some((u) => v(u) && A(u.kind) && u.kind !== 'worker' && S(u, n, 6.5))),
    o = a[0] === a[1] ? 2 : a[0] ? 0 : 1;
  (o === 2 || n.team === o
    ? ((e.claim.progress = Math.max(0, e.claim.progress - t * 0.25)),
      e.claim.progress || (e.claim.team = 2))
    : (e.claim.team !== o && (e.claim = { team: o, progress: 0 }),
      (e.claim.progress += t / 8),
      e.claim.progress >= 1 - 1e-6 &&
        ((e.claim = { team: 2, progress: 0 }),
        (n.team = o),
        V(
          e,
          'capture',
          n,
          o === 0
            ? 'Sun Relic captured. +1.5 amber per second'
            : 'The rival colony seized the Sun Relic',
        ))),
    n.team !== 2 && (e.sides[n.team].amber += 1.5 * t));
}
const Ae = {
    Easy: {
      first: 290,
      period: 165,
      training: 0.8,
      workers: 8,
      age2: 330,
      age3: 720,
      forces: 8,
      towers: 0,
      speed: 3.4,
      food: 0,
    },
    Normal: {
      first: 143,
      period: 106,
      training: 1,
      workers: 11,
      age2: 108,
      age3: 370,
      forces: 17,
      towers: 1,
      speed: 2.1,
      food: 0,
    },
    Hard: {
      first: 94,
      period: 74,
      training: 1.1,
      workers: 14,
      age2: 75,
      age3: 240,
      forces: 25,
      towers: 2,
      speed: 1.6,
      food: 1,
    },
    Brutal: {
      first: 64,
      period: 52,
      training: 1.2,
      workers: 17,
      age2: 52,
      age3: 163,
      forces: 36,
      towers: 3,
      speed: 1.1,
      food: 2.5,
    },
  },
  Qt = {
    Easy: { gap: 135, priority: ['farm', 'nursery'] },
    Normal: { gap: 75, priority: ['farm', 'barracks', 'tower', 'nursery', 'shrine'] },
    Hard: { gap: 54, priority: ['barracks', 'farm', 'tower', 'shrine', 'nursery'] },
    Brutal: { gap: 34, priority: ['tower', 'barracks', 'shrine', 'farm', 'nursery'] },
  };
function mn(e, r) {
  const t = e.sides[1],
    n = Qt[e.difficulty];
  if (!(t.age < 2 || e.time < (e.ai.upgrade ?? Ae[e.difficulty].age2 + 40)))
    for (const a of [2, 3]) {
      if (a > t.age || (a === 3 && (e.difficulty === 'Easy' || e.difficulty === 'Normal'))) break;
      for (const o of n.priority) {
        if (o === 'nursery' && t.cap - t.pop > 8) continue;
        const i = r.find((f) => f.kind === o && (f.level ?? 1) === a - 1 && T(f) && !f.improvement);
        if (!i) continue;
        const u = Fe(i);
        if (!u) continue;
        const s = u.cost;
        if (
          !(
            t.food < (s.food ?? 0) + 60 ||
            t.leaf < (s.leaf ?? 0) + 70 ||
            t.amber < (s.amber ?? 0) + 40
          ) &&
          !Ht(t, i)
        ) {
          e.ai.upgrade = e.time + n.gap;
          return;
        }
      }
    }
}
function pn(e, r) {
  const t = e.ai,
    n = Ae[e.difficulty],
    a = e.time,
    o = e.sides[1];
  if (
    (e.difficulty !== t.mode &&
      ((t.mode = e.difficulty),
      (t.attack = a + Math.min(n.period, n.first)),
      (t.upgrade = a + Qt[e.difficulty].gap),
      (t.next = a)),
    a < t.next)
  )
    return;
  t.next = a + n.speed;
  const i = r.armies[1],
    u = i.filter((p) => p.kind === 'worker'),
    s = i.filter((p) => A(p.kind) && p.kind !== 'worker'),
    f = (p) => i.filter((x) => x.kind === p).length,
    c = i.find((p) => p.kind === 'nest');
  if (!c) return;
  const d = (p) => J(c, r.deposits, (x) => x.kind === p && x.hp > 0),
    m = { food: 0.46, leaf: 0.33, amber: 0.21 };
  for (const p of u) {
    if (p.order) continue;
    const x = (G) => m[G] * u.length - u.filter((le) => le.job === G).length,
      W = [...ze]
        .sort((G, le) => x(le) - x(G))
        .map(d)
        .find((G) => G);
    W && L(p, 'gather', W);
  }
  const h = i.find((p) => H(p.kind) && !T(p)),
    g = (p) => J(p, u, (x) => x.order !== 'build');
  if (h && !u.some((p) => p.order === 'build' && p.target === h.id)) {
    const p = g(h);
    p && L(p, 'build', h);
  }
  const y = (p) => {
      if (h || Se(o, w(p))) return;
      const x = p === 'tower' ? { x: 64, z: 42 } : c;
      for (let W = 0; W < 100; W++) {
        const G = p === 'tower' ? 0.4 + W * 0.13 : 6.25 + W * 0.12,
          le = W * 2.39996 + 0.8,
          Qe = { x: x.x + Math.sin(le) * G, z: x.z + Math.cos(le) * G };
        if (st(e, 1, p, Qe)) continue;
        const dt = g(Qe);
        dt && Bt(e, 1, p, Qe, [dt]);
        return;
      }
    },
    k = J(c, r.armies[0], (p) => A(p.kind) && S(p, c, 16)),
    E = e.difficulty === 'Hard' || e.difficulty === 'Brutal',
    se = o.age === 1 ? a >= n.age2 : o.age === 2 && a >= n.age3,
    qe = se && !k && (c.queue?.length === 0 || c.queue?.[0]?.kind === 'age');
  (c.queue?.length ||
    (u.length < 5
      ? O(e, 1, c, 'worker')
      : se
        ? O(e, 1, c, 'age')
        : u.length < n.workers
          ? O(e, 1, c, 'worker')
          : o.upgrades.includes('harvest') || O(e, 1, c, 'harvest')),
    f('barracks')
      ? o.pop >= o.cap - 3 && o.cap < 84
        ? y('nursery')
        : qe ||
          (f('farm') < (E ? 3 : e.difficulty === 'Normal' ? 2 : 1)
            ? y('farm')
            : o.age >= 2 && !f('shrine')
              ? y('shrine')
              : f('tower') < n.towers && a > n.first * 0.7
                ? y('tower')
                : e.difficulty !== 'Easy' &&
                  f('barracks') < (E ? 3 : 2) &&
                  a > n.first * 0.7 &&
                  y('barracks'))
      : y('barracks'));
  const re = i.find((p) => p.kind === 'shrine' && T(p));
  re &&
    !re.queue?.length &&
    !qe &&
    (o.upgrades.includes('attack')
      ? o.upgrades.includes('armor')
        ? o.age === 3 && f('beetle') < 3 && s.length < n.forces && O(e, 1, re, 'beetle')
        : O(e, 1, re, 'armor')
      : O(e, 1, re, 'attack'));
  const Gt = qe && !c.queue?.length;
  for (const p of i) {
    if (
      p.kind !== 'barracks' ||
      !T(p) ||
      p.queue?.length ||
      s.length >= n.forces ||
      (Gt && s.length >= 5 && !k)
    )
      continue;
    const x =
      o.age >= 2 && (f('guardian') + 1) * 4 <= s.length + 1 && o.food >= 100
        ? 'guardian'
        : f('spitter') < 0.34 * s.length
          ? 'spitter'
          : 'soldier';
    O(e, 1, p, x) && O(e, 1, p, 'soldier');
  }
  !k && !qe && mn(e, i);
  const ne = s.filter((p) => !p.order && !p.target);
  if (k) (Te(ne, k, !0), re && s.length >= 3 && e.difficulty !== 'Easy' && Ce(e, 1, 'surge', k));
  else if (a >= t.attack && ne.length >= 3) {
    const p = Math.min(
        ne.length - (ne.length >= 6 ? 2 : 0),
        e.difficulty === 'Easy' ? 5 + t.waves : E ? 14 + t.waves : 8 + t.waves * 2,
      ),
      x = E && t.waves % 3 === 1;
    (Te(ne.slice(0, p), x ? { x: 21, z: 68 } : Ie(0), !0),
      t.waves++,
      (t.attack = a + n.period),
      t.waves === 1 &&
        e.events.push({
          type: 'alert',
          team: 1,
          x: 74,
          z: 36,
          message: 'Scouts report a rival war party approaching!',
        }));
  } else if (e.difficulty !== 'Easy' && ne.length >= 5 && a >= n.first * 0.6 && a >= t.capture) {
    const p = e.entities.find((x) => x.kind === 'relic');
    p.team !== 1 && (Te(ne.slice(0, E ? 4 : 2), p, !0), (t.capture = a + 95));
  }
  if (re && e.difficulty !== 'Easy') {
    const p = J(Ie(0), s, (x) => x.action === 'attack');
    p && S(p, Ie(0), 19) && (E && Ce(e, 1, 'summon', p), Ce(e, 1, 'surge', p));
  }
}
function hn(e, r) {
  e.time += r;
  for (const n of e.sides)
    ((n.cooldown.surge = Math.max(0, n.cooldown.surge - r)),
      (n.cooldown.summon = Math.max(0, n.cooldown.summon - r)));
  e.sides[1].food += Ae[e.difficulty].food * r;
  const t = ot(e);
  (ln(e, t), pn(e, t), an(t, r));
  for (const n of t.structures)
    !v(n) ||
      !T(n) ||
      (un(e, t, n, r),
      (n.kind === 'nest' || n.kind === 'tower') && !Vt(e, t, n, r) && (n.action = 'idle'));
  for (const n of t.troops) v(n) && dn(e, t, n, r);
  (on(t),
    fn(e, t, r),
    nn(e, t, r),
    e.entities.some((n) => n.hp <= 0) && (e.entities = e.entities.filter(v)),
    it(e),
    e.events.length > 320 && e.events.splice(0, e.events.length - 256));
}
function Tn(e, r) {
  if (Number.isFinite(r))
    for (; r > 1e-8 && e.winner === void 0;) {
      const t = Math.min(0.05, r);
      (hn(e, t), (r -= t));
    }
}
