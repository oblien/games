// Who did what: counters per clerk, commission, THE TRUTH, awards and the receipt. Reads facts, never changes the store (except money tips).
import { CS } from '../protocol.js';
import { AWARDS, STATS } from '../data/awards.js';
import { GOODS } from '../data/goods.js';
import { MAPS } from '../data/maps.js';
import { NPC, TEAMS, isAnimal } from '../data/people.js';
import { BOTS, DAYS, MONTH, SHIFT, VALUE, WEEK_RANKS } from '../data/shift.js';
import { TUNE } from '../data/tune.js';
import { fact } from '../sim/emit.js';
import { clerkOf } from '../sim/state.js';
import { clamp, counts, left } from './kit.js';

export const blank = () => Object.fromEntries(STATS.map((s) => [s, 0]));
export const statOf = (S, id) => (S.life.stats[id] ??= blank());
/** Counters of the store for the receipt, plus what is needed to be fair. */
export const freshTally = () => ({
  served: 0, sold: 0, tips: 0, sales: 0, vans: 0, vanCash: 0, thieves: 0, caught: 0, fines: 0, bonus: 0, served2: [0, 0],
  taken: {}, spills: [], felled: {}, wrong: {}, catchAt: {}, thrown: {}, stars: 0, slipBy: {},
});
export function startScore(S) {
  const L = S.life;
  Object.assign(L, { stats: {}, blames: [], tally: freshTally(), values: {}, happy: [0, 0], rating: [3, 3], beeps: {} });
  for (const c of S.clerks) statOf(S, c.id), (L.values[c.id] = 0);
}

/** Commission for a finished job. In Clerk of the Month it is the score. */
export function earn(S, id, n, why, x = 0, z = 0) {
  const c = clerkOf(S, id);
  if (!c || !n || !counts(S)) return;
  if (S.round.mode === 'month') n *= (c.fx & 64 ? MONTH.favourite : 1) * (left(S) < MONTH.finale ? MONTH.finalePay : 1); // FX.FAVOURITE
  n = Math.round(n);
  const s = statOf(S, id);
  s.value = Math.max(0, s.value + n);
  S.life.values[id] = s.value;
  fact(S, 'earn', { by: id, n, why, x, z });
}

