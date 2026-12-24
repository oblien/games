import T from '../shared/three.js';
import { ss, lerp, TAU, TORSO, NECK, TRIM } from './tailoring.js';

const X=[1,0,0], Z=[0,0,1], HEAD=7;
const {sin,cos,PI}=Math;

// Curves are authored in the fitted female body's bind space. Each station
// specifies the center, half width and depth of a section through the hair.
export function makeFemaleHair(id) {
  const p=[], uv=[], panel=[], shade=[], joints=[], weights=[], index=[];
  function surface(rows, sides, sample, slot=3) {
    const base=panel.length;
    for(let i=0;i<=rows;i++) {
      const ring=base+i*sides;
      for(let j=0;j<sides;j++){
        const [v,u,t,k]=sample(i/rows,j/sides,i);
        p.push(v.x,v.y,v.z);
        uv.push(u,t);
        panel.push(slot);
        shade.push(k);
        // Hair draped over the armor must follow the shoulders when aiming.
        const head=ss(199,224,v.y), torso=(1-head)*ss(217,192,v.y);
        joints.push(HEAD,NECK,TORSO,0);
        weights.push(head,1-head-torso,torso,0);
        if(i) {
          const a=ring+j,b=ring+(j+1)%sides;
          index.push(a-sides,a,b-sides,b-sides,a,b);
        }
      }
    }
  }

  function ribbon(nodes,axis=X,light=1,slot=3,steps=4) {
    const path=new T.CatmullRomCurve3(nodes.map(([x,y,z])=>new T.Vector3(x,y,z)),false,'catmullrom',.5);
    const guide=new T.Vector3(...axis);
    let center,normal,side,width,depth;
    const span=Math.max(...nodes.map(n=>n[3]));
    surface((nodes.length-1)*steps,span>2?16:10,(t,u)=>{
      if(u===0){
        center=path.getPoint(t);
        const tangent=path.getTangent(t);
        normal=tangent.clone().cross(guide).normalize();
        side=normal.clone().cross(tangent);
        const f=t*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(f));
        width=lerp(nodes[i][3],nodes[i+1][3],f-i);
        depth=lerp(nodes[i][4],nodes[i+1][4],f-i);
      }
      const a=u*TAU, x=sin(a),y=cos(a);
      const pos=center.clone().addScaledVector(side,width*x)
        .addScaledVector(normal,depth*y*(1+.06*cos(6*a+3*t)));
      const k=light*(.63+.38*Math.abs(y))*(.57+.43*ss(0,.3,t))*(1-.24*ss(.75,1,t));
      return [pos,span*.65*x,t,slot===TRIM?light:k];
    },slot);
  }
  const mirror=(s,nodes)=>nodes.map(([x,...rest])=>[s*x,...rest]);
  const pair=fn=>{fn(-1);fn(1);};

  // Front sections curve out from a narrow part. A second, fine strand
  // separates from the main wave where it turns past the cheek.
  function curtains(long) {
    pair(s=>{
      ribbon(mirror(s,[
        [-.8*s,248,8,.5,.3],[3.8-s,248,14,4.85,2.3],
        [7.4-s,241,19,4.6,2.4],[12.9,234,13.5,3,1.9],
        [13.7,225,10.2,2.3,1.4],...(long?
        [[16,216,13,2.6,1.5],[16.8,205,18,2.2,1.3],[13,197,24,1.5,.9],[15,190,27,0,0]]:
        [[12,218+s,12,1,.7],[12.7,213+s,13,0,0]])
      ]),[1,0,-s*.68],1.12);
      ribbon(mirror(s,[[-.8*s,245,14,.9,1],[2.2,242,20,2.65,1.86],
        [7,238-s,20.2,2.5,1.35],[11.6,233-s,16,1.65,1.1],
        [11.4,225,13,.82,.53],[12.8,217+s,15,0,0]]),[1,.75*s,0],1.02);
      if(long){
        // Offset two soft waves from the main fall to break up its outline.
        ribbon(mirror(s,[[2,248,9,1,.7],[8.5,246,15,3.5,2.1],
          [13.8,238,15,3.7,2.3],[14,227,12,2.1,1.6],[17.5,215,15,2.3,1.5],
          [19,206,22,1.9,1.4],[16.5,197,27,1.42,1],[17.5,189,28,.8,.6],
          [20,184+s*3,28,0,0]]),[1,0,-s*.35],1.08);
        ribbon(mirror(s,[[13,232,13,1,.6],[15,220,16,1.45,1],
          [14,209,19,1.3,.85],[12,202,23,1,.7],[14,195+s*2,25,0,0]]),X,.97);
      }
    });
  }

  // A continuous fall from the crown around the back, split into broad
  // S-curves along the bottom. A bob uses a short, turned-under hem.
  function loose(bob) {
    const n=bob?15:13;
    for(let j=0;j<n;j++){
      const a=(j/(n-1)-.5)*4.13, x=sin(a), z=-cos(a);
      const w=sin(j*4.2), len=178+5*cos(j*2.25), front=ss(0,.5,z);
      const nodes=[
        [x*1.8,248.6,4+z*1.8,1,.95],
        [x*10,247.5+w*.6,4+z*12,4,2.55],
        [x*15,239,4+z*18.4,4.7,2.7],
        [x*16.5,228,4+z*20,4.65,2.65]
      ];
      if(bob){
        nodes.push([x*16.9,218,4+z*20,4.3,2.2],
          [x*15.8,214+w*.35-3*front,4+z*19,4.05,1.7],
          [x*14.6,213+w*.45-3*front,4+z*18.6,3.8,.08]);
      }else{
        nodes.push([x*18+w,217,4+z*28,5.3,3.45],
          [x*23+1.6*w,206,4+z*34+4*front,6,4.1],
          [x*20-1.5*w,193,5+z*37+5*front,5,3.2],
          [x*22+w,185+3*w,5+z*37+6*front,3.2,1.8],
          [x*16+3*w,len-3,6+z*36+8*front,0,0]);
        if(front>.6) ribbon([
          [x*16,231,11,1,1],[x*19,215,15,2.6,1.45],
          [x*25,203,21,2.35,1.45],[x*23,192,26,1.4,.88],[x*18,183,26,0,0]
        ],X,1.14);
      }
      ribbon(nodes,[cos(a),0,sin(a)],.85+.12*w);
    }
  }

  // Sections drawn back to a tie at the crown or the nape.
  function gathered(high) {
    pair(s=>{
      for(let i=0;i<5;i++){
        const t=i/4,a=.13+1.29*t;
        ribbon(mirror(s,[
          [1+t*9,239-t,18.7-t*6,1,.6],
          [1.6+11.5*t,245.8-t*9,16-t*7,3.6,1.7],
          [14.65*sin(a),232+17.95*cos(a),5-t*4,4.2,1.85],
          [12.9*sin(a),232+14.8*cos(a)+(high?4*t:0),-7+t*2,4.1,1.9],
          [high?1+t*3:3+t*8,high?246-t*4:236-t*10,-12+t*3,3.4,1.85],
          [high?0:6,high?246:222,-11,0,0]
        ]),[cos(a),-s*sin(a),0],.87+.07*cos(3*i));
      }
      if(high)for(let i=0;i<3;i++) {
        const x=i*5;
        ribbon(mirror(s,[[x*.75,225,-8+x*.44,.35,.2],[x+1,231,-14.4+x*.49,3.6,1.35],
          [x*.88+1,239,-14+x*.5,3.8,1.8],[x*.45,245,-11,2.5,1.8],[0,248,-9,0,0]]),X,.83);
      }
    });
  }
  function band(x,y,z,r) {
    ribbon([[x,y-1.65,z,r*.87,r*.87],[x,y-1,z,r,r],[x,y+1,z,r,r],
      [x,y+1.65,z,r*.87,r*.87]],X,1.2,TRIM,2);
  }
  function tendril(s,length) {
    ribbon(mirror(s,[[9,240,12,1.3,1],[12,236,14,1.65,1],
      [13,229,11,1.2,.9],[11.9,222,12,.83,.6],
      [13,219-length*.5,14,.54,.4],[12,217-length,13,0,0]]),X,1.04);
  }
  function ponytail() {
    gathered(true);
    band(0,249,-10,4.9);
    for(let i=-3;i<=3;i++){
      const t=i/3;
      ribbon([[t*2.4,247,-10,1.7,1.6],[t*4,253,-13,2.8,2.7],
        [t*7+2,253-t*t*3,-21,3.6,3.4],[t*9+4,241,-31+3*t,4,3.6],
        [t*9+7,222,-34+t*5,3.6,3.1],[t*7+5,206,-37+t*4,3.2,2.6],
        [t*6+1,192+t*4,-34+t*2,1.8,1.35],[t*5-1,184+6*t*t,-38+t*4,0,0]],X,.95+.13*sin(4*i));
    }
    pair(s=>tendril(s,s>0?2:10));
  }
  function braid(s,large) {
    const x=large?18:17, size=large?5.25:3.9, bottom=large?171:175;
    // Gather the back and temple into one bundle behind the ear.
    for(let i=0;i<4;i++){
      ribbon(mirror(s,[
        [1+i*3,239,-10+i*2,.7,.4],[7+i*2.7,233,-12+i*3.7,4.6,2.25],
        [13+i*1.35,227,-6+i*3.3,4,2.35],[16,221,3,3.8,2.3],[17,214,11,0,0]
      ]),Z,.84+.04*i);
    }
    const path=new T.CatmullRomCurve3([[s*13,229,-4],[s*16,220,5],[s*17,212,13],
      [s*19,204,20],[s*20,191,27],[s*x,bottom,31]].map(p=>new T.Vector3(...p)));
    // Three phase-shifted strands cross in alternating order.
    for(let j=0;j<3;j++){
      const nodes=[];
      for(let k=0;k<=60;k++){
        const t=k/60, a=TAU*(t*2.3+j/3), c=path.getPointAt(t);
        const r=size*(1-.45*t)*(.65+.35*ss(0,.2,t));
        nodes.push([c.x+s*r*.63*sin(a),c.y,c.z+r*.37*sin(2*a),r*.63,r*.56]);
      }
      ribbon(nodes,X,.94+.07*j,3,1);
    }
    band(s*x,bottom,31,size*.76);
    for(let k=-1;k<=1;k++) ribbon([[s*x,bottom,31,1.4,1.5],
      [s*x+k*1.7,bottom-5,32,2.1,1.45],[s*x+k*2,bottom-10,32,1.25,1],
      [s*(x-2)+k*1.3,bottom-16+k*k*4,30,0,0]],X,1.05);
  }
  function sweep() {
    // A deep side part with a continuous wave across the forehead.
    for(let i=0;i<3;i++)ribbon([[8,242+i,12-i*3,1,.9],[4,244+i*2,18-i*2,3.1,1.9],
      [-3,241+i*3,21-i*2.6,3.35,1.95],[-10,238+i*2,17-i*2,3.7,2],
      [-14,235+i,8-i*2,2.8,1.55],[-13,232,-3,0,0]],[0,-1,1],1.05-i*.08);
    tendril(1,6);
  }
  function bun() {
    gathered(true);
    band(0,248,-8,7);
    for(let j=0;j<10;j++){
      const nodes=[];
      for(let k=0;k<=10;k++){
        const t=k/10,a=j*TAU/10+2.5*t,r=2.8+6.1*sin(PI*t);
        nodes.push([r*sin(a),247+12*t,-8+r*cos(a),3.43,2.1]);
      }
      const mid=j*TAU/10+1.25;
      ribbon(nodes,[cos(mid),0,-sin(mid)],.9+.08*cos(j*2),3,2);
    }
    sweep();
    tendril(-1,2);
  }

  switch(id){
    case 0: loose(false); curtains(true); break;
    case 1: ponytail(); break;
    case 2: gathered(false); sweep(); braid(1,true); tendril(-1,3); break;
    case 3:
      loose(true);
      for(let i=-5;i<=5;i++){
        const t=i/5;
        ribbon([[t*3,248,6,1.85,1.3],[t*8,246,15-t*t*2,2.3,1.9],
          [t*11,240,20-t*t*4,1.98,1.62],[t*11.8,235-.8*t*t,21-t*t*4,1.66,1],
          [t*11.85,234.5-.95*t*t+.27*sin(i*4),20.4-t*t*4,1.4,.05]],X,.97+.08*cos(i*3));
      }
      break;
    case 4: gathered(false); curtains(false); pair(s=>braid(s,false)); break;
    case 5: bun(); break;
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data,n] of [['position',p,3],['uv',uv,2],['_panel',panel,1],
    ['_shade',shade,1],['skinIndex',joints,4],['skinWeight',weights,4]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,n));
  }
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
