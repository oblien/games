// Measures the ORIGINAL renderer. Serves the untouched files; game.js gets one extra line in memory that exposes internals.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { withBrowser, drawGate, setDraw } from '/home/games/online/testkit/browser.mjs';
const root='/tmp/claude-0/s/473610495019/scratchpad/ref/games/games/odbrana/3d/';
const hook=`window.__od={get mt(){return Mt},get levels(){return Ti},start(id,mode='story'){mn=id;xl(mode)},page:Ii,world:()=>go(),Exp:tl,get towers(){return wi}};\n`;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg'};
const srv=http.createServer((q,r)=>{const f=path.normalize(root+decodeURIComponent(new URL(q.url,'http://x').pathname.replace(/^\/$/,'/index.html')));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end();}let b=fs.readFileSync(f);if(f.endsWith('game.js')){let s=b.toString();const i=s.lastIndexOf('  yl();\n  El();\n  d1(');s=s.slice(0,i)+hook+s.slice(i);b=Buffer.from(s);}r.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(b);}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r)); const url='http://127.0.0.1:'+srv.address().port+'/';
const [,,W0='1440',H0='900',tag='desk',maps='0,41,46',shots='1',dpr='1']=process.argv;
await withBrowser(async(browser)=>{
  const ctx=await browser.newContext({viewport:{width:+W0,height:+H0},deviceScaleFactor:+dpr,hasTouch:tag!=='desk',isMobile:tag!=='desk'});
  const page=await ctx.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  await page.addInitScript(()=>{ window.__real=false; const P=WebGL2RenderingContext.prototype; for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear','generateMipmap']){const f=P[n]; P[n]=function(...a){ if(window.__real) return f.apply(this,a); };} });
  await page.addInitScript(z=>{window.__zoomTo=z},+(process.env.ZOOMTO||0)); await page.addInitScript(()=>{ // full unlock, force 3D, pretend the GPU is real so the hardware code path runs
    localStorage.setItem('pc1876.3d.odbrana.full.odbrana.pc.1',JSON.stringify({rows:Array.from({length:48},()=>({stars:3,best:1,vow:0,watch:0})),hero:0,school:0,perks:{coins:3,stone:3,hearts:2,time:0},week:0,high:0,seal:-1}));
    sessionStorage.setItem('1876.classic.odbrana','3d');
    const g=WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter=function(p){return p===0x9246?'ANGLE (Test GPU)':g.call(this,p)};
  });
  const t0=Date.now(); await page.goto(url); await page.waitForFunction(()=>window.__od&&document.querySelector('[data-pc=campaign]'),null,{timeout:60000}); console.log(tag,'menu ready after',Date.now()-t0,'ms (load + texture synthesis + menu scene)');
  for(const id of maps.split(',').map(Number)){
    await setDraw(page,false);
    const r=await page.evaluate(async(id)=>{
      const od=window.__od, wait=(n)=>new Promise(d=>{const s=()=>n-->0?requestAnimationFrame(s):d();s();});
      const w=od.world(); if(!w.__p){ w.__p={}; const rr=w.gl.render; w.gl.render=function(sc,cam){const a=performance.now(); rr.call(this,sc,cam); const i=this.info.render; const n=this.getRenderTarget(); const k=sc===w.scenery?'sunShadow(static)':sc===w.actors?(cam===w.camera?'silhouettes':'actorShadow'):sc===w.scene?'main':'post'; const p=(w.__p[k]??={c:0,t:0,ms:0,n:0}); p.c+=i.calls; p.t+=i.triangles; p.ms+=performance.now()-a; p.n++;}; }
      const a=performance.now(); od.start(id); const build=performance.now()-a; await wait(2);
      const mt=od.mt, b=mt.b; mt.frozen=true; b.cash=1e6; window.__zoom=1; let k=0; // every pad gets a tower, all kinds, tier 3 both forks
      for(let i=0;i<b.bases.length;i++){ let v=k%8; if(v===7&&b.bases.some(x=>x?.variant===7)) {k++; v=k%8;} if(b.act('place',i,v)){ b.act('raise',i,0); b.act('raise',i,k%2);} k++; }
      b.act('send'); b.hp=20; const kinds=['line','scout','guard','horse','standard','line']; const out={};
      const time=(o,m,key)=>{const f=o[m]; if(f.__w)return; o[m]=function(...x){const s=performance.now();const v=f.apply(this,x);(w.__t[key]=(w.__t[key]||0)+performance.now()-s);return v;}; o[m].__w=1;};
      w.__t={}; const art=mt.art; time(art,'routes','overlay2D'); time(art,'selection','overlay2D'); time(art,'foundations','towers'); time(art.ink,'weather','overlay2D'); time(art.land,'animate','sceneryAnim'); time(w,'end','render(end)');
      for(const N of [20,60]){ while(b.enemies.length<N){ b.spawn({time:b.time,road:b.enemies.length%b.field.roads.length,kind:kinds[b.enemies.length%6],wave:3}); const e=b.enemies.at(-1),r=b.field.roads[e.road]; e.d=60+(b.enemies.length*53)%(r.length-160); }
        for(let i=0;i<45;i++){ for(const e of b.enemies) e.hp=e.max*(.5+.5*((e.id%7)/7)); b.hp=20; art.beforeStep(); b.step(); }
        for(let i=0;i<100;i++){ b.hp=20; for(const e of b.enemies) e.hp=Math.max(e.hp,e.max*.5); art.beforeStep(); b.step(); mt.draw(); } w.__p={}; w.__t={}; let js=0,frames=0; for(let i=0;i<60;i++){ b.hp=20; for(const e of b.enemies) e.hp=Math.max(e.hp,e.max*.5); art.beforeStep(); b.step(); const s=performance.now(); mt.draw(); js+=performance.now()-s; frames++; }
        out['enemies'+N]={enemies:b.enemies.length,friends:b.friends.length,shots:b.shots.length,batchesUsed:[...w.batches.values()].filter(x=>x.used).length,drawMs:+(js/frames).toFixed(2),split:Object.fromEntries(Object.entries(w.__t).map(([k,v])=>[k,+(v/frames).toFixed(2)])),passes:Object.fromEntries(Object.entries(w.__p).map(([k,p])=>[k,{calls:+(p.c/frames).toFixed(1),ktris:Math.round(p.t/frames/1000),cpuMs:+(p.ms/frames).toFixed(2)}]))}; }
      mt.frozen=true;
      const g=w.gl.info; const st=w.scenery.children; let sTri=0; for(const m of st) sTri+=(m.geometry.index?.count??0)/3;
      return {id,name:b.field.en,startMs:Math.round(build),towers:b.bases.filter(Boolean).length,batches:w.batches.size,geoms:g.memory.geometries,tex:g.memory.textures,programs:g.programs.length,sceneryMeshes:st.length,sceneryTris:Math.round(sTri),paper:w.ground?.image.width+'x'+w.ground?.image.height,buffer:w.image.width+'x'+w.image.height,...out};
    },id);
    console.log(JSON.stringify(r));
    if(shots==='1'){ // one real frame at capped resolution, copied to an <img>, then photographed without live GL
      const ms=await page.evaluate(async()=>{const mt=__od.mt,w=__od.world(); mt.advance=()=>{}; w.budget.observe=()=>false; w.budget.area=5.2e5; w.resize(w.w,w.h); w.dirty=true; if(window.__zoomTo){const h=mt.b.hero,p=mt.art.a.screen(h,20); mt.magnify(window.__zoomTo,p.x,p.y);} for(const x of [w.grain,w.patina.limestone,w.patina.timber,w.foliage,w.ground]) if(x) x.needsUpdate=true; const t=performance.now(); window.__real=true; mt.draw(); window.__real=false; const url=w.canvas.toDataURL('image/jpeg',.92); mt.draw=()=>{}; const im=new Image(); im.src=url; await im.decode(); im.className='d-stage'; im.style.cssText='position:absolute;inset:0;width:100%;height:100%'; w.canvas.style.display='none'; w.canvas.after(im); return Math.round(performance.now()-t);});
      await page.screenshot({path:`shots/${tag}-map${id}.jpg`,type:'jpeg',quality:86,timeout:60000}); console.log('picture',tag,id,'one software frame',ms,'ms');
      await page.evaluate(()=>{const w=__od.world(); w.canvas.style.display=''; document.querySelectorAll('img.d-stage').forEach(i=>i.remove()); w.budget.area=412e4;}); }
  }
  console.log('errors',errs.length,errs.slice(0,5));
},{seconds:230,label:'odbrana-3d/probe'}).finally(()=>srv.close());
