const B='/home/games/online/games/galop/src/';
const { makeRide, stepRide, roadOf, centreOf } = await import(B+'sim/ride.js');
const { makeBrain, think, record } = await import(B+'sim/bots.js');
const { steer, jump } = await import(B+'sim/rider.js');
const { createRng } = await import('/home/games/online/shared/rng.js');
const seed=+process.argv[2]||5, n=+process.argv[3]||6, to=+process.argv[4]||60;
const rng=createRng(seed); const players=Array.from({length:n},(_,i)=>({i,horse:i%8,skill:i/(n-1)}));
const r=makeRide({seed,look:0,riders:players}); const track=roadOf(r);
const br=new Map(players.map(p=>[p.i,Object.assign(makeBrain(p.i,seed,p.skill),{track})]));
let next=0;
while(r.t<to&&r.phase!=='over'){ record(r); for(const a of r.animals){const c=think(br.get(a.i),a,r,track);a.push=c.push;if(c.steer)steer(a,c.steer);if(c.jump)jump(a);} stepRide(r);
 for(const e of r.events) if(!['jump','land','clean','shoe','streak','hit','splash','tired'].includes(e.k)) console.log('      '+r.t.toFixed(1),JSON.stringify(e)); r.events.length=0;
 if(r.t>=next){next+=1;const c=centreOf(r.animals);console.log(r.t.toFixed(0).padStart(3),r.phase.padEnd(5),r.animals.map(a=>`${'rWD'[a.form]}${a.hold>=0?'*':' '}${(a.d-c).toFixed(0).padStart(4)}/${String(a.lane).padStart(2)} v${a.speed.toFixed(0)} e${a.energy.toFixed(0).padStart(3)}${a.pushing?'+':' '}`).join(' | '));}
}
