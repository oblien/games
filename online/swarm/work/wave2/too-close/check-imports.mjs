import fs from 'node:fs';
const src = fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/too-close/game.js','utf8');
const sim = fs.readFileSync('/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/too-close/simulation.js','utf8');
const re=/import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g;
const nm='/home/games/node_modules/three/';
const T=await import(nm+'build/three.webgpu.js'); const TSL=await import(nm+'build/three.tsl.js'); const C=await import(nm+'build/three.module.js');
console.log('three', C.REVISION);
for (const [name,text] of [['game',src],['sim',sim]]) { let m; re.lastIndex=0; while((m=re.exec(text))){ const names=m[1].split(',').map(s=>s.trim()).filter(Boolean).map(s=>s.split(/\s+as\s+/)[0]); const from=m[2]; const lib= from==='three'?C: from==='three/webgpu'?T: from==='three/tsl'?TSL:null; if(lib){ const miss=names.filter(n=>!(n in lib)); console.log(name,from,names.length,'missing in 0.180:',miss.join(' ')||'none'); } else console.log(name,from,names.length,names.join(' ')); } }
