import * as A from './sim-det.mjs';
import zlib from 'node:zlib';
const X=A.Expedition;
// drive a battle with a denser army than the bot run: endless on the biggest map, strong towers, no selling
const mk=(id,mode)=>new X({id,hero:0,school:0,perks:{coins:3,stone:3,hearts:3,time:3},mode,week:0});
const hash=g=>JSON.stringify([g.cash,g.hp,g.score,g.kills,g.wave,g.mode,g.time,g.enemies.map(e=>[e.id,e.x,e.y,e.hp]),g.friends.map(f=>[f.id,f.x,f.y,f.hp]),g.shots.length]);
function drive(g,steps,peak){ let i=0,best=null; while(i<steps&&!g.over){ if(i%30===0){ const free=g.bases.findIndex(b=>!b); const v=[0,2,1,3,4,2,0,6,1,2][g.bases.filter(Boolean).length%10]; if(free>=0&&g.cash>=g.cost(v)&&!g.limited(v)) g.act('place',free,v); else for(const b of g.bases) if(b&&b.level<3&&g.cost(b.variant,b.level)<=g.cash){g.act('raise',b.index,b.level===2?b.index%2:0);break;} if(g.mode==='plan'&&g.bases.filter(Boolean).length>1)g.act('send'); if(g.available&&g.enemies.length<25&&g.bases.filter(Boolean).length>8)g.act('send'); }
  g.step(); i++; const n=g.enemies.length; if(peak&&(!best||n>best.n)) best={n,at:g.clock,ck:g.checkpoint&&g.endless?JSON.stringify(g.checkpoint()):null}; } return best; }
for(const [id,mode] of [[46,'endless'],[41,'endless'],[29,'endless']]){
  const g=mk(id,mode); const b=drive(g,60*600,true); const raw=b.ck; const z=zlib.deflateRawSync(raw).length;
  // resume from the peak checkpoint and compare against a second resume after 20 s: is resume exact?
  const r1=X.resume(JSON.parse(raw)), r2=X.resume(JSON.parse(raw)); for(let i=0;i<1200;i++){r1.step();r2.step();}
  const p=JSON.parse(raw);
  console.log(`${mode} map ${id} (${g.field.en}): reached wave ${g.wave}, peak enemies ${b.n}, checkpoint ${raw.length} B JSON, ${z} B deflated, resume deterministic ${hash(r1)===hash(r2)}`);
  if(id===46){ for(const k of ['enemies','friends','bases','shots','future','state']) console.log('   ',k,JSON.stringify(p[k]).length,'B',Array.isArray(p[k])?'n='+p[k].length:''); console.log('    enemy fields:',Object.keys(p.enemies[0]).join(',')); console.log('    friend fields:',Object.keys(p.friends[0]).join(',')); console.log('    base fields:',Object.keys(p.bases.find(Boolean)).join(',')); console.log('    shot fields:',Object.keys(p.shots[0]||{from:0,to:0,enemy:0,kind:0,time:0,duration:0,damage:0,radius:0,source:0}).join(',')); }
  // continue original from the same tick vs resumed copy
}
// does resume() continue exactly like the uninterrupted battle?
{ const g=mk(46,'endless'); drive(g,60*150,false); const c=JSON.parse(JSON.stringify(g.checkpoint())); const r=X.resume(c); let div=-1; for(let i=0;i<3600;i++){ g.step(); r.step(); if(hash(g)!==hash(r)){div=i;break;} } console.log('uninterrupted vs resumed after 60 s:',div<0?'bit-identical':'diverged at step '+div,'enemies',g.enemies.length); }
// stress: how many enemies can the sim hold?
{ const g=mk(47,'endless'); drive(g,60*60,false); for(const N of [60,150,300]){ while(g.enemies.length<N){ g.spawn({time:g.time,road:g.enemies.length%4,kind:['line','scout','guard','horse','standard'][g.enemies.length%5],wave:12}); const e=g.enemies.at(-1); e.d=(g.enemies.length*37)%1500; } const save=g.hp; let t=performance.now(); let n=0; for(let i=0;i<120;i++){ g.hp=20; g.step(); n++; } console.log('sim step with ~'+N+' enemies, '+g.friends.length+' friends, '+g.bases.filter(Boolean).length+' towers:',((performance.now()-t)/n*1000).toFixed(0),'us'); } }
