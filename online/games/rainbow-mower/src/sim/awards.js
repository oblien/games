// Results table and the funny awards. OWNER: core.
import { AWARDS } from '../content.js';

/**
 * Who qualifies, and with which number. need: smallest value that counts. show: what stands behind {n} in the text.
 * versus / coop: only there, otherwise the award would go to somebody for nothing.
 */
const CLAIMS = {
  lasso: { value: (m) => m.stat.best * 100, need: 4, digits: 1 },
  bandit: { value: (m) => m.stat.stolen, need: 10 },
  greed: { value: (m) => m.stat.worst, need: 10 },
  pinata: { value: (m) => m.stat.lost, need: 15 },
  dealer: { value: (m) => m.stat.passed, need: 2 },
  magnet: { value: (m) => m.stat.bites, need: 2 },
  rainbow: { value: (m) => m.stat.frenzy, need: 5 },
  gold: { value: (m) => m.stat.gold, need: 60 },
  larry: { value: (m, w) => (w.rush && m.stat.late > 0 ? (w.lawn.share(m.value) - m.stat.late) * 100 : 0), need: 3, digits: 1, mode: 'rumble' },
  hoarder: { value: (m) => m.pack.length, need: 12 },
  duck: { value: (m) => m.stat.ducks, need: 1 },
  sheep: { value: (m) => m.stat.sheep, need: 2 },
  rope: { value: (m) => m.stat.rope, need: 100 },
  spender: { value: (m) => m.stat.bought, need: 2 },
  air: { value: (m) => m.stat.air, need: 2 },
  fence: { value: (m) => m.stat.fence, need: 4 },
  clean: { value: (m, w) => (m.stat.hit ? 0 : 1 + w.lawn.share(m.value)), need: 1, versus: true },
  kind: { value: (m, w) => (m.stat.rams ? 0 : 1 + w.lawn.share(m.value)), need: 1, versus: true },
  fan: { value: (m) => m.stat.cut, need: 0, all: true },
};

/** One award for everybody, rarest first. @returns {Map<object, {id:string, n:number}>} by mower */
export function awardsFor(w) {
  const left = new Set(w.mowers.filter(Boolean)), out = new Map();
  for (const { id } of AWARDS) {
    const c = CLAIMS[id];
    if (!c || (c.versus && w.mode === 'garden') || (c.mode && c.mode !== w.mode)) continue;
    const able = [...left].map((m) => ({ m, v: c.value(m, w) })).filter((q) => q.v >= c.need).sort((a, b) => b.v - a.v || a.m.slot - b.m.slot);
    for (const { m, v } of c.all ? able : able.slice(0, 1)) {
      out.set(m, { id, n: c.digits ? Math.round(v * 10) / 10 : Math.round(v) });
      left.delete(m);
    }
  }
  return out;
}

/** @returns {import('../protocol.js').Results} */
export function results(w, over) {
  const awards = awardsFor(w);
  const rows = w.mowers.filter(Boolean).map((m) => {
    const most = Math.max(...m.stat.by), award = awards.get(m);
    return {
      slot: m.slot, seat: m.seat, name: m.name, color: m.color, share: Math.round(w.lawn.share(m.value) * 1000) / 10, coins: m.coins, stolen: m.stat.stolen,
      loops: m.stat.loops, award: award.id, n: award.n, best: Math.round(m.stat.best * 1000) / 10, robbed: most > 0 ? m.stat.by.indexOf(most) : -1,
    };
  });
  rows.sort((a, b) => b.share - a.share || b.coins - a.coins);
  return { title: over.title, subtitle: over.subtitle ?? '', mode: w.mode, winners: over.winners, team: over.team ?? -1, stars: over.stars ?? 0, rows };
}
