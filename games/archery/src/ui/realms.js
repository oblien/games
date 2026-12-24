// Only the selected room is resident in each preview. All scenery uses world units.
import T from '../shared/three.js';
import { makeRng } from '../shared/textures.js';
import { castleStone, stoneFace, tile } from '../shared/oldcity.js';
import { plantWoodland } from '../town/woodland.js';
import { comfort } from '../fx/comfort.js';
import { fittedLook } from '../shared/constants.js';

const colors={
  elf:        [0x93cdb0,0x405962,0xffdf86,0xffefa2],
  ape:        [0x71afa3,0x526653,0x98ffca,0xffdc86],
  orc:        [0xd88957,0x694841,0xff8b36,0xffb363],
  dragonborn: [0x972d3a,0x3b3046,0xff541a,0xff7240]
};
let soft;
function falloff(){
  if(!soft){
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      const r=Math.hypot(i%64-31.5,(i>>6)-31.5)/32;
      data.set([255,255,255,Math.round(255*Math.max(0,1-r*r)**4)],i*4);
    }
    soft=new T.DataTexture(data,64,64);soft.magFilter=T.LinearFilter;soft.needsUpdate=true;
  }
  return soft;
}

// Each bowl has a separate updraft. Heat and embers travel upward in the
// same current, with a broad bright root sheltered behind the metal rim.
function brazierFire(hall,x,z){
  const clock={value:x<0?2.1:8.7};
  const material=new T.ShaderMaterial({
    uniforms:{clock}, transparent:true, depthWrite:false, toneMapped:false,
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float clock;
      varying vec2 st;
      float hash(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      void main(){
        float t=clock;
        float y=st.y;
        float x=(st.x-.5)*2.;
        float drift=(.22*sin(8.*y-3.6*t)+.15*sin(15.*y-5.3*t))*y;
        vec2 p=vec2((x-drift)*4.,y*4.-t*2.8);
        float wind=noise(p*.74+3.1)-.5;
        p.x+=wind*1.65;
        float eddy=.56*noise(p)+.30*noise(p*2.14+t*.47)+.14*noise(p*4.2);
        float width=abs(x-drift+.32*wind);
        float heat=.82-y*1.11-width*(1.03+.65*y)+(eddy-.5)*(.82+y);
        float base=1.-smoothstep(.17,.68,length(vec2(x,3.8*y)));
        heat=max(heat,base-.15);
        vec3 rgb=mix(vec3(1.,.039,.002),vec3(1.,.36,.012),smoothstep(.02,.33,heat));
        rgb=mix(rgb,vec3(1.,.9,.29),smoothstep(.27,.58,heat));
        rgb=mix(rgb,vec3(1.,1.,.85),smoothstep(.52,.78,heat));
        float alpha=smoothstep(-.08,.12,heat);
        float sparks=0.;
        for(int i=0;i<10;i++){
          float k=float(i);
          float age=fract(t*(.51+.023*k)+k*.618);
          float sx=.93*(hash(vec2(k,7.))-.5)+.09*sin(8.*age+k*21.)+drift;
          vec2 d=vec2((x-sx)*.5,y-.12-age*.85);
          d.x+=d.y*.22*sin(7.*age+k);
          sparks+=max(0.,1.-length(d*vec2(118.,50.)))*(1.-age*age);
        }
        rgb=mix(rgb,vec3(1.,.58,.11),min(1.,sparks));
        alpha=max(alpha,min(1.,sparks*1.8))*(1.-smoothstep(.89,1.,y));
        alpha*=1.-smoothstep(.79,.97,abs(x));
        gl_FragColor=vec4(rgb,alpha);
        #include <colorspace_fragment>
      }`
  });
  const flame=new T.Mesh(new T.PlaneGeometry(.87,1.02),material);
  flame.name='Brazier fire';
  flame.position.set(x,1.17,z);
  hall.add(flame);
  return {
    update(t){
      clock.value=t+(x<0?2.1:8.7);
      return 1.65+.18*Math.sin(clock.value*7.1)+.12*Math.sin(clock.value*11.7);
    },
    dispose(){flame.geometry.dispose();material.dispose();}
  };
}

// A pointed, curling leaf with a pale central rib. Its origin is the stem.
// Varying the instance depth produces upright shoots and drooping fronds.
function forestLeaf(){
  const geometry=new T.BufferGeometry(), p=[], colors=[], index=[];
  const profiles=[.025,.38,.91,1,.69,.4,.004];
  profiles.forEach((w,row)=>{
    const t=row/(profiles.length-1), light=.32+.82*t;
    for(const side of [-1,-.042,0,.042,1]){
      p.push(side*w, t, t*t*t-.205*w*Math.abs(side));
      const value=light*(side===0?1.85:side<0?.74:1.1);
      colors.push(value*(.61+.59*t),value,value*(1.12-.3*t));
      const n=p.length/3-1;
      if(row && side!==-1)index.push(n-6,n-5,n,n-6,n,n-1);
    }
  });
  geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  return geometry;
}

function build(race){
  const hall=new T.Group(), rng=makeRng(419);
  hall.name=race+' refuge';
  const [mist,stone,fire,rim]=colors[race], elf=race==='elf', ape=race==='ape', orc=race==='orc';
  const forest=elf||ape, batches=new Map(), dummy=new T.Object3D();
  const V=T.Vector3, pi=Math.PI;
  const shape={
    block:new T.BoxGeometry(), shaft:new T.CylinderGeometry(1,1,1,12),
    spike:new T.CylinderGeometry(.025,1,1,7), gem:new T.OctahedronGeometry(),
    rock:stoneFace(new T.DodecahedronGeometry()), leaf:forestLeaf()
  };
  function add(type,c,x,y,z,w,h,d,rz=0,ry=0,finish='plain',rx=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
    dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
    const key=type+finish;
    if(!batches.has(key)) batches.set(key,{type,finish,items:[]});
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(c)]);
  }
  const block=(...args)=>add('block',...args);
  const metal=0xd6a053;
  // Sunken joints between individually laid slabs.
  block(stone,0,-.27,-3,19,.3,15,0,0,'limestone');
  for(let i=-4;i<=4;i++)for(let j=-5;j<=2;j++){
    const value=.74+.26*rng();
    block(new T.Color(stone).multiplyScalar(value*(.5+.55*Math.exp(-.35*(i*i+j*j)))),i*1.6+(j%2)*.8,-.07,j*1.45,
      1.592,.138,1.445,0,0,orc?'oak':'limestone');
  }
  const haze=new T.SpriteMaterial({map:falloff(),color:fire,transparent:true,opacity:.64,
    depthWrite:false,blending:T.AdditiveBlending});
  const lights=[],fires=[];
  // Keep distant openings lit even in transparent portrait render targets.
  const skyGeometry=new T.SphereGeometry(23,32,32);
  const skyColors=[],skyPos=skyGeometry.attributes.position;
  const zenith=new T.Color(elf?0x29566b:ape?0x143941:orc?0x562332:0x240e2a);
  for(let i=0;i<skyPos.count;i++){
    const tint=new T.Color(mist).lerp(zenith,Math.min(1,Math.max(0,skyPos.getY(i)/9)));
    skyColors.push(tint.r,tint.g,tint.b);
  }
  skyGeometry.setAttribute('color',new T.Float32BufferAttribute(skyColors,3));
  const sky=new T.Mesh(skyGeometry,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,depthWrite:false}));
  sky.renderOrder=-5;hall.add(sky);
  const bounce=new T.DirectionalLight(rim,1.4);
  bounce.position.set(-3,2,-4);hall.add(bounce);
  function glow(x,y,z,s){
    const sprite=new T.Sprite(haze);sprite.position.set(x,y,z);sprite.scale.setScalar(s);hall.add(sprite);
  }
  function light(x,y,z){
    const lamp=new T.PointLight(fire,2.4,4);lamp.position.set(x,y,z);hall.add(lamp);lights.push(lamp);
    glow(x,y,z,ape?.42:1.15);
  }
  function leaves(x,y,z,s){
    for(let i=0;i<16;i++){
      const a=i*2.4,r=s*(.48+rng()*.92), tilt=.2+rng()*.86;
      add('leaf',[0x529061,0x689748,0x95b654,0x438464][i%4],x,y,z,
        (.112+.028*(i%4))*r,r,.53*r,0,a,'leaf',tilt);
    }
  }
  function lantern(x,y,z){
    for(const k of [-1,1])add('shaft',metal,x,y+k*.16,z,.135,.04,.135);
    add('shaft',0xffedac,x,y,z,.098,.3,.098,0,0,'lit');
    add('spike',0x254537,x,y+.28,z,.19,.21,.19);
    for(const a of [0,pi/2,pi,pi*1.5])block(metal,x+.1*Math.cos(a),y,z+.1*Math.sin(a),.014,.33,.014);
    glow(x,y,z,1.25);
  }
  if(forest){
    const trees=[];
    for(const side of [-1,1]){
      for(let i=0;i<10;i++)trees.push({x:side*(1.35+rng()*6),z:-4-rng()*12,s:.7+rng()*.95,kind:'oak',far:true});
      trees.push({x:side*2.14,z:-2.8,s:1.35,kind:'oak'});
      for(let i=0;i<28;i++){
        const x=side*(1.1+rng()*3),z=.4-rng()*5;
        add('rock',stone,x,.06,z,.35,.15+rng()*.41,.4,rng(),rng(),'limestone');
        leaves(x,.16,z,.25+rng()*.48);
      }
    }
    plantWoodland(hall,trees,ape?153:67);
    if(ape){
      for(let i=0;i<7;i++){
        const h=.35+i*.33;
        block(stone,0,h/2,-12,8-i*.9,h,3,0,0,'limestone');
      }
      for(let i=0;i<10;i++)block(0x455743,0,2.5+i*.32,-9,5-i*.35,.3,3,0,0,'limestone');
    }
  }
  for(const side of [-1,1]){
    const x=side*1.48;
    if(elf){
      // Open colonnade with branching gold ribs and suspended lights.
      for(let i=0;i<5;i++){
        const u=side*(1.76+i*.38),z=-2-i*2.65;
        add('shaft',0xe3d6ab,u,2.45,z,.18,5,.18,0,0,'limestone');
        for(const y of [.13,.29,.37,1.85,2,2.06,3.4])
          add('shaft',y===.13?stone:metal,u,y,z,y===.13?.36:.225,y===.13?.26:.045,y===.13?.36:.225,0,0,y===.13?'limestone':'plain');
        for(let j=0;j<14;j++){
          const a=j*.085;
          block(metal,u-side*(1-Math.cos(a))*1.78,1.92+Math.sin(a)*1.78,z,.054,.165,.065,side*a);
        }
        const h=1.24+rng()*.8;
        block(metal,u-side*.58,(h+3.3)/2,z,.012,3.3-h,.012);
        lantern(u-side*.58,h,z);
      }
      light(x,.46,-.83);
      for(let j=0;j<8;j++)add('gem',0xffed99,x+Math.cos(j*2.4)*.1,.36,-.83+Math.sin(j*2.4)*.1,.06,.22,.055,-.63,j*2.4,'lit');
    }else if(ape){
      // Mossy gate guardians, stepped temple terraces and hanging lianas.
      if(side===1)for(let j=0;j<13;j++)block(stone,0,j*.19,-5-j*.55,6,.2,.55,0,0,'limestone');
      for(let j=0;j<4;j++){
        const u=side*(1.54+j*.62),z=-2-j*3;
        for(let i=0;i<9;i++)block(i%2?0x778269:stone,u,i*.58,z,1.02,.566,1.06,0,.025*rng(),'limestone');
        for(const y of [.34,1,2.53,2.72,3.32])block(0x848655,u,y,z,1.28,.14,1.34,0,0,'limestone');
        block(0x707353,u,1.75,z+.61,.85,1.13,.42,0,0,'limestone');
        for(const k of [-1,1]){
          block(0x53573e,u+k*.21,2.01,z+.89,.48,.19,.26,k*.21,0,'limestone');
          block(fire,u+k*.2,1.88,z+.87,.22,.055,.13,k*.18,0,'lit');
          block(0xac9d6a,u+k*.46,1.59,z+.72,.16,.54,.22);
        }
        block(0x88875b,u,1.71,z+.98,.22,.36,.29,0,0,'limestone');
        block(0x353e31,u,1.4,z+.85,.59,.08,.16,0,0,'limestone');
        leaves(u,2.74,z+.42,.58);
        for(let v=0;v<7;v++){
          const a=u+rng()*1.5-.75,len=.5+rng()*2.3;
          block(0x364723,a,4-len/2,z+.94,.018,len,.02);
          for(let k=0;k<len*6;k++){
            const size=.229-.083*k/(len*6);
            add('leaf',k%2?0x87b351:0x609147,a,4-k*.165,z+.94,
              .37*size,size,.24*size,pi+(k%2?.74:-.74),0,'leaf');
          }
        }
      }
      light(x,.42,-.35);
    }else{
      const z=-1.55;
      const iron=0x30202a,bronze=0x986039;
      add('shaft',stone,x,.29,z,.155,.53,.155,0,0,'limestone');
      for(const [y,r,h,c] of [[.046,.254,.092,iron],[.11,.208,.036,bronze],[.16,.17,.02,metal],
        [.415,.18,.04,bronze],[.47,.21,.06,iron],[.525,.255,.058,bronze],[.58,.29,.08,iron],
        [.624,.31,.018,metal],[.656,.322,.056,iron],[.69,.33,.018,bronze]]){
        add('shaft',c,x,y,z,r,h,r);
      }
      add('shaft',0xff5b0a,x,.703,z,.289,.01,.289,0,0,'lit');
      for(let j=0;j<10;j++){
        const a=j*pi/5;
        add('gem',bronze,x+.32*Math.sin(a),.665,z+.32*Math.cos(a),.032,.095,.029,0,a);
      }
      fires.push(brazierFire(hall,x,z));
      light(x,.91,z+.04);
    }
    if(orc){
      for(let j=0;j<24;j++){
        const h=.88+rng()*.73;
        add('shaft',0x40291c,side*j*.24,h*.5,-8,.14,h,.14);
        add('spike',0x694a36,side*j*.24,h+.25,-8,.14,.54,.14);
      }
      for(let j=0;j<19;j++){
        const u=side*(1.58+j*.28),z=-3-rng()*.32,h=2+rng()*1.74;
        add('shaft',0x71432b,u,h/2,z,.18,h,.18,0,0,'oak');
        add('spike',0x9d6743,u,h+.36,z,.18,.74,.18);
      }
      for(const y of [.55,1.69])block(0x473127,side*4,y,-2.64,5,.13,.18,0,0,'oak');
      // Tusks made of successively smaller, inward curving sections.
      for(let i=0;i<22;i++){
        const t=i/22,r=.21*(1-t)+.012;
        add('shaft',i===5||i===7?metal:0xdec39b,side*(1.72-.84*t*t),i*.13,-1.92,r,.16,r,side*.57*t);
      }
      for(let i=0;i<13;i++){
        const u=side*(1.74+i*.062),h=1.85+rng()*.13;
        block(0x941c17,u,3.12-h/2,-1.8+.08*Math.sin(i*.8),.066,h,.034);
      }
      for(const k of [-1,1])block(0xe5b582,side*2.1,2.31,-1.66,.07,.85,.014,k*.45);
      for(let i=0;i<4;i++){
        const u=side*(3.15+i*4),z=-10-i*.8;
        for(const dx of [-.7,.7]){
          block(0x442a21,u+dx,1.35,z,.23,3,.23,0,0,'oak');
          block(0x442a21,u,1.55,z,.14,2.58,.15,dx*.83,0,'oak');
        }
        block(0x432b2a,u,2.84,z,2.23,.26,2.23);
        add('spike',0x782527,u,4.25,z,1.94,1.65,1.94);
        for(const k of [-1,1])block(stone,u+k*.92,3.18,z,.13,1,.13,0,0,'limestone');
      }
    }
    if(!forest&&!orc){
      for(let i=0;i<85;i++){
        const u=side*(1.78+rng()*6),z=-2-rng()*12,h=1.8+rng()*9;
        add('shaft',0x302135,u,h/2-1,z,.71,h,.71,0,rng(),'limestone');
        if(i%6===0)block(fire,u,h/2-1,z+.72,.075,h,.06,0,0,'lit');
      }
      for(let i=0;i<18;i++){
        const h=.5+rng()*2.1;
        add('gem',i%4?0x4e142f:0xb42d24,side*(1.63+rng()),h*.39,-rng()*2,.24,h*.68,.32,side*rng()*.58,rng());
      }
      for(let j=0;j<3;j++){
        const u=side*(2+j*.53),z=-3-j*3;
        for(let i=0;i<22;i++){
          const a=i*.073,r=.3*(1-i/23);
          add('shaft',i%6===0?metal:0x261924,u-side*1.85*(1-Math.cos(a)),.94+2.78*Math.sin(a),z,r,.23,r,side*a);
        }
      }
    }
  }
  if(!forest){
    const sun=new T.Mesh(new T.SphereGeometry(1.37,32,16),new T.MeshBasicMaterial({color:orc?0xffe4a0:0xff8844,fog:false}));
    sun.name='sun';sun.position.set(-1.12,5.24,-18);hall.add(sun);glow(-1.12,5.24,-17,12);
  }
  const shadow=new T.Mesh(new T.PlaneGeometry(2.2,1.55),new T.MeshBasicMaterial({
    map:falloff(),transparent:true,color:0x0c0813,depthWrite:false,opacity:.94}));
  shadow.rotation.x=-pi/2;shadow.position.y=.005;hall.add(shadow);
  const materials=new Map([['limestone',castleStone({vertexColors:false})]]);
  materials.set('leaf',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  for(const {type,finish,items} of batches.values()){
    if(!materials.has(finish))materials.set(finish,finish==='lit'?new T.MeshBasicMaterial():
      new T.MeshStandardMaterial({map:finish==='plain'?null:tile(finish),roughness:.79}));
    const mesh=new T.InstancedMesh(shape[type],materials.get(finish),items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color);});
    hall.add(mesh);
  }
  const points=new T.BufferGeometry(),coords=new Float32Array(210);
  for(let i=0;i<coords.length;i+=3){
    coords[i]=rng()*8-4;coords[i+1]=rng()*5;coords[i+2]=-rng()*6;
  }
  points.setAttribute('position',new T.BufferAttribute(coords,3));
  const dust=new T.Points(points,new T.PointsMaterial({color:fire,map:falloff(),size:.065,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending}));
  hall.add(dust);
  return {hall,advance(t){
    if(comfort.reduced)return;
    dust.position.set(.17*Math.sin(t*.58),.47*Math.sin(t*.43),0);
    lights.forEach((l,i)=>l.intensity=fires[i]?.update(t)??((ape?.72:1.65)+.15*Math.sin(7*t+i*2)));
  },dispose(){
    hall.removeFromParent();
    for(const fire of fires)fire.dispose();
    for(const mesh of hall.children){
      if(mesh.isInstancedMesh)mesh.dispose();
      if(mesh.name.startsWith('woodland-'))mesh.geometry.dispose();
    }
    for(const g of Object.values(shape))g.dispose();
    for(const m of materials.values())m.dispose();
    shadow.geometry.dispose();shadow.material.dispose();haze.dispose();
    skyGeometry.dispose();sky.material.dispose();
    points.dispose();dust.material.dispose();
    hall.getObjectByName('sun')?.geometry.dispose();
    hall.getObjectByName('sun')?.material.dispose();
  }};
}

export function furnish(scene){
  const root=new T.Group();
  scene.add(root);
  let room, race, time=0;
  root.select=id=>{
    const next=fittedLook(id).race;
    if(next===race)return;
    race=next;room?.dispose();room=build(race);root.add(room.hall);
    scene.fog=new T.Fog(colors[race][0],5,19);
    if(scene.background)scene.background.set(colors[race][0]);
  };
  root.advance=(dt,camera)=>{
    if(!room)return;
    time+=dt;room.advance(time);
    scene.fog.near=camera.position.z+.45;
    scene.fog.far=camera.position.z+15;
  };
  return root;
}
