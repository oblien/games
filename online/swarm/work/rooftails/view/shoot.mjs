// node shoot.mjs '{"size":"desktop","jobs":[{"set":{...},"play":0,"run":1.2,"out":"name","eval":"..."}]}'   one real picture per job, read from the canvas
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { openLab } from '/home/games/online/testkit/lab.mjs';
import { buildGame } from '/home/games/online/games/rooftails/build.mjs';
const W='/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/view/';
const o=JSON.parse(process.argv[2]);for(const j of o.jobs)if(typeof j.look==='string')j.look=JSON.parse(readFileSync(W+'look-'+j.look+'.json','utf8'));
const dir='/home/games/online/games/rooftails',out='/tmp/claude-0/s/473610495019/scratchpad/swarm/shots/rooftails/';
const t0=Date.now(),lap=(n)=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',n);
const worlds=[...new Set(o.jobs.map(j=>j.set?.world).filter(Boolean))];if(!worlds.length)worlds.push('greybox');
const first=o.jobs[0].set??{},name=o.name??'view';
await buildGame({dev:name,view:o.view??'real',ui:false,sound:false,worlds,options:{world:worlds[0],role:first.role,phase:first.phase,seed:first.seed,script:first.script??false},quiet:true});lap('built');
const lab=await openLab({game:join(dir,'.dev',name),players:1,room:false,draw:'first',view:o.size??'desktop',seconds:o.seconds??200,label:'rooftails '+name});lap('lab');
try{const p=lab.host;
 await p.until(()=>window.__dev?.view,null,{timeout:60000});
 await p.eval(()=>{const v=window.__dev.view;v.hold=true;const gl=v.gfx.renderer.getContext(),e=gl.getExtension('WEBGL_multi_draw');if(e&&!e.__p){const f=e.multiDrawElementsWEBGL.bind(e);e.__p=1;e.multiDrawElementsWEBGL=(...a)=>{const s=window.__qaStats;s.draws++;if(window.__qaDraw)return f(...a)}}});
 if(o.quality!==undefined)await p.eval((q)=>window.__dev.view.quality.set(q),o.quality);
 let round='';
 for(const j of o.jobs){
  await p.eval((s)=>{if(s)window.__dev.set(s)},j.set);
  const load=await p.until(()=>{const d=window.__dev,t=performance.now();while(performance.now()-t<1500){d.view.run(1/30);if(d.view.props.round&&d.view.props.round===d.feed.round)return d.view.props.round.key}return ''},null,{timeout:120000});
  if(load!==round){round=load;lap('round '+load)}
  const r=await p.eval((j)=>{const d=window.__dev,v=d.view;if(j.look)v.relook(j.look);v.run(j.before??0.5);if(j.play!==undefined)for(const e of [j.play].flat())d.play(e);if(j.run!==0)v.run(j.run??0.3);return j.eval?JSON.stringify(eval(j.eval)):''},j);
  if(r)console.log(r);
  if(j.out){const u=await p.eval(()=>{const v=window.__dev.view;window.__qaDraw=true;const t=performance.now();v.run(0);const u=v.canvas.toDataURL('image/jpeg',0.9);window.__qaDraw=false;const s=v.stats();return{u,ms:Math.round(performance.now()-t),calls:s.calls,tri:s.triangles,prog:s.programs,mem:{...v.gfx.renderer.info.memory},cats:v.cats.solid.used,q:s.quality,px:v.canvas.width+'x'+v.canvas.height}});
   writeFileSync(out+j.out+'.jpg',Buffer.from(u.u.split(',')[1],'base64'));delete u.u;lap(j.out+' '+JSON.stringify(u))}
 }
 if(p.errors.length)console.log('ERRORS\n'+p.errors.slice(0,8).join('\n'));
 const warn=(p.logs??[]).map(l=>typeof l==='string'?l:JSON.stringify(l)).filter(l=>/warn|error|shader|THREE/i.test(l)&&!/ReadPixels|GPU stall/i.test(l));if(warn.length)console.log('LOGS\n'+warn.slice(0,8).join('\n').slice(0,3000));
}catch(e){console.log('FAILED',String(e).slice(0,1500));const p=lab.host;console.log(p.errors?.slice(0,5).join('\n'))}finally{await lab.close();lap('closed')}
