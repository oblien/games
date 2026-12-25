// Bodies and paints.
// Original code. The number above each piece is its line in the captured simulation.js.
import { BODIES } from './skip.js';

// 858
var PAINTS = [
    { id: `paint.red`, kind: `paint`, name: `Red`, color: `#dd2a1b`, panel: 0 },
    { id: `paint.orange`, kind: `paint`, name: `Orange`, color: `#ff8420`, panel: 11 },
    { id: `paint.blue`, kind: `paint`, name: `Blue`, color: `#2475ea`, panel: 3 },
    { id: `paint.yellow`, kind: `paint`, name: `Yellow`, color: `#f5c211`, panel: 1 },
    { id: `paint.teal`, kind: `paint`, name: `Teal`, color: `#13ab93`, panel: 0 },
    { id: `paint.bone`, kind: `paint`, name: `White`, color: `#eae6dc`, panel: 3 },
    { id: `paint.purple`, kind: `paint`, name: `Purple`, color: `#a722cf`, panel: 13 },
    { id: `paint.lime`, kind: `paint`, name: `Lime`, color: `#93c91f`, panel: 11 },
    { id: `paint.pink`, kind: `paint`, name: `Pink`, color: `#ff7fb0`, panel: 11 },
    { id: `paint.sky`, kind: `paint`, name: `Sky blue`, color: `#39c8f2`, panel: 0 },
    { id: `paint.rust`, kind: `paint`, name: `Brown`, color: `#6b3517`, panel: 12 },
    { id: `paint.tar`, kind: `paint`, name: `Black`, color: `#3d3f45`, panel: 11 },
  ];
// 872
var il = (e, t) => e.findIndex((e) => e.id === t);
// 873
var al = (e, t) => ((e % t) + t) % t;
// 874
var bodyOf = (e) => BODIES[al(e, BODIES.length)];
// 875
var paintOf = (e) => PAINTS[al(e, PAINTS.length)];
// 876
var HALF_WIDTH = 0.95;
// 877
var HALF_LENGTH = 2.2;
// 878
var ul = 1.35;
// 879
var dl = 6;
// 880
var eu = 0.07;
// 881
var tu = 21;
// 882
var nu = 2;
// 883
var ru = 4;

export { HALF_LENGTH, HALF_WIDTH, PAINTS, bodyOf, dl, eu, il, nu, paintOf, ru, tu, ul };
