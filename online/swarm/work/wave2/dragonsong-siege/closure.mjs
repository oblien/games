import fs from 'node:fs';
const t = fs.readFileSync(process.argv[2],'utf8').split(/\n(?=\S+\.js \d+\n)/);
const g = {};
for (const b of t) { const m = b.trim().match(/^(\S+\.js) (\d+)\n\s+static: ?(.*)\n\s+dynamic: ?(.*)\n\s+refs: ?(.*)/); if (m) g[m[1]] = {size:+m[2], s:m[3].split(' ').filter(Boolean), d:m[4].split(' ').filter(Boolean), r:m[5].split(' ').filter(Boolean)}; }
function close(starts, dyn=false){ const seen=new Set(); const st=[...starts]; while(st.length){const f=st.pop(); if(seen.has(f)||!g[f])continue; seen.add(f); st.push(...g[f].s); if(dyn) st.push(...g[f].d);} return seen; }
const sum = s => [...s].reduce((a,f)=>a+g[f].size,0)/1e6;
const base = close(['index-C08LgS1x.js']);
console.log('index static closure', base.size, sum(base).toFixed(2),'MB');
const arena = close(['index-C08LgS1x.js','hoason-CpKeRyaQ.js','twilight-CTE5NF0u.js','cinderUi-Bey28Z-G.js']);
console.log('arena closure', arena.size, sum(arena).toFixed(2),'MB');
for (const f of [...arena].sort((a,b)=>g[b].size-g[a].size)) console.log('  ', (g[f].size/1e6).toFixed(3), f, g[f].d.length?'| dyn: '+g[f].d.join(' '):'');
console.log('index dynamic:', g['index-C08LgS1x.js'].d.map(f=>f+' '+(g[f]?.size/1e6).toFixed(2)).join('\n   '));
