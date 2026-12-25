import { match } from '/home/games/online/games/rainbow-mower/test/balance.mjs';
import { ARENAS } from '/home/games/online/games/rainbow-mower/src/sim/arenas.js';
const kinds = {}, stuckAt = [], tries = {}, wins = {}, end = {}, how = {}, sizes = [];
for (let s = 1; s <= Number(process.argv[2] ?? 4); s++) {
  const last = new Map();
  match({ seed: s, arena: process.argv[4] ?? Object.keys(ARENAS)[s % 6], skill: process.argv[3] ?? 'gardener', each(w) {
    for (const m of w.mowers) if (m) {
      const g = m.brain.goal; if (g) kinds[g.kind] = (kinds[g.kind] ?? 0) + 1;
      if (g !== last.get(m.slot)) {
        const old = last.get(m.slot);
        if (g?.kind === 'loop') tries[m.bot] = (tries[m.bot] ?? 0) + 1;
        if (old?.kind === 'loop') { const k = (old.path.length <= 1 ? 'finished' : 'cut:' + (m.stun > 0 ? 'stun' : g?.kind)); end[k] = (end[k] ?? 0) + 1; }
        last.set(m.slot, g);
      }
      if ((m.brain.stuck ?? 0) > (m.seenStuck ?? 0)) { m.seenStuck = m.brain.stuck; stuckAt.push([w.arena.id, m.bot, m.lastKind, m.x.toFixed(1), m.z.toFixed(1), w.t.toFixed(0)].join(' ')); }
      m.lastKind = g?.kind;
    }
    for (const e of w.out) { if (e.type === 'loop' && e.count > 60) { const m = w.mowers[e.slot]; wins[m.bot] = (wins[m.bot] ?? 0) + 1; sizes.push(e.count / w.arena.mowable * 100); }
      if (e.type === 'ram') how[e.how] = (how[e.how] ?? 0) + 1; }
  }});
}
const sum = Object.values(kinds).reduce((a, b) => a + b, 0);
console.log('time by goal', Object.entries(kinds).map(([k, n]) => k + ' ' + (n / sum * 100).toFixed(0) + '%').join(', '));
console.log('ring tries', JSON.stringify(tries), 'claims over 60 cells', JSON.stringify(wins), 'ends', JSON.stringify(end));
console.log('claim sizes', sizes.sort((a, b) => b - a).slice(0, 20).map((v) => v.toFixed(1)).join(' '), 'n', sizes.length);
console.log('rams by how', JSON.stringify(how));
console.log('stuck', stuckAt.join(' | '));
