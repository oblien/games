// one page, CPU profile of build and of simulated pictures without drawing
import { readFileSync, writeFileSync } from 'node:fs';
import { drawGate, withBrowser } from '/home/games/online/testkit/browser.mjs';
const W='/tmp/claude-0/s/473610495019/scratchpad/work/rooftails/view/',t0=Date.now(),lap=(...n)=>console.log(((Date.now()-t0)/1000).toFixed(1)+'s',...n);
await withBrowser(async(browser)=>{const page=await browser.newPage({viewport:{width:960,height:540}});page.on('pageerror',e=>console.log('ERR',String(e.stack).slice(0,500)));
 await page.addInitScript(drawGate,false);await page.setContent('<!doctype html><style>html,body,#root{margin:0;height:100%;background:#000}</style><div id="root"></div>');lap('page');
 const c=await page.context().newCDPSession(page);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:2000});await c.send('Profiler.start');
 await page.addScriptTag({path:W+'lens/page.js'});lap('script');
 await page.evaluate(()=>{const v=D.view,gl=v.gfx.renderer.getContext(),e=gl.getExtension('WEBGL_multi_draw');if(e){const f=e.multiDrawElementsWEBGL.bind(e);e.multiDrawElementsWEBGL=(...a)=>window.__qaDraw&&f(...a)}});
 const r=await page.evaluate(async()=>{const t=performance.now();let n=0;for(;;){D.view.run(0.02,50);n++;if(D.view.props.round&&D.view.props.round===D.feed.round)break;await new Promise(r=>setTimeout(r))}const a=performance.now();D.view.run(1);return{build:a-t,n,run30:performance.now()-a}});lap(JSON.stringify(r));
 const{profile}=await c.send('Profiler.stop');const self=new Map(),dt=profile.timeDeltas,byId=new Map(profile.nodes.map(n=>[n.id,n]));profile.samples.forEach((s,i)=>{const n=byId.get(s),k=n.callFrame.functionName+' '+n.callFrame.url.split('/').pop()+':'+n.callFrame.lineNumber;self.set(k,(self.get(k)??0)+dt[i])});
 console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,28).map(([k,v])=>(v/1000).toFixed(0).padStart(7)+' ms '+k).join('\n'));
},{seconds:120,label:'rooftails view profile'});
