// End of a battle -> headline, table and awards. Pure functions on the finished battle.
import { AWARDS, HEROES, STATS, VILLAGES } from './data.js';

const value = (slot, stat) => slot.stats[STATS.indexOf(stat)];
/** One award per player first (the one where he stands out most), then up to `extra` more. @returns {{slot:number, icon:string, title:string, text:string}[]} */
export function awards(b, extra = 2) {
  const all = [];
  for (const [rank, a] of AWARDS.entries()) {
    const row = b.slots.map((s) => ({ slot: s.index, v: value(s, a.stat) })).filter((x) => (a.low ? x.v < 999 : x.v >= a.min)).sort((x, y) => (a.low ? x.v - y.v : y.v - x.v) || x.slot - y.slot);
    if (row.length) all.push({ ...a, rank, slot: row[0].slot, n: Math.round(row[0].v), lead: row[1] ? Math.abs(row[0].v - row[1].v) / Math.max(1, row[0].v, row[1].v) : 1 });
  }
  all.sort((x, y) => y.lead - x.lead - (y.rank - x.rank) * -0.01);
  const out = [], used = new Set();
  for (const a of all) if (!used.has(a.slot)) {
    used.add(a.slot);
    out.push(a);
  }
  for (const a of all) if (out.length < b.slots.length + extra && !out.includes(a)) out.push(a);
  return out.map((a) => ({ slot: a.slot, icon: a.icon, title: a.title, text: a.text.replace('{n}', a.n) }));
}
export function headline(b) {
  const r = b.result, gap = Math.abs((r.points[0] ?? 0) - (r.points[1] ?? 0));
  if (!b.duel) return r.winner === 0 ? ['Not one step further!', 'The gate held.', 'Not a scratch on the gate!'][r.stars === 3 ? 2 : r.stars === 2 ? 0 : 1] : 'The straw men are in the kitchen.';
  if (r.winner < 0) return 'A draw. Both villages are sure they won.';
  const name = VILLAGES[r.winner].name;
  if (r.reason === 'gate') return name + ' broke the gate!';
  if (r.reason === 'ram') return name + ' has the Golden Ram!';
  return gap <= 2 ? name + ' wins by one sheep!' : name + ' wins by ' + gap + '!';
}
/** Table rows of all slots, best first */
export function table(b) {
  return b.slots.map((s) => ({ slot: s.index, side: s.side, hero: HEROES[s.hero].name, bot: s.bot > 0, damage: Math.round(value(s, 'damage')), kills: Math.round(value(s, 'kills')), sheep: Math.round(value(s, 'stolen')), sent: Math.round(value(s, 'sent')), score: Math.round(value(s, 'damage') / 40 + value(s, 'kills') + value(s, 'stolen') * 15 + value(s, 'stopped') * 10 + value(s, 'sent') / 5 + value(s, 'bonds') * 5) })).sort((x, y) => y.score - x.score || x.slot - y.slot);
}
