// Last Swim micro model: pods open after `wait` seconds, lurkers+1 of them, one crew aboard wins.
import { maps, field, open } from './maps.mjs';
let s = 7; const r = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }, pick = (a) => a[Math.floor(r() * a.length)];
const cache = new Map(), F = (mid, fl, p) => { const k = mid + fl + '|' + p; let f = cache.get(k); if (!f) cache.set(k, f = field(maps[mid], fl, p)); return f; };
export const pods = { reef: { dock: [22, 40], control: [24.4, 18], aquarium: [3.5, 12.5], cargo: [11, 38.5], sonar: [23.6, 5.5], galley: [42.5, 7.5], reactor: [49.5, 12.5], greenhouse: [44.5, 39.5] },
  trench: { bridge: [25.5, 9.5], moonpool: [37.5, 28.5], drill: [3.5, 7], winch: [4.5, 40.5], specimens: [58.5, 6], med: [57.5, 40.5], mess: [28.5, 42.5], bunks: [35.5, 42.5] } };
export function swim(mid, fl, crew, lurk, exits, trials = 3000) {
  const m = maps[mid], o = open(m, fl), names = o.rooms.map(([n]) => n), spots = names.flatMap((n) => m.stations[n]), P = names.filter((n) => pods[mid][n]).map((n) => pods[mid][n]); let win = 0;
  for (let t = 0; t < trials; t++) {
    const C = Array.from({ length: crew }, () => pick(spots)).filter(() => r() > .16 * lurk), Lk = Array.from({ length: lurk }, () => pick(spots));
    const E = [...P].sort(() => r() - .5).slice(0, exits), taken = new Set();
    const guard = Lk.map((l) => { const e = [...E].filter((x) => !taken.has(x)).sort((a, b) => F(mid, fl, a)(l) - F(mid, fl, b)(l))[0] ?? E[0]; taken.add(e); return [e, F(mid, fl, e)(l) / 4.6 + r() * .8]; });
    // A crew member heads for the nearest pod, and turns to the other one half the time when the first is guarded.
    if (C.some((c) => { const by = [...E].sort((a, b) => F(mid, fl, a)(c) - F(mid, fl, b)(c)); const at = F(mid, fl, by[0])(c) / 4.6 + .8 + r(); const g = guard.find(([e]) => e === by[0]); if (!g || at < g[1]) return true; const alt = by[1]; if (!alt || r() < .5) return false; const at2 = at + F(mid, fl, alt)(by[0]) / 4.6, g2 = guard.find(([e]) => e === alt); return at2 < 23 && !g2; })) win++;
  }
  return win / trials;
}
if (process.argv[1].endsWith('swim.mjs')) for (const mid of ['reef', 'trench']) { const w = mid === 'reef' ? ['west', 'north', 'east'] : ['west', 'east', 'south']; for (const [c, l] of [[1, 1], [2, 2], [1, 2]]) for (const x of [l, l + 1]) { const v = [[], [w[0]], [w[0], w[1]], [w[1], w[2]]].map((f) => swim(mid, f, c, l, x)); console.log(mid.padEnd(7), `${c} crew v ${l} lurkers, ${x} pods`, v.map((q) => (100 * q).toFixed(0) + '%').join('  ')); } }
