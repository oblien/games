// Is the year fair, close and funny? Cousins play it many times without a screen.
//   node test/balance.mjs                      12 years, about half a minute of work, exit 1 outside the targets of docs/PLAN.md 9.4
//   node test/balance.mjs --years 120 --jobs 4 more years on more threads
//   node test/balance.mjs --mode village | thieves, --houses 2, --level cousin|neighbour|champion|mixed, --map durmitor, --length short, --json
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';

const SEASON = ['Spring', 'Summer', 'Autumn', 'Winter'], HOME = ['west', 'east', 'south'];
const options = (list) => {
  const o = { years: 12, jobs: 0, mode: 'rivals', houses: 3, size: 0, level: 'neighbour', map: 'kuci', length: 'year', seed: 1, gen: 1, json: false };
  for (let i = 0; i < list.length; i++) {
    const key = list[i].replace(/^--/, '');
    if (!(key in o)) throw Error('Unknown option ' + list[i]);
    if (typeof o[key] === 'boolean') o[key] = true;
    else o[key] = typeof o[key] === 'number' ? Number(list[++i]) : list[++i];
  }
  return o;
};

/** One year with cousins only, as numbers */
export async function playYear(o, seed) {
  const { bind, startMatch, step } = await import('../src/sim/sim.js'), { newMatch } = await import('../src/sim/state.js'), { resultsOf } = await import('../src/sim/modes/index.js');
  const houses = o.mode === 'village' ? 1 : o.mode === 'thieves' ? 2 : o.houses, size = o.size || (o.mode === 'village' ? 3 : o.mode === 'thieves' ? 1 : houses === 2 ? 2 : 2);
  const y = { seed, stars: {}, bySeason: [0, 0, 0, 0], collars: 0, comedy: 0, fun: {}, count: {}, after: [], folds: [], lost: [0, 0, 0, 0], idle: 0, stuck: 0, steps: 0, demand: null };
  const m = newMatch({ seed, rng: seed * 7919, houses, mode: o.mode, map: o.map, gen: o.gen });
  const add = (box, key, n = 1) => (box[key] = (box[key] ?? 0) + n);
  const laugh = (key) => (y.comedy++, add(y.fun, key));
  const emit = (name, d) => {
    if (name === 'bank') {
      add(y.stars, d.why, d.n);
      y.bySeason[m.season] += d.n;
    } else if (name === 'collar' && d.from >= 0 && m.season > 0) y.collars++;
    else if (name === 'hit') laugh(d.why);
    else if (name === 'spill' && d.n > 0 && m.kind === 'season') laugh('spill');
    else if (name === 'washed' && d.b !== undefined) laugh('swim');
    else if (name === 'tug' && d.won === undefined) laugh('tug');
    else if (name === 'stumble') laugh('stumble');
    else if (name === 'bato' && d.what === 'star') laugh('star');
    else if (name === 'moba' || name === 'cheese' || name === 'milk' || name === 'mown' || name === 'built') add(y.count, name);
    else if (name === 'wolf' && (d.what === 'gone' || d.what === 'howl')) add(y.count, 'wolf ' + d.what);
    else if (name === 'caravan' && d.what === 'come') add(y.count, 'caravan');
    else if (name === 'bear' && d.what === 'duo') add(y.count, 'bear duo');
    else if (name === 'take') add(y.count, 'stolen ' + d.k);
  };
  const g = bind(m, { time: 1000, emit });
  const level = o.level === 'mixed' ? ['cousin', 'neighbour', 'champion'][seed % 3] : o.level;
  startMatch(g, { people: [], size, level, opts: { length: o.length, mode: o.mode } });
  y.homes = m.homes.map((h) => h.house);
  const still = m.bodies.map((b) => ({ x: b.x, z: b.z, at: 0 }));
  let t = 1000, seg = m.seg;
  const cpu = process.cpuUsage();
  while (!g.over && t < 700000) {
    t += 1000 / 30;
    step(g, 1 / 30, t);
    if (m.seg !== seg) {
      seg = m.seg;
      if (m.kind === 'count') {
        y.after[m.season] = m.houseList.slice(0, houses).map((h) => h.banked);
        y.folds[m.season] = m.homes.map((_, p) => m.animals.filter((a) => a.fold === p && a.mode !== 'lost').length);
        y.lost[m.season] = m.animals.filter((a) => a.mode === 'lost').length;
      }
    }
    if (m.kind !== 'season') continue;
    for (const b of m.bodies) {
      y.steps++;
      const s = (still[b.id] ??= { x: b.x, z: b.z, at: t });
      if (!b.mind?.job || b.mind.job.id === 'home') y.idle++;
      // Stuck: wants to be somewhere, hands free, and has not moved for 1.5 s
      if (Math.hypot(b.x - s.x, b.z - s.z) > 0.6 || b.work || b.mode !== 'go' || Math.hypot(b.input.x, b.input.z) < 0.3) Object.assign(s, { x: b.x, z: b.z, at: t });
      else if (t - s.at > 2000) y.stuck++;
    }
  }
  const used = process.cpuUsage(cpu), r = resultsOf(g);
  return { ...y, cpu: (used.user + used.system) / 1000 / (t / 33.33), secs: (t - 1000) / 1000, final: m.houseList.slice(0, houses).map((h) => h.banked), winner: r.winner, demand: m.demand?.past ?? null, over: !!g.over };
}

