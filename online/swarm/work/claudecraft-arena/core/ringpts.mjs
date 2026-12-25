import { CLASS_IDS } from '/home/games/online/games/claudecraft-arena/src/data/classes.js';
import { match, named, play } from '/home/games/online/games/claudecraft-arena/test/helpers/duel.mjs';
import { RING } from '/home/games/online/games/claudecraft-arena/src/data/rules.js';
import { createRng } from '/home/games/online/shared/rng.js';
const js = process.argv[2] ?? ''; (0, eval)('(RING) => {' + js + '}')(RING);
for (const [n, free] of [[2, 1], [3, 1], [5, 1], [6, 1], [8, 1], [4, 0], [6, 0], [8, 0]]) for (const seed of [1, 2]) {
  const rng = createRng(seed * 100 + n), crew = [...rng.shuffle(CLASS_IDS), ...rng.shuffle(CLASS_IDS)].slice(0, n);
  const g = free ? match([crew], { mode: 'ring', ffa: true, seed: seed * 77 + n, arena: seed % 2 ? 'tusk' : 'lion' }) : match([crew.slice(0, n / 2), crew.slice(n / 2)], { mode: 'ring', seed: seed * 31 + n });
  let held = 0, steps = 0, inside = 0; const line = [];
  const sec = play(g, { every: ({ S }) => { if (S.m.phase !== 'fight') return; steps++; if (S.m.ring.held != null) held++; inside += S.slots.filter((u) => u.form === 'fighter' && u.hp > 0 && Math.hypot(u.body.x - S.m.ring.x, u.body.z - S.m.ring.z) <= RING.radius).length; const t = (S.now - S.m.startsAt) / 1000; if (Math.floor(t / 60) > line.length - 1) line.push(Math.max(...S.m.points)); } });
  console.log(n, free ? 'ffa  ' : 'teams', 'sec', sec.toFixed(0).padStart(4), 'best per minute', line.join(' ').padEnd(16), 'end', [...g.S.m.points].sort((a, b) => b - a).join(' ').padEnd(26), 'goal', g.S.m.goal, 'held', Math.round(held / steps * 100) + '%', 'bodies inside', (inside / steps).toFixed(1), 'falls', named(g, 'fall').length, 'dethroned', named(g, 'crown').filter((e) => e.from != null).length);
}
