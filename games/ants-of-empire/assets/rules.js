// The rules of the battle: units, buildings, prices, orders, fighting and the
// rival colony. No drawing or page code here, so it also runs in Node for tests.
// Names are short because this came from the published build. See EDITING.md.
import { sin, cos, atan2, hypot } from './exact.js';
import { orderTroop, marchTroops, followTroop, rallySpot } from './march.js';
import { levels } from './difficulty.js';
import {
  isFence,
  addFences,
  wayFor,
  breaching,
  holdPoint,
  whyNotSection,
  buildFence,
  mendFence,
  toggleGate,
  removeFence,
  upgradeFence,
  stopUpgrade,
  levelUp,
  repairPrice,
  rivalFence,
  planRival,
  blocksRoad,
} from './fence.js';
import { flies, canHit, wasps, sendWasps, LIMIT } from './fly.js';
import { WILD, SIZE, useField, groundOf, homeOf, near, angleFor, playing, rivals, allies, friends, bigMap, upToDate } from './field.js';

const zr = ['worker', 'soldier', 'spitter', 'guardian', 'beetle', 'wasp'],
  rt = ['nest', 'nursery', 'barracks', 'farm', 'tower', 'shrine', 'lodge', 'fence', 'gate'],
  ze = ['food', 'leaf', 'amber'];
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
function Ne(e, r, t, n = SIZE) {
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
          s = e.x + cos(u) * o,
          f = e.z + sin(u) * o;
        if (
          !(s < a || f < a || s > n - a || f > n - a) &&
          !t.some((c) => q(c.x - s) + q(c.z - f) < q(c.r + r))
        )
          return ((e.x = s), (e.z = f), e);
      }
  return e;
}
// The map as a grid of whole steps: P points wide, ge in all. It follows the size of the map.
const NECKS = 256,
  MOST = 161 * 161,
  ce = new Float32Array(MOST + NECKS),
  De = new Int32Array(MOST + NECKS),
  D = new Uint8Array(MOST + NECKS),
  K = new Int32Array(MOST * 6),
  F = new Float64Array(MOST * 6);
