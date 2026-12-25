// How much does it help to be good? One hero with skill S among five of skill .4
const args=process.argv.slice(2); const B='/home/games/online/games/galop/';
const TUNE=await import(B+'src/tune.js'); const patch=JSON.parse(args[1]||'{}');
for(const [g,v] of Object.entries(patch))Object.assign(TUNE[g],v);
process.argv[1]='x'; const {playRide}=await import(B+'tools/matches.mjs'); const {createRng}=await import('/home/games/online/shared/rng.js');
const M=+args[0]||40;
for(const S of [0,0.4,1]){ let pts=0,all=0,first=0,win=0,lastAlive=0,held=0,pass=0; 
 for(let m=0;m<M;m++){ const rng=createRng(m*7+1); const hero=m%6; const ps=Array.from({length:6},(_,i)=>({i,horse:rng.int(0,7),skill:i===hero?S:.4}));
  const {r,log,watch}=playRide(m*13+5,m%3,ps); const top=Math.max(...Object.values(r.points)); pts+=r.points[hero]; all+=Object.values(r.points).reduce((a,b)=>a+b)/6; if(r.order[0]===hero)first++; if(r.points[hero]===top)win++; if(r.order[r.order.length-(r.winner>=0?1:1)]===hero)lastAlive++; held+=watch[hero].hold/watch[hero].ticks; pass+=log.filter(e=>e.k==='pass'&&e.b===hero).length }
 console.log(`hero ${S}: points ${(pts/M).toFixed(1)} against average ${(all/M).toFixed(1)}, most points ${(100*win/M).toFixed(0)}%, eaten first ${(100*first/M).toFixed(0)}% (luck 17), last rider ${(100*lastAlive/M).toFixed(0)}%, receives ${(pass/M).toFixed(1)} per ride, holds ${(100*held/M).toFixed(0)}%`);}
