import { readFileSync } from 'node:fs';
const src = readFileSync('/tmp/claude-0/s/473610495019/scratchpad/work/rt-calc.mjs','utf8');
const grab = (a,b)=>src.slice(src.indexOf(a), src.indexOf(b));
const { cls, V, maps } = new Function(grab('const cls','const size') + grab('const maps','for (const [m, zs]') + 'return {cls,V,maps}')();
const count = (m)=>{const a={};for(const vs of Object.values(maps[m]))for(const [v,k] of Object.entries(vs))for(const [p,q] of Object.entries(V[v]))a[p]=(a[p]||0)+q*k;return a;};
const M=count('market'),W=count('village');
let tm=0,tw=0; for(const p of Object.keys(cls)){const m=Math.max(4,M[p]||0),w=Math.max(4,W[p]||0);tm+=m;tw+=w;console.log(cls[p],p.padEnd(9),m,w,(m-(M[p]||0)?'+'+(m-M[p])+'m ':'')+(w-(W[p]||0)?'+'+(w-W[p])+'v':''));}
console.log('totals',tm,tw);
const c={};for(const p of Object.keys(cls)){(c[cls[p]]??=[0,0]);c[cls[p]][0]+=Math.max(4,M[p]);c[cls[p]][1]+=Math.max(4,W[p]);}console.log(JSON.stringify(c));