/** Every fact of the rules comes through here, in the middle of a step. Only counting, no changes to the world. */
export function scoreFact(S, name, d) {
  const L = S.life, T = L.tally;
  if (!T || !counts(S)) return;
  const by = d.by, me = Number.isInteger(by) && by >= 0 && clerkOf(S, by) ? statOf(S, by) : null;
  const who = Number.isInteger(d.who) && d.who >= 0 && clerkOf(S, d.who) ? statOf(S, d.who) : null;
  switch (name) {
    case 'take':
      if (d.from === 'shelf' && d.t < GOODS.length) T.taken[d.t] = (T.taken[d.t] ?? 0) + 1;
      break;
    case 'place':
      if (!me || d.t >= GOODS.length || d.rack < 0) break;
      if (!d.ok) {
        me.wrong++;
        T.wrong[d.rack] = [by, d.t, S.t];
      } else if (d.n > 1) me.boxes++, earn(S, by, VALUE.box * Math.min(1, d.n / TUNE.box.units), 'box', d.x, d.z);
      else if (T.taken[d.t] > 0) T.taken[d.t]--; // it came from a shelf a moment ago, that is no work
      else me.loose++, earn(S, by, VALUE.loose, 'loose', d.x, d.z);
      break;
    case 'swish':
      if (!me || d.rack < 0) break;
      me.longThrow = Math.max(me.longThrow, Math.round((d.dist ?? 0) * 10) / 10);
      if (d.n > 1) me.boxes++, earn(S, by, VALUE.box * Math.min(1, d.n / TUNE.box.units), 'box', d.x, d.z);
      else if (T.taken[d.t] > 0) T.taken[d.t]--;
      else me.loose++, earn(S, by, VALUE.thrown, 'thrown', d.x, d.z);
      break;
    case 'scan':
      if (!me || d.q !== 2) break;
      me.beeps++;
      me.bestBeeps = Math.max(me.bestBeeps, d.n);
      earn(S, by, VALUE.beep, 'beep', d.x, d.z);
      if (d.n > 0 && d.n % TUNE.till.streak === 0) L.beeps[d.till] = (L.beeps[d.till] ?? 0) + TUNE.till.tip;
      break;
    case 'sale':
      T.served++;
      T.served2[d.team]++;
      T.tips += d.tip;
      T.sales += d.cash;
      break;
    case 'served':
      if (me) me.served++, earn(S, by, VALUE.served, 'served', clerkOf(S, by).x, clerkOf(S, by).z);
      break;
    case 'helped':
      if (T.taken[d.t] > 0) T.taken[d.t]--;
      if (me) earn(S, by, VALUE.help, 'help', d.x, d.z);
      break;
    case 'spill':
      if (d.k === 5) break; // clean water
      T.spills.push([d.x, d.z, by ?? -1]);
      if (T.spills.length > 16) T.spills.shift();
      break;
    case 'mopped': {
      const k = T.spills.findIndex((s) => Math.hypot(s[0] - d.x, s[1] - d.z) < 1.2), own = k >= 0 && T.spills[k][2] === by;
      if (k >= 0) T.spills.splice(k, 1);
      if (!me) break;
      me.mopped++;
      if (!own) earn(S, by, VALUE.mop, 'mop', d.x, d.z); // cleaning up your own mess pays nothing
      break;
    }
    case 'timber':
      T.felled[d.rack] = by ?? -1;
      if (me) me.domino = Math.max(me.domino, d.n ?? 1);
      break;
    case 'heaved':
      for (const id of [].concat(d.by ?? [])) {
        if (!clerkOf(S, id)) continue;
        statOf(S, id).heaved++;
        if (T.felled[d.rack] !== id) earn(S, id, VALUE.heave / [].concat(d.by).length, 'heave', d.x, d.z);
      }
      delete T.felled[d.rack];
      break;
    case 'break':
      if (me) me.broken++;
      break;
    case 'caught':
      T.caught++;
      if (me) me.thieves++, earn(S, by, VALUE.thief, 'thief', d.x, d.z);
      break;
    case 'gone':
      if (me) me.missed++;
      break;
    case 'out':
      if (!me) break;
      if (isAnimal(d.kind)) me.animals++, earn(S, by, VALUE.animal, 'animal', d.x, d.z);
      else if (d.kind !== NPC.THIEF) earn(S, by, VALUE.fighter, 'fighter', d.x, d.z);
      break;
    case 'calm':
      for (const id of [].concat(d.by ?? [])) if (clerkOf(S, id)) statOf(S, id).calmed++, earn(S, id, VALUE.calm, 'calm', d.x, d.z);
      break;
    case 'fixed':
      for (const id of [].concat(d.by ?? [])) if (clerkOf(S, id)) earn(S, id, VALUE.mop, 'fix', d.x, d.z);
      break;
    case 'vanItem':
      if (T.taken[d.t] > 0) T.taken[d.t]--;
      if (me) me.van++, earn(S, by, VALUE.van + (d.left ? 0 : VALUE.vanLast), 'van', d.x, d.z);
      break;
    case 'vanDone':
      T.vans++;
      break;
    case 'bigDone':
      for (const id of [].concat(d.by ?? [])) if (clerkOf(S, id)) earn(S, id, VALUE.big, 'big', d.x, d.z);
      break;
    case 'catch':
      if (!me) break;
      me.catches++;
      if (GOODS[d.t]?.breaks && d.from !== by && S.t - (T.catchAt[by] ?? -9999) > 4000) (T.catchAt[by] = S.t), earn(S, by, VALUE.catch, 'catch', d.x, d.z);
      break;
    case 'hit':
      if (!who || !d.down) break;
      who.downs++;
      if (me && by !== d.who && clerkOf(S, by).team === clerkOf(S, d.who).team) me.friends++;
      break;
    case 'slip':
      if (who) who.slips++, who.downs++;
      break;
    case 'land':
      if (who) who.bowled += d.hits ?? 0;
      break;
    case 'yeet':
      if (who) who.thrown++, (T.thrown[d.who] = (T.thrown[d.who] ?? 0) + 1);
      break;
    case 'blamed':
      if (who) who.blamed++;
      if (me && by !== d.who && d.who >= 0) me.framed++;
      T.fines += d.cost ?? 0;
      L.blames.push({ what: d.what, n: d.n ?? 0, blamed: d.who, by: by ?? -1 });
      if (L.blames.length > 10) L.blames.splice(Math.max(0, L.blames.findIndex((b) => b.blamed === b.by || b.by < 0)), 1); // boring ones go first
      break;
    case 'cash':
      if (d.why === 'van') T.vanCash += d.n;
      else if (d.why !== 'sale' && d.n > 0) T.bonus += d.n;
      break;
    default:
  }
}

