import { K, fight, ACC } from './balance.mjs';
let S=7; const rnd=()=>{S=(S*1664525+1013904223)>>>0; return S/4294967296}; const C=Object.keys(K); const pick=()=>C[(rnd()*5)|0];
// hand edits after the first run
Object.assign(K.warrior,{hp:2150}); K.warrior.st.d=[32,32,52]; K.warrior.sm.d=150; K.warrior.bg.d=62; K.warrior.ult.m=1.4;
Object.assign(K.shaman,{hp:1900}); K.shaman.st.d=[31]; K.shaman.sm.d=120; K.shaman.sm.kb=6; K.shaman.bg.d=190; K.shaman.bg.h=100; K.shaman.ult.storm=34;
Object.assign(K.rogue,{hp:1800}); K.rogue.st.d=[23]; K.rogue.sm.d=190; K.rogue.ult.m=1.45;
Object.assign(K.mage,{hp:1700}); K.mage.st.d=[38]; K.mage.st.sp=.6; K.mage.sm.d=140; K.mage.mk.cd=7; K.mage.bg.brk=180; K.mage.ult.met=210;
Object.assign(K.paladin,{hp:2150}); K.paladin.st.d=[40,40,66]; K.paladin.sm.d=170; K.paladin.bg.h=340; K.paladin.da.stun=.5; K.paladin.ult.m=1.3; K.paladin.ult.leech=.25;
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)]|0;
function sweep(nd,nt,full){ const w={},g={},dw={},dg={},dur=[],T=[]; const M={}; for(const a of C){M[a]={}; for(const b of C){ let x=0; for(let i=0;i<nd;i++){ const r=i%2?fight([a],[b]):fight([b],[a]); const v=(i%2?r.w===0:r.w===1)?1:r.w<0?.5:0; x+=v; dur.push(r.t);} M[a][b]=x/nd; if(a!==b){dw[a]=(dw[a]||0)+x; dg[a]=(dg[a]||0)+nd;} } }
 const st={hush:0,pop:0,fpop:0,ult:0,chk:0}; let alive=0; for(let i=0;i<nt;i++){ const A=[pick(),pick(),pick()],B=[pick(),pick(),pick()]; const r=fight(A,B); T.push(r.t); r.U.forEach(u=>{for(const k in st) st[k]+=u.st[k]/nt}); [[A,0],[B,1]].forEach(([X,s])=>X.forEach(c=>{g[c]=(g[c]||0)+1; w[c]=(w[c]||0)+(r.w===s?1:0)})); }
 return {d:Object.fromEntries(C.map(c=>[c,dw[c]/dg[c]])),t:Object.fromEntries(C.map(c=>[c,w[c]/g[c]])),dur:[.1,.5,.9].map(p=>q(dur,p)),T:[.1,.5,.9].map(p=>q(T,p)),M,st}; }
const f=o=>C.map(c=>c+' '+Math.round(o[c]*100)).join(', ');
for(let it=0;it<5;it++){ const r=sweep(24,220); console.log('it'+it,'hp',C.map(c=>Math.round(K[c].hp)).join('/'),'| duel',f(r.d),r.dur.join('/')+'s | 3v3',f(r.t),r.T.join('/')+'s'); for(const c of C){ const x=.5*r.d[c]+.5*r.t[c]; K[c].hp*=1+.32*(.5-x); } }
for(const c of C) K[c].hp=Math.round(K[c].hp/50)*50;
const r=sweep(80,700); console.log('FINAL hp',C.map(c=>c+' '+K[c].hp).join(', ')); console.log('duel',f(r.d),'p10/50/90',r.dur.join('/')); console.log('3v3',f(r.t),'p10/50/90',r.T.join('/')); console.log('per 3v3 round',Object.entries(r.st).map(([k,v])=>k+' '+v.toFixed(1)).join(' ')); for(const a of C) console.log(a.padEnd(8),C.map(b=>String(Math.round(r.M[a][b]*100)).padStart(3)).join(' '));

console.log('strike share of damage',Math.round(ACC.strike/ACC.all*100)+'%'); console.log(JSON.stringify(Object.fromEntries(C.map(c=>[c,K[c].hp]))));
// fixed, rounded table that goes into the design; no more tuning
const HP={warrior:2150,shaman:1900,rogue:1800,mage:1750,paladin:2150}; if(process.argv[2]) Object.assign(HP,JSON.parse(process.argv[2])); for(const c of C) K[c].hp=HP[c]; const z=sweep(80,900); console.log('TABLE duel',f(z.d),z.dur.join('/'),'| 3v3',f(z.t),z.T.join('/'),'|',Object.entries(z.st).map(([k,v])=>k+' '+v.toFixed(1)).join(' '));