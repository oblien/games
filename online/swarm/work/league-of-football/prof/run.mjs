import { play } from '/home/games/online/games/league-of-football/tools/soak.mjs';
const n=+process.argv[2]||3; const t=process.cpuUsage(); for(let i=0;i<n;i++) play(1000+i,{perTeam:+process.argv[3]||3,level:process.argv[4]||'pro'}); const c=process.cpuUsage(t); console.log('cpu ms per match', (c.user+c.system)/1000/n);
