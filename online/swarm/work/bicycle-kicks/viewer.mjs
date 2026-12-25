import { game } from './probe_play.mjs';
const g = await game('player'); const { i32, f64, M, G, ex } = g; g.adv(30);
console.log('mode', i32(G() + 124), 'match', i32(M()), 'kick-off positions', g.ath().map((a, i) => `${i}:(${f64(a).toFixed(2)},${f64(a + 8).toFixed(2)})`).join(' '));
// find every MATCH object in the heap (rtId 277, size 344)
const find = () => { const u = new Uint32Array(ex.memory.buffer); const r = []; for (let i = 0; i < u.length - 1; i++) if (u[i] === 277 && u[i + 1] === 344) r.push(i * 4 + 8); return r; };
console.log('MATCH objects', find().join(' '), 'game.match', M());
const D = (a, b) => Object.keys(b).filter(k => { if (k[0] === 'f') return false; return a[k] !== b[k]; });
const show = (o, ks) => ks.map(k => { const f = o['f' + k]; return k % 8 === 0 && f !== undefined && Number.isFinite(f) && Math.abs(f) > 1e-5 && Math.abs(f) < 1e4 ? `${k}=${f.toFixed(3)}` : `${k}=${o[k]}`; }).join(' ');
for (const [nm, c] of [['R', 82], ['K', 75], ['B', 66], ['W', 87], ['G', 71]]) { const before = find().map(p => [p, g.snap(p, 344)]); g.key(c, 1); g.adv(2); g.key(c, 0); for (const n of [4, 14, 14, 20]) { g.adv(n); for (const [p, s] of before) { if (!find().includes(p)) continue; const now = g.snap(p, 344); const ks = D(s, now).map(Number); if (ks.length) console.log(nm, '+' + n, '@' + p, show(now, ks).slice(0, 420)); const at = g.arr(i32(p + 4)); if (ks.length) console.log('     ath', at.slice(0, 1).map(a => show(g.snap(a, 112), [0, 8, 16, 24, 32, 40, 64, 68, 72, 76, 80, 84, 88, 96, 104, 108])).join(' || ')); } } g.adv(90); }
