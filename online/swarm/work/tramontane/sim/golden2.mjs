// Lifted track, bike and decor against the ORIGINAL code. Writes test/golden.json, recorded from the original.
import { cut } from '../lift/lift.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const G = '/home/games/online/games/tramontane/';
const { Track } = await import(G + 'src/sim/track.js'), { Bike } = await import(G + 'src/sim/bike.js'), { Obstacles } = await import(G + 'src/sim/obstacles.js'), { scatter } = await import(G + 'src/sim/decor.js');
const LIEUX = JSON.parse(readFileSync(new URL('./courses.json', import.meta.url)));
const BIKE = { empattement: 1.24, adherence: 1.1, accroche: 11, debattement: 0.3, enfoncement: 0.085, amorti: [4.6, 7.4], roulement: 0.05, horsPiste: 0.24, air: 0.006, pedale: 7, pedaleMax: 2.6, pedaleFin: 14.5, sprint: 4.4, sprintFin: 21.5, souffle: [4.5, 7.5], aide: [1.6, 5, 0.25, 2, 0.35], frein: 0.78, braquage: 2.6, reponse: 9.5, charge: 0.55, detente: [1.5, 3.2, 0.9], pompe: 6.5 };
const LV = { verte: { main: 0.4, suivi: 0.84, freinage: 1, bord: 1, choc: 13, arbre: 6.5 } };
const O = new Function('qc', 'Zf', 'Ze', `${cut('j', 1831, 1898).replace(/^  _ = new/, 'const _ = new').replace(/,\s*$/, ';')} const Qe0 = Qe;
 return (function () { const je = F, Pe = le, sn = Qe0, rn = ht, Qf = ce, _e = mt, lt = bt; { ${cut('m', 24437, 25110)} ${cut('m', 25111, 25620).replace(/,\s*$/, ';')} return { yx, wf, _x }; } })();`)(LIEUX, LV, BIKE);
const worker = new Function(cut('o', 1, 4852).replace(/^\(function\(\) \{/, '') + '\n return { G0, D0 };')();
const input = (i) => { const t = i / 60; return { tourner: Math.sin(t * 1.3) * 0.5, pedale: 1, frein: 0, elan: t % 5 > 4.3, sprint: t % 9 > 7 }; };
const golden = {}; let worst = 0;
for (const place of ['whistler', 'moab']) {
  const { sections, versant, relief, terrasses, vegetal } = LIEUX[place], def = { sections, versant, relief, terrasses, vegetal };
  const a = new O.yx(place), b = new Track(def);
  for (const k of ['x', 'z', 'y', 'h', 'k', 'demi', 'releve', 'pente']) for (let i = 0; i < a.n; i++) worst = Math.max(worst, Math.abs(a[k][i] - b[k][i]));
  const wt = new worker.D0(place), wd = worker.G0(wt); let t0 = performance.now(); const md = scatter(b); const tDecor = performance.now() - t0;
  let decor = 0;
  for (const k of Object.keys(wd)) { if (wd[k].length !== md[k].length) throw Error(k); wd[k].forEach((o, i) => { for (const f of ['x', 'z', 'y', 'r', 'h', 'rmax']) if (typeof o[f] === 'number') decor = Math.max(decor, Math.abs(o[f] - md[k][i][f])); }); }
  const od = structuredClone(wd); a.ajouterBosses(wd.rochers.filter((g) => g.genre === 2)); b.ajouterBosses(md.rochers.filter((g) => g.genre === 2));
  const p = new O.wf(a, new O._x(od), 'verte'), q = new Bike(b, new Obstacles(md), 'verte');
  p.poser(a.depart, 2.5); q.poser(b.depart, 2.5);
  const trace = []; let cpuA = 0, cpuB = 0;
  for (let i = 0; i < 60 * 40; i++) {
    let t = performance.now(); p.avancer(1 / 60, input(i)); cpuA += performance.now() - t; t = performance.now(); q.avancer(1 / 60, input(i)); cpuB += performance.now() - t;
    worst = Math.max(worst, Math.abs(p.x - q.x), Math.abs(p.y - q.y), Math.abs(p.z - q.z));
    if (i % 60 === 59) trace.push([p.s, p.lat, p.y, p.vitesse].map((v) => +v.toFixed(6)));
  }
  golden[place] = { def, length: a.longueur, decor: Object.fromEntries(Object.keys(wd).map((k) => [k, wd[k].length])), trace };
  console.log(place, 'decor diff', decor, 'items', Object.values(wd).reduce((n, v) => n + v.length, 0), 'scatter', tDecor.toFixed(0) + ' ms', '| cpu per bike second: original', (cpuA / 40).toFixed(1), 'ours', (cpuB / 40).toFixed(1), 'ms | crashes', q.vider().filter((e) => e.type === 'chute').length);
}
console.log('largest difference in track and ride', worst);
writeFileSync(G + 'test/golden.json', JSON.stringify(golden));
