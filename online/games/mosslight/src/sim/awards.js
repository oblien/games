// Points to glow, and counters to jokes. Pure.
import { AWARDS, EVENTS, GLOW } from '../core/content.js';

const { max, min, round } = Math;

/**
 * Glow for one event. Places are given among people only, Locals earn the same in grey (place 0). Alone with Locals everybody counts.
 * @param {import('../core/types.js').EventResult} result best first
 * @param {{id:string, solo:boolean, person:(i:number)=>boolean, times?:number}} o times: 1.5 for the last event, 2.5 or 3 for the finale
 * @returns {{i:number, place:number, gain:number, points:number}[]}
 */
export function payout(result, { id, solo, person, times = 1 }) {
  const counts = (r) => solo || person(r.i), ranked = result.rows.filter(counts);
  /** Ties share the better place. */
  const placed = (list, table) => {
    const at = new Map();
    list.forEach((r, k) => at.set(r.i, k && r.place !== undefined && r.place === list[k - 1].place ? at.get(list[k - 1].i) : k + 1));
    const pay = GLOW.place[max(1, min(5, table))] ?? GLOW.place[5];
    return (r) => [at.get(r.i) ?? 0, pay[(at.get(r.i) ?? 9) - 1] ?? pay.at(-1)];
  };
  let score;
  if (EVENTS[id]?.teams && result.teams?.length) {
    const table = result.teams.length > 2 || EVENTS[id].teams > 2 ? GLOW.pairs : GLOW.team, nth = {}, side = result.side ?? {};
    result.teams.forEach((t, k) => (nth[t.team] = k && t.points === result.teams[k - 1].points ? nth[result.teams[k - 1].team] : k + 1));
    // The best player of each side gets a little more.
    const best = {};
    for (const r of ranked) if (best[side[r.i]] === undefined || r.points > best[side[r.i]].points) best[side[r.i]] = r;
    score = (r) => {
      const place = nth[side[r.i]] ?? result.teams.length;
      return [place, (table[place - 1] ?? table.at(-1)) + (best[side[r.i]] === r ? GLOW.best : 0)];
    };
  } else {
    const real = placed(ranked, ranked.length), all = placed(result.rows, result.rows.length);
    score = (r) => (counts(r) ? real(r) : all(r));
  }
  return result.rows.map((r) => {
    const [place, pay] = score(r);
    return { i: r.i, place: counts(r) ? place : 0, gain: round(pay * times) + (r.bonus ?? 0), points: r.points };
  });
}

/** A value has to be worth a joke: smallest top value per award. low: how much the others must have. */
const WORTH = { ducked: 2, hits: 8, friendly: 2, tosses: 1, air: 15, crown: 5, obeyed: 2, rally: 1, sheep: 5, swim: 12, dropped: 2, emotes: 2, far: 12, close: 30 };
/** The funny ones win when two are equally clear. */
const SPICE = { friendly: 1.35, airmail: 1.3, tosser: 1.25, sponge: 1.2, baad: 1.25, crown: 1.15, butter: 1.2, lost: 1.1, swim: 1.1, theatre: 1.15, rebel: 1.1, dry: 0.9, pet: 1, rain: 1, driver: 1, lapdog: 0.95 };

/** Everybody's place in one award. @returns {{award:any, i:number, n:number, edge:number}[]} */
function ranking(award, who) {
  const v = (q) => round(q.stats[award.stat] ?? 0), list = [...who].sort((a, b) => (award.low ? v(a) - v(b) : v(b) - v(a)) || a.i - b.i);
  const values = list.map(v), top = values[0], next = values[1] ?? (award.low ? top + 1 : 0), worth = WORTH[award.stat] ?? 1;
  const fits = award.low ? max(...values) >= worth && (list.length > 1 || top > 0) : top >= worth;
  const edge = fits ? (Math.abs(top - next) / (max(top, next) + 1)) * (SPICE[award.id] ?? 1) : 0;
  return list.map((q, k) => ({ award, i: q.i, n: v(q), edge: k ? 0 : edge, k, fits: fits && (award.low ? v(q) < max(...values) || k === 0 : v(q) >= worth) }));
}

/**
 * @param {any} rnd createRng
 * @param {{i:number, stats:Record<string, number>}[]} who people (or everybody when somebody plays alone)
 * @returns {{medals:{award:string,i:number,n:number}[], titles:{award:string,i:number,n:number}[]}}
 *   medals: three clear winners, different people from four up, never more than two for one. titles: one joke for everybody, no joke twice
 */
export function honours(rnd, who) {
  if (!who.length) return { medals: [], titles: [] };
  const tables = rnd.shuffle(AWARDS).map((a) => ranking(a, who)), row = (r) => ({ award: r.award.id, i: r.i, n: r.n });
  const medals = [], most = who.length >= 4 ? 1 : who.length > 1 ? 2 : 3;
  const clear = tables.map((t) => t[0]).filter((r) => r.edge > 0).sort((a, b) => b.edge - a.edge);
  for (const r of clear) if (medals.length < 3 && medals.filter((m) => m.i === r.i).length < most) medals.push(row(r));
  // Nobody did anything clearly? Then the best of what there is.
  for (const r of tables.map((t) => t[0])) if (medals.length < 3 && !medals.some((m) => m.award === r.award.id) && medals.filter((m) => m.i === r.i).length < most) medals.push(row(r));

  const used = new Set(), titles = [];
  const give = (r) => (titles.push(row(r)), used.add(r.award.id));
  for (const q of who) {
    const m = medals.find((x) => x.i === q.i);
    if (m) titles.push({ ...m }), used.add(m.award);
  }
  for (const m of medals) used.add(m.award);
  for (const q of who) {
    if (titles.some((t) => t.i === q.i)) continue;
    const mine = tables.filter((t) => !used.has(t[0].award.id)).map((t) => t.find((r) => r.i === q.i)).sort((a, b) => b.fits - a.fits || a.k - b.k || (SPICE[b.award.id] ?? 1) - (SPICE[a.award.id] ?? 1));
    if (mine.length) give(mine[0]);
  }
  return { medals, titles: titles.sort((a, b) => a.i - b.i) };
}
