import { fakeView, Rigs, core } from './soft.mjs';
import * as P from '/home/games/online/games/odbrana-3d/src/view/actors/people.js';
P.useMatrix(core.De);
const v = fakeView(), R = new Rigs(v);
P.HEROES.forEach((h, i) => R.add('hero:' + i, 15, h));
R.add('fighter', 15, P.fighter); R.add('archer', 15, P.archer); R.add('costume', 1, P.costume);
for (const [k, i] of R.kinds) console.log(k, i.triangles);
