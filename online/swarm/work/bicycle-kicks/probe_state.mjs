import { start } from './host.mjs';
const mode = process.argv[2] || 'solo'; const h = await start({ args: { mode } }); const { ex } = h; console.log('init', h.init()); h.resize(1440, 900, 1);
const dv = () => new DataView(ex.memory.buffer); const i32 = p => dv().getInt32(p, true), f64 = p => dv().getFloat64(p, true), u8 = p => dv().getUint8(p);
const rt = p => p > 1000 && p < ex.memory.buffer.byteLength ? [i32(p - 8), i32(p - 4)] : null; // rtId, rtSize
const gg = () => ex.scriptInstance(h.obj); let G = gg(); const arr = p => { const n = i32(p + 12), d = i32(p + 4); return Array.from({ length: n }, (_, i) => i32(d + i * 4)); };
const dump = (p, name) => { const [id, sz] = rt(p); const o = []; for (let a = 0; a < sz; a += 4) { const iv = i32(p + a); let s = `+${a}:`; const fv = a % 8 === 0 && a + 8 <= sz ? f64(p + a) : NaN; if (a % 8 === 0 && Number.isFinite(fv) && fv !== 0 && Math.abs(fv) > 1e-6 && Math.abs(fv) < 1e6) { o.push(s + 'f64 ' + +fv.toFixed(4)); a += 4; continue; } if (iv > 70000 && iv < ex.memory.buffer.byteLength && iv % 16 === 0) { const r = rt(iv); s += `ptr<${r[0]},${r[1]}>`; } else s += iv; o.push(s); } console.log(`${name} @${p} rtId=${id} size=${sz}\n   ` + o.join('  ')); };
const step = n => { for (let i = 0; i < n; i++) h.advance(1 / 60); };
step(60); G = gg(); console.log('game rt', G, rt(G)); let M = i32(G + 96); console.log('mode enum game+124', i32(G + 124), 'match', M, rt(M));
dump(G, 'GAME'); dump(M, 'MATCH'); 
for (const off of [4, 8]) { const a = i32(M + off); const r = rt(a); console.log('match+' + off, r); const L = arr(a); console.log('  len', L.length, L.map(x => JSON.stringify(rt(x))).join(' ')); }
arr(i32(M + 4)).slice(0, 2).forEach((p, i) => dump(p, 'ATHLETE' + i)); arr(i32(M + 8)).forEach((p, i) => dump(p, 'TEAM' + i));
step(180); G = gg(); M = i32(G + 96); console.log('---- after 3 more seconds'); dump(M, 'MATCH'); dump(arr(i32(M + 4))[0], 'ATHLETE0'); dump(arr(i32(M + 4))[7] || arr(i32(M + 4))[5], 'ATHLETE last');
