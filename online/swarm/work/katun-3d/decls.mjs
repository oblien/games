// index of every IIFE-level declaration (function/class/var incl. comma-chained at 4 spaces) in a line range
import fs from 'node:fs';
const [,,f,a,b]=process.argv; const L=fs.readFileSync(f,'utf8').split('\n');
let out=[];
for(let i=+a-1;i<Math.min(+b,L.length);i++){
  const l=L[i];
  let m;
  if((m=l.match(/^  (?:async )?(function\*?|class) ?([\w$]+)(\([^)]*\))?/))) out.push(`${i+1} ${m[1][0]=='f'?'fn':'class'} ${m[2]}${m[3]||''}`);
  else if((m=l.match(/^  (var|let|const) ([\w$]+) ?=? ?(.{0,70})/))) out.push(`${i+1} var ${m[2]} = ${m[3]}`);
  else if((m=l.match(/^    ([\w$]+) = (.{0,60})/))) out.push(`${i+1}   , ${m[1]} = ${m[2]}`);
}
console.log(out.join('\n'));
