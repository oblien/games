import { bake } from "./baked.mjs";
import { load } from './load.mjs';
const X = load(['Vo','i1','Fg','Ug','Bn','Ss','va','S3','$g','on','_e','ga','In','ps','Zn','Ur','So','Vl','r1','fs','ba','Di','$r']);
X.Vo(); bake(X);
console.log('modules initialised in Node. missions', X._e.length, 'heroes', X.on.map(h=>h.name).join(','), 'step', X.Bn);
console.log(X._e.map((m,i)=>`${i+1}:${m.place}/${m.mission}/${X.ga[i].weather}/int${m.intensity??1+Math.floor(i/2)}/rocks${m.rocks.length}`).join('\n'));
const book = X.Ug(); book.stars.fill(3); book.joined = true;
// simple bot: walk to the objective, strike when an enemy is close, parry when So() says so
function bot(t, a) {
  const h = a.hero; if (!a.hp) return {x:0,y:0};
  let best, bd = 1e9; for (const e of t.enemies) { const d = Math.hypot(e.x-h.x,e.y-h.y); if (d<bd) {bd=d;best=e;} }
  const inp = {x:0,y:0,dash:false,call:a.power>=100};
  const mate = a===t ? t.ally : t;
  let g = t.quest ? X.Ur(t) : null;
  if (mate && !mate.hp) g = mate.hero;
  else if (bd < 150) g = best;
  if (g) { const d = Math.hypot(g.x-h.x,g.y-h.y)||1; const stop = g===best?40:8; if (d>stop) { inp.x=(g.x-h.x)/d; inp.y=(g.y-h.y)/d; } }
  if (best && X.So(best,a) && a.duel.guardWait<=0) inp.action='guard';
  else if (bd < 95 && a.duel.cooldown<=0) inp.action = a.reload<=0 && a.duel.stamina>50 ? 'weapon':'cut';
  if (best && inp.action) inp.look = Math.atan2(best.y-h.y,best.x-h.x);
  return inp;
}
function run(mode, id, elite, secs, joined=true, seed) {
  book.joined = joined;
  const t = X.i1(book, mode, id, elite, seed);
  let steps=0, maxE=0, maxR=0, maxFx=0, maxDrops=0, maxJson=0, worst=0, picks=0; const t0=performance.now();
  while (!t.end && t.now < secs) {
    if (X.Ss(t)) { const w = X.va(t); if (w) X.S3(t, 1); else X.$g(t, t.draft[0]); picks++; continue; }
    const a=bot(t,t), b=t.ally?bot(t,t.ally):{x:0,y:0};
    const s=performance.now(); X.Fg(t,a,b); worst=Math.max(worst,performance.now()-s); t.events.length=0; steps++;
    maxE=Math.max(maxE,t.enemies.length); maxR=Math.max(maxR,t.rounds.length); maxFx=Math.max(maxFx,t.fx.length); maxDrops=Math.max(maxDrops,t.drops.length);
    if (steps%450===0) maxJson=Math.max(maxJson,JSON.stringify(t).length);
  }
  const ms=performance.now()-t0;
  return {mode,id:id+1,elite,joined,end:t.end||'running',now:+t.now.toFixed(1),steps,usPerStep:+(1000*ms/steps).toFixed(1),worstMs:+worst.toFixed(2),maxE,maxR,maxFx,maxDrops,maxJson,kills:t.kills,picks,hp:Math.round(t.hp),hp2:t.ally&&Math.round(t.ally.hp)};
}
const rows=[]; for (let i=0;i<24;i++) rows.push(run('campaign',i,false,200));
rows.push(run('campaign',23,true,200), run('story',0,false,260), run('endless',0,false,260), run('endless',0,false,260,false));
console.table(rows);
// determinism
const digest = () => { book.joined=true; const t=X.i1(book,'campaign',5,false,4242); for(let i=0;i<3600&&!t.end;i++){ if(X.Ss(t)){ if(X.va(t)) X.S3(t,1); else X.$g(t,t.draft[0]); } X.Fg(t,bot(t,t),bot(t,t.ally)); t.events.length=0;} return JSON.stringify(t); };
const d1=digest(), d2=digest(); console.log('deterministic replay:', d1===d2, 'state bytes', d1.length);
// save/restore in the middle keeps running
const t=X.i1(book,'campaign',5,false,7); for(let i=0;i<900;i++) { X.Fg(t,bot(t,t),bot(t,t.ally)); }
const c=JSON.parse(JSON.stringify(t)); let same=true; for(let i=0;i<900;i++){ if(X.Ss(t)||X.Ss(c)) break; X.Fg(t,bot(t,t),bot(t,t.ally)); X.Fg(c,bot(c,c),bot(c,c.ally)); } console.log('JSON round-trip then 10 s of play identical:', JSON.stringify(t)===JSON.stringify(c));
