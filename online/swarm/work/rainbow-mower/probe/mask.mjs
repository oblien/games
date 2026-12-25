import './stubs.mjs'
const G = await import('../port/game.readable.mjs'); const { sweep } = await import('./sync.mjs')
// (a) sim-side mask vs the cells the renderer really plants
for (const i of [0, 5, 12, 34, 51]) { const lv = G.buildLevel(i), f = new G.GrassField(G.fieldUniforms(), 3, 2); f.setSurfaces('#7cc451', '#f0e2a8', '#e8d4a0', '#9aa3b2'); f.loadLayout(lv, 0); let same = 0, diff = 0
  for (const c of f.active) for (let k = 0; k < 1024; k++) { const cx = c.cx * 32 + (k & 31), cz = c.cz * 32 + (k >> 5), x = (cx + .5 + (G.hash2(cx, cz, 1338) - .5) * .72) * .5, z = (cz + .5 + (G.hash2(cx, cz, 1339) - .5) * .72) * .5, t = lv.sample(x, z).grass; ((t >= 0) === (c.cellToInst[k] >= 0) && (t < 0 || t === c.type[k])) ? same++ : diff++ }
  console.log('mask level', i + 1, lv.name, `${lv.w.toFixed(0)}x${lv.h.toFixed(0)}`, 'same', same, 'diff', diff, 'mowable', f.mowable) }
// (b) co-op: cut/uncut only, run lengths as varints, 4 mowers
const vb = (n) => n < 128 ? 1 : n < 16384 ? 2 : 3
for (const [wm, hm, half] of [[96, 72, 230], [132, 106, 230]]) { const w = wm * 2, h = hm * 2, g = { w, h, o: new Uint8Array(w * h) }; let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, P = Array.from({ length: 4 }, () => ({ x: r() * wm * 100, z: r() * hm * 100, yaw: 0, half, tx: 0, tz: 0, re: 0 })); let worst = 0, at = 0
  for (let t = 0; t < 15 * 420; t++) { for (const p of P) { if (--p.re < 0) { p.re = 12 + r() * 20; let best = -1e9; for (let k = 0; k < 12; k++) { const x = r() * wm * 100, z = r() * hm * 100, c = g.o[Math.min(h - 1, z / 50 | 0) * w + Math.min(w - 1, x / 50 | 0)], q = (c ? 0 : 60) - Math.hypot(x - p.x, z - p.z) / 60; if (q > best) best = q, p.tx = x, p.tz = z } } const a = { ...p }; p.yaw = Math.round(Math.atan2(p.tx - p.x, p.tz - p.z) / Math.PI * 128) & 255; const v = p.yaw / 128 * Math.PI; p.x = Math.min(wm * 100, Math.max(0, Math.round(p.x + Math.sin(v) * 50))); p.z = Math.min(hm * 100, Math.max(0, Math.round(p.z + Math.cos(v) * 50))); sweep(g, a, p, 1) }
    if (t % 75 === 0) { let n = 0; for (let i = 0; i < g.o.length;) { let j = i; while (j < g.o.length && g.o[j] === g.o[i]) j++; n += vb(j - i); i = j } if (n > worst) worst = n, at = g.o.reduce((a, b) => a + b, 0) / g.o.length } }
  console.log(`coop ${wm}x${hm} m cells ${w * h} raw bitmap ${(w * h) >> 3} B, worst RLE ${worst} B at ${(at * 100).toFixed(0)}% cut`) }