/** Metres, seconds in the air, seconds of doing nothing. */
export function stepScore(S, dt) {
  const L = S.life;
  if (!counts(S)) return;
  for (const c of S.clerks) {
    const s = statOf(S, c.id), m = (L.people[c.id] ??= { x: c.x, z: c.z, still: 0 }), d = Math.min(1, Math.hypot(c.x - m.x, c.z - m.z));
    m.x = c.x;
    m.z = c.z;
    if (c.st === CS.FLY) s.air += dt;
    else if (c.st === CS.WALK) {
      s.metres += d;
      if (!c.hold) s.empty += d;
      if (!c.hold && d < 0.01 && !c.work && !S.tills.some((t) => t.cashier === c.id)) s.idle += dt;
    }
    if (d > 0.02) for (const k of S.carts) if (k.by === c.id && k.rider >= 0) s.taxi += d;
  }
}

// ------------------------------------------------------------------------------------------------ awards

/**
 * One sticker for everybody. The number divided by the room's average, the most extreme pairing first, and only the clerk who really has the highest number.
 * Whoever is left gets something true and harmless. Never the same sticker twice.
 */
export function giveAwards(stats, ids, fixed = null) {
  const out = [], free = new Set(ids), open = new Set(AWARDS.map((a) => a.id));
  const num = (id, a) => stats[id]?.[a.stat] ?? 0;
  const give = (a, id) => (out.push({ id: a.id, clerk: id, n: Math.round(num(id, a) * (a.stat === 'longThrow' ? 10 : 1)) / (a.stat === 'longThrow' ? 10 : 1) }), free.delete(id), open.delete(a.id));
  const day = AWARDS.find((a) => a.id === 'day'), best = fixed ?? [...ids].sort((a, b) => num(b, day) - num(a, day))[0];
  if (best !== undefined && num(best, day) >= day.min) give(day, best);
  const round = (strict) => {
    const pairs = [];
    for (const a of AWARDS) {
      if (!open.has(a.id) || a.last) continue;
      const all = ids.map((id) => num(id, a)), avg = all.reduce((x, y) => x + y, 0) / ids.length, top = Math.max(...all);
      for (const id of free) {
        const v = num(id, a);
        if (v < (strict ? a.min : Math.max(0.5, a.min * 0.3)) || (strict && v < top) || !v) continue;
        pairs.push([(v / Math.max(avg, 0.01)) * (a.fun ?? 1) + 0.12 * Math.min(5, v / Math.max(1, a.min)), a, id]);
      }
    }
    pairs.sort((p, q) => q[0] - p[0] || p[2] - q[2]);
    for (const [, a, id] of pairs) if (free.has(id) && open.has(a.id)) give(a, id);
  };
  round(true);
  if (free.size) {
    // Quiet ones: the smallest number wins. True, and a little suspicious.
    for (const a of AWARDS.filter((x) => x.last)) {
      if (!free.size || !open.has(a.id)) continue;
      const id = [...free].sort((p, q) => (a.low ? num(p, a) - num(q, a) : num(q, a) - num(p, a)))[0];
      if (a.low ? num(id, a) <= a.min : num(id, a) >= a.min) give(a, id);
    }
  }
  if (free.size) round(false);
  for (const id of [...free]) {
    const a = AWARDS.find((x) => open.has(x.id) && x.last) ?? AWARDS.find((x) => open.has(x.id)) ?? AWARDS[0];
    give(a, id);
  }
  return ids.map((id) => out.find((o) => o.clerk === id));
}

