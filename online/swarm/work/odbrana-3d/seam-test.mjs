import * as A from './sim-det.mjs';
const X=A.Expedition, cfg=(id,mode='story',hero=0)=>({id,hero,school:0,perks:{coins:3,stone:3,hearts:3,time:3},mode,week:0});
const hash=g=>JSON.stringify([g.cash,g.hp,g.score,g.kills,g.wave,g.mode,g.time,g.enemies.map(e=>[e.id,e.x,e.y,e.hp]),g.friends.map(f=>[f.id,f.x,f.y,f.hp]),g.shots.length]);
const build=(g,n)=>{for(let i=0;i<n;i++){const b=g.bases.findIndex(x=>!x);if(b<0)break;g.cash+=400;const v=[0,2,1,3,4][i%5];g.act('place',b,v);g.act('raise',b,0);}};
// 1. resume() continues exactly like the uninterrupted battle (full state, endless mode)
{ const g=new X(cfg(46,'endless')); build(g,9); g.act('send'); for(let i=0;i<60*25;i++)g.step(); const r=X.resume(JSON.parse(JSON.stringify(g.checkpoint()))); let div=-1; for(let i=0;i<60*40&&!g.over;i++){g.step();r.step();if(hash(g)!==hash(r)){div=i;break;}} console.log('1. resumed == uninterrupted for 40 s:',div<0?'bit-identical':'DIVERGED at '+div,'mode',g.mode,'enemies',g.enemies.length); }
// 2. two instances stepped in turns do not influence each other (versus = one sim per side)
{ const mk=(id)=>{const g=new X(cfg(id));build(g,6);g.act('send');return g;}; const a=mk(9),b=mk(9),c=mk(29); for(let i=0;i<60*40;i++){a.step();} for(let i=0;i<60*40;i++){b.step();c.step();} console.log('2. interleaved instances independent:',hash(a)===hash(b)); }
// 3. several heroes in one battle: extra role:'hero' friends work in the untouched step()
{ const g=new X(cfg(29)); build(g,5); const heroes=[g.hero]; for(let s=1;s<4;s++){const p=g.field.roads[s%g.field.roads.length].at(500+60*s);const h=g.addFriend('hero',p,p,0,null);h.seat=s;heroes.push(h);} g.act('send'); for(let i=0;i<60*30;i++){g.step(); if(i===200){const t=g.tap(g.field.roads[1].at(700)); g.direct(heroes[2],t);} } console.log('3. four heroes: alive',heroes.filter(h=>h.hp>0).length,'moved to order',A.dist(heroes[2],heroes[2].home)<120,'fighting',heroes.map(h=>+h.fighting).join('')); }
// 4. how weak or strong is solo balance: win rate with N times the starting gold is not tested here, only income
{ const g=new X(cfg(47)); const inc=g.field.waves.map((w,i)=>w.groups.reduce((s,[r,k,n])=>s+n*A.kinds[k].reward,0)); console.log('4. map 47 kill gold per wave:',inc.join(' '),'start',g.field.money); const g0=new X(cfg(0)); console.log('   map 0:',g0.field.waves.map(w=>w.groups.reduce((s,[r,k,n])=>s+n*A.kinds[k].reward,0)).join(' '),'start',g0.field.money); }
// 5. command validation: bad input must be refused, never throw
{ const g=new X(cfg(0)); let thrown=0,ok=0; const bad=[NaN,Infinity,-5,1e9,'x',null,undefined,{},[],1.5,-1]; const k=['place','raise','remove','send','target','rally','hero','aid','slide','skill','__proto__','constructor',''];
  for(const a of k)for(const b of bad)for(const c of bad)for(const d of [0,-1,NaN,'q',99]){try{if(g.act(a,b,c,d))ok++;}catch(e){thrown++; if(thrown<4)console.log('   throws:',a,String(b),String(c),String(d),e.message);}} console.log('5. fuzz of act():',bad.length**2*5*k.length,'calls, accepted',ok,'threw',thrown); }
// 6. a new map is one line of text
{ const lv=A.levels[0]; console.log('6. road control points of map 0:',lv.roads[0].dots.length,'samples, length',Math.round(lv.roads[0].length),'| waves[0]',JSON.stringify(lv.waves[0])); }
