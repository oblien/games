// Turf sync experiment. 8 mowers, original constants: cell .5, saw depth 1.05, forward 1.35, speed 7.6, turnRate 13.
import zlib from 'node:zlib'
const CELL = .5, DEPTH = 1.05, FWD = 1.35, SPEED = 7.6, HZ = 30
const rng = (s) => () => { s = (s + 0x6d2b79f5) >>> 0; let e = s; e = Math.imul(e ^ (e >>> 15), e | 1); e ^= e + Math.imul(e ^ (e >>> 7), e | 61); return ((e ^ (e >>> 14)) >>> 0) / 4294967296 }
const SIN = Array.from({ length: 256 }, (_, i) => Math.round(Math.sin(i / 128 * Math.PI) * 4096)) // fixed point table, same on every engine
// Integer-only stamp. x,z in cm, yaw in 1/256 turn, half width in cm. Paints cells whose centre lies in the saw rectangle.
export function stamp(g, x, z, yaw, half, owner, onChange) {
  const s = SIN[yaw & 255], c = SIN[(yaw + 64) & 255], fx = x + ((s * 135) >> 12), fz = z + ((c * 135) >> 12), R = half + 60
  const x0 = Math.max(0, Math.floor((fx - R) / 50)), x1 = Math.min(g.w - 1, Math.floor((fx + R) / 50)), z0 = Math.max(0, Math.floor((fz - R) / 50)), z1 = Math.min(g.h - 1, Math.floor((fz + R) / 50))
  for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const dx = i * 50 + 25 - fx, dz = j * 50 + 25 - fz, a = dx * s + dz * c; if (a > 53 * 4096 || a < -53 * 4096) continue; const b = dz * s - dx * c; if (b > half * 4096 || b < -half * 4096) continue; const k = j * g.w + i; if (g.o[k] !== owner) { onChange?.(k, g.o[k]); g.o[k] = owner } }
}
export function sweep(g, a, b, owner, onChange) { // a,b: quantised poses {x,z,yaw,half}
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(d / 25)); let dy = (b.yaw - a.yaw) & 255; if (dy > 127) dy -= 256
  for (let i = 1; i <= n; i++) stamp(g, Math.round(a.x + (b.x - a.x) * i / n), Math.round(a.z + (b.z - a.z) * i / n), Math.round(a.yaw + dy * i / n) & 255, b.half, owner, onChange)
}
const varint = (n) => n < 128 ? 1 : n < 16384 ? 2 : 3
export function rleBytes(o, from = 0, to = o.length) { let n = 0; for (let i = from; i < to;) { let j = i + 1; while (j < to && o[j] === o[i]) j++; n += 1 + (j - i > 15 ? varint((j - i) >> 4) : 0); i = j } return n } // nibble owner + nibble len, varint overflow
const nib = (o) => { const b = new Uint8Array((o.length + 1) >> 1); for (let i = 0; i < o.length; i++) b[i >> 1] |= o[i] << (i & 1 ? 4 : 0); return b }
const upx = (o, w) => o.map((v, i) => i < w ? v : v ^ o[i - w]) // xor with the row above, then RLE/deflate
function run(wm, hm, sawW, secs, snapHz, loss, refreshBytes, regrow, seed = 5) {
  const w = wm / CELL, h = hm / CELL, r = rng(seed), mk = () => ({ w, h, o: new Uint8Array(w * h) }), host = mk(), g2 = mk(), g3 = mk()
  const P = Array.from({ length: 8 }, (_, i) => ({ x: (2 + r() * (wm - 4)), z: 2 + r() * (hm - 4), yaw: r() * 6.28, half: sawW / 2, tx: 0, tz: 0, re: 0, id: i + 1 }))
  const q = (p) => ({ x: Math.round(p.x * 100), z: Math.round(p.z * 100), yaw: Math.round(p.yaw / Math.PI * 128) & 255, half: Math.round(p.half * 100) })
  let last = P.map(q), lastG = P.map(q), changed = new Map(), deltas = [], steal = 0, cuts = 0, err = [], err3 = [], cursor = 0, full = [], cyc = [], cycStart = 0, cpu = 0
  const every = HZ / snapHz, dt = 1 / HZ, mark = (k, prev) => { changed.set(k, 1); prev ? steal++ : cuts++ }
  for (let t = 0; t < secs * HZ; t++) {
    for (const p of P) { // bot: head to the 4 m block with least own turf nearby
      if ((p.re -= dt) <= 0) { p.re = .8 + r(); let best = -1e9; for (let k = 0; k < 14; k++) { const x = 2 + r() * (wm - 4), z = 2 + r() * (hm - 4), i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL); let f = 0; for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) { const o = host.o[Math.min(h - 1, Math.max(0, j0 + j)) * w + Math.min(w - 1, Math.max(0, i0 + i))]; f += o === p.id ? 0 : o ? .8 : 1 } const sc = f - Math.hypot(x - p.x, z - p.z) * 1.6; if (sc > best) best = sc, p.tx = x, p.tz = z } }
      let d = Math.atan2(p.tx - p.x, p.tz - p.z) - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += Math.sign(d) * Math.min(Math.abs(d), 13 * dt); p.x = Math.min(wm - .8, Math.max(.8, p.x + Math.sin(p.yaw) * SPEED * dt)); p.z = Math.min(hm - .8, Math.max(.8, p.z + Math.cos(p.yaw) * SPEED * dt)) }
    if (t % every) continue
    const now = P.map(q); let c0 = performance.now(); P.forEach((p, i) => sweep(host, last[i], now[i], p.id, mark)); cpu += performance.now() - c0; last = now
    if (regrow) for (let k = 0; k < regrow / snapHz; k++) { const i = Math.floor(r() * host.o.length); if (host.o[i]) { host.o[i] = 0; changed.set(i, 1) } }
    // A: explicit cell delta, runs of consecutive cells
    { const ks = [...changed.keys()].sort((a, b) => a - b); let n = 0, prev = 0; for (let i = 0; i < ks.length;) { let j = i + 1; while (j < ks.length && ks[j] === ks[j - 1] + 1 && host.o[ks[j]] === host.o[ks[i]]) j++; n += varint(ks[i] - prev) + 1; prev = ks[i]; i = j } deltas.push([ks.length, n]) } changed = new Map()
    // B: guests repaint from the same quantised poses; a lost snapshot becomes one longer chord. g3 adds a rolling RLE refresh.
    // The host never knows about losses: its cursor always advances. Regrowth reaches guests ONLY through the refresh.
    const got = r() >= loss, rows = []
    if (refreshBytes) { let left = refreshBytes; while (left > 0) { const b = rleBytes(host.o, cursor * w, (cursor + 1) * w); if (b > left && left < refreshBytes) break; rows.push(cursor); left -= b; if (++cursor === h) { cursor = 0; cyc.push((t - cycStart) / HZ); cycStart = t } } }
    if (got) { P.forEach((p, i) => { sweep(g2, lastG[i], now[i], p.id); sweep(g3, lastG[i], now[i], p.id) }); lastG = now; for (const y of rows) g3.o.set(host.o.subarray(y * w, (y + 1) * w), y * w) }
    if (t % HZ === 0) { let a = 0, b = 0; for (let i = 0; i < host.o.length; i++) { a += host.o[i] !== g2.o[i]; b += host.o[i] !== g3.o[i] } err.push(a / host.o.length); err3.push(b / host.o.length) }
    if (t % (HZ * 10) === 0 && t) full.push({ rle: rleBytes(host.o), nibDef: zlib.deflateRawSync(nib(host.o), { level: 9 }).length, xorDef: zlib.deflateRawSync(nib(upx(host.o, w)), { level: 9 }).length })
  }
  const avg = (a, f = (x) => x) => a.reduce((s, x) => s + f(x), 0) / (a.length || 1), p95 = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length * .95)] ?? 0, max = (a) => a.length ? Math.max(...a) : 0
  const own = P.map((p) => host.o.reduce((n, v) => n + (v === p.id), 0)), cover = own.reduce((a, b) => a + b) / host.o.length
  return { arena: `${wm}x${hm}m ${w}x${h}=${w * h}`, saw: sawW, snapHz, loss, cellsPerSec: Math.round(avg(deltas, (d) => d[0]) * snapHz), stolenShare: +(steal / (steal + cuts)).toFixed(2), deltaBytesPerSnap: `avg ${avg(deltas, (d) => d[1]).toFixed(0)} p95 ${p95(deltas.map((d) => d[1]))}`, deltaKBs: +(avg(deltas, (d) => d[1]) * snapHz / 1024).toFixed(2), wrongNoRefresh: `avg ${(avg(err) * 100).toFixed(2)}% end ${(err.at(-1) * 100).toFixed(2)}%`, wrongWithRefresh: `avg ${(avg(err3) * 100).toFixed(2)}% max ${(max(err3) * 100).toFixed(2)}%`, refreshCycleS: +avg(cyc).toFixed(1), fullState: `nibbles ${(w * h) >> 1} rle avg ${avg(full, (f) => f.rle).toFixed(0)} max ${max(full.map((f) => f.rle))} deflate max ${max(full.map((f) => f.nibDef))} xor+deflate max ${max(full.map((f) => f.xorDef))}`, cover: +cover.toFixed(2), hostPaintMsPerSnap: +(cpu / deltas.length).toFixed(3) }
}
if (process.argv[1].endsWith('sync.mjs')) for (const a of [[64, 48, 2.6, 180, 15, 0, 0, 0], [64, 48, 2.6, 180, 15, .1, 300, 60], [72, 54, 2.6, 180, 15, .1, 300, 80], [72, 54, 4.7, 180, 15, .1, 300, 80], [72, 54, 4.7, 180, 15, .25, 300, 80], [96, 72, 4.5, 180, 15, .1, 400, 120]]) console.log(JSON.stringify(run(...a), null, 0).replace(/","/g, '", "'), '\n')
