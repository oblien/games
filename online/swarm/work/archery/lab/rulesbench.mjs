// The shipped server bundle dist/rules.js, driven like a room: 8 human seats sending inputs, per-seat views.
import { performance } from 'node:perf_hooks';
const A = '/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/archery/';
const R = await import(A + 'dist/rules.js'); const { CFG } = await import(A + 'src/sim.js');
import fs from 'node:fs';
const text = fs.readFileSync(A + 'dist/rules.js', 'utf8'), sim = fs.readFileSync(A + 'src/sim.js', 'utf8');
const cfgOf = t => t.slice(t.indexOf('const CFG = {'), t.indexOf('};', t.indexOf('const CFG = {'))).replace(/\/\/.*$/gm, '').replace(/\s+/g, '');
console.log('exports', Object.keys(R).join(','), '| CFG block identical to src/sim.js:', cfgOf(text) === cfgOf(sim));
const seats = [1, 2, 3, 4, 5, 6, 7, 8]; let r = 7; const rng = () => (r = (r * 16807) % 2147483647) / 2147483647;
let st = R.init(seats, rng, { resources: { mode: 'team', size: 8, difficulty: 'normal' } });
console.log('state keys', Object.keys(st).join(','), '| mode', st.mode, 'size', st.size);
const look = i => ({ n: 'Player' + i, c: 'Ranger', o: 'duskwing', b: ['hunting', 'long', 'recurve', 'heavy', 'frost', 'wild', 'storm', 'void'][i - 1], r: 'elf', s: 0, h: 0, helmet: false, level: 3, mastery: 1, crests: 0, cape: false });
const sizes = [], fulls = [], inSizes = []; let ms = 0, n = 0, tot = 0;
for (let k = 0; k < 20 * 60 * 6 && !R.done(st); k++) {
  const inputs = {}; for (const i of seats) { const a = k * .05 + i, inp = { mx: +Math.sin(a).toFixed(3), my: +Math.cos(a * .7).toFixed(3), ax: +Math.cos(a).toFixed(3), ay: +Math.sin(a).toFixed(3), ap: -.02, draw: (k + i * 3) % 14 < 6 ? 1 : 0, dodge: rng() < .01 ? 1 : 0, ultimate: 0 }; if (k < 3) inp.lk = look(i); inputs[i] = inp; if (k > 5) inSizes.push(JSON.stringify(inp).length); }
  const t0 = performance.now(); st = R.step(st, inputs, 50, rng, seats); const views = seats.map(i => R.view(st, i)); ms += performance.now() - t0; n++;
  const len = JSON.stringify(views[0]).length; (views[0].S ? fulls : sizes).push(len); tot += len;
}
const pct = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)];
console.log('ticks', n, 'us per tick incl 8 views', (ms / n * 1000).toFixed(0), '| view B p50/p95/max', pct(sizes, .5), pct(sizes, .95), Math.max(...sizes), '| full view max', Math.max(...fulls), '| input B p50', pct(inSizes, .5));
console.log('original traffic at 20 Hz: down per client', (tot / n * 20 / 1024).toFixed(1), 'KB/s; host upload for 7 guests', (tot / n * 20 * 7 / 1024).toFixed(0), 'KB/s');
console.log('done()', JSON.stringify(R.done(st)));
// late join / leave: seat 4 disappears -> bot, returns -> human, score kept
st = R.init([1, 2, 3, 4], rng, { resources: { mode: 'team', size: 8 } }); for (let k = 0; k < 100; k++) st = R.step(st, {}, 50, rng, [1, 2, 3, 4]);
st = R.step(st, {}, 50, rng, [1, 2, 3]); const bot = st.sim.players[3].bot; st = R.step(st, {}, 50, rng, [1, 2, 3, 4, 6]);
console.log('seat 4 left -> bot:', bot, '| back -> bot:', st.sim.players[3].bot, '| seat 6 joined mid match -> bot:', st.sim.players[5].bot, 'view has S', !!R.view(st, 6).S, 'has SK', !!R.view(st, 6).SK);
