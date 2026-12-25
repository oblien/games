import { createFeed } from '/home/games/online/games/rooftails/src/dev/feed.js';
import { WORLDS } from '/home/games/online/games/rooftails/src/worlds/index.js';
const types=new Set();
for (const role of ['patrol','hider','ghost','yard']) for (const phase of ['hunt','tail','reveal','score','podium','lobby']) { const f=createFeed({worlds:WORLDS,role,phase,world:'greybox'}); let fr;
 for(let i=0;i<1500;i++){ fr=f.update(1/60,{move:{x:Math.sin(i/70),y:-1,mag:1},look:{dx:.01,dy:0},run:i%200>100,jump:i%90===0,jumpHeld:i%90<30,main:i%40===0,mainHeld:i%200<80,lock:i%170===0,turn:.01,taunt:i%300===0?2:-1,say:-1,zoom:i%100<30}); for(const e of fr.events)types.add(e.type); for (const a of [...fr.actors,...fr.movers]) if(!(Math.abs(a.x)<40&&Math.abs(a.y)<20&&Math.abs(a.z)<40)) throw Error(role+' '+phase+' '+JSON.stringify(a)); }
 console.log(role,phase,'me',fr.me.x.toFixed(2),fr.me.y.toFixed(2),fr.me.z.toFixed(2),'kind',fr.me.kind,'camera',fr.camera.boom.toFixed(2)); }
console.log([...types].join(' '));