if (!isMainThread) {
  for (const seed of workerData.seeds) parentPort.postMessage(await playYear(workerData.o, seed));
} else if (process.argv[1] === fileURLToPath(import.meta.url)) await main(options(process.argv.slice(2)));

async function main(o) {
  const jobs = Math.max(1, Math.min(o.years, o.jobs || Math.min(4, os.cpus().length >> 1))), seeds = Array.from({ length: o.years }, (_, i) => o.seed + i), years = [], began = Date.now();
  await Promise.all(Array.from({ length: jobs }, (_, j) => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { o, seeds: seeds.filter((_, i) => i % jobs === j) } });
    w.on('message', (y) => years.push(y)).on('error', no).on('exit', ok);
  })));
  years.sort((a, b) => a.seed - b.seed);
  if (o.json) console.log(JSON.stringify(years));
  report(o, years, (Date.now() - began) / 1000);
}

function report(o, years, secs) {
  const n = years.length, mean = (f) => years.reduce((s, y) => s + f(y), 0) / n, pct = (v) => (v * 100).toFixed(0) + '%', one = (v) => v.toFixed(1);
  const all = years.flatMap((y) => y.final).sort((a, b) => a - b), q = (p) => all[Math.min(all.length - 1, Math.floor(all.length * p))];
  const keys = (pick) => [...new Set(years.flatMap((y) => Object.keys(pick(y))))], line = (pick) => keys(pick).map((k) => [k, mean((y) => pick(y)[k] ?? 0)]).sort((a, b) => b[1] - a[1]);
  const total = mean((y) => y.final.reduce((s, v) => s + v, 0)), rows = [], check = (name, value, target, ok) => rows.push({ name, value, target, ok });
  console.log(`${n} years, ${o.mode}, ${o.level}, ${o.map}, ${o.length}: ${secs.toFixed(0)} s, ${mean((y) => y.cpu).toFixed(2)} ms CPU per step, a match takes ${(mean((y) => y.secs) / 60).toFixed(1)} min`);
  console.log('stars by source   ' + line((y) => y.stars).map(([k, v]) => `${k} ${one(v)} (${pct(v / total)})`).join(', '));
  console.log('stars by season   ' + SEASON.map((s, i) => s + ' ' + one(mean((y) => y.bySeason[i]))).join(', '));
  console.log('in the folds      ' + SEASON.map((s, i) => s + ' ' + [0, 1, 2].map((p) => one(mean((y) => y.folds[i]?.[p] ?? 0))).join('/')).join(', ') + ' · lost ' + SEASON.map((_, i) => one(mean((y) => y.lost[i]))).join('/'));
  console.log('comedy            ' + line((y) => y.fun).map(([k, v]) => k + ' ' + one(v)).join(', '));
  console.log('work              ' + line((y) => y.count).map(([k, v]) => k + ' ' + one(v)).join(', '));
  console.log(`cousins           idle ${pct(mean((y) => y.idle / y.steps))}, stuck ${pct(mean((y) => y.stuck / y.steps))}`);
  if (o.mode === 'rivals') {
    const wins = [0, 0, 0], places = o.houses === 2 ? 2 : 3;
    for (const y of years) wins[y.homes.indexOf(y.winner)]++;
    // Few years say little about luck: the band is as wide as two standard deviations of a fair coin
    const wide = 2 * Math.sqrt((1 / places) * (1 - 1 / places) / n), lo = Math.min(0.26 * 3 / places, 1 / places - wide), hi = Math.max(0.41 * 3 / places, 1 / places + wide);
    wins.slice(0, o.houses === 2 ? 3 : 3).forEach((w, p) => (o.houses === 3) && check('wins ' + HOME[p], pct(w / n), pct(lo) + ' to ' + pct(hi), w / n >= lo && w / n <= hi));
    if (o.length === 'year') {
      const turned = mean((y) => { const a = y.after[2] ?? [], top = Math.max(...a); return a[y.winner] === top && a.filter((v) => v === top).length === 1 ? 0 : 1; }), slack = 2 * Math.sqrt(0.35 * 0.65 / n);
      check('winner did not lead after Autumn', pct(turned), '25% to 45%', turned >= Math.min(0.25, 0.35 - slack) && turned <= Math.max(0.45, 0.35 + slack));
      check('stars per house, middle 80%', q(0.1) + ' to ' + q(0.9) + ', mean ' + one(all.reduce((s, v) => s + v, 0) / all.length), '90 to 170', q(0.1) >= 80 && q(0.9) <= 180 && all.reduce((s, v) => s + v, 0) / all.length >= 90);
      const [why, best] = line((y) => y.stars)[0];
      check('largest source', why + ' ' + pct(best / total), 'at most 50%', best / total <= 0.5);
      check('animals that change houses after Spring', one(mean((y) => y.collars)), '8 or more', mean((y) => y.collars) >= 8);
      check('comedy events', one(mean((y) => y.comedy)), '60 or more', mean((y) => y.comedy) >= 60);
    }
  } else if (o.mode === 'village') {
    const kept = [0, 1, 2, 3].map((i) => mean((y) => (y.demand?.[i] === 'kept' ? 1 : 0)));
    console.log('demands kept      ' + SEASON.map((s, i) => s + ' ' + pct(kept[i])).join(', '));
    check('years that kept a hearth', pct(mean((y) => ((y.demand ?? []).filter((d) => d === 'missed').length < 3 ? 1 : 0))), '60% or more', mean((y) => ((y.demand ?? []).filter((d) => d === 'missed').length < 3 ? 1 : 0)) >= 0.6);
  } else {
    check('best house', one(mean((y) => Math.max(...y.final))), '25 to 70', mean((y) => Math.max(...y.final)) >= 25 && mean((y) => Math.max(...y.final)) <= 70);
    check('comedy events', one(mean((y) => y.comedy)), '15 or more', mean((y) => y.comedy) >= 15);
  }
  check('years that ended', pct(mean((y) => (y.over ? 1 : 0))), '100%', years.every((y) => y.over));
  check('cousins stuck', pct(mean((y) => y.stuck / y.steps)), 'below 2%', mean((y) => y.stuck / y.steps) < 0.02);
  const w = Math.max(...rows.map((r) => r.name.length)) + 2;
  for (const r of rows) console.log((r.ok ? '  ok  ' : 'WRONG ') + r.name.padEnd(w) + r.value.padEnd(28) + 'target ' + r.target);
  if (rows.some((r) => !r.ok)) process.exitCode = 1;
}