// ------------------------------------------------------------------------------------------------ the receipt

export function nameOf(S, c, ctx) {
  const seat = ctx.seat?.(c.seat) ?? ctx.seats?.find((s) => s.id === c.seat);
  return c.bot || seat?.isBot ? BOTS.names[c.id % BOTS.names.length] : String(seat?.name ?? 'Clerk ' + (c.id + 1)).slice(0, 24);
}
const colorOf = (S, c, ctx) => S.lobby?.seats?.[c.seat]?.color ?? ctx.seat?.(c.seat)?.color ?? '#ffffff';
const money = (n) => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const rowsOf = (S, ctx, stats) => S.clerks.map((c) => ({ id: c.id, name: nameOf(S, c, ctx), color: colorOf(S, c, ctx), value: Math.round(stats[c.id]?.value ?? 0), team: c.team })).sort((a, b) => b.value - a.value || a.id - b.id);
/** Injustice first, then in the order in which it happened. */
const truthOf = (blames) => blames.map((b, i) => [b, i]).sort((p, q) => (q[0].by !== q[0].blamed && q[0].by >= 0) - (p[0].by !== p[0].blamed && p[0].by >= 0) || p[1] - q[1]).slice(0, 5).sort((p, q) => p[1] - q[1]).map(([b]) => b);

export function starsFor(S) {
  const cash = S.cash[0], n = S.round.stars.filter((p) => cash >= p).length;
  return S.lobby?.opts?.calm ? Math.min(2, n) : n;
}
const WORD = ['NO STARS', 'ONE STAR', 'TWO STARS', 'THREE STARS'];

