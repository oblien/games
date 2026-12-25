// lists top-level declarations inside the IIFE (2-space indent) with line ranges
import fs from 'node:fs';
const f=process.argv[2]; const min=+process.argv[3]||1;
const L=fs.readFileSync(f,'utf8').split('\n');
const out=[];
for(let i=0;i<L.length;i++){
  const l=L[i];
  const m=l.match(/^  (?:async )?(function\*?|class|var|let|const) ?([\w$]+)?/);
  if(m){ out.push([i+1,m[1],m[2]||'',l.trim().slice(0,110)]); }
}
for(let i=0;i<out.length;i++){ const end=(out[i+1]?.[0]??L.length)-1; const n=end-out[i][0]+1; if(n>=min) console.log(out[i][0]+'-'+end, n, out[i][3]); }
