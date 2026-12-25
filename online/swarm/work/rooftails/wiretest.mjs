import { packSnapshot, unpackSnapshot, packInput, unpackInput } from '/home/games/online/games/rooftails/src/core/wire.js';
const actors=Array.from({length:12},(_,i)=>({seat:i,form:'patrol',x:-20.5+i,y:1.23,z:12.99-i,yaw:i*.5,pitch:.3,pose:'aim',blaster:1,tank:8,wet:false}));
for (const n of [9,27,48]) { const movers=Array.from({length:n},(_,i)=>({id:i,kind:i%39,color:i%3,x:-20+i*.7,y:.56,z:i*.3-9,yaw:i,act:'walk',wet:i%2===0}));
 const t=packSnapshot({actors,movers,vitals:actors.map((a)=>({seat:a.seat,dry:.5,nerve:.4}))}); const u=unpackSnapshot(t); console.log(n,'movers',t.length,'chars', JSON.stringify(u.movers[5]), u.actors[3].x, u.vitals[1]); }
console.log(JSON.stringify(packInput({warp:3,x:1.23456,y:.5,z:-3.2,yaw:1.2,lookYaw:2.1,lookPitch:-.2,flags:35,seen:123456.7})), unpackInput([1,2,3]), unpackInput(packInput({warp:3,x:1.23456,y:.5,z:-3.2,yaw:1.2,lookYaw:2.1,lookPitch:-.2,flags:35,seen:123456.7})));
