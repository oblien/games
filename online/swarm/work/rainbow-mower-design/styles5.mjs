import {run,CFG} from './turf-sim5.mjs';
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,base={...CFG,clip:70,thr:[110,250,420,620,850,1110,1400],fill:30,loopPay:.5,zoom:3,prot:4,ram:.35,ramScale:.04,freshFrac:.5,loopCap:.1,rentAt:[60,120],rent:12,goldAt:[40,125]};
const mp={mower:{loop:0,ram:.1},looper:{loop:.8,ram:.1},bully:{loop:.1,ram:2.5},mixed:{loop:.35,ram:.6}},st=['mower','looper','bully','mixed','mower','looper','bully','mixed'],g={},pk=[],fz=[],bl=[],wins={},tr=[];let n=0;
const t0=Date.now();for(let s=0;s<14&&Date.now()-t0<85000;s++){const r=run({w:76,h:56,n:8,ponds:[[-18,12,6,4],[18,-12,6,4]],stalls:[[-11,-10],[11,10]],seed:s*131+3,cfg:base,smart:st.map(k=>mp[k])});n++;const p=r.pct.slice(1);p.forEach((v,i)=>(g[st[i]]??=[]).push(v));const w=st[p.indexOf(Math.max(...p))];wins[w]=(wins[w]||0)+1;for(const m of r.M){pk.push(m.pk);fz.push(m.st.fz);bl.push(m.st.big||0);if(m.id===2||m.id===6)tr.push([m.st.tries||0,m.st.big||0])}}
console.log('styles over',n,'matches:',Object.entries(g).map(([k,v])=>k+' '+(100*avg(v)).toFixed(1)+'% wins '+(wins[k]||0)).join(' | '),'| picks',avg(pk).toFixed(1),'frenzy',avg(fz).toFixed(2),'big loops',avg(bl).toFixed(1));

console.log('looper: ring attempts',avg(tr.map(x=>x[0])).toFixed(1),'big claims',avg(tr.map(x=>x[1])).toFixed(1));
