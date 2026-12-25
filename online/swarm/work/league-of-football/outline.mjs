import fs from 'node:fs';
const f=process.argv[2]; const min=Number(process.argv[3]||1);
const L=fs.readFileSync(f,'utf8').split('\n');
let tpl=false; // crude: skip lines inside column-0 template literals
for(let i=0;i<L.length;i++){
  const s=L[i]; if(!/^\S/.test(s)||/^(\/\/|\*|\/\*|\}|\)|\]|`)/.test(s)) continue;
  let e=i; if(/[\{\(\[]\s*(\/\/.*)?$/.test(s)||/=>\s*$/.test(s)||/`[^`]*$/.test(s)&&(s.match(/`/g)||[]).length%2){ e=i+1; while(e<L.length && !/^[\}\)\]`]/.test(L[e])&&!/^\S/.test(L[e])||L[e]==='') e++; if(!/^[\}\)\]`]/.test(L[e]||'')) e=i; }
  if(e-i+1>=min) console.log(`${i+1}-${e+1} (${e-i+1}) ${s.slice(0,150)}`);
  if(/^(export )?class /.test(s)){ for(let j=i+1;j<e;j++){ const m=/^  (static |async |get |set |#)*([A-Za-z_#$][\w$]*)\s*\((.*)$/.exec(L[j]); if(m&&!/^  (if|for|while|switch|return|await)\b/.test(L[j])){ let k=j; while(k<e&&!/^  \}/.test(L[k])) k++; console.log(`    ${j+1}-${k+1} (${k-j+1}) ${L[j].trim().slice(0,130)}`);} } }
}
