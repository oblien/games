// Evaluates only the reviewed, pure-data line ranges of the beautified 2D client inside an empty vm context.
import fs from 'node:fs'; import vm from 'node:vm';
const L = fs.readFileSync(process.argv[2],'utf8').split('\n');
const cut=(a,b)=>L.slice(a-1,b).join('\n');
const from=L.findIndex(l=>/^ var le = /.test(l)||/^ var le=/.test(l))+1;
const endQ=L.findIndex(l=>/^ var Ad = /.test(l));
const je=L.findIndex(l=>/^ var Je = /.test(l))+1;
const ca=L.findIndex(l=>/^ var Ca = \[/.test(l))+1, xr=L.findIndex(l=>/^ var Xr = /.test(l));
const c2=L.findIndex(l=>/^ Ca\.push\(/.test(l))+1, r1=L.findIndex(l=>/^ var R1 = new Map/.test(l));
let src=[cut(from,endQ),cut(je,je),cut(ca,xr),cut(c2,r1)].join('\n;\n');
const ctx=vm.createContext(Object.create(null));
vm.runInContext(src+'\n;globalThis.OUT=JSON.stringify({Q,Dt,Ca})',ctx,{timeout:2000});
const {Q,Dt,Ca}=JSON.parse(ctx.OUT);
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const path=p=>p.slice(1).reduce((s,q,i)=>s+d(p[i],q),0);
console.log('maps',Q.length,'books',Ca.map(x=>x[1]).join(' | '));
Q.forEach((m,i)=>{
  const st=m.stops, extra=
   m.mission==='caravan'?`cart=${path(st)|0}u`:
   m.mission==='letters'?`stop->exit=${st.map(s=>d(s,m.exit)|0).join('/')}`:
   m.mission==='scouts'?`tour=${path([m.start,...st,m.exit])|0}`:
   m.mission==='summit'?`campgap=${d(st[0],st[1])|0} toBoss=${d(st[0],st[2])|0}`:
   m.mission==='fires'?`tour=${path([m.start,...st])|0}`:`roads=${st.map(s=>d(s,m.exit)|0).join('/')}`;
  console.log(String(i+1).padStart(2),'B'+(1+(i/6|0)),m.mission.padEnd(8),m.place.padEnd(18),Dt[i].title[1].padEnd(24),(Dt[i].weather||'').padEnd(5),'night',m.night,'par',m.par,extra);
});
