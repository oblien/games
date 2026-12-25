import { readFileSync } from 'node:fs';
const root='/home/games/online/games/claudecraft-arena/';
const { decodeClips } = await import(root+'src/fighters/clips.js');
const { Rig } = await import(root+'src/fighters/rig.js');
const { Animator } = await import(root+'src/fighters/animator.js');
const { Cloth } = await import(root+'src/fighters/cloth.js');
const bin=readFileSync(root+'art/export/fighters/clips.bin');
const lib=decodeClips(bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length), JSON.parse(readFileSync(root+'art/export/fighters/clips.json','utf8')));
for(const cls of Object.keys(lib.classes)){
  const rig=new Rig(lib.classes[cls].bones), a=new Animator(cls,lib,rig), cloth=new Cloth(a,lib.classes[cls]);
  const v={x:0,y:0,z:0,yaw:0,grounded:true,dead:false,stunned:false,stealth:false,window:null,hover:false};
  let worstSlip=0, worstJump=0, bad=0, lastHead=null, toeMin=9; const t0=performance.now(); let frames=0;
  const run=(sec,fn,name)=>{ let slip=0,jump=0,low=9; for(let i=0;i<sec*60;i++){ const dt=1/60; fn(i/60,dt); a.update(dt,v,{x:3,y:1.5,z:6}); cloth.update(dt,a.jumped); frames++; const w=a.pose.wp; for(const n of w) if(!Number.isFinite(n)) {bad++;break;} for(const n of a.pose.wq) if(!Number.isFinite(n)) {bad++;break;} const h=rig.index.head*3; if(lastHead){const d=Math.hypot(w[h]-lastHead[0],w[h+1]-lastHead[1],w[h+2]-lastHead[2]); jump=Math.max(jump,d);} lastHead=[w[h],w[h+1],w[h+2]]; slip=Math.max(slip,a.slip); low=Math.min(low,w[rig.index.ball_l*3+1],w[rig.index.ball_r*3+1]); } console.log(cls,name,'slip',slip.toFixed(4),'headjump',jump.toFixed(3),'toe',low.toFixed(3),'bad',bad); };
  run(1,()=>{}, 'stand');
  run(1.5,(t,dt)=>{v.z+=7*dt;}, 'run');
  run(1.5,(t,dt)=>{v.x+=7*dt;}, 'strafe');
  run(1,(t,dt)=>{v.z-=6*dt;}, 'back');
  a.play('attack_1',{hitIn:0.1});
  run(1,(t,dt)=>{v.z+=5*dt;}, 'run+strike');
  a.play('heavy',{hitIn:0.35}); run(1.2,()=>{}, 'smash');
  a.impulse(3,1); run(0.4,()=>{}, 'hit');
  v.stunned=true; run(1,()=>{}, 'stun'); v.stunned=false;
  a.fly(0.4); run(1.8,(t,dt)=>{v.y=t<0.4?1.2*4*(t/0.4)*(1-t/0.4)*0.6:0;v.grounded=v.y<=0.02; if(t<0.4)v.x+=10*dt;}, 'knock');
  v.grounded=true; v.y=0; run(1,(t,dt)=>{v.x+=7*dt;}, 'run2');
  v.dead=true; run(2,()=>{}, 'dead'); v.dead=false; run(0.5,()=>{}, 'alive');
  a.chargeT=0.5; run(0.45,(t,dt)=>{v.z+=26*dt;}, 'charge');
  const w=a.pose.wp; console.log('  hand', [...w.subarray(rig.index.weapon_r*3,rig.index.weapon_r*3+3)].map(x=>x.toFixed(2)).join(), 'head', w[rig.index.head*3+1].toFixed(2), 'ms/frame', ((performance.now()-t0)/frames).toFixed(3));
}
