import { readFileSync } from 'node:fs';
const src = readFileSync('/tmp/claude-0/s/473610495019/scratchpad/work/rt-calc.mjs','utf8');
const grab = (a,b)=>src.slice(src.indexOf(a), src.indexOf(b));
const { cls, V, maps } = new Function(grab('const cls','const size') + grab('const maps','for (const [m, zs]') + 'return {cls,V,maps}')();
const tri={T:350,S:600,M:900,L:1400,H:3200};
// filler rule: 6 reserved filler slots per zone (36/map) top every archetype up to >=4 per map in >=2 zones, and >=3 in the open zones
const openSets={2:[[0,1],[0,2],[0,3],[3,4],[3,5],[1,4],[2,5]],3:[[0,1,2],[0,1,3],[0,2,3],[3,4,5],[1,3,4],[2,3,5]],4:[[0,1,2,3],[0,1,3,4],[0,2,3,5],[0,3,4,5]],5:[[0,1,2,3,4],[0,1,2,3,5],[0,1,3,4,5],[0,2,3,4,5]],6:[[0,1,2,3,4,5]]};
for (const [m,zs] of Object.entries(maps)) {
  const per=Object.values(zs).map(vs=>{const a={};for(const [v,k] of Object.entries(vs))for(const [p,q] of Object.entries(V[v]))a[p]=(a[p]||0)+q*k;return a;});
  const need=(idx,min)=>Object.keys(cls).reduce((s,p)=>{const n=idx.reduce((t,i)=>t+(per[i][p]||0),0);return s+Math.max(0,min-n);},0);
  let tot=0,t=0;for(const a of per)for(const [p,q] of Object.entries(a)){tot+=q;t+=q*tri[cls[p]];}
  console.log(m,'base',tot,'fillers for >=4 on full map:',need([0,1,2,3,4,5],4),'=>',tot+need([0,1,2,3,4,5],4),'| tris LOD0 whole map',Math.round(t/1000)+'k');
  for (const k of [2,3,4,5]) console.log('  open',k,'zones: props',openSets[k].map(s=>s.reduce((x,i)=>x+Object.values(per[i]).reduce((a,b)=>a+b),0)).join('/'),' distinct archetypes with >=3:',openSets[k].map(s=>Object.keys(cls).filter(p=>s.reduce((x,i)=>x+(per[i][p]||0),0)>=3).length).join('/'),' fillers to reach 3 for those present:',openSets[k].map(s=>Object.keys(cls).reduce((x,p)=>{const n=s.reduce((y,i)=>y+(per[i][p]||0),0);return x+(n&&n<3?3-n:0);},0)).join('/'));
}
// blasters, fixed so only Tiny can go down in one pull
const D={Tiny:50,Small:75,Medium:100,Large:150,Huge:200,Cat:75}, acc={Tiny:.35,Small:.42,Medium:.5,Large:.7,Huge:.85,Cat:.35};
const G={Drizzler:{d:25,cad:.3,tank:8,rel:1.5},Splosher:{d:70,cad:.8,tank:4,rel:1.8,f:.7},LongDrop:{d:70,cad:.95,tank:4,rel:1.8}};
for (const [g,w] of Object.entries(G)) console.log(g.padEnd(9), Object.keys(D).map(c=>{let tt=0,N=30000;for(let k=0;k<N;k++){let s=0,t=0,a=w.tank;for(;;){if(Math.random()<acc[c])s+=w.d*(w.f||1);a--;if(s>=D[c]-1e-9)break;t+=w.cad;if(!a){t+=w.rel;a=w.tank;}if(t>60)break;}tt+=t;}return c+' '+(tt/N).toFixed(1)+'s';}).join('  '),'| pulls if all hit',Object.values(D).map(d=>Math.ceil(d/w.d)).join('/'));
// Night Shift clock
for (const [who,base,grow] of [['typical',13,2.0],['good',9,1.4]]) { let clock=90,log=[]; for(let n=1;n<=12;n++){const h=Math.min(2+n,8),f=base+grow*(n-1);let ok=true;for(let i=0;i<h;i++){clock-=f;if(clock<=0){ok=false;break;}clock+=12;}if(!ok){log.push('out in shift '+n);break;}clock=Math.min(clock+15,120);log.push(n+':'+Math.round(clock));}console.log('Night Shift',who,log.join(' '));}
// auto-whistle count in a 150 s hunt: every 30 s until 90 left, 20 s until 40 left, 12 s after
let left=150,c=0,n=[];while(left>0){const gap=left>90?30:left>40?20:12;left-=gap;if(left>0){c++;n.push(left);}}console.log('auto whistles at',n.join(','),'=',c);
