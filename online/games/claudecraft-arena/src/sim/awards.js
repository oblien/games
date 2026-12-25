// The end of the evening: Fame, the table and exactly one award for everybody.
import { AWARDS } from '../data/awards.js';
import { FAME } from '../data/rules.js';
import { STAT_KEYS } from '../protocol.js';

export const emptyStats = () => Object.fromEntries(STAT_KEYS.map((key) => [key, 0]));

/** Fame of one slot so far. won: null while the match runs */
export function fame(u, won = null) {
  const s = u.stats, F = FAME;
  let n = s.takedowns * F.takedown + s.assists * F.assist + s.combos * F.combo + s.hush * F.hush + s.rescues * F.rescue + u.score.bonks * F.bonk + s.peckdowns * F.peckdown + s.flexes * F.flex + s.goals * F.goal + Math.floor(s.ring) * F.ring;
  if (won != null) n += (won ? F.win : 0) + F.played;
  return Math.round(n);
}

/**
 * Compare everybody with the average of the match, hand out the most unusual first. Nobody goes home without one, nothing is given twice.
 * @param {{ slot: number, stats: Record<string, number>, isBot?: boolean }[]} people @param {Record<string, number>} pairs "2-5" -> combos together
 * @returns {{ id: string, player: number, n: number, with?: number }[]}
 */
export function awards(people, pairs = {}) {
  const out = [], free = new Map(people.map((p) => [p.slot, p])), used = new Set();
  const give = (row) => {
    out.push(row);
    used.add(row.id);
    free.delete(row.player);
    if (row.with != null) free.delete(row.with);
  };
  const mean = Object.fromEntries(STAT_KEYS.map((key) => [key, people.reduce((n, p) => n + (p.stats[key] ?? 0), 0) / Math.max(1, people.length)]));
  const rows = [];
  for (const a of AWARDS) {
    const weight = a.weight ?? 1;
    if (a.pair) {
      for (const [key, n] of Object.entries(pairs)) {
        const [p, q] = key.split('-').map(Number);
        if (n >= a.min && free.has(p) && free.has(q)) rows.push({ id: a.id, player: p, with: q, n, value: weight * (1 + n / 3) });
      }
      continue;
    }
    for (const p of people) {
      const n = Math.round(p.stats[a.stat] ?? 0), average = mean[a.stat];
      if (a.least) {
        if (people.length > 1 && average > 0) rows.push({ id: a.id, player: p.slot, n, value: weight * Math.min(2.2, (average + 1) / (n + 1)) * 0.8 });
      } else if (n >= (a.min ?? 0)) rows.push({ id: a.id, player: p.slot, n, value: weight * ((n + 0.5) / (average + 0.5)) * (1 + (p.isBot ? 0 : 0.15)) });
    }
  }
  rows.sort((p, q) => q.value - p.value || p.player - q.player);
  for (const { value, ...row } of rows) if (!used.has(row.id) && free.has(row.player) && (row.with == null || free.has(row.with))) give(row);
  // Whoever is left did nothing remarkable. That is remarkable too.
  for (const p of [...free.values()]) {
    const a = AWARDS.find((x) => !used.has(x.id) && !x.pair && (x.stat === 'aliveTime' || x.stat === 'metres' || x.stat === 'chickenTime' || x.least)) ?? AWARDS.find((x) => !used.has(x.id) && !x.pair);
    if (a) give({ id: a.id, player: p.slot, n: Math.round(p.stats[a.stat] ?? 0) });
  }
  return out;
}
