// node sheet.mjs bubbles,crabs --size 390x520 --at 0.9,2.5,end --seed 5 --out name    one picture per kind and moment, side by side
import { createRequire } from 'node:module';
import { SvgCtx } from './svgctx.mjs';
const sharp = createRequire('/home/games/node_modules/')('sharp');
const J = '/home/games/online/games/nightfall/src/jobs/';
const { createPlay } = await import(J + 'kit.js'), { createRobot } = await import(J + 'robot.js'), { deal, check } = await import(J + 'logic.js'), { JOBS } = await import(J + '../data/jobs.js'), { GAMES } = await import(J + 'games.js');
const args = process.argv.slice(2), flag = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const kinds = (args[0] === 'all' ? Object.keys(GAMES) : args[0].split(',')), sizes = flag('size', '300x330').split(',').map((s) => s.split('x').map(Number)), moments = flag('at', '1.6').split(','), seed = +flag('seed', 5), cols = +flag('cols', 6);
const tiles = [], idle = args.includes('--idle');
for (const kind of kinds) for (const [w, h] of sizes) for (const m of moments) {
  let proof = null, r = 1; const row = JOBS[kind], rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const { make, look, tune } = GAMES[kind], play = createPlay(make, { look, tune, steps: row.steps, min: row.min, touch: true, deal: deal(kind, seed), random: rnd, done: (p) => (proof = p), verify: (p) => check(kind, seed, p) });
  play.resize(w, h); const robot = createRobot(play), until = m === 'end' || m === 'done' ? 40 : m.startsWith('n') ? 40 : +m; let t = 0, stop = 0;
  while (t < until) { play.tick(1 / 60); if (!idle) robot.step(1 / 60); t += 1 / 60; if (m === 'end' && play.k.over && (stop += 1 / 60) > 0.42) break; if (m.startsWith('n') && play.k.n >= +m.slice(1) && (stop += 1 / 60) > 0.12) break; if (proof) break; }
  const g = new SvgCtx(); play.draw(g); tiles.push({ kind, m, t, w, h, calls: g.calls, svg: g.svg(w, h) });
  console.log(kind.padEnd(8), m.padEnd(5), 't ' + t.toFixed(1), 'n ' + play.k.n, 'paths ' + g.calls, proof ? 'proof ' + check(kind, seed, proof) + ' ' + JSON.stringify(proof).length : '');
}
let x = 0, y = 0, rowH = 0, W = 0; const put = []; tiles.forEach((q, i) => { if (i && i % cols === 0) (x = 0), (y += rowH + 8), (rowH = 0); put.push({ q, x, y }); x += q.w + 8; W = Math.max(W, x); rowH = Math.max(rowH, q.h); });
const out = await Promise.all(put.map(async ({ q, x, y }) => ({ input: await sharp(Buffer.from(q.svg), { density: 72 }).png().toBuffer(), left: x, top: y })));
const file = '/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/nightfall/' + flag('out', 'sheet') + '.png';
await sharp({ create: { width: W, height: y + rowH, channels: 3, background: '#dfe7f2' } }).composite(out).png().toFile(file); console.log(file, 'bad numbers', SvgCtx.bad);
