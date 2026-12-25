import { createWorld, stepWorld, boost, addBale } from '/home/games/online/games/rainbow-mower/src/sim/world.js';
import { RULES } from '/home/games/online/games/rainbow-mower/src/sim/rules/index.js';
import { ITEMS, MOWERS } from '/home/games/online/games/rainbow-mower/src/content.js';
import { useItem } from '/home/games/online/games/rainbow-mower/src/sim/items.js';
import { snapshotOf } from '/home/games/online/games/rainbow-mower/src/net/rules.js';
const slots = Array.from({length:8},(_, i)=>({seat:null,name:'b'+i,color:i,team:0,look:[0,i%6,0,0,0,0,0],bot:['gus','betty','lou','zippy','nigel','dot','oops','gus'][i],revenge:-1}));
for (const arena of ['acre','moat','lava']) {
  const w = createWorld({ id:1, mode:'rumble', rules:RULES.rumble, arena, size:'xl', seed:5, slots, opts:{skill:'gardener'} });
  const n = {}; let t0 = performance.now(), steps = 0, big = 0;
  while (!w.over && steps < 6000) {
    stepWorld(w, 1/30); steps++;
    if (steps % 2 === 0) big = Math.max(big, snapshotOf(w).length);
    for (const e of w.out) n[e.type + (e.type==='goose'||e.type==='gold'?e.state:'')] = (n[e.type+(e.type==='goose'||e.type==='gold'?e.state:'')]??0)+1;
    w.out = []; w.lawn.take();
    if (steps % 90 === 0) for (const m of w.mowers) { if (m.item) useItem(w, m); boost(w, m); }
  }
  console.log(arena, 'ms/step', ((performance.now()-t0)/steps).toFixed(3), 'snap', big, JSON.stringify(n));
  console.log(w.mowers.map(m=>m.name+':'+(w.lawn.share(m.value)*100).toFixed(1)+' r'+m.stat.rams+' h'+m.stat.hit+' b'+m.stat.bites).join(' '));
}
