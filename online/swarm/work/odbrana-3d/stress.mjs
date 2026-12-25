import { createRequire } from 'node:module'; import zlib from 'node:zlib';
import { Expedition } from './sim-det.mjs';
// 1) step cost with big crowds. hp restored EVERY step so the battle cannot end; a run that ends anyway is reported as INVALID.
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const id of [29, 47]) for (const crowd of [60, 150, 300, 600]) {
  const s = new Expedition({ id, hero: 0, school: 0, perks: { coins: 3, stone: 3, hearts: 3, time: 3 }, mode: 'story', week: 0 }, () => {});
  s.cash = 1e6; for (let i = 0; i < s.bases.length; i++) { s.act('place', i, i % 8); s.act('raise', i, 0); s.act('raise', i, i % 2); }
  s.act('send'); const roads = s.field.roads.length, kinds = ['line', 'scout', 'guard', 'horse', 'standard']; let n = 0, peak = 0; const all = [];
  for (let k = 0; k < 1500; k++) { s.hp = 1e6; for (const e of s.enemies) e.hp = e.max; while (s.enemies.length < crowd) { s.spawn({ time: s.time, road: n % roads, kind: kinds[n % 5], wave: 4 }); s.enemies.at(-1).d = 60 + (n * 61) % 900; n++; }
    const a = performance.now(); s.step(); all.push(performance.now() - a); peak = Math.max(peak, s.shots.length); }
  const m = med(all.slice(300)); console.log(`map ${id} crowd ${crowd}: median ${(m * 1000).toFixed(0)} us/step = ${(m * 6).toFixed(1)}% of a 60 Hz frame budget, friends ${s.friends.length}, peak shots ${peak} ${s.mode === 'active' ? 'valid' : 'INVALID ' + s.mode}`);
}
// 2) late join by log replay, and the packed size of a real command log
const { play, L } = createRequire(import.meta.url)('./sim-test.cjs'); const KIND = ['place', 'raise', 'remove', 'send', 'target', 'rally', 'hero', 'aid', 'slide', 'skill'];
const pack = moves => { const o = []; let t = 0; const v = x => { while (x > 127) { o.push(x & 127 | 128); x >>= 7; } o.push(x); }; for (const [c, k, a, b, r] of moves) { v(c - t); t = c; const q = KIND.indexOf(k); o.push(q); /* 4 bits kind + 3 bits seat */ if (q < 2) o.push(a | b << 5); else if (q === 2 || q === 4) o.push(a); else if (q >= 5 && q <= 8) { v(a); v(b); if (q === 5) o.push(r); } } return Buffer.from(o); };
const rows = []; for (const lv of L.levels) { const r = play({ id: lv.id, hero: lv.id % 4, school: lv.id % 3, perks: { coins: 2, stone: 2, hearts: 2, time: 2 }, mode: 'story', week: 0 }); const snap = r.g.snapshot(); let best = 1e9; for (let i = 0; i < 3; i++) { const a = performance.now(); Expedition.replay(snap); best = Math.min(best, performance.now() - a); } const b = pack(snap.moves); rows.push({ id: lv.id, sec: snap.at / 60, moves: snap.moves.length, json: JSON.stringify(snap.moves).length, packed: b.length, b64: b.toString('base64').length, ms: best }); }
const max = k => rows.reduce((m, r) => r[k] > m[k] ? r : m); for (const k of ['sec', 'moves', 'ms']) console.log('largest ' + k, JSON.stringify(max(k)));
console.log('packed bytes per command', (rows.reduce((s, r) => s + r.packed, 0) / rows.reduce((s, r) => s + r.moves, 0)).toFixed(2), '| replay speed', (rows.reduce((s, r) => s + r.sec, 0) * 1000 / rows.reduce((s, r) => s + r.ms, 0)).toFixed(0) + 'x real time');
