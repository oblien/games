// The observatory is independent of town streaming, actors and match state.
import T from '../shared/three.js';
import { animateArcher, makeAnyArcher, makeArrow } from '../shared/characters.js';
import { createDragon } from '../war/dragon.js';
import { comfort } from '../fx/comfort.js';

import { furnish } from './realms.js';
export { furnish };
// Three-quarter view shows both faces of the wing fan and leaves the
// archer's face visible above the draw hand. Reserve space downrange.
export const DEMO_YAW = .94;

// Reuse the match rig and its world-space spirit batch. Preview time is
// slowed during the shot so the wing fold is visible within a few metres.
export function bowDemo(scene,camera) {
  const spirit=createDragon(scene,camera), arrow=makeArrow('#f2d38f');
  const origin=new T.Vector3(), direction=new T.Vector3();
  scene.add(arrow);
  let time=0, active=false, launched=false;
  let launchUp;
  function reset(){
    time=0; launched=false; active=false; arrow.visible=false; spirit.clear();
  }
  reset();
  function tick(A, bow, dt){
    if(!A?.anim) return;
    if(!bow || comfort.reduced){
      if(active) reset();
      animateArcher(A,{alive:true,drawing:!!bow,drawShown:1},dt,0);
      return;
    }
    active=true;
    const last=time; time+=dt;
    if(time>=4.1){reset();active=true;}
    const release=2.18, draw=time>=.28 && time<release;
    if(last<release && time>=release && A.pose?.arrow?.visible){
      const held=A.pose.arrow;
      launchUp=spirit.releaseUp(held);
      held.getWorldPosition(origin);held.getWorldQuaternion(arrow.quaternion);
      direction.set(0,0,1).applyQuaternion(arrow.quaternion);
      A.shootT=.4; launched=true;
    }
    const power=Math.min(1,Math.max(0,(time-.28)/.86));
    animateArcher(A,{alive:true,drawing:draw,drawShown:power},dt,0);
    spirit.begin(dt*.66);
    if(draw && A.pose) spirit.draw(A.pose.arrow,power,Math.max(0,time-1.14),bow,true,true,false,A.pose.prop);
    if(launched){
      const d=Math.min(1.23,(time-release)*3.4);
      arrow.position.copy(origin).addScaledVector(direction,d);
      arrow.visible=d<1.23;
      if(arrow.visible){
        spirit.fly(arrow,d/22,22,false,bow,1,true,true,launchUp);
        spirit.trail(arrow,d,bow,.9);
      }else{
        launched=false;
        const p=arrow.position;
        spirit.impact(p.x,p.y,p.z,bow,1,true,true);
      }
    }
    spirit.finish();
  }
  return {reset,tick};
}

export function createSanctum(ctx){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.05,45);
  scene.background=new T.Color(0x091523);
  let hall, demo, A, key='', char, bow, longHair=false, tab='race', yaw=.2, spin=0, facing=.2, distance=0;
  function build(){
    hall=furnish(scene);
    scene.add(new T.HemisphereLight(0xf2f6ff,0xa898ba,2.18));
    const keyLight=new T.DirectionalLight(0xffe3bd,2.65);
    keyLight.position.set(-3,4,5);
    const rim=new T.DirectionalLight(0x89dfff,3.2);
    rim.position.set(3,3,-3);scene.add(keyLight,rim);
    demo=bowDemo(scene,camera);
  }
  function show(look){
    if(!demo) build();
    hall.select(look.race);
    const profile=ctx.profile.get();
    const mastery=ctx.cosmetics.masteryTier(look.bow), crests=ctx.cosmetics.crestCount(profile);
    const cape=profile.stats.level >= 7 && profile.prefs.cape === true;
    const id=[look.char,look.race,look.skin,look.hair,look.helmet,look.outfit,look.bow,mastery,crests,cape].join('|');
    if(id===key) return;
    if(!A || char!==look.char){
      A?.root.removeFromParent();
      A=makeAnyArcher(look.char,'#dfba79',scene); A.previewOnly=true;
      if(A.tag) A.tag.spr.visible=false;
      char=look.char;
    }
    if(A.model) ctx.cosmetics.applyLook(A.model,{...look, mastery, crests, cape, level:ctx.profile.stat("level") || 1});
    longHair=A.model?.userData.fitted?.mesh?.name==='Elf_Female';
    bow=look.bow;key=id;demo.reset();
  }
  function view(next){
    if(next===tab) return;
    tab=next;spin=0;yaw=next==='bow'?DEMO_YAW:.2;demo?.reset();
  }
  function update(dt){
    if(!A) return;
    const {w,h}=ctx.view, portrait=w<=h, shooting=tab==='bow';
    const panel=document.getElementById('panel');
    const area=portrait ? w : Math.max(w*.35,panel.getBoundingClientRect().left);
    const height=portrait ? h*.44 : h;
    const meters=tab==='hair' ? (longHair ? .96 : .84) : shooting ? Math.max(3.34,4.94*height/area) : tab==='race'?2.54:2.88;
    const target=meters/(.688*height/h), k=comfort.reduced || !distance?1:1-Math.exp(-dt*7);
    distance+=(target-distance)*k;
    facing+=(yaw-facing)*k;spin*=Math.exp(-dt*6);
    A.body.rotation.y=facing+spin;
    const focus=tab==='hair'?(longHair?1.385:1.47):shooting?1.31:.925;
    camera.position.set(comfort.reduced?0:.36*Math.sin(facing+spin*.45-.2),focus+distance*.12,distance); camera.lookAt(0,focus,0);
    camera.setViewOffset(w,h,(w-area)/2+(shooting ? .085*area : 0),(h-height)/2,w,h);
    camera.updateMatrixWorld();
    hall.advance(dt,camera);
    demo.tick(A,shooting?bow:null,dt);
  }
  return {scene,camera,show,view,update,get active(){return !!A;},
    turn(delta){yaw+=delta;},twirl(){if(!comfort.reduced)spin=Math.PI*2;},
    replay(){demo?.reset();yaw=DEMO_YAW;spin=0;},
    left:-Infinity,
    hide(){this.left=performance.now();A?.root.removeFromParent();A=null;key='';distance=spin=0;tab='race';yaw=facing=.2;demo?.reset();}
  };
}
