// exact numbers from docs/DESIGN.md sections 2.1 to 2.6
import {run,CFG} from './turf-sim4.mjs';
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,q=(a,p)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*p))]},f=(v,d=1)=>v.toFixed(d);
const base={...CFG,clip:70,thr:[110,250,420,620,850,1110,1400],fill:30,loopPay:.5,zoom:3,prot:4,ram:.35,ramScale:.04,freshS:12,freshFrac:.5,loopCap:.1};
const sizes={6:[68,50,[[-16,10,5,4],[16,-10,5,4]],[[-9,-9],[9,9]],8],8:[76,56,[[-18,12,6,4],[18,-12,6,4]],[[-11,-10],[11,10]],12]};
const T0=Date.now();
for(const n of [8,6]){const[w,h,ponds,stalls,K]=sizes[n];const o={first:[],sales:[],pk:[],rams:[],lost:[],fz:[],gap:[],top:[],last:[],lc:[],msg:[],med:[],save:[],cps:[],maxL:[],n4:0,half:0,done:0};
 for(let s=0;s<K&&Date.now()-T0<(n===8?70000:105000);s++){const r=run({w,h,n,ponds,stalls,seed:s*173+n*5,cfg:base});o.done++;const p=r.pct.slice(1),so=[...p].sort((a,b)=>b-a);o.gap.push(so[0]-so[1]);o.top.push(so[0]);o.last.push(so[n-1]);o.msg.push(Math.max(...r.stats.msgs));o.med.push(q(r.stats.msgs,.5));o.save.push(Math.max(...r.stats.save));o.cps.push(r.stats.cells/180);
  const L=r.stats.lead;let c=0;for(let i=1;i<L.length;i++)if(L[i]!==L[i-1])c++;o.lc.push(c);if(L[17]===p.indexOf(so[0])+1)o.half++;const ml=Math.max(...r.M.map(m=>m.st.maxLoop));o.maxL.push(ml);if(ml>.04)o.n4++;
  for(const m of r.M){o.first.push(m.st.first||180);o.sales.push(m.st.sales);o.pk.push(m.pk);o.rams.push(m.st.rams);o.lost.push(m.st.lost);o.fz.push(m.st.fz)}}
 console.log(`FINAL n=${n} matches ${o.done}: first sale ${f(q(o.first,.5),0)}s sales ${f(avg(o.sales))} picks ${f(avg(o.pk))} rams ${f(avg(o.rams))} lost ${f(avg(o.lost))} frenzy ${f(avg(o.fz),2)} | win ${f(100*avg(o.top))}% gap ${f(100*avg(o.gap))} last ${f(100*avg(o.last))}% lead changes ${f(avg(o.lc))} half-time leader wins ${o.half}/${o.done} | largest loop per match ${f(100*avg(o.maxL))}% (matches with one over 4%: ${o.n4}/${o.done}) | cells/s ${f(avg(o.cps),0)} msg median ${f(avg(o.med),0)}B peak ${Math.max(...o.msg)}B checkpoint ${Math.max(...o.save)}B`)}