let P = 101,
  ge = P * P;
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
// Narrow gaps next to buildings and resources ("necks"). An ant that has no other way
// squeezes through them, so it is never locked in between buildings.
const SLIM = 0.1; // how thin an ant makes itself there
const necksOf = (e, r) => () => ((e.necks ??= [])[r] ??= findNecks(e.solid[r], r));
function findNecks(e, r) {
  const t = [],
    n = (i) => i.id !== void 0 && !isFence(i.kind),
    a = (i, u, s, f) => {
      i < 0.2 || i > 3.5 || e.some((c) => !f.includes(c) && _({ x: u, z: s }, c) < q(c.r + SLIM)) || t.push({ x: u, z: s });
    };
  for (let i = 0; i < e.length; i++) {
    const u = e[i];
    for (let s = i + 1; s < e.length; s++) {
      const f = e[s];
      // Trees and fences do not lock anyone in by themselves. The fence of the other side stays closed.
      if ((!n(u) && !n(f)) || [u, f].some((h) => isFence(h.kind) && h.team !== r)) continue;
      const c = f.x - u.x,
        d = f.z - u.z,
        m = hypot(c, d),
        h = m - u.r - f.r;
      h > 3.5 || a(h, u.x + (c * (u.r + h / 2)) / m, u.z + (d * (u.r + h / 2)) / m, [u, f]);
    }
    if (n(u)) {
      const s = [u.x - u.r, SIZE - u.x - u.r, u.z - u.r, SIZE - u.z - u.r];
      (a(s[0], s[0] / 2, u.z, [u]), a(s[1], SIZE - s[1] / 2, u.z, [u]), a(s[2], u.x, s[2] / 2, [u]), a(s[3], u.x, SIZE - s[3] / 2, [u]));
    }
  }
  return t.slice(0, NECKS);
}
// Is this place free, and does it lead anywhere? False inside a ring of buildings.
function roomy(e, r, t) {
  const n = (i) => i.x > r && i.z > r && i.x < SIZE - r && i.z < SIZE - r && !t.some((u) => _(i, u) < q(u.r + r));
  if (!n(e)) return !1;
  const a = new Set(),
    o = [];
  for (const i of [Math.floor(e.x), Math.ceil(e.x)])
    for (const u of [Math.floor(e.z), Math.ceil(e.z)]) {
      const s = { x: i, z: u };
      n(s) && be(e, s, r, t) && !a.has(u * 1e3 + i) && (a.add(u * 1e3 + i), o.push(s));
    }
  for (; o.length && a.size < 120;) {
    const i = o.shift();
    for (const [u, s] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const f = { x: i.x + u, z: i.z + s },
        c = f.z * 1e3 + f.x;
      !a.has(c) && n(f) && (a.add(c), o.push(f));
    }
  }
  return a.size >= 120;
}
// Finds a way from `e` to `r` for an ant of size `t`. With `gaps` it may squeeze
// through narrow gaps when there is no other way. They are only looked up then.
// How many real searches this step has done. See `late` in walkTo.
let searches = 0;
const ENOUGH = 3;
function Nr(e, r, t, n, a, gaps, most = 1 / 0) {
  const o = Ne({ x: r.x, z: r.z }, t + 0.08, n);
  if ((!a || _(o, a) <= a.r * a.r) && be(e, o, t, n)) return [o];
  searches++;
  ((P = SIZE + 1), (ge = P * P));
  const LAST = P - 2;
  (D.fill(0), D.fill(1, 0, P), D.fill(1, ge - P));
  for (let d = 1; d < P - 1; ++d) ((D[d * P] = 1), (D[(d + 1) * P - 1] = 1));
  for (const d of n) {
    const m = d.r + t + 0.14,
      h = Math.max(1, Math.ceil(d.x - m)),
      g = Math.min(LAST, d.x + m);
    for (let y = Math.max(1, Math.ceil(d.z - m)); y <= Math.min(LAST, d.z + m); ++y)
      for (let k = h; k <= g; ++k) q(k - d.x) + q(y - d.z) < m * m && (D[y * P + k] = 1);
  }
  (ce.fill(1 / 0), (ye = 0));
  const X = (d) => (d < ge ? d % P : necks[d - ge].x),
    Y = (d) => (d < ge ? Math.floor(d / P) : necks[d - ge].z),
    // A better way to `d` through `from`.
    step = (d, from, cost) => {
      cost >= ce[d] - 1e-5 ||
        ((ce[d] = cost), (De[d] = from), gt(d, cost + 1.08 * Math.sqrt(q(X(d) - o.x) + q(Y(d) - o.z))));
    },
    // The free ground around a narrow gap.
    around = (d, visit) => {
      const m = necks[d - ge];
      for (let h = Math.max(1, Math.ceil(m.z - 3.5)); h <= Math.min(LAST, m.z + 3.5); ++h)
        for (let g = Math.max(1, Math.ceil(m.x - 3.5)); g <= Math.min(LAST, m.x + 3.5); ++g) {
          const y = Math.sqrt(q(g - m.x) + q(h - m.z));
          y <= 3.5 && visit(h * P + g, y, () => be(m, { x: g, z: h }, SLIM, n));
        }
    };
  let i = -1,
    u = 1 / 0,
    necks = [],
    squeeze = !1,
    there = !1;
  for (let d = 1; d <= 5 && !ye; d += 2)
    for (let m = Math.max(1, Math.floor(e.z) - d); m <= Math.min(LAST, Math.ceil(e.z) + d); ++m)
      for (let h = Math.max(1, Math.floor(e.x) - d); h <= Math.min(LAST, Math.ceil(e.x) + d); ++h) {
        const g = m * P + h;
        D[g] ||
          !be(e, { x: h, z: m }, t, n) ||
          ((De[g] = -1),
          (ce[g] = Math.sqrt(_(e, { x: h, z: m }))),
          gt(g, ce[g] + Math.sqrt(_(o, { x: h, z: m }))));
      }
  // In a very narrow place no free ground is in sight of the whole ant.
  if (!ye)
    for (let d = Math.max(1, Math.floor(e.z) - 3); d <= Math.min(LAST, Math.ceil(e.z) + 3); ++d)
      for (let m = Math.max(1, Math.floor(e.x) - 3); m <= Math.min(LAST, Math.ceil(e.x) + 3); ++m)
        D[d * P + m] || !be(e, { x: m, z: d }, SLIM, n) || step(d * P + m, -1, Math.sqrt(_(e, { x: m, z: d })));
  for (; ;) {
    if (!ye) {
      // Every place it can walk to is known, and the goal is not there.
      if (squeeze || there || !gaps) break;
      ((squeeze = !0), (necks = gaps()));
      most = 1 / 0;
      necks.forEach((h, g) => {
        const y = ge + g;
        D[y] = 0;
        S(e, h, 4.5) && be(e, h, SLIM, n) && step(y, -1, Math.sqrt(_(e, h)));
        around(y, (k, E, clear) => {
          ce[k] + E < ce[y] && clear() && step(y, k, ce[k] + E);
        });
      });
      if (!ye) break;
    }
    const d = jr();
    if (D[d]) continue;
    D[d] = 1;
    const m = X(d),
      h = Y(d),
      g = q(m - o.x) + q(h - o.z);
    if (ce[d] + Math.sqrt(g) > most) {
      // What is left is even longer.
      if (squeeze || !gaps) break;
      ye = 0;
      continue;
    }
    if ((g < u && ((u = g), (i = d)), a && q(m - a.x) + q(h - a.z) < a.r * a.r)) {
      ((i = d), (there = !0));
      break;
    }
    if (g < 4 && be({ x: m, z: h }, o, t, n)) {
      ((i = d), (there = !0));
      break;
    }
    if (squeeze) {
      const y = { x: m, z: h };
      necks.forEach((k, E) => {
        !D[ge + E] && S(y, k, d < ge ? 3.5 : 4.5) && be(y, k, SLIM, n) && step(ge + E, d, ce[d] + Math.sqrt(_(y, k)));
      });
      if (d >= ge) {
        around(d, (k, E, clear) => {
          !D[k] && ce[d] + E < ce[k] && clear() && step(k, d, ce[d] + E);
        });
        continue;
      }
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
  for (let d = i; d !== -1; d = De[d]) s.push({ x: X(d), z: Y(d) });
  const f = [];
  let c = e;
  for (; s.length;) {
    let d = 0;
    for (; d < s.length - 1 && !be(c, s[d], t, n);) ++d;
    // The whole ant does not fit here, so it has to make itself thin.
    d === s.length - 1 && !be(c, s[d], t, n) && (s[d].tight = !0);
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
  // For one section. The whole fence is upgraded together.
  fence: [N(2, 16, { leaf: 7, amber: 4 }), N(3, 24, { leaf: 10, amber: 8 })],
  gate: [N(2, 16, { leaf: 14, amber: 8 }), N(3, 24, { leaf: 20, amber: 16 })],
};
function Fe(e) {
  if (e.hp <= 0 || (e.progress ?? 1) < 1 || !Object.hasOwn(_e, e.kind)) return;
  const r = e.level ?? 1;
  if (!(r !== 1 && r !== 2)) return _e[e.kind][r - 1];
}
const Fr = { nest: 1850, nursery: 480, barracks: 815, farm: 420, tower: 550, shrine: 650, lodge: 600 },
  // How much one section takes at level 1, 2 and 3.
  strength = { fence: [230, 450, 850], gate: [300, 560, 1000] },
  Vr = 9;
function Qr(e, r) {
  const t = Fr[e];
  return {
    hp: strength[e]?.[r] ?? (e === 'nest' ? t + 300 * r : Math.round((t * [100, 125, 155][r]) / 100)),
    capacity: e === 'nest' ? 12 : e === 'nursery' ? [12, 18, 24][r] : 0,
    training: e === 'barracks' ? [1, 1.4, 1.8][r] : e === 'nest' || e === 'shrine' ? 1 : 0,
    food: e === 'farm' ? [2.4, 3.6, 5][r] : 0,
    leaf: e === 'lodge' ? [1.6, 2.4, 3.2][r] : 0,
    damage: e === 'tower' ? [22, 30, 40][r] : e === 'nest' ? 18 : 0,
    range: e === 'tower' ? [10, 11.5, 13][r] : e === 'nest' ? 8 : 0,
    vision: e === 'lodge' ? [22, 25, 28][r] : e === 'tower' ? 17 : e === 'nest' ? 21 : isFence(e) ? 8 : 12,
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
  Or = { worker: 4.1, soldier: 4.3, spitter: 3.9, guardian: 3.1, beetle: 3.4, wasp: 5.6 },
  Ur = {
    worker: 1.2,
    soldier: 0.95,
    spitter: 1.35,
    guardian: 1.45,
    beetle: 1.7,
    wasp: 1.05,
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
    wasp: {
      name: 'Wasp',
      desc: 'Flies over fences, trees and water to sting what is inside. Only towers, spitters and wasps reach it in the air. Limit 6.',
      cost: { food: 90, amber: 60 },
      time: 17,
      age: 3,
      r: 0.6,
      hp: 140,
      damage: 18,
      range: 0.75,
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
      desc: 'Train soldiers, acid spitters and guardians to defend the colony or take the field. Wasps join in Age III.',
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
    // One section of the fence. See fence.js.
    fence: {
      name: 'Fence',
      desc: 'Slows the enemy down before your colony until they break it. Your own ants walk through the gate. Three levels.',
      cost: { leaf: 9 },
      time: 4,
      age: 1,
      r: 1.1,
      hp: z('fence').hp,
    },
    gate: {
      name: 'Gate',
      desc: 'Opens for your ants and stays shut for enemies.',
      cost: { leaf: 20 },
      time: 6,
      age: 1,
      r: 1.1,
      hp: z('gate').hp,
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
    desc: 'Unlock wasps at the barracks and permanent siege beetles at the shrine.',
    cost: { food: 375, leaf: 220, amber: 180 },
    time: 35,
    age: 2,
  },
  Wr = {
    nest: ['worker', 'harvest', 'age'],
    barracks: ['soldier', 'spitter', 'guardian', 'wasp'],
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
    case 'wasp':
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
function en(e, players) {
  if (players > 2) return bigMap(e);
  const r = e === 2 ? 1 : e === 3 ? 2 : 0,
    t = [],
    n = [];
  for (const [a, o, i, u] of [...Zr, ..._r[r]])
    t.push({ kind: a, x: o, z: i, r: u }, { kind: a, x: 100 - o, z: 100 - i, r: u });
  for (const [a, o, i] of [...Jr, ...Xr[r]]) n.push([a, o, i], [a, 100 - o, 100 - i]);
  return { obstacles: t, deposits: n };
}
const U = (e) => ({ x: e.x, z: e.z }),
  Pe = (e, r) => Math.sqrt(_(e, r)),
  S = (e, r, t) => _(e, r) <= t * t,
  T = (e) => (e.progress ?? 1) >= 1,
  v = (e) => e !== void 0 && e.hp > 0,
  // A colony without `ai` is played by a person.
  person = (e, r) => !e.sides[r]?.ai,
  Je = (e, r) => (e.angle = atan2(r.x - e.x, r.z - e.z)),
  at = (e) => e.x >= 0 && e.x <= SIZE && e.z >= 0 && e.z <= SIZE;
// What the person of colony `p` calls another colony. With one rival its colour says nothing new.
const called = (e, r, p) =>
  e.sides.length === 2 ? 'The rival colony' : friends(e, r, p) ? 'Your ally' : 'The ' + ['teal', 'red', 'violet', 'white'][r] + ' colony';
function J(e, r, t) {
  let n,
    a = 1 / 0;
  for (const o of r) {
    const i = _(e, o);
    i < a && t(o) && ((n = o), (a = i));
  }
  return n;
}
// `armies` holds everyone of a colony, `foes` everyone it fights.
function ot(e) {
  useField(e);
  searches = 0;
  const r = {
    all: new Map(),
    blocks: [...e.obstacles],
    troops: [],
    armies: e.sides.map(() => []),
    structures: [],
    deposits: [],
  };
  for (const t of e.entities)
    v(t) &&
      (r.all.set(t.id, t),
      A(t.kind)
        ? r.troops.push(t)
        : isFence(t.kind) ||
          (t.kind !== 'lodge' && r.blocks.push(t),
          we(t.kind) ? r.deposits.push(t) : H(t.kind) && r.structures.push(t)),
      t.team !== WILD && t.kind !== 'relic' && r.armies[t.team].push(t));
  r.foes = r.armies.map((t, n) => (r.armies.length === 2 ? r.armies[1 - n] : r.armies.flatMap((a, o) => (friends(e, o, n) ? [] : a))));
  addFences(r, e);
  return r;
}
function V(e, r, t, n, a) {
  const o = { type: r, team: t.team, kind: t.kind, ...U(t) };
  (n && (o.message = n), a && ((o.to = U(a)), flies(a.kind) && (o.to.kind = a.kind)), e.events.push(o));
}
// Says something to the people who play. `text(p)` is what the person of colony `p` reads,
// or nothing. Everyone gets an event of his own, with his colony in `for`. `by` is the colony
// that does it. The screen puts the names of people into these texts.
function tell(e, r, t, text, by) {
  e.sides.forEach((n, p) => {
    const a = person(e, p) && text(p);
    a && (V(e, r, t, a), (e.events.at(-1).for = p), by !== void 0 && (e.events.at(-1).by = by));
  });
}
// Every ant, building and resource has all fields, always in the same order. The browser
// then reads them many times faster, which matters in battles with hundreds of ants.
const blank = () => {
  const e = { id: 0, team: 0, kind: '', x: 0, z: 0, r: 0, hp: 0, maxHp: 0, angle: 0, action: 'idle' };
  e.progress = e.level = e.age = e.queue = e.improvement = e.rally = e.amount = e.treeKind = undefined;
  e.order = e.target = e.dest = e.anchor = e.job = e.labor = e.carry = e.cargo = e.pendingBuild = e.resume = undefined;
  e.path = e.goal = e.repath = e.late = e.neck = e.acquire = e.cooldown = e.hitAt = e.calledAt = e.foe = e.guard = undefined;
  e.troop = e.mark = e.spot = e.side = e.back = e.pace = e.turn = e.breach = e.breachEnd = e.look = undefined;
  e.buff = e.expire = e.stung = undefined;
  return e;
};
// A saved battle, ready to go on.
function restore(e) {
  upToDate(e);
  useField(e);
  e.entities = e.entities.map((r) => Object.assign(blank(), r));
  return e;
}
function C(e, r, t, n) {
  const a = w(t),
    o = blank();
  ((o.x = n.x), (o.z = n.z), (o.id = e.nextId++), (o.team = r), (o.kind = t), (o.r = a.r), (o.hp = o.maxHp = a.hp));
  A(t) && (o.angle = angleFor(e, r, 2.12));
  return (
    we(t) && (o.amount = o.hp),
    H(t) && (o.progress = 1),
    H(t) && !isFence(t) && (o.queue = []),
    t === 'nest' ? (o.age = 1) : H(t) && (o.level = 1),
    e.entities.push(o),
    o
  );
}
function it(e) {
  for (const r of e.sides) ((r.pop = 0), (r.cap = z('nest').capacity));
  for (const r of e.entities) {
    if (r.team === WILD || !v(r)) continue;
    const t = e.sides[r.team];
    if (
      (A(r.kind) && !r.expire && ++t.pop,
      r.kind === 'nursery' && T(r) && (t.cap = Math.min(groundOf(e).limit, t.cap + z(r.kind, r.level).capacity)),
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
// Map 1 to 3, a difficulty from difficulty.js, 2 or 4 colonies, who is friends with whom
// (PAIRS in field.js) and which colonies people play. Without `parties` everyone fights
// everyone. Bots play the colonies that are not in `people`.
function tn(e, r, players = 2, parties, people = [0]) {
  const { obstacles: t, deposits: n } = en(e, players),
    a = {
      seed: e,
      difficulty: r,
      time: 0,
      entities: [],
      obstacles: t,
      sides: Array.from({ length: players }, bt),
      events: [],
      nextId: 1,
      regrowth: [],
      claim: { team: WILD, progress: 0 },
    };
  useField(a);
  parties && a.sides.forEach((o, i) => (o.party = parties[i]));
  // The rivals do not all think in the same moment.
  a.sides.forEach((o, i) => {
    if (!people.includes(i)) o.ai = { next: 0.4 + i * 0.6, attack: levels[r].first, waves: 0, mode: r, capture: 0 };
  });
  for (let o = 0; o < players; o++) {
    const i = (f, c) => near(a, o, f, c);
    (C(a, o, 'nest', homeOf(a, o)), C(a, o, 'nursery', i(20, 58)), C(a, o, 'barracks', i(33, 64)));
    const u = n
      .slice(0, 3 * players)
      .filter((f, c) => c % players === o)
      .map(([f, c, d]) => C(a, WILD, f, { x: c, z: d }));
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
  C(a, WILD, 'relic', { x: SIZE / 2, z: SIZE / 2 });
  for (const [o, i, u] of n.slice(3 * players)) C(a, WILD, o, { x: i, z: u });
  a.sides.forEach((o, i) => o.ai && (o.ai.foe = chooseFoe(a, i)));
  // Whoever comes to a person first is on time. The attacks of the others follow one by one.
  a.sides.filter((o) => o.ai).sort((o, i) => (person(a, o.ai.foe) ? 0 : 1) - (person(a, i.ai.foe) ? 0 : 1)).forEach((o, i) => (o.ai.attack += 25 * i));
  return (it(a), a);
}
// A person who leaves hands the colony to a bot, which goes on with what is there. When the
// person comes back, the bot lets go again.
function giveToBot(e, r) {
  const t = e.sides[r],
    n = levels[e.difficulty];
  if (t.ai || !playing(e, r)) return;
  t.ai = { next: e.time + 1, attack: e.time + n.period, waves: Math.floor(e.time / n.period), mode: e.difficulty, capture: e.time + 60 };
  t.ai.upgrade = e.time + n.upgrades.gap;
  t.ai.foe = chooseFoe(e, r);
  planRival(e, r);
  tell(e, 'info', { ...homeOf(e, r), team: r }, (p) => p !== r && called(e, r, p) + ' is played by a bot now');
}
function giveToPerson(e, r) {
  if (!e.sides[r].ai || !playing(e, r)) return;
  e.sides[r].ai = void 0;
  tell(e, 'info', { ...homeOf(e, r), team: r }, (p) => p !== r && called(e, r, p) + ' is played by a person now');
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
    (e.acquire = 0),
    // Leaving a troop, a fight or a guard post.
    (e.troop = e.mark = e.spot = e.side = e.back = e.pace = e.turn = void 0),
    (e.foe = e.guard = e.breach = void 0));
}
function Se(e, r) {
  if (e.age < r.age) return 'Requires Age ' + (r.age === 2 ? 'II' : 'III');
  for (const t of ze) if (e[t] + 1e-6 < (r.cost[t] ?? 0)) return 'Not enough ' + w(t).name.toLowerCase();
}
function ie(e, r, t = 1) {
  for (const n of ze) e[n] = Math.max(0, e[n] - (r.cost[n] ?? 0) * t);
}
// Can colony `r` see this place? Friends show each other what they see (`shared`).
function Xe(e, r, t, shared) {
  return e.entities.some((n) => (shared ? friends(e, n.team, r) : n.team === r) && v(n) && S(n, t, Kr(n)));
}
function Rt(e, r) {
  const t = e.obstacles.find((n) => n.x === r.x && n.z === r.z);
  if (t?.kind === 'tree' || t?.kind === 'stump') return { kind: t.kind, r: t.r };
}
function st(e, r, t, n) {
  if (t === 'nest') return 'You already have a nest';
  if (isFence(t)) return whyNotSection(e, n, r);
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
  if (!at(n) || n.x < o + 1 || n.z < o + 1 || n.x > SIZE - 1 - o || n.z > SIZE - 1 - o)
    return 'Too close to the map edge';
  if (!Xe(e, r, n)) return 'Explore this area first';
  if (e.obstacles.some((u) => S(n, u, o + u.r + spacing.terrain))) return 'Terrain in the way';
  if (
    e.entities.some((u) => v(u) && !A(u.kind) && S(n, u, o + u.r + (u.kind === 'relic' ? spacing.relic : spacing.building)))
  )
    return 'Leave more space between buildings and resources';
  if (e.entities.some((u) => u.team !== WILD && !friends(e, u.team, r) && A(u.kind) && v(u) && !flies(u.kind) && S(u, n, o + u.r))) return 'Enemy in the way';
}
function An(e, r, t, n = 0) {
  return st(e, n, r, t);
}
// Empty ground a new building must keep around itself.
const spacing = { terrain: 0.35, building: 0.7, relic: 4 };
// The closest place to `t` where colony `o` can build this, or nothing if none is near.
function nearestSpot(e, r, t, n = 6, o = 0) {
  const a = (i) => !st(e, o, r, i);
  if (a(t)) return t;
  for (let i = 0.4; i <= n; i += 0.4) {
    const u = Math.max(8, Math.round(i * 9));
    for (let s = 0; s < u; s++) {
      const f = (s / u) * Math.PI * 2,
        c = { x: t.x + i * cos(f), z: t.z + i * sin(f) };
      if (a(c)) return c;
    }
  }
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
// Health of a building that has grown.
function jt(e, r) {
  ((e.hp += r - e.maxHp), (e.maxHp = r));
}
function nn(e, r, t) {
  for (const n of e.entities) {
    if (!n.improvement || !v(n) || ((n.improvement.left -= t), n.improvement.left > 1e-6)) continue;
    const a = Fe(n);
    if (((n.improvement = void 0), !a || !H(n.kind))) continue;
    ((n.level = a.level), jt(n, z(n.kind, n.level).hp));
    // All sections of a fence grow together, so say it once.
    if (isFence(n.kind) && !levelUp(e, n)) continue;
    const o = n.level === 2 ? 'II' : 'III';
    V(e, 'ready', n, (isFence(n.kind) ? 'Fence' : w(n.kind).name) + ' reached level ' + o);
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
      return a.cap >= groundOf(e).limit ? 'Colony limit reached' : 'Build another nursery for more population';
  } else {
    if (n === 'age' ? a.age >= 3 : a.upgrades.includes(n)) return 'Already researched';
    if (e.entities.some((u) => u.team === r && v(u) && u.queue?.some((s) => s.kind === n)))
      return 'Already queued';
  }
  const i = Se(a, o);
  if (i) return i;
  if (flies(n) && wasps(e, r) >= LIMIT) return 'Only ' + LIMIT + ' wasps per colony';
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
    if (!at(n) || !Xe(e, r, n, !0)) return 'Choose a visible location';
    if (t === 'surge' && !e.entities.some((i) => i.team === r && v(i) && A(i.kind) && S(i, n, 9)))
      return 'Target your own troops';
    if (t === 'summon' && e.obstacles.some((i) => S(i, n, i.r))) return 'Choose open ground';
  }
}
function qn(e, r, t, n = 0) {
  return Nt(e, n, r, t);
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
    const i = C(e, r, 'beetle', Ne(U(n), w('beetle').r, ot(e).solid[r]));
    ((i.expire = e.time + 50), V(e, 'summon', i));
  }
}
// An order `r` of the person who plays colony `me`. Returns what is wrong with it, if anything.
function Cn(e, r, me = 0) {
  const t = e;
  useField(t);
  if (t.winner !== void 0) return 'Battle is over';
  if (!playing(t, me)) return 'Your nest has fallen';
  if ('point' in r && !at(r.point)) return 'Outside the battlefield';
  if (r.type === 'power') return Ce(t, me, r.kind, r.point);
  if (r.type === 'fence') return buildFence(t, r.ids, r.sections, me);
  if (r.type === 'mend') return mendFence(t, r.ids, me);
  if ('id' in r) {
    const s = t.entities.find((c) => c.id === r.id && c.team === me);
    if (!v(s)) return 'Select your own building';
    if (r.type === 'gate') return toggleGate(t, s);
    if (r.type === 'removeFence' || (r.type === 'cancelBuild' && isFence(s.kind))) return removeFence(t, s);
    if (r.type === 'produce') return O(t, me, s, r.kind);
    if (r.type === 'improve') return isFence(s.kind) ? upgradeFence(t, me) : Ht(t.sides[me], s);
    if (r.type === 'cancelImprove') return isFence(s.kind) ? stopUpgrade(t, me) : rn(t.sides[me], s);
    if (r.type === 'cancelBuild') {
      if (!H(s.kind) || T(s)) return 'Only unfinished buildings can be cancelled';
      (ie(t.sides[me], w(s.kind), -(1 - s.progress)), t.entities.splice(t.entities.indexOf(s), 1));
      const c = ot(t);
      for (const d of c.troops)
        (d.pendingBuild && (d.pendingBuild = d.pendingBuild.filter((m) => m !== s.id)),
          d.order === 'build' && d.target === s.id && Ft(d, c));
      return;
    }
    // Online the order comes a moment later. The queue may have moved on.
    if (!s.queue?.[r.index] || (r.kind && s.queue[r.index].kind !== r.kind)) return 'Queue item is no longer available';
    const [f] = s.queue.splice(r.index, 1);
    (ie(t.sides[me], w(f.kind, t.sides[me].age), -1), it(t));
    return;
  }
  const n = new Set(r.ids),
    a = t.entities.filter((s) => n.has(s.id) && s.team === me && v(s)),
    o = a.filter((s) => A(s.kind));
  if (r.type === 'build') {
    const s = o.filter((f) => f.kind === 'worker');
    return s.length ? Bt(t, me, r.kind, r.point, s, r.append) : 'Select a worker first';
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
  if (i && i.team !== WILD && !friends(t, i.team, me) && i.kind !== 'relic') {
    // From far away they walk there together first, then attack.
    const s = Math.min(...o.map((f) => Pe(f, i)));
    if (s > i.r + 13) orderTroop(t, o, i, 'fight', ot(t), i);
    else for (const f of o) L(f, 'fight', i);
    return;
  }
  let u = o;
  if (i && (we(i.kind) || (i.team === me && H(i.kind) && i.hp < i.maxHp))) {
    for (const s of o) s.kind === 'worker' && L(s, we(i.kind) ? 'gather' : 'build', i);
    u = o.filter((s) => s.kind !== 'worker');
  }
  orderTroop(t, u, r.point, r.type === 'attackMove' || i?.kind === 'relic' ? 'march' : 'move', ot(t));
}
function xe(e, r, t, n, a, o) {
  Je(t, n);
  const i = Pe(t, n);
  if (i <= a) return ((t.path = void 0), (t.goal = void 0), !0);
  // Straight through the air.
  if (flies(t.kind)) {
    const d = Math.min(i - a + 0.02, Or[t.kind] * o * (t.buff ? 1.35 : 1)) / i;
    ((t.action = 'walk'), (t.path = t.goal = void 0), (t.x += (n.x - t.x) * d), (t.z += (n.z - t.z) * d));
    return !1;
  }
  const u = n === t.dest;
  if (!t.goal || !S(t.goal, n, 1) || e.time >= (t.repath ?? 0) || !t.path?.length) {
    // When a fence falls, thirty ants want a new way in the same moment. Only a few get it
    // now and the others in the next steps, so the game never stands still.
    if (searches >= ENOUGH && (t.late ?? 0) < 12) {
      t.late = (t.late ?? 0) + 1;
      if (!t.path?.length || !t.goal || !S(t.goal, n, 4)) return ((t.action = 'walk'), !1);
      return follow(t, u, o);
    }
    t.late = void 0;
    const d = u ? 0 : Math.max(0, a - 0.25),
      m = { x: n.x + ((t.x - n.x) * d) / i, z: n.z + ((t.z - n.z) * d) / i };
    ((t.goal = U(n)),
      (t.path = wayFor(e, r, t, m, u ? void 0 : { x: n.x, z: n.z, r: a }, n)),
      (t.repath = e.time + 2.25));
  }
  return follow(t, u, o);
}
// One step along the path. True at the end of a way to a place on the ground.
function follow(t, u, o) {
  const s = t.path[0];
  ((t.action = 'walk'), Je(t, s));
  s.tight && (t.neck = !0);
  const f = Pe(t, s),
    c = Math.min(f, Or[t.kind] * o * (t.buff ? 1.35 : 1));
  return (
    f > 0 && ((t.x += ((s.x - t.x) * c) / f), (t.z += ((s.z - t.z) * c) / f)),
    !!(c >= f && (t.path.shift(), !t.path.length && u))
  );
}
// What stands close to a place. The map is cut into squares, and every square remembers
// its trees and buildings until something is built or torn down.
const SQUARE = 8,
  AROUND = 8;
const squares = [];
function refreshSquares(e) {
  e.solid.forEach((r, t) => {
    const n = squares[t]?.list;
    if (n?.length === r.length && r.every((a, o) => a === n[o])) return;
    squares[t] = { list: r, near: new Map() };
  });
}
function closeTo(e, r, t) {
  const { list: n, near: a } = squares[e],
    o = Math.floor(r / SQUARE),
    i = Math.floor(t / SQUARE),
    u = o * 64 + i;
  let s = a.get(u);
  if (!s) {
    const f = o * SQUARE,
      c = i * SQUARE;
    s = n.filter((d) => {
      const m = Math.max(f - d.x, 0, d.x - f - SQUARE),
        h = Math.max(c - d.z, 0, d.z - c - SQUARE);
      return m * m + h * h < q(d.r + AROUND);
    });
    a.set(u, s);
  }
  return s;
}
// Keeps ants from standing in each other, in trees and in buildings. Plain lists of
// numbers here, because every ant is compared with every other one.
let MANY = 256,
  X_ = new Float64Array(MANY),
  Z_ = new Float64Array(MANY),
  R_ = new Float64Array(MANY),
  T_ = new Int8Array(MANY),
  // 1 dead, 2 flies, 4 in a narrow gap, 8 walks
  F_ = new Uint8Array(MANY);
function on(e) {
  const r = e.troops,
    count = r.length;
  if (count > MANY) {
    MANY = count * 2;
    ((X_ = new Float64Array(MANY)), (Z_ = new Float64Array(MANY)), (R_ = new Float64Array(MANY)));
    ((T_ = new Int8Array(MANY)), (F_ = new Uint8Array(MANY)));
  }
  refreshSquares(e);
  for (let t = 0; t < count; ++t) {
    const n = r[t];
    ((X_[t] = n.x), (Z_[t] = n.z), (R_[t] = n.r), (T_[t] = n.team));
    F_[t] = (n.hp > 0 ? 0 : 1) | (flies(n.kind) ? 2 : 0) | (n.neck ? 4 : 0) | (n.action === 'walk' ? 8 : 0);
  }
  for (let t = 0; t < count; ++t) {
    const n = r[t],
      own = F_[t];
    if (own & 1) continue;
    let x = X_[t],
      z = Z_[t];
    const size = R_[t],
      team = T_[t];
    for (let a = t + 1; a < count; ++a) {
      const i = x - X_[a];
      if (i > 5 || i < -5) continue;
      const u = z - Z_[a];
      if (u > 5 || u < -5) continue;
      const other = F_[a];
      // Wasps only push each other.
      if (other & 1 || (own ^ other) & 2) continue;
      // In a narrow gap they climb past each other.
      const s = (size + R_[a]) * ((own | other) & 4 ? 0.45 : team === T_[a] ? 1.15 : 1.05),
        f = i * i + u * u;
      if (f >= s * s) continue;
      const c = Math.sqrt(f),
        d = (s - c) * 0.75,
        g = (own ^ other) & 8 ? (own & 8 ? 0.35 : 0.65) : 0.5,
        y = c ? (i * d) / c : d,
        k = c ? (u * d) / c : 0;
      ((x += y * g), (z += k * g), (X_[a] -= y * (1 - g)), (Z_[a] -= k * (1 - g)));
    }
    ((n.x = x), (n.z = z));
    const a = own & 2 ? [] : closeTo(team, x, z);
    // Out of the narrow gap: normal size again.
    n.neck && !n.path?.[0]?.tight && !a.some((o) => _(n, o) < q(o.r + n.r)) && (n.neck = void 0);
    Ne(n, n.neck ? SLIM : n.r, a);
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
          s = { x: n.x + i * cos(u), z: n.z + i * sin(u) };
        if (
          s.x < a + 1 ||
          s.z < a + 1 ||
          s.x > SIZE - 1 - a ||
          s.z > SIZE - 1 - a ||
          r.blocks.some((c) => S(s, c, a + c.r + 1.15)) ||
          r.troops.some((c) => S(s, c, a + c.r))
        )
          continue;
        const f = C(e, WILD, n.kind, s);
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
      const o = e.time - (a.hitAt ?? -10) < 3,
        i = Math.min(a.maxHp - a.hp, (o ? 3 : 16) * n);
      // Repairing a fence costs leaves, little by little.
      if (isFence(a.kind) && pay(e, { leaf: i * repairPrice(a) }, a.team)) {
        Ft(t, r);
        return;
      }
      a.hp += i;
    } else {
      const o = Math.min(1 - a.progress, n / (w(a.kind).time * (isFence(a.kind) ? (a.level ?? 1) : 1)));
      ((a.progress += o),
        (a.hp = Math.min(a.maxHp, a.hp + o * 0.9 * a.maxHp)),
        a.progress >= 1 - 1e-6 &&
          ((a.progress = 1),
          a.hp > a.maxHp - 0.01 && (a.hp = a.maxHp),
          (!isFence(a.kind) || !r.armies[a.team].some((i) => isFence(i.kind) && v(i) && !T(i))) &&
            V(e, 'ready', a, (isFence(a.kind) ? 'Fence' : w(a.kind).name) + ' complete')));
    }
}
const hatchTurns = Array.from({ length: 18 }, (e, r) => (r % 2 ? 1 : -1) * Math.ceil(r / 2) * 0.35);
function un(e, r, t, n) {
  const a = t.queue?.[0],
    o = t.team,
    i = e.sides[o],
    u = z(t.kind, t.level);
  if (
    ((i.food += n * u.food),
    (i.leaf += n * u.leaf),
    !(!a || t.improvement) &&
      ((a.left -= n * u.training * (i.ai ? levels[e.difficulty].training : 1)), !(a.left > 1e-6)))
  )
    if ((t.queue.shift(), A(a.kind))) {
      const s = t.rally
          ? atan2(t.rally.x - t.x, t.rally.z - t.z)
          : angleFor(e, o, 1.9) + ((e.nextId % 7) - 3) * 0.42,
        f = w(a.kind).r,
        c = t.r + f + 0.3,
        // It hatches on a side that leads out, as close to that direction as possible.
        g = (h) => ({ x: t.x + sin(s + h) * c, z: t.z + cos(s + h) * c }),
        y = flies(a.kind) ? 0 : (hatchTurns.find((h) => roomy(g(h), f, r.solid[o])) ?? 0),
        d = Ne(g(y), f, flies(a.kind) ? [] : r.solid[o]),
        m = C(e, o, a.kind, d);
      if (((m.angle = s), t.rally)) {
        const h = a.kind === 'worker' && r.deposits.find((g) => v(g) && S(t.rally, g, g.r + 1));
        h ? L(m, 'gather', h) : L(m, 'move', void 0, rallySpot(r, o, t.rally, t, m.r));
      }
      V(e, 'ready', m);
    } else
      a.kind === 'age'
        ? ((t.age = ++i.age),
          jt(t, z('nest', t.age).hp),
          tell(e, 'age', t, (p) => (p === o ? 'Your colony' : called(e, o, p)) + ' reached Age ' + (i.age === 2 ? 'II' : 'III')))
        : (i.upgrades.push(a.kind), V(e, 'ready', t, w(a.kind).name + ' researched'));
}
// An ant that is hit hits back, whatever it was doing, and then returns to its
// work or its place. The one exception: an ant told to walk somewhere keeps walking.
function hitBack(e, r, t) {
  if (t.hp <= 0) return;
  const n = A(r.kind);
  if (A(t.kind) && t.foe === void 0 && canHit(e, t, r)) {
    const a = t.troop !== void 0 && e.marches?.find((i) => i.id === t.troop),
      o = e.entities.find((i) => i.id === t.target);
    if (t.order === 'move' || (a && a.order !== 'march')) return;
    (t.kind === 'worker' || (t.order === 'fight' && o && H(o.kind))
      ? n && (t.foe = r.id)
      : !t.order && !v(o) && (t.foe = r.id),
      t.foe !== void 0 && ((t.path = t.goal = void 0), t.order || (t.guard ??= U(t))));
  }
  // Your resting fighters come when an ant or building close to them is attacked.
  if (n && person(e, t.team) && e.time - (t.calledAt ?? -9) > 1) {
    t.calledAt = e.time;
    const fence = e.entities.filter((a) => a.team === t.team && isFence(a.kind) && T(a) && a.hp > 0);
    for (const a of e.entities)
      a.team === t.team &&
        a !== t &&
        A(a.kind) &&
        a.kind !== 'worker' &&
        !a.order &&
        a.foe === void 0 &&
        a.target === void 0 &&
        v(a) &&
        S(a, t, 13) &&
        canHit(e, a, r) &&
        // Behind the fence, only those who can shoot over it.
        holdPoint(e, fence, a, r, a.r + w(a.kind).range + r.r) !== null &&
        ((a.guard ??= U(a)), (a.dest = void 0), (a.foe = r.id));
  }
}
// A person attacks another colony: the person hears that it has begun, and so does an ally.
function tellRaid(e, r, t) {
  const o = e.sides[r.team],
    key = 'raid' + t.team;
  if (e.time - (o[key] ?? -99) < 30) return void (o[key] = Math.max(o[key], e.time - 25));
  o[key] = e.time;
  tell(e, 'raid', { ...U(t), team: t.team }, (p) =>
    p === r.team ? person(e, t.team) && 'You are attacking the enemy!' : friends(e, r.team, p) && 'Your ally is attacking the enemy!', r.team);
}
function vt(e, r, t, n) {
  const a = e.sides[t.team],
    // An ant that a person has sent, close to the nest of somebody else.
    sent = r.team !== WILD && t.team !== WILD && person(e, r.team) && A(r.kind) && !friends(e, r.team, t.team),
    raid = sent && S(t, homeOf(e, t.team), 34),
    // A person can be attacked by several others, and hears about each of them.
    key = sent ? 'alert' + r.team : 'lastAlert';
  raid && tellRaid(e, r, t);
  if (
    // A rival is weaker when it fights on your side of the forest.
    (e.sides[r.team].ai && person(e, t.team) && S(t, homeOf(e, t.team), 30) && (n *= levels[e.difficulty].power),
    A(t.kind) && a.upgrades.includes('armor') && (n *= 0.8),
    (t.hp = Math.max(0, t.hp - n)),
    (t.hitAt = e.time),
    person(e, t.team) &&
      (t.kind === 'worker' || H(t.kind) || raid) &&
      e.time - (a[key] ?? -99) >= 12 &&
      ((a[key] = e.time),
      tell(e, 'alert', t, (p) =>
        p !== t.team
          ? ''
          : t.kind === 'nest'
            ? 'Your nest is under attack!'
            : isFence(t.kind)
              ? 'The enemy is at your fence!'
              : 'Your colony is under attack!',
        r.team,
      )),
    t.kind === 'nest' &&
      e.time - (a.allyAlert ?? -99) > 30 &&
      ((a.allyAlert = e.time),
      tell(e, 'alert', t, (p) => p !== t.team && friends(e, t.team, p) && 'The nest of your ally is under attack!', r.team)),
    hitBack(e, r, t),
    t.hp <= 0)
  ) {
    const o = r.team;
    (A(t.kind) && ++e.sides[o].kills,
      V(e, 'death', t),
      person(e, t.team) &&
        isFence(t.kind) &&
        e.time - (a.lastBreak ?? -99) > 8 &&
        ((a.lastBreak = e.time), tell(e, 'alert', t, (p) => p === t.team && 'The enemy broke your fence!', r.team)),
      t.kind === 'nest' && fall(e, t.team, o));
  }
}
// A colony without its nest is out of the battle. It is over when everyone who is left is
// friends, or when the bots are alone: no person plays any more and no ally of one.
// `winner` is one of the winning colonies.
function fall(e, r, t) {
  if (e.winner !== void 0 || !playing(e, r)) return;
  e.sides[r].out = e.time;
  const left = e.sides.map((n, a) => a).filter((n) => playing(e, n));
  if (left.every((n) => friends(e, n, left[0])) || !left.some((n) => e.sides.some((a, o) => person(e, o) && friends(e, o, n)))) {
    e.winner = left.includes(t) ? t : left[0];
    return;
  }
  // Everyone of that colony leaves, and its relic is free again.
  for (const n of e.entities)
    n.team === r && (n.kind === 'relic' ? (n.team = WILD) : v(n) && ((n.hp = 0), isFence(n.kind) || V(e, 'death', n)));
  e.claim.team === r && (e.claim = { team: WILD, progress: 0 });
  tell(e, 'fallen', { ...homeOf(e, r), team: r }, (p) =>
    p !== r
      ? called(e, r, p) + (t === p ? ' has fallen. Well done!' : ' has fallen!')
      : allies(e, r).length
        ? 'Your nest has fallen. Your ally fights on!'
        : 'Your nest has fallen. You can watch the others.',
  );
  // Whoever was on the way there needs a new target.
  e.sides.forEach((n, a) => n.ai?.foe === r && playing(e, a) && (n.ai.foe = chooseFoe(e, a)));
}
// A fighter that stands somewhere without an order.
const resting = (t) => !t.order && t.troop === void 0 && A(t.kind) && t.kind !== 'worker';
function Vt(e, r, t, n) {
  const a = t.team,
    waits = (h) => (t.order !== 'fight' && !canHit(e, t, h)) || (resting(t) && holdPoint(e, r.own[a], t, h, s + h.r) === null),
    o = H(t.kind),
    i = r.foes[a],
    u = o ? z(t.kind, t.level) : w(t.kind),
    s = t.r + u.range,
    f = o ? s : 9 + t.r;
  let c = r.all.get(t.target);
  if (
    ((!v(c) || (t.order !== 'fight' && !S(t, c, f + c.r + (o ? 0 : 3)))) &&
      ((t.target = void 0), (c = void 0), t.order === 'fight' && L(t)),
    c && waits(c) && ((t.target = void 0), (c = void 0)),
    !c && (t.acquire ?? 0) <= e.time)
  ) {
    t.acquire = e.time + 0.16 + (t.id % 7) * 0.03;
    let m = 1 / 0;
    for (const h of i) {
      // Nobody attacks a fence that is not in the way.
      if (!v(h) || isFence(h.kind) || !S(t, h, f + h.r)) continue;
      const g = Pe(t, h) - h.r + (H(h.kind) ? 3 : 0) + (h.kind === 'worker' ? 1 : 0);
      g < m && !waits(h) && ((c = h), (m = g));
    }
    t.target = c?.id;
  }
  return c ? strike(e, r, t, c, n) : !1;
}
// Walks up to an enemy and hits it.
function strike(e, r, t, c, n) {
  const a = t.team,
    o = H(t.kind),
    i = r.foes[a],
    u = o ? z(t.kind, t.level) : w(t.kind),
    s = t.r + u.range,
    // Shoots over its own fence instead of running out.
    p = !o && resting(t) ? holdPoint(e, r.own[a], t, c, s + c.r) : void 0;
  if (p && p !== t) {
    if (xe(e, r, t, p, 0.35, n)) t.action = 'idle';
    return !0;
  }
  if (!o && !xe(e, r, t, c, s + c.r, n)) return !0;
  // It waits below until the wasp comes down.
  if (!canHit(e, t, c)) return ((t.action = 'idle'), !0);
  t.action = 'attack';
  flies(t.kind) && (t.stung = e.time);
  if ((t.cooldown ?? 0) > e.time) return !0;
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
    for (const m of i) v(m) && m !== c && A(m.kind) && S(m, c, 2.1) && canHit(e, t, m) && vt(e, t, m, d * 0.5);
  return !0;
}
function dn(e, r, t, n) {
  if (t.expire && e.time >= t.expire) {
    ((t.hp = 0), V(e, 'death', t));
    return;
  }
  const h = breaching(e, r, t);
  if (h) {
    (t.buff && (t.buff = Math.max(0, t.buff - n)), strike(e, r, t, h, n));
    return;
  }
  if ((t.buff && (t.buff = Math.max(0, t.buff - n)), t.foe !== void 0)) {
    const i = r.all.get(t.foe),
      u = t.order || t.kind === 'worker' ? 9 : 19;
    if (v(i) && canHit(e, t, i) && S(t, i, u + i.r) && (!t.guard || S(t.guard, i, u + i.r))) {
      strike(e, r, t, i, n);
      return;
    }
    t.foe = t.path = t.goal = void 0;
  }
  if (t.order === 'gather') {
    sn(e, r, t, n);
    return;
  }
  if (t.order === 'build') {
    cn(e, r, t, n);
    return;
  }
  const a = t.troop !== void 0 && r.marches.get(t.troop);
  if (a) {
    (a.order === 'march' && Vt(e, r, t, n)) || followTroop(e, r, t, a, n);
    return;
  }
  // A resting fighter remembers its place, chases a short way and comes back.
  const o = !t.order && t.kind !== 'worker',
    i = o && !t.guard && U(t);
  o &&
    t.guard &&
    t.target !== void 0 &&
    !S(t, t.guard, 17) &&
    ((t.target = void 0), (t.acquire = e.time + 2.5), (t.dest = t.guard));
  if (!(t.order !== 'move' && (t.kind !== 'worker' || t.order) && Vt(e, r, t, n))) {
    if ((o && t.guard && !t.dest && !S(t, t.guard, 0.8) && (t.dest = t.guard), t.dest)) {
      xe(e, r, t, t.dest, 0.35, n) && L(t);
      return;
    }
    ((t.guard = void 0), (t.action = 'idle'));
  } else i && (t.guard = i);
}
function fn(e, r, t) {
  const n = e.entities.find((i) => i.kind === 'relic'),
    a = r.armies.flatMap((i, s) => (i.some((u) => v(u) && A(u.kind) && u.kind !== 'worker' && S(u, n, 6.5)) ? [s] : [])),
    // Only one colony may stand there, or friends together.
    o = a.length && a.every((i) => friends(e, i, a[0])) ? (a.includes(e.claim.team) ? e.claim.team : a[0]) : WILD;
  (o === WILD || friends(e, n.team, o)
    ? ((e.claim.progress = Math.max(0, e.claim.progress - t * 0.25)),
      e.claim.progress || (e.claim.team = WILD))
    : (e.claim.team !== o && (e.claim = { team: o, progress: 0 }),
      (e.claim.progress += t / 8),
      e.claim.progress >= 1 - 1e-6 &&
        ((e.claim = { team: WILD, progress: 0 }),
        // With more rivals the relic changes hands all the time, so only say what matters to someone.
        tell(e, 'capture', { ...n, team: o }, (p) =>
          o === p
            ? 'Sun Relic captured. +1.5 amber per second'
            : friends(e, o, p)
              ? 'Your ally captured the Sun Relic. +1.5 amber per second'
              : (e.sides.length === 2 || friends(e, n.team, p)) && called(e, o, p) + ' seized the Sun Relic',
        ),
        (n.team = o))),
    // Friends share what it gives.
    n.team !== WILD && e.sides.forEach((i, u) => friends(e, u, n.team) && (i.amber += 1.5 * t)));
}
function mn(e, r, team) {
  const t = e.sides[team],
    n = levels[e.difficulty].upgrades;
  if (!(t.age < 2 || e.time < (t.ai.upgrade ?? levels[e.difficulty].age2 + 40)))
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
          t.ai.upgrade = e.time + n.gap;
          return;
        }
      }
    }
}
// Whom a rival attacks next. Close and weak colonies come first, but the rivals do not
// all run to the same one, and they do not visit the same one twice in a row.
function chooseFoe(e, r) {
  const t = e.sides[r].ai,
    n = homeOf(e, r);
  let a,
    o = 1 / 0;
  for (const i of rivals(e, r)) {
    const u = homeOf(e, i),
      s =
        Pe(n, u) * 0.15 +
        e.sides[i].pop * 0.12 +
        (i === t.foe ? 6 : 0) +
        7 * e.sides.filter((f, c) => c !== r && f.ai?.foe === i && playing(e, c)).length +
        ((e.seed + r * 3 + i * 5 + t.waves * 7) % 4);
    s < o && ((a = i), (o = s));
  }
  return a;
}
// Friends stand by each other: they run to a nest that is under attack, and go home when
// it is safe again. Returns true while they do.
function helpFriend(e, r, team, idle, share) {
  if (!share) return !1;
  const t = e.sides[team].ai,
    trouble = (i) => r.foes[team].filter((p) => A(p.kind) && p.kind !== 'worker' && S(p, homeOf(e, i), 24)).length > 2,
    who = allies(e, team).find(trouble);
  if (who === void 0) {
    if (t.helping !== void 0) {
      // Those who are done go home, the others when they are.
      const back = idle.filter((p) => t.helpers.includes(p.id));
      orderTroop(e, back, near(e, team, 36, 60), 'march', r);
      t.helpers = t.helpers.filter((i) => v(r.all.get(i)) && !back.some((p) => p.id === i));
      t.helpers.length || (t.helping = t.helpers = void 0);
    }
    return !1;
  }
  const go = t.helping === void 0 || e.time - t.sentHelp > 12 ? idle.filter((p) => !S(p, homeOf(e, who), 26)).slice(0, Math.ceil(idle.length * share)) : [];
  if (go.length > 1) {
    t.helping === void 0 && tell(e, 'ally', { ...homeOf(e, team), team }, (p) => p === who && 'Your ally is sending help!');
    ((t.helping = who), (t.sentHelp = e.time), (t.helpers = [...new Set([...(t.helpers ?? []), ...go.map((p) => p.id)])]));
    orderTroop(e, go, homeOf(e, who), 'march', r);
  }
  return t.helping === who;
}
// The colony that a person on its side is attacking right now.
function fightOfFriend(e, r, team) {
  for (const i of allies(e, team))
    if (person(e, i))
      for (const n of rivals(e, team))
        if (r.armies[i].filter((p) => A(p.kind) && p.kind !== 'worker' && S(p, homeOf(e, n), 32)).length > 2) return n;
}
function pn(e, r, team) {
  const o = e.sides[team],
    t = o.ai,
    n = levels[e.difficulty],
    a = e.time;
  if (
    (e.difficulty !== t.mode &&
      ((t.mode = e.difficulty),
      (t.attack = a + Math.min(n.period, n.first)),
      (t.upgrade = a + levels[e.difficulty].upgrades.gap),
      (t.next = a)),
    a < t.next)
  )
    return;
  t.next = a + n.speed;
  const i = r.armies[team],
    foes = r.foes[team],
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
  const h = i.find((p) => H(p.kind) && !isFence(p.kind) && !T(p)),
    g = (p) => J(p, u, (x) => x.order !== 'build');
  if (h && !u.some((p) => p.order === 'build' && p.target === h.id)) {
    const p = g(h);
    p && L(p, 'build', h);
  }
  const y = (p) => {
      if (h || (saving && p !== 'nursery') || Se(o, w(p))) return;
      const x = p === 'tower' ? near(e, team, 36, 58) : c;
      for (let W = 0; W < 100; W++) {
        const G = p === 'tower' ? 0.4 + W * 0.13 : 6.25 + W * 0.12,
          le = W * 2.39996 + 0.8,
          Qe = { x: x.x + sin(le) * G, z: x.z + cos(le) * G };
        if (st(e, team, p, Qe) || (n.fence && blocksRoad(e, team, Qe, w(p).r))) continue;
        const dt = g(Qe);
        dt && Bt(e, team, p, Qe, [dt]);
        return;
      }
    },
    // Someone is close to the nest, or breaking the fence.
    hurt = i.find((p) => isFence(p.kind) && a - (p.hitAt ?? -9) < 4),
    k =
      J(c, foes, (p) => A(p.kind) && S(p, c, 16)) ??
      (hurt && J(hurt, foes, (p) => A(p.kind) && p.kind !== 'worker' && S(p, hurt, 9))),
    // The rival saves its leaves for the fence when it is time to build one.
    saving = !k && rivalFence(e, team, n.fence),
    E = e.difficulty === 'Hard' || e.difficulty === 'Brutal',
    se = o.age === 1 ? a >= n.age2 : o.age === 2 && a >= n.age3,
    qe = se && !k && (c.queue?.length === 0 || c.queue?.[0]?.kind === 'age');
  (c.queue?.length ||
    (u.length < 5
      ? O(e, team, c, 'worker')
      : se
        ? O(e, team, c, 'age')
        : u.length < n.workers
          ? O(e, team, c, 'worker')
          : o.upgrades.includes('harvest') || O(e, team, c, 'harvest')),
    f('barracks')
      ? o.pop >= o.cap - 3 && o.cap < groundOf(e).limit
        ? y('nursery')
        : qe ||
          (f('farm') < (E ? 3 : e.difficulty === 'Normal' ? 2 : 1)
            ? y('farm')
            : o.age >= 2 && !f('shrine')
              ? y('shrine')
              : f('tower') < n.towers && a > n.towerAt * (1 + f('tower'))
                ? y('tower')
                : e.difficulty !== 'Easy' &&
                  f('barracks') < (E ? 3 : 2) &&
                  a > n.growth * 0.7 &&
                  y('barracks'))
      : y('barracks'));
  const re = i.find((p) => p.kind === 'shrine' && T(p));
  re &&
    !re.queue?.length &&
    !qe &&
    (o.upgrades.includes('attack')
      ? o.upgrades.includes('armor')
        ? o.age === 3 && f('beetle') < 3 && s.length < n.forces && O(e, team, re, 'beetle')
        : O(e, team, re, 'armor')
      : O(e, team, re, 'attack'));
  const Gt = qe && !c.queue?.length,
    // Wasps come on top of the other fighters.
    fly = o.age === 3 && wasps(e, team) < n.wasps;
  for (const p of i) {
    if (
      p.kind !== 'barracks' ||
      !T(p) ||
      p.queue?.length ||
      (s.filter((x) => !flies(x.kind)).length >= n.forces && !fly) ||
      (Gt && s.length >= 5 && !k)
    )
      continue;
    const x =
      fly && !O(e, team, p, 'wasp')
        ? void 0
        : o.age >= 2 && (f('guardian') + 1) * 4 <= s.length + 1 && o.food >= 100
        ? 'guardian'
        : f('spitter') < 0.34 * s.length
          ? 'spitter'
          : 'soldier';
    x && s.filter((x) => !flies(x.kind)).length < n.forces && O(e, team, p, x) && O(e, team, p, 'soldier');
  }
  !k && !qe && !saving && mn(e, i, team);
  const idle = s.filter((p) => !p.order && !p.target),
    ne = k ? idle.filter((p) => canHit(e, p, k)) : idle.filter((p) => !flies(p.kind));
  // Its target may be gone.
  (t.foe !== void 0 && playing(e, t.foe)) || (t.foe = chooseFoe(e, team));
  k || sendWasps(e, r, n, team);
  const mate = allies(e, team).some((p) => person(e, p)),
    // The friend of a person helps more than the rivals help each other.
    helping = !k && helpFriend(e, r, team, ne, mate ? Math.max(0.6, n.help) : n.help),
    join = mate && !helping ? fightOfFriend(e, r, team) : void 0;
  if (join !== void 0 && ne.length > 2 && a >= t.attack - n.period * 0.6) {
    ((t.foe = join), (t.attack = a));
    tell(e, 'ally', { ...homeOf(e, team), team }, (p) => p !== team && friends(e, p, team) && 'Your ally is joining your attack!');
  }
  if (helping) return;
  if (k) (orderTroop(e, ne, k, 'march', r), re && s.length >= 3 && n.raids && Ce(e, team, 'surge', k));
  else if (a >= t.attack && ne.length >= 3) {
    const p = Math.min(
        ne.length - (ne.length >= 6 ? 2 : 0),
        n.wave[2],
        n.wave[0] + t.waves * n.wave[1],
      ),
      x = E && t.waves % 3 === 1;
    (orderTroop(e, ne.slice(0, p), x ? near(e, t.foe, 21, 68) : homeOf(e, t.foe), 'march', r),
      t.waves++,
      (t.attack = a + n.period),
      person(e, t.foe) &&
        ((t.sent = a),
        tell(e, 'alert', { ...homeOf(e, team), team }, (p) => p === t.foe && 'Scouts report a rival war party approaching!')),
      (t.foe = chooseFoe(e, team)));
  } else if (n.raids && ne.length >= 5 && a >= n.growth * 0.6 && a >= t.capture) {
    const p = e.entities.find((x) => x.kind === 'relic');
    friends(e, p.team, team) || (orderTroop(e, ne.slice(0, E ? 4 : 2), p, 'march', r), (t.capture = a + 95));
  }
  if (re && n.raids) {
    const G = J(c, foes, (x) => x.kind === 'nest' && s.some((le) => le.action === 'attack' && S(le, x, 19))),
      p = G && J(G, s, (x) => x.action === 'attack');
    p && (E && Ce(e, team, 'summon', p), Ce(e, team, 'surge', p));
  }
}
function hn(e, r) {
  e.time += r;
  for (const n of e.sides)
    ((n.cooldown.surge = Math.max(0, n.cooldown.surge - r)),
      (n.cooldown.summon = Math.max(0, n.cooldown.summon - r)));
  const t = ot(e);
  ln(e, t);
  e.sides.forEach((n, a) => {
    if (n.ai && !n.out) ((n.food += levels[e.difficulty].food * r), pn(e, t, a));
  });
  an(t, r);
  for (const n of t.structures)
    !v(n) ||
      !T(n) ||
      (un(e, t, n, r),
      (n.kind === 'nest' || n.kind === 'tower') && !Vt(e, t, n, r) && (n.action = 'idle'));
  marchTroops(e, t, r);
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
export { _e, zr, rt, ze, Fe, z, A, H, we, w, Lt, Kr, tn, An, qn, In, Cn, Tn, Vr, Ur, nearestSpot, spacing };
// Takes the price if there is enough, or says what is missing.
function pay(e, r, t = 0, a = 1) {
  const n = Se(e.sides[t], { age: a, cost: r });
  if (n) return n;
  ie(e.sides[t], { cost: r });
}
function refund(e, r, t, n = 0) {
  ie(e.sides[n], { cost: r }, -t);
}
// The same functions with readable names, for march.js, fence.js and tests.
export {
  pay,
  refund,
  restore,
  C as spawn,
  strike,
  tn as createBattle,
  giveToBot,
  giveToPerson,
  person,
  tell,
  Tn as advance,
  Cn as command,
  st as whyNotBuild,
  T as finished,
  z as buildingStats,
  Nr as findPath,
  necksOf,
  be as clearLine,
  Ne as pushOut,
  w as info,
  Or as speeds,
  xe as walkTo,
  L as give,
  v as alive,
  A as isUnit,
};
