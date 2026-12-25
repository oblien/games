// The lifted track and bike against the original code, number by number.
import { cut, W } from '../lift/lift.mjs';
import { readFileSync } from 'node:fs';
import { Track } from '/home/games/online/games/tramontane/src/sim/track.js';
import { Bike } from '/home/games/online/games/tramontane/src/sim/bike.js';
import { Obstacles } from '/home/games/online/games/tramontane/src/sim/obstacles.js';
const LIEUX = JSON.parse(readFileSync(new URL('./courses.json', import.meta.url)));
const jeu = cut('j', 1831, 1915).replace(/^\s*_ = new Uint8Array\(512\);/m, 'const _ = new Uint8Array(512);');
const original = new Function('qc', 'Zf', 'Ze', `${cut('j', 1831, 1898).replace(/^  _ = new/, 'const _ = new').replace(/,\s*$/, ';')}
 const Qe0 = Qe;
 return (function () { const je = F, Pe = le, sn = Qe0, rn = ht, Qf = ce, _e = mt, lt = bt; { ${cut('m', 24437, 25110).replace('const Qe = 0.5', 'const Qe = 0.5')} ${cut('m', 25111, 25620).replace(/,\s*$/, ';')} return { yx, wf, _x }; } })();`);
const BIKE = { empattement: 1.24, adherence: 1.1, accroche: 11, debattement: 0.3, enfoncement: 0.085, amorti: [4.6, 7.4], roulement: 0.05, horsPiste: 0.24, air: 0.006, pedale: 7, pedaleMax: 2.6, pedaleFin: 14.5, sprint: 4.4, sprintFin: 21.5, souffle: [4.5, 7.5], aide: [1.6, 5, 0.25, 2, 0.35], frein: 0.78, braquage: 2.6, reponse: 9.5, charge: 0.55, detente: [1.5, 3.2, 0.9], pompe: 6.5 };
const LV = { verte: { main: 0.4, suivi: 0.84, freinage: 1, bord: 1, choc: 13, arbre: 6.5 } };
const O = original(LIEUX, LV, BIKE);
let worst = 0;
for (const place of ['whistler', 'moab']) {
  const a = new O.yx(place), b = new Track(LIEUX[place]);
  for (const k of ['x', 'z', 'y', 'h', 'k', 'demi', 'releve', 'pente']) for (let i = 0; i < a.n; i++) worst = Math.max(worst, Math.abs(a[k][i] - b[k][i]));
  const p = new O.wf(a, null, 'verte'), q = new Bike(b, null, 'verte');
  p.poser(a.depart, 2.5); q.poser(b.depart, 2.5);
  let t0 = performance.now(), jumps = 0;
  for (let i = 0; i < 60 * 40; i++) { const t = i / 60, u = { tourner: Math.sin(t * 1.3) * 0.5, pedale: 1, frein: 0, elan: t % 5 > 4.3, sprint: t % 9 > 7 }; p.avancer(1 / 60, u); }
  const cpu = performance.now() - t0;
  for (let i = 0; i < 60 * 40; i++) { const t = i / 60, u = { tourner: Math.sin(t * 1.3) * 0.5, pedale: 1, frein: 0, elan: t % 5 > 4.3, sprint: t % 9 > 7 }; q.avancer(1 / 60, u); for (const e of q.vider()) if (e.type === 'detente') jumps++; }
  worst = Math.max(worst, Math.abs(p.x - q.x), Math.abs(p.y - q.y), Math.abs(p.z - q.z), Math.abs(p.vx - q.vx));
  console.log(place, 'after 40 s: s', p.s.toFixed(3), q.s.toFixed(3), 'speed', p.vitesse.toFixed(3), q.vitesse.toFixed(3), 'jumps', jumps, 'cpu per bike second', (cpu / 40).toFixed(2), 'ms');
}
console.log('largest difference', worst);
