import { createWorld, stepWorld, report, ram } from '/home/games/online/games/rainbow-mower/src/sim/world.js';
import { RULES } from '/home/games/online/games/rainbow-mower/src/sim/rules/index.js';
import { BALE_GRASS } from '/home/games/online/games/rainbow-mower/src/content.js';
const DT = 1/30;
const slots = [0,1].map((i) => ({ seat: 'p' + i, name: 'P' + i, color: i, team: 0, look: [0,0,0,0,0,0,0], bot: '', revenge: -1 }));
const w = createWorld({ id: 1, mode: 'rumble', rules: RULES.rumble, arena: 'greens', size: 'xl', seed: 3, slots, opts: {}, len: 180, t: 0 });
w.bubbles.fill(0); w.m.bubbleAt?.fill(1e9);
const [a, b] = w.mowers; 
const put = (m, x, z, yaw = 0) => Object.assign(m, { x, z, yaw, trail: [], last: { x, z, yaw }, goal: null, v: 0 });
const straight = (m, speed = 7) => (w) => report(w, m, { x: m.x + Math.sin(m.yaw) * speed * 0.075, z: m.z + Math.cos(m.yaw) * speed * 0.075, yaw: m.yaw, v: speed, epoch: m.epoch, lag: 0, sx: Math.sin(m.yaw), sz: Math.cos(m.yaw) });
function run(w, seconds, each, tag) { for (let k = 0; k < Math.round(seconds / DT); k++) { each?.(w); const cut = a.stat.cut, x = a.x; stepWorld(w, DT); if (tag && (a.stat.cut !== cut || Math.abs(a.x - x) > 1e-6)) console.log(tag, k, 't', w.t.toFixed(2), 'cut +', a.stat.cut - cut, 'dx', (a.x - x).toFixed(3), 'frenzy', a.frenzy.toFixed(2), 'air', a.air, 'stun', a.stun, 'goal', !!a.goal, w.out.map((e) => e.type).join()); w.out = []; } }
w.t = 1; a.combo = 0.99; put(a, -20, 5, Math.PI / 2);
run(w, 0.6, straight(a, 7));
put(b, a.x + 3, a.z, 0); b.pack = Array(10).fill(BALE_GRASS);
run(w, 0.5, straight(a, 7));
ram(w, b, a, 0);
a.goal = null;
run(w, 6, undefined, 'after');
console.log(a.frenzy, a.combo, a.flow, a.grace);
