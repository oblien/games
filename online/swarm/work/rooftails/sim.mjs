// Headless cost, packet size and world inventory of the CURRENT game. No DOM.
const G='/home/games/online/games/rooftails/src/';
const t0=performance.now();
const D=await import(G+'district.js'), M=await import(G+'match.js'), N=await import(G+'network.js'), R=await import(G+'routes.js'), U=await import(G+'rules.js');
console.log('import ms', (performance.now()-t0).toFixed(1), 'globals document/window:', typeof document, typeof window);
const count={}; for(const o of D.objects) count[o.type+(o.type==='nest'?':'+o.style:'')]=(count[o.type+(o.type==='nest'?':'+o.style:'')]||0)+1;
console.log('objects', D.objects.length, 'solids', D.solids.length, 'spots', D.spots.length, 'roofs', D.roofs.length, 'bridges', D.bridges.length, count);
const area=D.roofs.reduce((a,r)=>a+r.w*r.d,0), shop=D.objects.filter(o=>o.type==='shop').reduce((a,r)=>a+r.w*r.d,0);
console.log('roof area m2', area, 'covered by solid shops', shop.toFixed(0), 'non-shop props per 100m2 walkable', (100*D.objects.filter(o=>o.type!=='shop').length/(area-shop)).toFixed(1));
// step cost
for (const [n,bots] of [[1,true],[8,false],[12,false]]) {
  const ids=Array.from({length:n},(_,i)=>'seat_'+i);
  const g=M.begin(ids,ids[0]); g.phase='hunt'; g.time=1e9; g.rules={...g.rules};
  const cmd=new Map(ids.map((id,i)=>[id,{dx:Math.sin(i),dz:Math.cos(i),sprint:true}]));
  const T=performance.now(); let k=0; const a=[];
  for(;k<3600;k++){ const s=performance.now(); M.advance(g,M.STEP,cmd); a.push(performance.now()-s); if(k%60===0) for(const c of cmd.values()){const r=Math.random()*6.28;c.dx=Math.sin(r);c.dz=Math.cos(r);} }
  a.sort((x,y)=>x-y);
  console.log('players',n,'cats',g.cats.length,'avg us/step',((performance.now()-T)/k*1000).toFixed(1),'p99 ms',a[Math.floor(.99*k)].toFixed(3),'max ms',a.at(-1).toFixed(2));
}
let q=performance.now(); const path=R.route({x:0,z:10},{x:18,z:-18}); console.log('route BFS ms', (performance.now()-q).toFixed(2), 'nodes in path', path.length);
q=performance.now(); let S=0; for(let i=0;i<20000;i++) S+=D.sight({x:0,y:0,z:10},{x:-3+i%7,y:0,z:-5})?1:0; console.log('sight() 15m us', ((performance.now()-q)/20000*1000).toFixed(2));
// packets
for (const n of [8,12]) {
  const ids=Array.from({length:n},(_,i)=>'seat_'+i+'x'.repeat(42)), short=Array.from({length:n},(_,i)=>'s'+i+'abcdefghij');
  for (const [name,L] of [['48-char ids',ids],['12-char ids',short]]) {
    const g=M.begin(L,L[0]);
    for (const c of g.cats) Object.assign(c,{x:-19.88,y:6.85,z:-20.62,yaw:-3.11,grounded:false,flying:true,fuel:.72,stamina:.55,gait:5.99,lift:.63,vx:-5.72,vz:-3.85,vy:-4.8,cool:1.55});
    const w=Buffer.byteLength(JSON.stringify({v:1,type:'signal',name:'play',data:N.packet(g,false)})), s=Buffer.byteLength(JSON.stringify(N.packet(g,true)));
    console.log(n,'cats',name,'signal frame bytes (limit 2048):',w,'checkpoint bytes (8192):',s,'decode ok:',!!N.decode(N.packet(g,false)));
  }
}
