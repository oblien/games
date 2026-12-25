import { start } from './host_p.mjs';
export async function game(mode, extra = {}) {
  const h = await start({ args: { mode, ...extra } }); const { ex } = h; h.init(); h.resize(1440, 900, 1);
  const dv = () => new DataView(ex.memory.buffer); const i32 = p => dv().getInt32(p, true), f64 = p => dv().getFloat64(p, true);
  const arr = p => { const n = i32(p + 12), d = i32(p + 4); return Array.from({ length: n }, (_, i) => i32(d + i * 4)); };
  const G = () => ex.scriptInstance(h.obj), M = () => i32(G() + 96);
  const key = (c, down) => ex.host_obj_keyboard_event(h.st, h.obj, c, 0, down ? 1 : 0, 0);
  const tap = c => { key(c, 1); h.advance(1 / 60); h.advance(1 / 60); key(c, 0); };
  const snap = (p, sz) => { const o = {}; for (let a = 0; a < sz; a += 4) o[a] = i32(p + a); for (let a = 0; a + 8 <= sz; a += 8) o['f' + a] = f64(p + a); return o; };
  return { h, ex, i32, f64, arr, G, M, key, tap, snap, adv: (n = 1) => { for (let i = 0; i < n; i++) h.advance(1 / 60); }, ath: () => arr(i32(M() + 4)), teams: () => arr(i32(M() + 8)) };
}
if (process.argv[1].endsWith('probe_play.mjs')) {
  const g = await game(process.argv[2] || 'solo'); const { i32, f64, M, G } = g; const KEYS = { enter: 257, space: 32, esc: 256, right: 262, left: 263, down: 264, up: 265, W: 87, A: 65, S: 83, D: 68, lshift: 340 };
  const st = l => console.log(l, 'mode', i32(G() + 124), 'n', i32(M()), 'tick', i32(M() + 12), 'left', i32(M() + 16), 'p0', f64(g.ath()[0]).toFixed(2), f64(g.ath()[0] + 8).toFixed(2));
  g.adv(30); st('boot'); for (const k of ['enter', 'space', 'enter', 'enter', 'space']) { g.tap(KEYS[k]); g.adv(60); st('after ' + k); }
  g.adv(300); st('5s later'); g.key(KEYS.right, 1); g.adv(60); st('right held 1s'); g.key(KEYS.right, 0);
  console.log('match fields'); const m0 = g.snap(M(), 344); g.adv(60); const m1 = g.snap(M(), 344); console.log(Object.keys(m1).filter(k => m0[k] !== m1[k]).map(k => k + ':' + (typeof k === 'string' && k[0] === 'f' ? m0[k].toPrecision(5) + '>' + m1[k].toPrecision(5) : m0[k] + '>' + m1[k])).join('  ').slice(0, 2500));
}
