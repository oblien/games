import {run,CFG} from './turf-sim2.mjs';
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))]},f=(v,d=1)=>v.toFixed(d);
const sizes={2:[48,36,[[0,-10,5,3]],[[0,0]]],4:[60,44,[[-13,8,5,3.5],[13,-8,5,3.5]],[[0,0]]],8:[76,56,[[-18,12,6,4],[18,-12,6,4]],[[-11,-10],[11,10]]]};
function rep(name,n,cfg,K,smart){const[w,h,ponds,stalls]=sizes[n];const o={first:[],sales:[],coins:[],picks:[],rams:[],lost:[],big:[],lp:[],fz:[],top:[],gap:[],last:[],lc:[],half:0,sh:[],msg:[],save:[]};const byStyle=Array.from({length:n},()=>[]);
 for(let s=0;s<K;s++){const r=run({w,h,n,ponds,stalls,seed:s*91+n,cfg,smart});const p=r.pct.slice(1),so=[...p].sort((a,b)=>b-a);p.forEach((v,i)=>byStyle[i].push(v));o.top.push(so[0]);o.gap.push(so[0]-so[1]);o.last.push(so[n-1]);o.sh.push(r.stats.loopCells/r.stats.cells);o.msg.push(Math.max(...r.stats.msgs));o.save.push(Math.max(...r.stats.save));
  for(const m of r.M){o.first.push(m.st.first||cfg.T);o.sales.push(m.st.sales);o.coins.push(m.coins);o.picks.push(m.pk);o.rams.push(m.st.rams);o.lost.push(m.st.lost);o.big.push(m.st.big||0);o.lp.push(m.st.loops);o.fz.push(m.st.fz)}
  const L=r.stats.lead;let c=0;for(let i=1;i<L.length;i++)if(L[i]!==L[i-1])c++;o.lc.push(c);if(L[Math.floor(L.length/2)]===p.indexOf(so[0])+1)o.half++}
 console.log(`${name} n=${n} T=${cfg.T}: first sale ${f(q(o.first,.5),0)}s sales ${f(avg(o.sales))} coins ${f(avg(o.coins),0)} picks ${f(avg(o.picks))} rams ${f(avg(o.rams))} lost ${f(avg(o.lost),0)} bigLoops ${f(avg(o.big))}/${f(avg(o.lp),0)} share ${f(100*avg(o.sh),0)}% frenzy ${f(avg(o.fz))} | win ${f(100*avg(o.top),0)}% gap ${f(100*avg(o.gap))} last ${f(100*avg(o.last))}% leadchg ${f(avg(o.lc))} half-leader wins ${o.half}/${K} | msgMax ${Math.max(...o.msg)} saveMax ${Math.max(...o.save)}`);
 return byStyle.map(avg)}
const base={...CFG,clip:70,thr:[100,220,360,520,700,900,1120],fill:22,prot:4,ram:.35,ramScale:.04,freshFrac:.5,loopCap:.1};
rep('tuned',8,base,8);rep('tuned',4,base,10);
rep('duel-old',2,{...base,T:90,freshFrac:0,goldAt:[35],rush:20},16);
rep('duel   ',2,{...base,T:90,goldAt:[35],rush:20,loopCap:.08},16);
rep('duel60%',2,{...base,T:90,goldAt:[35],rush:20,loopCap:.06,freshFrac:.6},16);
const st=['mower','mower','looper','looper','bully','bully','mixed','mixed'];const mp={mower:{loop:0,ram:.1},looper:{loop:.75,ram:.1},bully:{loop:.1,ram:1.5},mixed:{loop:.35,ram:.5}};
const res=rep('styles',8,base,14,st.map(k=>mp[k]));const g={};res.forEach((v,i)=>(g[st[i]]??=[]).push(v));for(const k in g)console.log('   style',k,f(100*avg(g[k]))+'% of lawn on average');
