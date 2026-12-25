import fs from 'node:fs'; const {A,C}=JSON.parse(fs.readFileSync('dump.json','utf8'));
const std=A.o; const skip=new Set(['id','slot','key','text','name','icon','klass','anim','school','target']);
for(const c of C.n){ console.log('\n=== '+c+'  default bar: '+JSON.stringify(std[c])); 
 for(const [id,a] of Object.entries(A.t).filter(([,a])=>a.klass===c||(!a.klass&&std[c]?.includes?.(a.id)))){ const f=Object.entries(a).filter(([k,v])=>!skip.has(k)&&v!==0&&v!==null&&v!==false&&v!==''&&!(typeof v==='object'&&v&&Object.keys(v).length===0)).map(([k,v])=>k+':'+(typeof v==='object'?JSON.stringify(v):(typeof v==='number'?+v.toFixed(2):v))).join(' '); console.log(`- ${id} "${a.name}" [${a.school}/${a.target}] ${f}`);} }
