import { createWorld, fillTeams, startMatch, step } from '/home/games/online/games/league-of-football/src/sim/index.js';
import { FLOW } from '/home/games/online/games/league-of-football/src/data/tuning.js';
Object.assign(FLOW, { intro: 0.1, kickoff: 1.2, kickoffAfterGoal: 1.2, goalSlow: 0.1, goalCheer: 0.6, goalReplay: 0.2, half: 3, halfPick: 2.5, end: 0.2 });
const out={}, add=(k,v=1)=>out[k]=(out[k]||0)+v; let mins=0;
for (let m=0;m<(+process.argv[2]||4);m++){ const w=createWorld({seed:500+m,perTeam:3,level:'pro'}); fillTeams(w); startMatch(w,{first:true}); let end=null, p=null, holder=-1;
 for(let i=0;i<60*600&&!end;i++){ end=step(w,1/60); if(w.phase==='play'||w.phase==='golden')mins+=1/3600;
  for(const [n,d] of w.events.splice(0)){
   if(n==='kick'){ if(p) add('pass_then_kick'); p=null; if(d.k==='pass'||d.k==='lob'||d.k==='throw'){ const to=w.bodies[d.to]; p={k:d.k,s:d.s,to:d.to,t:w.time,d:to?Math.hypot(to.x-d.p[0],to.z-d.p[2]):0,c:d.c}; add('n_'+d.k); } else p=null; }
   if(n==='trap'){ const team=d.s>>2; if(p){ const same=team===(p.s>>2), far=p.d<8?'<8':p.d<13?'<13':'13+'; const dt=w.time-p.t; add(`${p.k} ${far} ${same?(d.s===p.to?'ok':d.s===p.s?'self':'other mate'):'RIVAL '+(dt<250?'<.25s':dt<600?'<.6s':dt<1200?'<1.2s':'later')}`); p=null; }
     if(team!==holder&&holder>=0) add('change_'+d.why); holder=team; }
   if(n==='steal') add('steal_'+d.how);
   if(n==='goal') p=null;
   if(n==='block'||n==='save') { if(p) add('pass_'+n); p=null; }
  } } }
console.log('minutes',mins.toFixed(1)); console.log(Object.entries(out).sort().map(([k,v])=>k.padEnd(34)+(v/mins).toFixed(2)).join('\n'));
