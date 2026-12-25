import * as A from './sim.mjs'; import * as B from './sim-det.mjs';
import { createRequire } from 'node:module'; const require=createRequire(import.meta.url);
const {play,L}=require('./sim-test.cjs');
const hash=g=>JSON.stringify([g.cash,g.hp,g.score,g.kills,g.wave,g.mode,g.time,g.enemies.map(e=>[e.id,e.x,e.y,e.hp]),g.friends.map(f=>[f.id,f.x,f.y,f.hp])]);
const brief=g=>[g.mode,g.hp,g.score,g.kills,g.cash].join('/');
let sameExtract=0,bitSame=0,briefSame=0,imposs=0,first=[]; let padsSame=0;
let tA=0,tB=0,n=0;
for(const lv of L.levels){
  const cfg={id:lv.id,hero:lv.id%4,school:lv.id%3,perks:{coins:2,stone:2,hearts:2,time:2},mode:'story',week:0};
  const r=play(cfg), snap=r.g.snapshot();
  let t=performance.now(); const a=A.Expedition.replay(snap); tA+=performance.now()-t; if(hash(a)===hash(r.g)) sameExtract++;
  padsSame+=JSON.stringify(A.levels[lv.id].sites)===JSON.stringify(B.levels[lv.id].sites)?1:0;
  try{ t=performance.now(); const b=B.Expedition.replay(snap); tB+=performance.now()-t; if(hash(b)===hash(a)) bitSame++; if(brief(b)===brief(a)) briefSame++; else first.push(lv.id+': '+brief(a)+' vs '+brief(b)); }catch(e){ imposs++; first.push(lv.id+': '+e.message+' (orig '+brief(a)+')'); }
  n+=r.steps;
}
console.log('extracted module == full bundle:',sameExtract+'/48','| pads identical with exact math:',padsSame+'/48');
console.log('exact-math replay of the same commands: bit-identical',bitSame+'/48','same score/hp/kills',briefSame+'/48','rejected command',imposs);
console.log(first.slice(0,14).join('\n'));
console.log('replay cost: original',(tA/n*1000).toFixed(1),'us/step; exact-math',(tB/n*1000).toFixed(1),'us/step');
// checkpoint sizes, endless mode late waves
const {Expedition:X}=A; const e=play({id:46,hero:0,school:0,perks:{coins:2,stone:2,hearts:2,time:2},mode:'endless',week:0},{maxT:420});
let peak=0,atE=0; const g=X.resume(JSON.parse(JSON.stringify(e.g.checkpoint()))); 
const full=JSON.stringify(e.g.checkpoint()); console.log('endless map 46: wave',e.g.wave,'mode',e.g.mode,'enemies now',e.g.enemies.length,'max',e.maxE,'friends',e.maxF,'full checkpoint JSON',full.length,'B');
const parts=JSON.parse(full); for(const k of Object.keys(parts)) console.log('  ',k,JSON.stringify(parts[k]).length,'B',Array.isArray(parts[k])?'n='+parts[k].length:'');
const one=parts.enemies[0]; console.log('enemy fields',one?Object.keys(one).join(','):'-'); console.log('friend fields',Object.keys(parts.friends[0]).join(',')); console.log('base fields',Object.keys(parts.bases.find(Boolean)).join(',')); console.log('future item',JSON.stringify(parts.future[0]));
