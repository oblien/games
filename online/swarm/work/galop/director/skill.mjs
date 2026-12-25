// Where does skill show? Mixed fields, results per skill band. node skill.mjs [rides=60] [riders=6] [patch json]
const args=process.argv.slice(2); const B='/home/games/online/games/galop/';
const TUNE=await import(B+'src/tune.js'); for(const [g,v] of Object.entries(JSON.parse(args[2]||'{}')))Object.assign(TUNE[g],v);
const N=+args[1]||6,M=+args[0]||60;
process.argv[1]='x'; const {playRide}=await import(B+'tools/matches.mjs'); const {createRng}=await import('/home/games/online/shared/rng.js');
const band=[0,1,2].map(()=>({n:0,pts:0,recv:0,held:0,heldN:0,stuck:0,first:0,last:0,ole:0,oled:0,hit:0,alive:0,bitten:0,win:0,home:0}));
let home=0,lasts=0,passes=0,strings=0,oles=0,secs=0,lastLen=[];
for(let m=0;m<M;m++){const rng=createRng(m*17+3);const ps=Array.from({length:N},(_,i)=>({i,horse:rng.int(0,7),skill:[0.1,0.5,0.95][i%3]}));
 const {r,log}=playRide(m*13+5,m%3,ps); secs+=r.t; const b=i=>band[i%3]; const got={};
 const top=Math.max(...Object.values(r.points));
 for(const p of ps){const q=b(p.i);q.n++;q.pts+=r.points[p.i];if(r.points[p.i]===top)q.win++;}
 b(r.order[0]).first++; if(r.winner>=0){b(r.winner).home++;home++;}
 let lastT=0;
 for(const e of log){ if(e.k==='phase'&&e.name==='tag')e.to.forEach(i=>{got[i]=e.t;strings++;}); 
  if(e.k==='pass'){passes++;b(e.b).recv++;b(e.a).held+=e.held;b(e.a).heldN++;}
  if(e.k==='ole'){oles++;b(e.a).ole++;b(e.b).oled++;}
  if(e.k==='hit')b(e.a).hit++; if(e.k==='bite')b(e.b).bitten++;
  if(e.k==='phase'&&e.eaten)e.eaten.forEach(i=>b(i).stuck++);
  if(e.k==='phase'&&e.name==='last'){lasts++;b(e.who).last++;lastT=e.t;} if(e.k==='phase'&&e.name==='over')lastLen.push(e.t-lastT);}
}
console.log(`${N} riders ${M} rides, ${(secs/M).toFixed(0)} s, passes/string ${(passes/strings).toFixed(1)}, oles/ride ${(oles/M).toFixed(1)}, home ${home}/${lasts}, last ${(lastLen.reduce((a,b)=>a+b,0)/lastLen.length).toFixed(1)} s`);
['weak','mid ','good'].forEach((n,k)=>{const q=band[k],f=x=>(x/q.n).toFixed(2);console.log(`${n} pts ${f(q.pts)} most ${(100*q.win/q.n).toFixed(0)}% first ${(100*q.first/q.n).toFixed(0)}% lastRider ${(100*q.last/q.n).toFixed(0)}% home ${q.home}/${q.last} | receives ${f(q.recv)} holds ${(q.held/q.heldN).toFixed(1)}s eaten ${f(q.stuck)} | ole ${f(q.ole)} fooled ${f(q.oled)} crash ${f(q.hit)} bitten ${f(q.bitten)}`)});
