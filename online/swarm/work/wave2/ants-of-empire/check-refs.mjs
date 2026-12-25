import { readFileSync } from 'node:fs';
const R = process.argv[2], F = readFileSync(R + '/index-Cm8bdb08.js', 'utf8').split('\n'), G = readFileSync(R + '/game-DLOMsln0.js', 'utf8').split('\n');
const want = { F: { tn: 1139, hn: 1941, Tn: 1962, Cn: 1369, en: 1041, Zr: 955, _r: 972, Jr: 1004, Xr: 1009, xe: 1422, on: 1443, Ne: 548, be: 528, Nr: 607, Vt: 1643, vt: 1619, sn: 1470, un: 1581, fn: 1702, pn: 1807, z: 701, Gr: 717, Or: 707, Ur: 708, _e: 671, He: 2732, Ye: 2664, zn: 2635, pe: 2648, Rr: 429, Br: 430, ke: 504, Et: 1050, Pt: 1051, zr: 289, rt: 290, ze: 291 },
  G: { Ao: 6227, tick: 6339, bind: 6497, keyDown: 6645, vs: 189, K: 170, gs: 84, ks: 542, Ms: 677, Ss: 774, zs: 1250, $s: 1441, Cs: 1495, As: 1645, Ps: 1669, Is: 1718, Fs: 1797, qe: 2939, _t: 2713, Vs: 2757, Gs: 2834, Ks: 2874, Zs: 3154, mo: 4824, eo: 3511, po: 4948, updateEye: 5036 } };
let bad = 0;
for (const [k, lines] of [['F', F], ['G', G]]) for (const [n, l] of Object.entries(want[k])) {
  const e = n.replace(/[$]/g, '\\$'), re = new RegExp('(function |class |const |let |^\\s+)' + e + '( = |\\(| \\{|$)');
  if (!re.test(lines[l - 1])) { bad++; const at = lines.findIndex((t) => re.test(t)) + 1; console.log(k, n, 'expected', l, 'found', at, '|', lines[l - 1].slice(0, 80)); }
}
console.log(bad ? bad + ' wrong' : 'all references correct');
