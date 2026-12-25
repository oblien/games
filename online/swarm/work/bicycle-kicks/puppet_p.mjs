import fs from 'node:fs'; import { game } from './probe_play_p.mjs';
const g = await game('demo'); const { i32, f64, M, ex } = g; const dv = () => new DataView(ex.memory.buffer);
g.adv(60); const put = () => g.ath().forEach((a, i) => { dv().setFloat64(a, i * 2 - 7, true); dv().setFloat64(a + 8, i - 3, true); }); put(); let bad = 0; for (let k = 0; k < 3600; k++) { g.adv(1); g.ath().forEach((a, i) => { if (f64(a) !== i * 2 - 7 || f64(a + 8) !== i - 3) bad++; }); }
console.log('ticks after 60 s', i32(M() + 12), 'clock', i32(M() + 16), 'position writes by the module', bad, 'mem MB', ex.memory.buffer.byteLength / 1048576);
