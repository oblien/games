import T from '../shared/three.js';
import { makeFemaleHair } from './female-hair.js';
import { normHair } from '../shared/constants.js';

// Cache geometry per body and cut, independent of armor. Each instance
// binds to its wearer's skeleton and shares the outfit's material.
const cuts = new Map();
export function attachHair(body, choice, female) {
  const id = normHair(choice);
  const key = body.name + ':' + id;
  if (!cuts.has(key)) cuts.set(key, female ? makeFemaleHair(id) : makeCut(id));
  const hair = new T.SkinnedMesh(cuts.get(key), body.material);
  hair.name = 'Hair-' + id;
  hair.bind(body.skeleton, body.bindMatrix);
  hair.frustumCulled = false;
  hair.castShadow = true;
  body.add(hair);
}

function makeCut(id) {
  const positions = [], shades = [], indices = [];
  const rows = 13, sides = 16;
  // Sweep a flattened, tapered section along a curve. The bright ridge and
  // darker roots use the same hair color tile as the skin tone's eyebrows.
  function lock(a,b,c,d,width,depth,light=1,axis=[-1,0,0],knot=false) {
    const curve = new T.CubicBezierCurve3(...[a,b,c,d].map(p=>new T.Vector3(...p)));
    const across = new T.Vector3(...axis);
    for (let i=0; i<rows; i++) {
      const t=i/(rows-1), center=curve.getPoint(t), tangent=curve.getTangent(t);
      const normal=tangent.clone().cross(across).normalize();
      const side=normal.clone().cross(tangent);
      const r=knot ? 1 : Math.pow(1-t,.82)*(.65+1.05*Math.sin(t*Math.PI));
      const base=shades.length;
      for (let j=0; j<sides; j++) {
        const angle=j*2*Math.PI/sides, y=Math.cos(angle), x=Math.sin(angle);
        const p=center.clone().addScaledVector(side,width*r*x).addScaledVector(normal,depth*r*y);
        positions.push(p.x,p.y,p.z);
        const streak=.97+.16*Math.cos(5*angle+t)+.12*Math.sin(7*angle-2*t);
        shades.push(light*streak*(.55+.46*y-.1*x)*(.48+.66*Math.sin(t*2.5)));
        if(i) {
          const u=base+j,v=base+(j+1)%sides;
          indices.push(u-sides,u,v-sides,v-sides,u,v);
        }
      }
    }
  }
  // Short layers following the temples towards the nape.
  function temples(length) {
    for(const s of [-1,1]){
      const axis=[0,s,0];
      lock([s*10,238,12],[s*15,241,10],[s*15,240,0],[s*13,235,-length],2.7,1.4,.67,axis);
      lock([s*8,241,14],[s*14,245,10],[s*16,244,0],[s*11,239,-length-3],3.4,2,.81,axis);
      lock([s*8,242,9],[s*12,248,4],[s*14,246,-5],[s*8,237,-length-7],3.6,1.8,.78,axis);
    }
  }
  function sweep(tied) {
    for(let k=-3;k<=3;k++) {
      const x=k*3.15, edge=Math.abs(k), h=1.15*edge*edge;
      lock([x,241-.2*edge,16.1-.63*edge*edge],
        [x*1.4-2,255-h*.56,23-1.2*edge*edge],
        [x*1.26+1,254-h*.75,1],
        tied?[x*.21,249,-10]:[x*1.06+1,237-h*.7,-13+edge],
        3.2,2.65,1-.065*edge);
    }
  }
  if(id===0) {
    temples(5);
    for(let k=-2;k<=2;k++){
      const x=k*4.2, h=k*k;
      lock([x,245-h,-4],[x+1,255-h,2],[x+2,252-h,13],[x-3,244-h,19-h],3.8,2.5,.85,[1,0,0]);
      lock([x,247-h,7],[x+2,252-h,14],[x-1,247-h,22-h],[x-3+Math.sin(k),238+Math.sin(k*3+1)*1.7,20-h],3.45,2.3,.96,[1,0,0]);
      lock([x,246-h,12],[x+1,248-h,17],[x-2,244-h,23-h],[x-5,237+Math.sin(k*4)*1.7,20-h],1.4,1.12,.94,[1,0,0]);
    }
  } else if(id===1) {
    temples(9);
    sweep(false);
    lock([-2,241,16],[0,253,25],[6,258,7],[4,248,-8],3.7,2.5,1.13);
  } else if(id===2) {
    temples(7);
    // The part follows the temple. Keep the front wave broad and run
    // its finer tips diagonally towards the opposite eyebrow.
    lock([6,243,9],[1,256,12],[-11,251,9],[-14,235,-2],5.5,2.7,.83,[0,0,1]);
    lock([6,244,6],[0,255,6],[-9,252,-4],[-10,240,-10],5.2,2.7,.81,[0,0,1]);
    lock([6,241,14],[5,253,22],[-8,249,20],[-13,233,12],5,3.25,1,[0,0,1]);
    lock([6,242,13],[11,247,16],[15,242,8],[14,234,2],3.5,2.2,.87,[0,1,0]);
    lock([5,241,14],[1,248,23],[-6,239,24],[-11,233,15],3.3,1.85,1.04,[0,-1,0]);
    lock([4,242,18],[0,245,23],[-5,240,24],[-7,235,20],1.5,.82,.94,[0,-1,0]);
  } else if(id===3) {
    temples(10);
    for(const s of [-1,1]){
      for(let i=0;i<4;i++) {
        lock([s*2,248,9-4*i],[s*9,255-i,17-6*i],[s*16,245-i,13-6*i],
          [s*(17-i%2*3),234+i%2*5,8-7*i],4.5,2.7,.92,[0,0,-s]);
      }
      lock([s*8,242,12],[s*15,244,16],[s*16,235,11],[s*13,228,9],2.4,1.8,.86,[0,0,-s]);
    }
    lock([3,247,6],[8,256,18],[-4,244,25],[-8,233,20],4.3,2.8,1.15,[1,0,0]);
    lock([-4,248,8],[-8,256,16],[-13,241,23],[-12,232,14],3.5,2.2,1,[1,0,0]);
    lock([4,246,10],[9,255,16],[14,242,21],[10,235,18],3.4,2.6,.99,[1,0,0]);
    lock([3,248,13],[3,250,19],[3,242,24],[1,236,22],2.55,1.8,1,[1,0,0]);
  } else if(id===4) {
    for(let i=0;i<6;i++){
      const z=16-5*i, h=Math.abs(i-2)*2, s=i%2?1:-1;
      lock([0,241-h,z],[0,252-h,z+3],[s*2,258-h,z-2],[s*1.5,259-h,z-9],4.1,3.7,1);
      for(const side of [-1,1]) lock([side*5,241-h,z-1],[side*8,249-h,z],[side*5,253-h,z-3],
        [side*4,254-h,z-9],2.8,2.6,.87);
    }
  } else {
    temples(6);
    sweep(true);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5, s=Math.sin(a),c=Math.cos(a);
      lock([s*2,246,-9+c*2],[s*10,248,-9+c*10],[s*8,257,-9+c*9],
        [s,255,-9+c],2.65,2.2,.88,[c,0,-s],true);
    }
    lock([0,245,-9],[0,246,-9],[0,247,-9],[0,248,-9],5.6,5.8,.11,[-1,0,0],true);
  }
  const geo=new T.BufferGeometry();
  const attr=(name,values,size)=>geo.setAttribute(name,new T.Float32BufferAttribute(values,size));
  attr('position',positions,3);
  attr('_shade',shades,1);
  attr('_panel',shades.map(()=>1),1);
  attr('uv',shades.flatMap(()=>[.221,.985]),2);
  attr('skinIndex',shades.flatMap(()=>[7,0,0,0]),4);
  attr('skinWeight',shades.flatMap(()=>[1,0,0,0]),4);
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}
