// Tally of a leg, awards and the results of the evening.
import { AWARDS, GLORY } from '../data/content.js';
import { crew } from '../sim/index.js';

/** Counters of the whole road: what was before this leg plus this leg */
export function total(hero) {
  const out = { ...(hero.past ?? {}) };
  for (const [k, n] of Object.entries(hero.deeds)) out[k] = (out[k] ?? 0) + n;
  return out;
}
/** A new leg starts with fresh counters, the old ones are kept for the results. Only what an award can use, whole numbers. */
export function turnPage(hero) {
  const all = total(hero), keep = {};
  for (const a of Object.values(AWARDS)) if (all[a.deed] >= 0.5) keep[a.deed] = Math.round(all[a.deed]);
  hero.past = keep;
  hero.deeds = {};
  hero.mark = Math.round(hero.glory);
}
/**
 * Everybody gets exactly one award: highest value / par first, never the same twice. Who did nothing special brought the cheese.
 * @param {{slot:number, deeds:Record<string, number>}[]} rows
 * @returns {Record<number, string>} slot -> key of AWARDS
 */
export function awards(rows) {
  const list = [], out = {}, used = new Set();
  for (const r of rows) for (const [key, a] of Object.entries(AWARDS)) {
    const n = a.deed ? r.deeds[a.deed] ?? 0 : 0;
    if (n >= (a.least ?? 1)) list.push({ slot: r.slot, key, value: n / a.par });
  }
  list.sort((a, b) => b.value - a.value || a.slot - b.slot);
  for (const { slot, key } of list) if (!(slot in out) && !used.has(key)) { out[slot] = key; used.add(key); }
  const spare = Object.keys(AWARDS).filter((k) => AWARDS[k].spare && !used.has(k));
  for (const r of rows) if (!(r.slot in out)) out[r.slot] = spare.shift() ?? 'cheese';
  return out;
}
export const awardText = (key, deeds) => (AWARDS[key].text ?? '').replace('{n}', Math.round(deeds[AWARDS[key].deed] ?? 0));

/** After a leg: who did what. rows are sorted, best first. */
export function tally(world, won, stars) {
  const rows = crew(world).map((h) => ({ slot: h.slot, glory: Math.round(h.glory - (h.mark ?? 0)), award: '', deeds: Object.fromEntries(Object.entries(h.deeds).filter(([k, n]) => n >= 1 && (GLORY[k] || Object.values(AWARDS).some((a) => a.deed === k))).map(([k, n]) => [k, Math.round(n)])) }));
  const got = awards(rows.map((r) => ({ slot: r.slot, deeds: r.deeds })));
  for (const r of rows) r.award = got[r.slot];
  return { won, stars, rows: rows.sort((a, b) => b.glory - a.glory) };
}
/** What the lobby shows for 25 seconds */
export function results(world, title, extra = {}) {
  const list = crew(world), rows = list.map((h) => ({ slot: h.slot, deeds: total(h) })), got = awards(rows);
  return {
    title,
    rows: list.map((h) => ({ id: h.seat, score: Math.round(h.glory) })).sort((a, b) => b.score - a.score),
    awards: list.map((h) => ({ title: AWARDS[got[h.slot]].title, player: h.seat, text: awardText(got[h.slot], rows.find((r) => r.slot === h.slot).deeds) })),
    ...extra,
  };
}
export const winner = (world) => crew(world).sort((a, b) => b.glory - a.glory)[0];
