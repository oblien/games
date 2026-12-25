// What decides a duel? damage by source and per second for one pairing
import { round } from '/home/games/online/games/claudecraft-arena/test/helpers/sweep.mjs';
const pairs = process.argv.slice(2).map((p) => p.split('-'));
for (const [p, q] of pairs) {
  let win = 0, n = 24, sec = 0; const out = { [p]: {}, [q]: {} }, ev = {};
  for (let i = 0; i < n; i++) {
    const flip = i % 2, r = round(flip ? [[q], [p]] : [[p], [q]], { seed: 500 + i * 13 });
    const slotP = flip ? 1 : 0;
    if (r.winner === slotP) win++; else if (r.winner == null) win += 0.5;
    sec += r.seconds;
    for (const e of r.events) {
      if (e.name === 'hit' && e.amount > 0) { const by = e.by == null ? 'arena' : e.by === slotP ? p : q; (out[by] ??= {}); out[by][e.what] = (out[by][e.what] ?? 0) + e.amount / n; }
      if (['cc', 'flex', 'hush', 'castEnd', 'heal', 'free', 'pop', 'mark'].includes(e.name)) { const who = e.name === 'cc' ? (e.to === slotP ? p : q) + ' gets ' + e.kind : (e.by === slotP ? p : q) + ' ' + e.name + ':' + (e.how ?? e.ok ?? ''); ev[who] = (ev[who] ?? 0) + (e.name === 'heal' ? e.amount : 1) / n; }
    }
  }
  console.log(`== ${p} vs ${q}: ${p} wins ${Math.round(win / n * 100)}%  avg ${(sec / n).toFixed(0)} s`);
  for (const [who, row] of Object.entries(out)) console.log('  ', who.padEnd(8), Math.round(Object.values(row).reduce((a, b) => a + b, 0)), Object.entries(row).sort((a, b) => b[1] - a[1]).map(([k, v]) => k.replace(who + '.', '') + ' ' + Math.round(v)).join('  '));
  console.log('  ', Object.entries(ev).sort().map(([k, v]) => k + ' ' + v.toFixed(1)).join(' | '));
}
