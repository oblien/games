// node tune.mjs '<js>' duels trios from   js runs with C = CLASSES, A = ABILITIES, M = MARKS, R = rules
import * as R from '/home/games/online/games/claudecraft-arena/src/data/rules.js';
import { ABILITIES as A } from '/home/games/online/games/claudecraft-arena/src/data/abilities.js';
import { CLASSES as C, TEAM_HEALTH as T } from '/home/games/online/games/claudecraft-arena/src/data/classes.js';
import { MARKS as M } from '/home/games/online/games/claudecraft-arena/src/data/marks.js';
import { duels, table, trios } from '/home/games/online/games/claudecraft-arena/test/helpers/sweep.mjs';
const [js = '', n = 24, m = 60, from = 1, label = ''] = process.argv.slice(2);
(0, eval)('(C, A, M, R, T) => {' + js + '}')(C, A, M, R, T);
let out = '=== ' + label + ' ' + js + '\n';
if (+n) { const d = duels(+n, 'gladiator', +from); out += 'DUELS ' + table(d) + ' | median ' + d.median.toFixed(0) + ' longest ' + d.longest.toFixed(0) + ' strikes ' + Math.round(d.strikes * 100) + '%\n  ' + Object.entries(d.pairs).map(([k, v]) => k.replace(/(\w)\w+ > (\w)\w+/, '$1>$2') + ' ' + Math.round(v * 100)).join('  ') + '\n'; }
if (+m) { const r = trios(+m, 'gladiator', +from); out += '3v3   ' + table(r) + ' | median ' + r.median.toFixed(0) + ' longest ' + r.longest.toFixed(0) + ' strikes ' + Math.round(r.strikes * 100) + '%\n'; }
console.log(out);