/** @returns {import('../protocol.js').Result} one finished day. */
export function dayResult(S, ctx, { final = false, next = '' } = {}) {
  const L = S.life, r = S.round, T = L.tally ?? freshTally(), shut = L.flow.shut, rows = rowsOf(S, ctx, L.stats), map = MAPS[r.map]?.name ?? '';
  const stars = shut >= 0 ? 0 : starsFor(S), day = DAYS[r.day], ids = S.clerks.map((c) => c.id);
  const out = {
    title: WORD[stars], sub: map, final, map: r.map, day: r.day, stars, cash: S.cash[0], prices: r.stars, missing: stars < 3 && shut < 0 ? Math.max(0, r.stars[stars] - S.cash[0]) : 0, winner: -1, totals: S.cash.slice(),
    lines: [], truth: truthOf(L.blames), awards: giveAwards(L.stats, ids), rows, next, shut: shut >= 0,
  };
  const lines = out.lines, sold = T.sales;
  if (r.mode === 'team') {
    out.sub = `${day?.name ?? ''} ${map}`.trim();
    if (shut >= 0) out.title = 'CLOSED BY CUSTOMER REQUEST';
    lines.push(['Shoppers served', String(T.served)], ['Goods sold', money(sold)], ['Tips', money(T.tips)]);
    if (T.vans || T.vanCash) lines.push(['Van orders', `${T.vans}  +${money(T.vanCash)}`]);
    if (T.thieves) lines.push(['Thieves caught', `${T.caught} of ${T.thieves}`]);
    if (T.fines) lines.push(['Fines', money(-T.fines)]);
    lines.push(['Complaints', `${S.slips[0]} of ${r.limit}`]);
  } else if (r.mode === 'rival') {
    const w = shut >= 0 ? 1 - shut : S.cash[0] === S.cash[1] ? -1 : S.cash[0] > S.cash[1] ? 0 : 1;
    Object.assign(out, { winner: w, stars: 0, missing: 0, title: w < 0 ? 'A DRAW. AWKWARD.' : `${TEAMS[w].name.toUpperCase()} WINS THE DAY`, sub: `${map}, day ${r.day + 1}` });
    lines.push(["Henrietta's", money(S.cash[0])], ["Foxley's", money(S.cash[1])], ['Shoppers served', `${T.served2[0]} : ${T.served2[1]}`], ['Complaints', `${S.slips[0]} : ${S.slips[1]}`]);
    if (T.fines) lines.push(['Fines', money(-T.fines)]);
  } else {
    const top = rows[0];
    // The clerk with the most complaints on the conscience cannot win a burned down store.
    Object.assign(out, { stars: 0, missing: 0, cash: top?.value ?? 0, title: top ? `${top.name.toUpperCase()} IS CLERK OF THE MONTH` : 'NOBODY WINS', sub: map });
    lines.push(['Shoppers served', String(T.served)], ['The store made', money(S.cash[0])], ['Complaints', `${S.slips[0]} of ${r.limit}`]);
    if (rows[1]) lines.push(['Lead over second place', money(top.value - rows[1].value)]);
  }
  return out;
}
/** Add the day to the week, for the last page. */
export function bankDay(S, result) {
  const L = S.life;
  for (const c of S.clerks) {
    const w = (L.week[c.id] ??= blank()), s = L.stats[c.id] ?? blank();
    for (const k of STATS) w[k] = ['bestBeeps', 'domino', 'longThrow'].includes(k) ? Math.max(w[k], s[k]) : w[k] + s[k];
  }
  void result;
}
/** The whole week, or the whole match of Rival Stores. */
export function finalResult(S, ctx, last) {
  const L = S.life, r = S.round, days = r.week.filter((n) => n !== null && n !== undefined), sum = days.reduce((a, b) => a + b, 0), most = days.length * 3;
  const ids = S.clerks.map((c) => c.id), out = { ...last, final: true, next: '', truth: last.truth, rows: rowsOf(S, ctx, L.week), awards: giveAwards(L.week, ids) };
  if (r.mode === 'rival') {
    const w = r.wins[0] === r.wins[1] ? -1 : r.wins[0] > r.wins[1] ? 0 : 1;
    return Object.assign(out, { winner: w, totals: r.wins.slice(), title: w < 0 ? 'NOBODY WINS THE STREET' : `${TEAMS[w].name.toUpperCase()} OWNS THE STREET`, sub: `${r.wins[0]} : ${r.wins[1]} days`, lines: [["Henrietta's", `${r.wins[0]} days`], ["Foxley's", `${r.wins[1]} days`], ...last.lines.slice(2)] });
  }
  const scaled = most ? (sum / most) * 18 : 0, rank = WEEK_RANKS.filter(([n]) => scaled >= n - 0.01).at(-1)[1];
  return Object.assign(out, {
    title: rank.toUpperCase(), sub: `${sum} of ${most} stars this week`, stars: Math.round(sum / Math.max(1, days.length)), missing: 0, week: r.week.slice(),
    lines: r.week.map((n, i) => (n === null || n === undefined ? null : [`${DAYS[i].name} ${MAPS[DAYS[i].map].name}`, n ? `${n} star${n > 1 ? 's' : ''}` : 'closed early or no star'])).filter(Boolean).concat([['Total', `${sum} of ${most} stars`]]),
  });
}
void clamp, SHIFT;
